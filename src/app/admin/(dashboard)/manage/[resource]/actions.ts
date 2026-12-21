"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertOwner } from "@/lib/auth-guard";
import {
  getResourceConfig,
  nestFieldValues,
  type ResourceConfig,
} from "@/lib/admin-resources";
import { failed, ok, type ActionResult } from "@/lib/action-result";
import sharp from "sharp";

const MAX_IMAGE_SIZE = 1024;
const IMAGE_QUALITY = 85;

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function uploadImage(
  supabase: Supabase,
  bucket: string,
  file: File,
): Promise<string> {
  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const optimized = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: MAX_IMAGE_SIZE,
      height: MAX_IMAGE_SIZE,
      fit: "cover",
      withoutEnlargement: true,
    })
    .webp({ quality: IMAGE_QUALITY })
    .toBuffer();

  const path = `${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, optimized, { contentType: "image/webp" });
  if (error) throw new Error(error.message);

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function parseFieldsFromForm(
  supabase: Supabase,
  config: ResourceConfig,
  formData: FormData,
): Promise<Record<string, unknown>> {
  const values: Record<string, unknown> = {};
  for (const field of config.fields) {
    const raw = formData.get(field.name);
    if (field.type === "number") {
      values[field.name] = raw ? Number(raw) : field.nullable ? null : 0;
    } else if (field.type === "boolean") {
      values[field.name] = raw === "on";
    } else if (field.type === "list") {
      values[field.name] = formData
        .getAll(field.name)
        .map((v) => String(v).trim())
        .filter(Boolean);
    } else if (field.type === "image") {
      const file = formData.get(`${field.name}__file`);
      if (
        file instanceof File &&
        file.size > 0 &&
        file.type.startsWith("image/")
      ) {
        values[field.name] = await uploadImage(
          supabase,
          config.imageBucket ?? "avatars",
          file,
        );
      } else {
        values[field.name] = String(raw ?? "").trim() || null;
      }
    } else {
      values[field.name] = String(raw ?? "").trim();
    }
  }
  // Folds dotted field names (`social.github`) into nested objects for jsonb
  // columns; a no-op for resources whose fields are all plain columns.
  return nestFieldValues(values);
}

/**
 * Every surface that renders this content.
 *
 * `/licenses` and the project detail pages are included because the sidebar
 * appears there too, and it now renders personal info alongside figures
 * derived from experience rows — so a CV edit is visible on all of them.
 */
function revalidateSite(resourceKey: string) {
  revalidatePath(`/admin/manage/${resourceKey}`);
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/work");
  revalidatePath("/work/[slug]", "page");
  revalidatePath("/licenses");
  // Page-level purge: the sidebar is on every detail page, so purging one slug
  // would leave the rest serving the old copy.
  revalidatePath("/work/[slug]", "page");
}

/**
 * All three mutations return an ActionResult instead of throwing: the caller is
 * a client form that toasts the outcome, and a Postgres message like "null
 * value in column violates not-null constraint" is far more useful in front of
 * the admin than behind an error boundary.
 */
export async function createResourceRow(
  resourceKey: string,
  formData: FormData,
): Promise<ActionResult> {
  const config = getResourceConfig(resourceKey);
  if (!config) return failed("Unknown resource.");

  const supabase = await assertOwner();
  const values = await parseFieldsFromForm(supabase, config, formData);

  const { error } = await supabase.from(config.table).insert(values);
  if (error) return failed(friendly(error));

  revalidateSite(resourceKey);
  return ok(`${singular(config.label)} created`);
}

export async function updateResourceRow(
  resourceKey: string,
  id: string | number,
  formData: FormData,
): Promise<ActionResult> {
  const config = getResourceConfig(resourceKey);
  if (!config) return failed("Unknown resource.");

  const supabase = await assertOwner();
  const values = await parseFieldsFromForm(supabase, config, formData);

  const { data, error } = await supabase
    .from(config.table)
    .update(values)
    .eq(config.idColumn ?? "id", id)
    .select(config.idColumn ?? "id");
  if (error) return failed(friendly(error));
  // RLS refusals and stale ids update zero rows without an error.
  if (!data?.length) return failed("Nothing was saved: the row was not found or you lack permission. Sign in again and retry.");

  revalidateSite(resourceKey);
  return ok(`${singular(config.label)} saved`);
}

export async function deleteResourceRow(
  resourceKey: string,
  id: string,
): Promise<ActionResult> {
  const config = getResourceConfig(resourceKey);
  if (!config) return failed("Unknown resource.");

  const supabase = await assertOwner();
  const { error } = await supabase
    .from(config.table)
    .delete()
    .eq(config.idColumn ?? "id", id);
  if (error) return failed(friendly(error));

  revalidateSite(resourceKey);
  return ok(`${singular(config.label)} deleted`);
}

/** Database messages admins can act on. */
function friendly(error: { code?: string; message: string }): string {
  if (error.code === "23505" && error.message.includes("practice_areas_one_current")) {
    return "Only one practice area can be current. Give the other one an end year first.";
  }
  return error.message;
}

/** "Certifications" -> "Certification", for a message about a single row. */
function singular(label: string) {
  return label.endsWith("s") ? label.slice(0, -1) : label;
}

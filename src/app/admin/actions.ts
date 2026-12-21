"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assertOwner } from "@/lib/auth-guard";
import { setFlash } from "@/lib/flash-server";
import { failed, ok, type ActionResult } from "@/lib/action-result";
import type { ProjectInput } from "@/types/project";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { splitList, WORK_KINDS } from "@/lib/project-kind";
import { z } from "zod";

const MAX_SCREENSHOT_WIDTH = 1920;
const SCREENSHOT_QUALITY = 80;

const projectFactSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Label is required")
    .max(40, "Label must be 40 characters or less"),
  value: z
    .string()
    .trim()
    .min(1, "Value is required")
    .max(120, "Value must be 120 characters or less"),
});

const projectValidationSchema = z
  .object({
    slug: z.string().trim().min(1, "Slug is required"),
    name: z.string().trim().min(1, "Name is required"),
    category: z.string().trim(),
    label: z.string().trim(),
    description: z.string().trim(),
    kind: z.string().trim(),
    status: z.string().trim(),
    tags: z.array(z.string()),
    type: z.string().trim(),
    featured: z.boolean(),
    live_url: z.string().trim(),
    github_url: z.string().trim(),
    problem: z.string().trim(),
    solution: z.string().trim(),
    outcome: z.string().trim(),
    role_title: z.string().trim(),
    duration: z.string().trim(),
    date: z
      .string()
      .trim()
      .min(1, "Date is required")
      .refine(
        (val) => {
          const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val);
          if (!m) return false;
          const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
          return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
        },
        "Enter a real month and year (YYYY-MM)",
      ),
    sector: z.string().trim().max(40, "Sector must be 40 characters or less"),
    service: z.string().trim().max(40, "Service must be 40 characters or less"),
    facts: z.array(projectFactSchema).max(8, "Cannot exceed 8 facts"),
    tech_details: z.array(
      z.object({
        name: z.string(),
        category: z.string().optional(),
      }),
    ),
    screenshots: z.array(z.string()),
    showcase_type: z.string().nullable(),
  })
  .superRefine((data, ctx) => {
    if (WORK_KINDS.includes(data.kind as (typeof WORK_KINDS)[number])) {
      if (!data.sector) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["sector"],
          message: "Sector is required for client, side, and sandbox projects",
        });
      }
      if (!data.service) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["service"],
          message: "Service is required for client, side, and sandbox projects",
        });
      }
    }
  });

function parseListField(value: FormDataEntryValue | null): string[] {
  return splitList(value === null ? null : String(value));
}

function parseFacts(
  value: FormDataEntryValue | null,
): { label: string; value: string }[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(String(value));
    if (Array.isArray(parsed)) {
      return parsed
        .map((item: unknown) => {
          const f = item as Record<string, unknown> | null;
          return {
            label: String(f?.label ?? "").trim(),
            value: String(f?.value ?? "").trim(),
          };
        })
        .filter((item) => item.label.length > 0 || item.value.length > 0);
    }
  } catch {
    // ignore JSON parse error
  }
  return [];
}

function projectInputFromForm(formData: FormData): ProjectInput {
  const rawDate = String(formData.get("date") ?? "").trim();
  let normalizedDate = rawDate;
  if (/^\d{4}-\d{2}$/.test(rawDate)) {
    normalizedDate = `${rawDate}-01`;
  }
  // The schema only accepts a real YYYY-MM-DD, so the year is its first four digits.
  const derivedYear = normalizedDate.slice(0, 4);

  return {
    slug: String(formData.get("slug") ?? "").trim(),
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    label: String(formData.get("label") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    kind: String(formData.get("kind") ?? "client").trim(),
    status: String(formData.get("status") ?? "live").trim(),
    tags: parseListField(formData.get("tags")),
    type: String(formData.get("type") ?? "dev").trim(),
    featured: formData.get("featured") === "on",
    live_url: String(formData.get("live_url") ?? "#").trim(),
    github_url: String(formData.get("github_url") ?? "#").trim(),
    problem: String(formData.get("problem") ?? "").trim(),
    solution: String(formData.get("solution") ?? "").trim(),
    outcome: String(formData.get("outcome") ?? "").trim(),
    role_title: String(formData.get("role_title") ?? "").trim(),
    duration: String(formData.get("duration") ?? "").trim(),
    year: derivedYear,
    date: normalizedDate,
    sector: String(formData.get("sector") ?? "").trim(),
    service: String(formData.get("service") ?? "").trim(),
    facts: parseFacts(formData.get("facts")),
    tech_details: parseListField(formData.get("tech_details")).map((name) => ({
      name,
    })),
    screenshots: parseListField(formData.get("screenshots")),
    showcase_type: String(formData.get("showcase_type") ?? "").trim() || null,
  };
}

/**
 * Purge every surface that renders project data.
 */
function revalidateProjectSurfaces(...slugs: (string | null | undefined)[]) {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/work/[slug]", "page");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/privacy");
  revalidatePath("/licenses");
  // Temporary surfaces while migrating:
  revalidatePath("/cv");
  revalidatePath("/work");
  revalidatePath("/work/[slug]", "page");
  // OG card routes:
  revalidatePath("/opengraph-image");
  revalidatePath("/work/opengraph-image");
  revalidatePath("/notes/opengraph-image");
  revalidatePath("/about/opengraph-image");
  revalidatePath("/contact/opengraph-image");
  revalidatePath("/privacy/opengraph-image");
  revalidatePath("/licenses/opengraph-image");
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/work/${slug}`);
    revalidatePath(`/work/${slug}/opengraph-image`);
    revalidatePath(`/work/${slug}`);
  }
}

/**
 * Asymmetric on purpose.
 */
export async function createProject(
  formData: FormData,
): Promise<ActionResult | never> {
  const supabase = await assertOwner();
  const input = projectInputFromForm(formData);

  const parsed = projectValidationSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    const firstMessage = Object.values(fieldErrors)[0] ?? "Validation failed";
    return failed(firstMessage, fieldErrors);
  }

  const { error } = await supabase.from("projects").insert(input);
  if (error) return failed(error.message);

  revalidateProjectSurfaces(input.slug);
  await setFlash("success", `“${input.name}” created`);
  redirect("/admin");
}

export async function updateProject(
  id: string,
  formData: FormData,
): Promise<ActionResult | never> {
  const supabase = await assertOwner();
  const input = projectInputFromForm(formData);

  const parsed = projectValidationSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    const firstMessage = Object.values(fieldErrors)[0] ?? "Validation failed";
    return failed(firstMessage, fieldErrors);
  }

  // Read the current slug first so a rename purges the path it used to live at.
  const { data: existing } = await supabase
    .from("projects")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").update(input).eq("id", id);
  if (error) return failed(error.message);

  revalidateProjectSurfaces(input.slug, existing?.slug);
  await setFlash("success", `“${input.name}” saved`);
  redirect("/admin");
}

export async function uploadProjectScreenshot(
  formData: FormData,
): Promise<{ url: string } | { error: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "No file provided" };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "Only image files are supported" };
  }

  let supabase: SupabaseClient;
  try {
    supabase = await assertOwner();
  } catch {
    return { error: "Unauthorized" };
  }
  const path = `${crypto.randomUUID()}.webp`;

  let optimized: Buffer;
  try {
    const inputBuffer = Buffer.from(await file.arrayBuffer());
    optimized = await sharp(inputBuffer)
      .rotate()
      .resize({ width: MAX_SCREENSHOT_WIDTH, withoutEnlargement: true })
      .webp({ quality: SCREENSHOT_QUALITY })
      .toBuffer();
  } catch {
    return { error: "Failed to process image" };
  }

  const { error } = await supabase.storage
    .from("project-screenshots")
    .upload(path, optimized, { contentType: "image/webp" });

  if (error) return { error: error.message };

  const { data } = supabase.storage
    .from("project-screenshots")
    .getPublicUrl(path);

  return { url: data.publicUrl };
}

export async function toggleFeatured(
  id: string,
  featured: boolean,
): Promise<ActionResult> {
  const supabase = await assertOwner();
  const { error } = await supabase
    .from("projects")
    .update({ featured })
    .eq("id", id);
  if (error) return failed(error.message);

  revalidateProjectSurfaces();
  return ok(featured ? "Marked as featured" : "Removed from featured");
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const supabase = await assertOwner();

  // Fetch the slug before the row is gone, or its detail path keeps serving
  // a deleted project from the cache.
  const { data: existing } = await supabase
    .from("projects")
    .select("slug, name")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return failed(error.message);

  revalidateProjectSurfaces(existing?.slug);
  return ok(existing?.name ? `“${existing.name}” deleted` : "Project deleted");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

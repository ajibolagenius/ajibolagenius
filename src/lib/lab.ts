import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type LabItem = {
  slug: string;
  title: string;
  summary: string;
  href: string;
  kind: "tool" | "toy" | "experiment";
  status: "live" | "beta";
  cover_url: string | null;
};

const COLS = "slug, title, summary, href, kind, status, cover_url";

export const listLabItems = cache(async (): Promise<LabItem[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("lab_items").select(COLS).order("sort_order");
  if (error) throw new Error(`listLabItems: ${error.message}`);
  return (data ?? []) as LabItem[];
});

export const getLabItem = cache(async (slug: string): Promise<LabItem | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("lab_items").select(COLS).eq("slug", slug).maybeSingle();
  if (error) throw new Error(`getLabItem(${slug}): ${error.message}`);
  return (data as LabItem) ?? null;
});

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Public career history (spec 0002). Replaces employer rows on every public
 * surface: years only, at most one "now" row (DB enforced), no company names.
 */
export type PracticeArea = {
  id: string;
  title: string;
  summary: string;
  start_year: number;
  end_year: number | null;
  tools: string[];
  sort_order: number;
};

export const listPracticeAreas = cache(async (): Promise<PracticeArea[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("practice_areas")
    .select("id, title, summary, start_year, end_year, tools, sort_order")
    .order("sort_order", { ascending: true });
  if (error) console.error("listPracticeAreas", error.message);
  return (data ?? []) as PracticeArea[];
});

/** "2019 – now" or "2016 – 2024". */
export function practiceYears(p: PracticeArea, now = "now"): string {
  return `${p.start_year} – ${p.end_year ?? now}`;
}

/** "7 years experience" from the earliest practice start, or null. */
export function yearsLabel(areas: PracticeArea[], year = new Date().getFullYear()): string | null {
  if (!areas.length) return null;
  const years = year - Math.min(...areas.map((a) => a.start_year));
  return years > 0 ? `${years} years experience` : null;
}

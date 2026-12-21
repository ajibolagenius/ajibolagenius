import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { WORK_KINDS, type ProjectKind } from "@/lib/project-kind";
import { hasSandboxExperiment } from "@/lib/sandbox-experiments";
import type { ProjectFact } from "@/types/project";

/**
 * One read path for every Work list and detail (spec 0001 contract, years only
 * per spec 0002). Numbers come from date asc, name asc over the full set.
 */
export interface WorkItem {
  id: string;
  slug: string;
  name: string;
  kind: string;
  status: string;
  sector: string;
  service: string;
  date: string;
  /** Four digit year from `date`; never a month on public pages. */
  year: string;
  featured: boolean;
  screenshots: string[];
  facts: ProjectFact[];
  duration: string;
  role_title: string;
  number: string;
  cover: string | null;
}

const byDateAsc = (a: WorkItem, b: WorkItem) =>
  a.date.localeCompare(b.date) || a.name.localeCompare(b.name);
const byDateDesc = (a: WorkItem, b: WorkItem) =>
  b.date.localeCompare(a.date) || a.name.localeCompare(b.name);

const loadFullWorkSet = cache(async (): Promise<WorkItem[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, slug, name, kind, status, sector, service, date, featured, screenshots, facts, duration, role_title",
    )
    .in("kind", WORK_KINDS);
  if (error) console.error("listWork: projects query failed:", error.message);

  return (data ?? [])
    .filter((row) => row.kind !== "sandbox" || hasSandboxExperiment(row.slug))
    .map((row) => {
      const screenshots: string[] = Array.isArray(row.screenshots) ? row.screenshots : [];
      const date: string = row.date || "";
      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        kind: row.kind,
        status: row.status,
        sector: row.sector || "",
        service: row.service || "",
        date,
        year: date.slice(0, 4),
        featured: !!row.featured,
        screenshots,
        facts: (Array.isArray(row.facts) ? row.facts : []) as ProjectFact[],
        duration: row.duration || "",
        role_title: row.role_title || "",
        number: "",
        cover: screenshots[0] ?? null,
      };
    })
    .sort(byDateAsc)
    .map((item, i) => ({ ...item, number: String(i + 1).padStart(3, "0") }));
});

/** Date desc, name asc, optionally filtered by kind. */
export async function listWork(opts?: { kinds?: ProjectKind[] }): Promise<WorkItem[]> {
  const all = await loadFullWorkSet();
  const allowed = opts?.kinds?.length ? new Set<string>(opts.kinds) : null;
  return all.filter((w) => !allowed || allowed.has(w.kind)).sort(byDateDesc);
}

export async function getWork(slug: string): Promise<WorkItem | null> {
  return (await loadFullWorkSet()).find((w) => w.slug === slug) ?? null;
}

/** Older (prev) and newer (next) neighbours in date order. */
export async function getWorkNeighbors(slug: string) {
  const all = await loadFullWorkSet();
  const i = all.findIndex((w) => w.slug === slug);
  return {
    prev: i > 0 ? all[i - 1] : null,
    next: i >= 0 && i < all.length - 1 ? all[i + 1] : null,
  };
}

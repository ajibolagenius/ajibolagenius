import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { WorkItem } from "@/lib/work";

/** Bento tile: cover, name, sector and year. The cover morphs into the case study hero. */
export function WorkTile({ work, className = "" }: { work: WorkItem; className?: string }) {
  return (
    <Link
      href={`/work/${work.slug}`}
      className={`group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-q bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill ${className}`}
    >
      {work.cover && (
        <ViewTransition name={`work-${work.slug}`}>
          <Image
            src={work.cover}
            alt={work.name}
            fill
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        </ViewTransition>
      )}
      <span className="relative m-3 self-start rounded-lg bg-bg/90 px-3 py-2 backdrop-blur">
        <span className="block font-medium text-ink">{work.name}</span>
        <span className="block font-mono text-[13px] text-muted">
          {[work.sector, work.year].filter(Boolean).join(" · ")}
        </span>
      </span>
    </Link>
  );
}

/** Spans per tile count (spec 0002 Bento layout). Normal flow fills the grid exactly. */
const SPANS: Record<number, string[]> = {
  4: ["sm:col-span-2 sm:row-span-2", "sm:col-span-2", "", ""],
  5: ["sm:col-span-2 sm:row-span-2", "sm:col-span-2", "", "", "sm:col-span-4"],
  6: ["sm:col-span-2 sm:row-span-2", "sm:col-span-2", "", "", "sm:col-span-2", "sm:col-span-2"],
};

export function BentoGrid({ items }: { items: WorkItem[] }) {
  const spans = SPANS[items.length] ?? [];
  return (
    <div className="grid grid-cols-1 gap-3 sm:auto-rows-[220px] sm:grid-cols-4">
      {items.map((w, i) => (
        <WorkTile key={w.slug} work={w} className={spans[i] ?? ""} />
      ))}
    </div>
  );
}

/** AC-5: featured (cap 6), topped up to 4 with the newest others; the rest is "more work". */
export function splitBento(all: WorkItem[]) {
  const bento = all.filter((w) => w.featured).slice(0, 6);
  for (const w of all) {
    if (bento.length >= 4) break;
    if (!bento.includes(w)) bento.push(w);
  }
  return { bento, rest: all.filter((w) => !bento.includes(w)) };
}

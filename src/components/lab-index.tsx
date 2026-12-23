"use client";

import { useState } from "react";
import Link from "next/link";
import type { LabItem } from "@/lib/lab";
import { track } from "@/lib/analytics";

/** An https href leaves the site; anything else is a route inside it. */
const isExternal = (href: string) => /^https?:\/\//.test(href);
/** Host of an absolute href, or null if it doesn't parse (so one bad row can't break the list). */
const hostOf = (href: string) => {
  try {
    return new URL(href).host;
  } catch {
    return null;
  }
};

const KINDS = ["all", "tool", "toy", "experiment"] as const;

export function LabIndex({ items }: { items: LabItem[] }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("all");
  const present = KINDS.filter((k) => k === "all" || items.some((i) => i.kind === k));
  // Drop rows whose absolute href doesn't parse instead of letting one throw during render.
  const shown = items.filter((i) => (kind === "all" || i.kind === kind) && (!isExternal(i.href) || hostOf(i.href)));

  if (!items.length) return <p className="text-muted">New things are on the way.</p>;

  return (
    <>
      {present.length > 2 && (
        <div role="group" aria-label="Filter" className="mb-6 flex flex-wrap gap-2">
          {present.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kind}
              onClick={() => setKind(k)}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-q border border-line px-4 text-[15px] text-muted hover:border-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
            >
              {k === "all" ? "All" : `${k[0].toUpperCase()}${k.slice(1)}s`}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
        {shown.map((i) => {
          const ext = isExternal(i.href);
          const cls =
            "group flex h-full flex-col gap-3 rounded-q border border-line bg-surface p-5 transition-colors hover:border-muted";
          const body = (
            <>
              <span className="flex justify-between gap-3 text-[13px] text-muted">
                <span>
                  {i.kind}
                  {i.status === "beta" && " · beta"}
                </span>
                <span>{ext ? `${hostOf(i.href)} ↗` : "Opens here"}</span>
              </span>
              <span className="text-[19px] font-semibold tracking-[-0.01em] group-hover:text-accent">
                {i.title}{" "}
                <span aria-hidden="true" className="inline-block transition-transform duration-[var(--dur-1)] group-hover:translate-x-[var(--nudge)] group-hover:-translate-y-[var(--nudge)]">
                  {ext ? "↗" : "→"}
                </span>
              </span>
              <span className="text-[15px] text-muted">{i.summary}</span>
            </>
          );
          const onClick = () => track("lab_item_opened", { slug: i.slug, external: ext });
          return (
            <li key={i.slug}>
              {ext ? (
                <a href={i.href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={cls}>
                  {body}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <Link href={i.href} onClick={onClick} className={cls}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

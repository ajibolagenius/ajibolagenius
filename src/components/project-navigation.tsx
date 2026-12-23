"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { useRouteTransition } from "@/hooks/use-route-transition";
import { track } from "@/lib/analytics";

interface NavProject {
  slug: string;
  name: string;
}

export function ProjectNavigation({
  prev,
  next,
  prefix,
}: {
  prev: NavProject | null;
  next: NavProject | null;
  prefix: string;
}) {
  const navigate = useRouteTransition();
  if (!prev && !next) return null;

  return (
    <nav className="mt-4 grid grid-cols-2 gap-3 print:hidden">
      {prev ? (
        <Link
          href={`${prefix}/${prev.slug}`}
          onClick={(e) => {
            if (
              e.metaKey ||
              e.ctrlKey ||
              e.shiftKey ||
              e.altKey ||
              e.button !== 0
            ) {
              return;
            }
            e.preventDefault();
            track("adjacent_content_opened", {
              direction: "previous",
              slug: prev.slug,
              prefix,
            });
            navigate(`${prefix}/${prev.slug}`);
          }}
          className="group flex min-w-0 flex-col gap-1 rounded-q border border-line p-4 text-left transition-colors hover:border-muted"
        >
          <span className="flex items-center gap-1 text-[13px] text-muted">
            <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-[var(--nudge)]" />
            Previous
          </span>
          <span className="truncate text-[15px] font-medium transition-colors group-hover:text-accent">
            {prev.name}
          </span>
        </Link>
      ) : (
        <span />
      )}

      {next ? (
        <Link
          href={`${prefix}/${next.slug}`}
          onClick={(e) => {
            if (
              e.metaKey ||
              e.ctrlKey ||
              e.shiftKey ||
              e.altKey ||
              e.button !== 0
            ) {
              return;
            }
            e.preventDefault();
            track("adjacent_content_opened", {
              direction: "next",
              slug: next.slug,
              prefix,
            });
            navigate(`${prefix}/${next.slug}`);
          }}
          className="group flex min-w-0 flex-col gap-1 rounded-q border border-line p-4 text-right transition-colors hover:border-muted"
        >
          <span className="flex items-center justify-end gap-1 text-[13px] text-muted">
            Next
            <ArrowRight size={12} className="transition-transform group-hover:translate-x-[var(--nudge)]" />
          </span>
          <span className="truncate text-[15px] font-medium transition-colors group-hover:text-accent">
            {next.name}
          </span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

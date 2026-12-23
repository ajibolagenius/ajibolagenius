"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { useRouteTransition } from "@/hooks/use-route-transition";
import type { Note } from "@/types/note";
import { track } from "@/lib/analytics";

export function NoteCard({
  note,
  compact = false,
}: {
  note: Note;
  compact?: boolean;
}) {
  const navigate = useRouteTransition();
  const href = `/notes/${note.slug}`;

  return (
    <Link
      href={href}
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
        track("note_opened", {
          note_slug: note.slug,
          note_category: note.category ?? null,
          card_variant: compact ? "compact" : "standard",
        });
        navigate(href);
      }}
      style={{ viewTransitionName: `note-${note.slug}` } as CSSProperties}
      className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[110px_minmax(0,1fr)_auto]"
    >
      <span className="text-[14px] text-muted">{note.date}</span>
      <span className="col-span-2 row-start-2 flex flex-col gap-1 sm:col-span-1 sm:row-start-auto">
        <span className="text-[19px] font-semibold tracking-[-0.01em] transition-colors duration-[var(--dur-2)] group-hover:text-accent">
          {note.title}
        </span>
        {!compact && note.excerpt && (
          <span className="line-clamp-2 text-[15px] text-muted">{note.excerpt}</span>
        )}
      </span>
      <span className="col-start-2 row-start-1 inline-flex items-start gap-1.5 text-[14px] text-muted sm:col-start-auto">
        {[note.category, note.read_time].filter(Boolean).join(" · ")}
        <ArrowUpRight
          size={14}
          aria-hidden="true"
          className="mt-[3px] transition-transform duration-[var(--dur-1)] group-hover:translate-x-[var(--nudge)] group-hover:-translate-y-[var(--nudge)]"
        />
      </span>
    </Link>
  );
}

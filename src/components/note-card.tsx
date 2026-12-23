"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { useRouteTransition } from "@/hooks/use-route-transition";
import type { Note } from "@/types/note";
import { track } from "@/lib/analytics";
import { formatNoteDate } from "@/lib/note-date";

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
      className="group flex flex-col gap-1.5 border-b border-line py-5 sm:grid sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8"
    >
      <span className="flex gap-1 text-[14px] text-muted sm:flex-col sm:gap-0.5">
        {note.date && <time dateTime={note.date} className="whitespace-nowrap">{formatNoteDate(note.date)}</time>}
        {note.read_time && <span className="whitespace-nowrap before:content-['·_'] sm:before:content-none">{note.read_time}</span>}
      </span>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="flex items-start justify-between gap-4">
          <span className="text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-balance transition-colors duration-[var(--dur-2)] group-hover:text-accent sm:text-[19px]">
            {note.title}
          </span>
          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className="mt-1 shrink-0 text-muted transition-transform duration-[var(--dur-1)] group-hover:translate-x-[var(--nudge)] group-hover:-translate-y-[var(--nudge)]"
          />
        </span>
        {!compact && note.excerpt && (
          <span className="line-clamp-2 max-w-[72ch] text-[15px] leading-[1.5] text-muted">{note.excerpt}</span>
        )}
        {note.category && <span className="text-[13px] text-muted">{note.category}</span>}
      </span>
    </Link>
  );
}

"use client";

import { useMemo, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { NoteCard } from "@/components/note-card";
import type { Note } from "@/types/note";

export function NotesList({ initialNotes }: { initialNotes: Note[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const cats = new Set<string>();
    initialNotes.forEach((n) => {
      if (n.category) cats.add(n.category);
    });
    return Array.from(cats);
  }, [initialNotes]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialNotes.filter((note) => {
      const matchesCat =
        selectedCategory === "all" ||
        note.category.toLowerCase() === selectedCategory.toLowerCase();

      if (!matchesCat) return false;
      if (!q) return true;

      const titleMatch = note.title.toLowerCase().includes(q);
      const excerptMatch = note.excerpt?.toLowerCase().includes(q);
      const tagMatch = note.tags?.some((t) => t.toLowerCase().includes(q));

      return titleMatch || excerptMatch || tagMatch;
    });
  }, [initialNotes, query, selectedCategory]);

  return (
    <div className="flex flex-col gap-6">
      {/* Controls: Search and category filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`inline-flex min-h-9 cursor-pointer items-center rounded-q border px-3 text-[14px] transition-colors ${
              selectedCategory === "all"
                ? "border-ink bg-ink text-bg"
                : "border-line text-muted hover:border-muted hover:text-ink"
            }`}
          >
            All ({initialNotes.length})
          </button>
          {categories.map((cat) => {
            const count = initialNotes.filter(
              (n) => n.category.toLowerCase() === cat.toLowerCase(),
            ).length;
            const isSelected =
              selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex min-h-9 cursor-pointer items-center rounded-q border px-3 text-[14px] transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-bg"
                    : "border-line text-muted hover:border-muted hover:text-ink"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <MagnifyingGlass
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes and tags"
            aria-label="Search notes"
            className="min-h-11 w-full rounded-q border border-line bg-bg pr-10 pl-9 text-[16px] transition-colors focus:border-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center text-muted hover:text-ink"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Results grid */}
      {filteredNotes.length > 0 ? (
        <div className="border-t border-line">
          {filteredNotes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start border-t border-line py-12">
          <p className="text-[19px] font-semibold">No notes match.</p>
          <p className="mt-1 text-[15px] text-muted">
            Try another word or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-q border border-line bg-surface px-4 text-[15px] hover:border-muted"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}

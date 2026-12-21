"use client";

import {
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import type { Project, ProjectFact } from "@/types/project";
import type { ProjectFieldOptions } from "@/lib/project-options";
import type { ActionResult } from "@/lib/action-result";
import { toast } from "@/lib/toast";
import { TagInput } from "@/components/admin/tag-input";
import { ScreenshotsInput } from "@/components/admin/screenshots-input";
import { splitList, WORK_KINDS } from "@/lib/project-kind";

type Draft = Record<string, string>;

let draftCacheKey: string | undefined;
let draftCacheRaw: string | null | undefined;
let draftCacheValue: Draft | null = null;

function getDraftSnapshot(draftKey: string | undefined, project?: Project) {
  if (!draftKey || project) return null;
  try {
    const raw = window.localStorage.getItem(draftKey);
    if (draftCacheKey === draftKey && draftCacheRaw === raw) {
      return draftCacheValue;
    }
    draftCacheKey = draftKey;
    draftCacheRaw = raw;
    draftCacheValue = raw ? (JSON.parse(raw) as Draft) : null;
    return draftCacheValue;
  } catch {
    draftCacheKey = draftKey;
    draftCacheRaw = undefined;
    draftCacheValue = null;
    return null;
  }
}

function subscribeDraft() {
  return () => {};
}

function draftField(draft: Draft | undefined, name: string, fallback?: string) {
  return draft?.[name] ?? fallback;
}

function draftList(draft: Draft | undefined, name: string, fallback?: string[]) {
  if (!draft || draft[name] === undefined) return fallback;
  return splitList(draft[name]);
}

const inputClass =
  "rounded-md border border-line px-3 py-2 text-sm outline-none focus:border-accent-fill";
const labelClass = "flex flex-col gap-1 text-sm font-medium";

function Datalist({ id, options }: { id: string; options: string[] }) {
  if (options.length === 0) return null;
  return (
    <datalist id={id}>
      {options.map((o) => (
        <option key={o} value={o} />
      ))}
    </datalist>
  );
}

function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return <span className="text-xs text-accent mt-0.5">{error}</span>;
}

export function ProjectForm({
  project,
  action,
  options,
  draftKey,
}: {
  project?: Project;
  /**
   * Resolves to an ActionResult on failure and never resolves on success —
   * createProject / updateProject redirect once the write lands.
   */
  action: (formData: FormData) => Promise<ActionResult | void>;
  options: ProjectFieldOptions;
  draftKey?: string;
}) {
  const draft =
    useSyncExternalStore(
      subscribeDraft,
      () => getDraftSnapshot(draftKey, project),
      () => null,
    ) ?? undefined;
  const resolvedKind =
    draftField(draft, "kind", project?.kind ?? "client") ?? "client";
  const draftToken = draft ? "draft" : "empty";
  const initialFacts: ProjectFact[] = (() => {
    if (draft?.facts) {
      try {
        const parsed = JSON.parse(draft.facts);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return project?.facts ?? [];
  })();
  const [facts, setFacts] = useState<ProjectFact[]>(initialFacts);
  const [kind, setKind] = useState(resolvedKind);
  const [kindToken, setKindToken] = useState(draftToken);
  if (kindToken !== draftToken) {
    setKindToken(draftToken);
    setKind(resolvedKind);
    setFacts(initialFacts);
  }
  const formRef = useRef<HTMLFormElement>(null);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isSandbox = kind === "sandbox";
  const [pending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


  const clearError = (name: string) =>
    setFieldErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });

  const saveDraft = (factsOverride?: ProjectFact[]) => {
    if (!draftKey || project || !formRef.current) return;
    const data = Object.fromEntries(new FormData(formRef.current).entries()) as Draft;
    if (factsOverride) data.facts = JSON.stringify(factsOverride);
    window.localStorage.setItem(draftKey, JSON.stringify(data));
  };

  // Fact edits change a hidden input, which fires no change event: save here.
  const updateFacts = (next: ProjectFact[]) => {
    updateFacts(next);
    clearError("facts");
    saveDraft(next);
  };

  const handleFormChange = (event: FormEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name;
    if (name) clearError(name);
    if (!draftKey || project) return;
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => saveDraft(), 400);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Submitted by hand rather than through the form's `action` prop, which
    // discards the return value — the failure message is the whole point.
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    // Cleared up front because a successful write ends in a redirect: this
    // callback never resumes, so there is no "after success" in which to do it.
    if (draftKey) window.localStorage.removeItem(draftKey);

    const restoreDraft = () => {
      if (!draftKey || project) return;
      window.localStorage.setItem(
        draftKey,
        JSON.stringify(Object.fromEntries(formData.entries())),
      );
    };

    startTransition(async () => {
      try {
        setFieldErrors({});
        const result = await action(formData);
        // A result that resolves at all is a failure — success redirects.
        if (result && !result.ok) {
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors);
            const firstKey = Object.keys(result.fieldErrors)[0];
            const el = formRef.current?.elements.namedItem(firstKey) as
              | HTMLElement
              | null;
            if (el && typeof el.focus === "function") {
              el.focus();
            }
          }
          toast.error(
            project ? "Couldn't save project" : "Couldn't create project",
            { description: result.message },
          );
          restoreDraft();
        }
      } catch {
        toast.error("Couldn't reach the server", {
          description: "Your changes are still in the form. Try again.",
        });
        restoreDraft();
      }
    });
  };

  return (
    <form
      key={draft ? "draft" : "empty"}
      ref={formRef}
      onChange={handleFormChange}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <label className={labelClass}>
          Name
          <input
            name="name"
            required
            defaultValue={draftField(draft, "name", project?.name)}
            className={inputClass}
          />
          <FieldError error={fieldErrors.name} />
        </label>
        <label className={labelClass}>
          Slug
          <input
            name="slug"
            required
            defaultValue={draftField(draft, "slug", project?.slug)}
            className={inputClass}
          />
          <FieldError error={fieldErrors.slug} />
        </label>
        <label className={labelClass}>
          Kind
          <select
            name="kind"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className={inputClass}
          >
            <option value="client">Client work</option>
            <option value="side">Side project</option>
            <option value="sandbox">Sandbox</option>
          </select>
          <FieldError error={fieldErrors.kind} />
        </label>
        <label className={labelClass}>
          Status
          <select
            name="status"
            defaultValue={draftField(draft, "status", project?.status ?? "live")}
            className={inputClass}
          >
            <option value="live">Live</option>
            <option value="in-progress">In progress</option>
            <option value="archived">Archived</option>
          </select>
          <FieldError error={fieldErrors.status} />
        </label>
        <label className={labelClass}>
          Date (Month / Year)
          <input
            type="month"
            name="date"
            required
            defaultValue={draftField(
              draft,
              "date",
              project?.date ? project.date.slice(0, 7) : undefined,
            )}
            className={inputClass}
          />
          <FieldError error={fieldErrors.date} />
        </label>
        <label className={labelClass}>
          Sector
          <input
            name="sector"
            required={WORK_KINDS.includes(kind as (typeof WORK_KINDS)[number])}
            maxLength={40}
            defaultValue={draftField(draft, "sector", project?.sector)}
            className={inputClass}
            placeholder="e.g. Fintech, Mobility"
          />
          <FieldError error={fieldErrors.sector} />
        </label>
        <label className={labelClass}>
          Service
          <input
            name="service"
            required={WORK_KINDS.includes(kind as (typeof WORK_KINDS)[number])}
            maxLength={40}
            defaultValue={draftField(draft, "service", project?.service)}
            className={inputClass}
            placeholder="e.g. Full Stack, Design System"
          />
          <FieldError error={fieldErrors.service} />
        </label>
        {isSandbox ? (
          <p className="col-span-2 text-xs text-neutral-500">
            Sandbox toys are code-registered by slug (see{" "}
            <code className="rounded bg-neutral-100 px-1">
              sandbox-experiments.ts
            </code>
            ). Showcase Type is unused here.
            <input type="hidden" name="showcase_type" value="" />
          </p>
        ) : (
          <label className={labelClass}>
            Showcase Type
            <select
              name="showcase_type"
              defaultValue={draftField(draft, "showcase_type", project?.showcase_type ?? "")}
              className={inputClass}
            >
              <option value="">None (No Showcase)</option>
              <option value="audio">Audio Briefing Player (Narvo)</option>
              <option value="api">API Console Playground (Narvo Platform)</option>
              <option value="duel">Sphinx ML Duel Simulator (Heka)</option>
              <option value="mood">Anonymous Mood Sandbox (Rant)</option>
              <option value="bookmark">Bookmark Manager Simulator (mark_me)</option>
            </select>
            <FieldError error={fieldErrors.showcase_type} />
          </label>
        )}
        <label className={labelClass}>
          Label
          <input
            name="label"
            defaultValue={draftField(draft, "label", project?.label)}
            list="label-options"
            className={inputClass}
          />
          <Datalist id="label-options" options={options.labels} />
          <FieldError error={fieldErrors.label} />
        </label>
        <label className={labelClass}>
          Type
          <input
            name="type"
            defaultValue={draftField(draft, "type", project?.type ?? "dev")}
            list="type-options"
            className={inputClass}
          />
          <Datalist id="type-options" options={options.types} />
          <FieldError error={fieldErrors.type} />
        </label>
        <label className={labelClass}>
          Role
          <input
            name="role_title"
            defaultValue={draftField(draft, "role_title", project?.role_title)}
            list="role-options"
            className={inputClass}
          />
          <Datalist id="role-options" options={options.roles} />
          <FieldError error={fieldErrors.role_title} />
        </label>
        <label className={labelClass}>
          Duration
          <input
            name="duration"
            defaultValue={draftField(draft, "duration", project?.duration)}
            list="duration-options"
            className={inputClass}
          />
          <Datalist id="duration-options" options={options.durations} />
          <FieldError error={fieldErrors.duration} />
        </label>
        <label className={labelClass}>
          Live URL
          <input
            name="live_url"
            defaultValue={draftField(draft, "live_url", project?.live_url ?? "#")}
            className={inputClass}
          />
          <FieldError error={fieldErrors.live_url} />
        </label>
        <label className={labelClass}>
          GitHub URL
          <input
            name="github_url"
            defaultValue={draftField(draft, "github_url", project?.github_url ?? "#")}
            className={inputClass}
          />
          <FieldError error={fieldErrors.github_url} />
        </label>
      </div>

      <div className="flex flex-col gap-2 rounded-md border border-neutral-200 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Case study facts (max 8)</span>
          <button
            type="button"
            disabled={facts.length >= 8}
            onClick={() => {
              if (facts.length < 8) {
                updateFacts([...facts, { label: "", value: "" }]);
              }
            }}
            className="text-xs font-medium text-accent hover:underline disabled:opacity-40"
          >
            + Add fact
          </button>
        </div>
        <FieldError error={fieldErrors.facts} />
        <input type="hidden" name="facts" value={JSON.stringify(facts)} />
        {facts.length === 0 ? (
          <p className="text-xs text-neutral-500">No facts added yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {facts.map((fact, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Platform)"
                  maxLength={40}
                  value={fact.label}
                  onChange={(e) => {
                    const next = [...facts];
                    next[index] = { ...next[index], label: e.target.value };
                    updateFacts(next);
                  }}
                  className={`w-1/3 ${inputClass}`}
                />
                <input
                  type="text"
                  placeholder="Value (e.g. iOS & Web)"
                  maxLength={120}
                  value={fact.value}
                  onChange={(e) => {
                    const next = [...facts];
                    next[index] = { ...next[index], value: e.target.value };
                    updateFacts(next);
                  }}
                  className={`flex-1 ${inputClass}`}
                />
                <button
                  type="button"
                  title="Move up"
                  disabled={index === 0}
                  onClick={() => {
                    if (index > 0) {
                      const next = [...facts];
                      const temp = next[index - 1];
                      next[index - 1] = next[index];
                      next[index] = temp;
                      updateFacts(next);
                    }
                  }}
                  className="px-2 py-1 text-xs border rounded hover:bg-surface disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  title="Move down"
                  disabled={index === facts.length - 1}
                  onClick={() => {
                    if (index < facts.length - 1) {
                      const next = [...facts];
                      const temp = next[index + 1];
                      next[index + 1] = next[index];
                      next[index] = temp;
                      updateFacts(next);
                    }
                  }}
                  className="px-2 py-1 text-xs border rounded hover:bg-surface disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  title="Remove fact"
                  onClick={() => {
                    updateFacts(facts.filter((_, i) => i !== index));
                  }}
                  className="px-2.5 py-1 text-xs text-red-500 border rounded hover:bg-red-50"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <label className={labelClass}>
        Category (comma separated)
        <TagInput
          name="category"
          defaultValue={
            draftList(
              draft,
              "category",
              splitList(project?.category),
            )
          }
          placeholder="e.g. E-commerce, Marketplace"
          suggestions={options.categories}
        />
        <FieldError error={fieldErrors.category} />
      </label>

      <label className={labelClass}>
        Description
        <textarea
          name="description"
          rows={2}
          defaultValue={draftField(draft, "description", project?.description)}
          className={inputClass}
        />
        <FieldError error={fieldErrors.description} />
      </label>

      <label className={labelClass}>
        Problem
        <textarea
          name="problem"
          rows={3}
          defaultValue={draftField(draft, "problem", project?.problem)}
          className={inputClass}
        />
        <FieldError error={fieldErrors.problem} />
      </label>

      <label className={labelClass}>
        Solution
        <textarea
          name="solution"
          rows={3}
          defaultValue={draftField(draft, "solution", project?.solution)}
          className={inputClass}
        />
        <FieldError error={fieldErrors.solution} />
      </label>

      <label className={labelClass}>
        Outcome (verified result, shown as the case study&apos;s Result)
        <textarea
          name="outcome"
          rows={2}
          defaultValue={draftField(draft, "outcome", project?.outcome)}
          className={inputClass}
        />
        <FieldError error={fieldErrors.outcome} />
      </label>

      <label className={labelClass}>
        Tags (comma separated)
        <TagInput
          name="tags"
          defaultValue={draftList(draft, "tags", project?.tags)}
          placeholder="e.g. Next.js, Supabase"
        />
        <FieldError error={fieldErrors.tags} />
      </label>

      <label className={labelClass}>
        Tech stack (comma separated)
        <TagInput
          name="tech_details"
          defaultValue={draftList(
            draft,
            "tech_details",
            project?.tech_details?.map((t) => t.name),
          )}
          placeholder="e.g. React, Node.js"
        />
        <FieldError error={fieldErrors.tech_details} />
      </label>

      <label className={labelClass}>
        Screenshots
        <ScreenshotsInput
          name="screenshots"
          defaultValue={draftList(draft, "screenshots", project?.screenshots)}
        />
        <FieldError error={fieldErrors.screenshots} />
      </label>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={
            draft ? draft.featured === "on" : project?.featured
          }
        />
        Featured
      </label>

      {draft && (
        <p className="text-xs text-neutral-500">
          Restored from your last unsaved draft.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending || undefined}
        className="mt-2 self-start rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-progress disabled:opacity-60"
      >
        {pending
          ? "Saving…"
          : project
            ? "Save changes"
            : "Create project"}
      </button>
    </form>
  );
}

import { practiceYears, type PracticeArea } from "@/lib/practice";
import { T } from "./t";

/** Practice areas: years only, at most one "now" (spec 0002 AC-7). */
export function PracticeRows({ items, full = false }: { items: PracticeArea[]; full?: boolean }) {
  return (
    <ul className="border-t border-line">
      {items.map((p) => (
        <li key={p.id} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]">
          <span className="font-medium">{p.title}</span>
          {full ? <span className="text-muted">{p.summary}</span> : <span className="hidden sm:block" />}
          <span className="font-mono text-[13px] text-muted sm:order-none">
            {p.end_year === null ? (
              <>
                {p.start_year} – <T k="now" />
              </>
            ) : (
              practiceYears(p)
            )}
          </span>
          {full && p.tools.length > 0 && (
            <span className="font-mono text-[13px] text-muted sm:col-span-3">{p.tools.join(" · ")}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

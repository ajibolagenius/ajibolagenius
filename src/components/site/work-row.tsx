import Link from "next/link";
import type { WorkItem } from "@/lib/work";

export function WorkRows({ items }: { items: WorkItem[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((w) => (
        <li key={w.slug} className="border-b border-line">
          <Link
            href={`/work/${w.slug}`}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-4 hover:text-accent sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <span className="font-medium">{w.name}</span>
            <span className="hidden text-muted sm:block">{w.sector}</span>
            <span className="hidden text-muted sm:block">{w.service}</span>
            <span className="font-mono text-[13px] text-muted">{w.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

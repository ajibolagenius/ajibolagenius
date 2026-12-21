import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { listWork } from "@/lib/work";
import { PROJECT_KINDS, kindForParam } from "@/lib/project-kind";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Selected work",
  description: "Web, mobile and API projects by Ajibola Akelebe.",
  alternates: { canonical: "/work" },
};

export default async function WorkIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const kind = kindForParam((await searchParams).type);
  const work = await listWork(kind ? { kinds: [kind] } : undefined);
  const filters = [
    { href: "/work", label: "All", active: !kind },
    ...Object.entries(PROJECT_KINDS).map(([k, m]) => ({
      href: m.listHref,
      label: m.plural,
      active: kind === k,
    })),
  ];

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-10">
        <h1 className="mb-6 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">
          Selected work
        </h1>
        <nav aria-label="Filter by kind" className="mb-8 flex flex-wrap gap-2 font-mono text-[13px]">
          {filters.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              aria-current={f.active ? "page" : undefined}
              className="rounded-full border border-line px-3 py-1.5 text-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:text-ink"
            >
              {f.label}
            </Link>
          ))}
        </nav>
        {work.length === 0 ? (
          <p className="text-muted">Nothing here yet.</p>
        ) : (
          <ul className="border-t border-line">
            {work.map((w) => (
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
        )}
      </main>
      <SiteFooter />
    </>
  );
}

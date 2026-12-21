import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { getCaseStudy, getWork, getWorkNeighbors } from "@/lib/work";
import { ViewTransition } from "react";
import { T } from "@/components/site/t";
import { ZoraArchitectureShowcase, AfroGraphArchitectureShowcase } from "@/components/architecture-visualizer";
import { getSandboxExperiment } from "@/lib/sandbox-experiments";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWork((await params).slug);
  if (!work) return { title: "Not found" };
  const cs = await getCaseStudy(work.slug);
  return { title: work.name, description: cs.summary || undefined, alternates: { canonical: `/work/${work.slug}` } };
}

/** One case study template (spec 0002 AC-12). Empty sections are skipped. */
export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) notFound();
  const [{ prev, next }, cs] = await Promise.all([getWorkNeighbors(slug), getCaseStudy(slug)]);
  const sections = [
    ["problem", cs.problem],
    ["role", work.role_title],
    ["keyDecisions", cs.decisions],
    ["outcome", cs.outcome],
  ] as const;
  const Experiment = work.kind === "sandbox" ? getSandboxExperiment(slug)?.component : null;
  const meta = [work.year, work.sector, work.service].filter(Boolean).join(" · ");

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-10">
        <h1 className="mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">
          {work.name}
        </h1>
        {cs.summary && <p className="mt-4 max-w-[60ch] text-[19px] leading-[1.5] text-muted">{cs.summary}</p>}
        {meta && <p className="mb-8 mt-3 font-mono text-[13px] text-muted">{meta}</p>}
        {Experiment ? (
          <Experiment />
        ) : (
          work.cover && (
            <ViewTransition name={`work-${work.slug}`}>
            <Image
              src={work.cover}
              alt={work.name}
              width={1600}
              height={1000}
              priority
              className="aspect-[16/10] w-full rounded-q bg-surface object-cover"
            />
            </ViewTransition>
          )
        )}
        {cs.showcase === "zora-architecture" && <ZoraArchitectureShowcase />}
        {cs.showcase === "afrograph-architecture" && <AfroGraphArchitectureShowcase />}

        <div className="mt-12 grid max-w-[72ch] gap-10">
          {sections.map(([k, v]) =>
            v ? (
              <section key={k}>
                <h2 className="mb-3 font-mono text-[13px] uppercase tracking-[0.08em] text-muted"><T k={k} /></h2>
                <p className="whitespace-pre-line text-[17px] leading-[1.65]">{v}</p>
              </section>
            ) : null,
          )}
          {cs.tools.length > 0 && (
            <section>
              <h2 className="mb-3 font-mono text-[13px] uppercase tracking-[0.08em] text-muted"><T k="tools" /></h2>
              <p className="text-[17px]">{cs.tools.join(", ")}</p>
            </section>
          )}
          {(cs.liveUrl || cs.githubUrl) && (
            <section>
              <h2 className="mb-3 font-mono text-[13px] uppercase tracking-[0.08em] text-muted"><T k="links" /></h2>
              <p className="flex gap-6">
                {cs.liveUrl && <a href={cs.liveUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent"><T k="visitSite" /> ↗</a>}
                {cs.githubUrl && <a href={cs.githubUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent"><T k="source" /> ↗</a>}
              </p>
            </section>
          )}
        </div>

        {work.screenshots.length > 1 && (
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {work.screenshots.slice(1).map((src, i) => (
              <Image key={src} src={src} alt={`${work.name}, screen ${i + 2}`} width={1200} height={750} className="aspect-[16/10] w-full rounded-q bg-surface object-cover" />
            ))}
          </div>
        )}

        <nav aria-label="More work" className="mt-12 flex justify-between gap-6 border-t border-line pt-6">
          {prev ? <Link href={`/work/${prev.slug}`} className="hover:text-accent">← <T k="previous" />: {prev.name}</Link> : <span />}
          {next && <Link href={`/work/${next.slug}`} className="text-right hover:text-accent"><T k="next" />: {next.name} →</Link>}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}

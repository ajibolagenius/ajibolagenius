import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { getWork, getWorkNeighbors } from "@/lib/work";
import { getSandboxExperiment } from "@/lib/sandbox-experiments";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWork((await params).slug);
  if (!work) return { title: "Not found" };
  return { title: work.name, alternates: { canonical: `/work/${work.slug}` } };
}

/** Tracer version (spec 0002 step 5); the full case study lands in step 7. */
export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) notFound();
  const { prev, next } = await getWorkNeighbors(slug);
  const Experiment = work.kind === "sandbox" ? getSandboxExperiment(slug)?.component : null;
  const meta = [work.year, work.sector, work.service].filter(Boolean).join(" · ");

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-10">
        <h1 className="mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">
          {work.name}
        </h1>
        {meta && <p className="mb-8 mt-3 font-mono text-[13px] text-muted">{meta}</p>}
        {Experiment ? (
          <Experiment />
        ) : (
          work.cover && (
            <Image
              src={work.cover}
              alt={work.name}
              width={1600}
              height={1000}
              priority
              className="aspect-[16/10] w-full rounded-q bg-surface object-cover"
            />
          )
        )}
        <nav aria-label="More work" className="mt-12 flex justify-between gap-6 border-t border-line pt-6">
          {prev ? <Link href={`/work/${prev.slug}`} className="hover:text-accent">← {prev.name}</Link> : <span />}
          {next && <Link href={`/work/${next.slug}`} className="text-right hover:text-accent">{next.name} →</Link>}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}

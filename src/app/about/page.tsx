import Link from "next/link";
import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import { listPracticeAreas } from "@/lib/practice";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusLine } from "@/components/site/status-line";
import { PracticeRows } from "@/components/site/practice-rows";
import { T } from "@/components/site/t";

export const revalidate = 60;
export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

/** About (spec 0002 AC-7, AC-10): bio, practice areas by skill, years only. No employers. */
export default async function AboutPage() {
  const [{ personalInfo: info }, practice] = await Promise.all([getCvData(), listPracticeAreas()]);
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-6 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">About</h1>
        {info?.description && <p className="mb-6 max-w-[60ch] whitespace-pre-line text-[19px] leading-[1.6]">{info.description}</p>}
        <StatusLine status={info?.availability_status} />
        {practice.length > 0 && (
          <section aria-labelledby="practice-h" className="mt-14">
            <h2 id="practice-h" className="mb-5 text-[clamp(22px,2.4vw,28px)] font-semibold tracking-[-0.02em]"><T k="practice" /></h2>
            <PracticeRows items={practice} full />
          </section>
        )}
        <p className="mt-12">
          <Link href="/contact?reason=cv" className="rounded-full bg-ink px-5 py-3 font-medium text-bg hover:bg-accent"><T k="requestCv" /></Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

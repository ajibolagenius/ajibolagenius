import Link from "next/link";
import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import { getFeaturedNotes, getNotes } from "@/lib/notes";
import { listLabItems } from "@/lib/lab";
import { HolidayBand } from "@/components/holiday";
import { listWork } from "@/lib/work";
import { listPracticeAreas } from "@/lib/practice";
import { siteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/json-ld";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusLine } from "@/components/site/status-line";
import { BentoGrid, splitBento } from "@/components/site/work-tile";
import { WorkRows } from "@/components/site/work-row";
import { PracticeRows } from "@/components/site/practice-rows";
import { T } from "@/components/site/t";
import { WeightHeadline } from "@/components/site/weight-headline";

export const revalidate = 60;

/**
 * Twitter's `creator` wants a handle, but the DB stores a profile URL (it has
 * to — the sidebar and footer render it as a link). Returns undefined rather
 * than a guess if the URL isn't shaped like a profile.
 */
function twitterHandle(url?: string | null): string | undefined {
  if (!url) return undefined;
  const match = url.match(/(?:twitter|x)\.com\/@?([A-Za-z0-9_]{1,15})\/?$/i);
  return match ? `@${match[1]}` : undefined;
}

/**
 * The homepage previously had no metadata of its own, so it inherited the
 * layout's static "Software engineer portfolio and case studies." — a string
 * that named neither the person nor what he does, on the one page most likely
 * to be shared. Everything here comes from `personal_info`, which is now fully
 * editable in the admin console, so the description follows the site instead of
 * drifting from it.
 *
 * `getCvData` is cached per request, so this costs no extra queries.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { personalInfo: info } = await getCvData();
  if (!info) return {};

  // `absolute` because the layout's "%s — Ajibola" template would otherwise
  // append his name to a title that already leads with it.
  const title = info.role ? `${info.name} — ${info.role}` : info.name;
  const description =
    info.description ||
    [info.tagline, info.tagline_suffix].filter(Boolean).join(" ");

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: "/",
      // A personal homepage, not a generic site — this is what tells a crawler
      // the page is about a person.
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: twitterHandle(info.social?.twitter),
    },
  };
}

const h2 = "mb-5 text-[clamp(22px,2.4vw,28px)] font-semibold leading-[1.15] tracking-[-0.02em]";

/**
 * Quiet index home (spec 0002 AC-4): hero, bento, more work, practice, notes
 * (only when published), contact strip. Nothing else.
 */
export default async function HomePage() {
  const [{ personalInfo: info }, work, practice, notes, allNotes, lab] = await Promise.all([
    getCvData(),
    listWork(),
    listPracticeAreas(),
    getFeaturedNotes(3),
    getNotes(),
    listLabItems(),
  ]);
  // Holiday recap gifts: real counts only, each opening its index.
  const gifts = [
    { label: "Case studies", value: String(work.length), href: "/work" },
    { label: "Notes", value: String(allNotes.length), href: "/notes" },
    { label: "Lab", value: String(lab.length), href: "/lab" },
  ].filter((g) => g.value !== "0");
  const { bento, rest } = splitBento(work);

  return (
    <>
      {info && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: info.name,
            jobTitle: info.role || undefined,
            url: siteUrl,
            sameAs: Object.values(info.social ?? {}).filter(Boolean),
          }}
        />
      )}
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <section className="pb-14 pt-10 sm:pb-20 sm:pt-16">
          <WeightHeadline
            text={info?.tagline || info?.name || ""}
            className="mb-6 max-w-[18ch] text-[clamp(40px,7vw,88px)] font-semibold leading-none tracking-[-0.03em] text-balance"
          />
          <StatusLine status={info?.availability_status} />
        </section>

        <HolidayBand gifts={gifts} />

        {bento.length > 0 && (
          <section aria-labelledby="work-h" className="pb-14">
            <h2 id="work-h" className="sr-only"><T k="selectedWork" /></h2>
            <BentoGrid items={bento} />
          </section>
        )}

        {rest.length > 0 && (
          <section aria-labelledby="more-h" className="pb-14">
            <h2 id="more-h" className={h2}><T k="moreWork" /></h2>
            <WorkRows items={rest} />
          </section>
        )}

        {practice.length > 0 && (
          <section aria-labelledby="practice-h" className="pb-14">
            <h2 id="practice-h" className={h2}>
              <Link href="/about" className="hover:text-accent"><T k="practice" /> →</Link>
            </h2>
            <PracticeRows items={practice} />
          </section>
        )}

        {notes.length > 0 && (
          <section aria-labelledby="notes-h" className="pb-14">
            <h2 id="notes-h" className={h2}><T k="latestNotes" /></h2>
            <ul className="border-t border-line">
              {notes.map((n) => (
                <li key={n.slug} className="border-b border-line">
                  <Link href={`/notes/${n.slug}`} className="flex justify-between gap-6 py-4 hover:text-accent">
                    <span className="font-medium">{n.title}</span>
                    <span className="shrink-0 font-mono text-[13px] text-muted">{n.date?.slice(0, 4)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-q bg-surface px-6 py-8">
          <p className="text-[clamp(22px,2.4vw,28px)] font-semibold tracking-[-0.02em]"><T k="contactPrompt" /></p>
          <Link href="/contact" className="rounded-full bg-ink px-5 py-3 font-medium text-bg hover:bg-accent">
            <T k="getInTouch" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

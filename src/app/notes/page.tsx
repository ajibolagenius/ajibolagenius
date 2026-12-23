import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import { getNotes } from "@/lib/notes";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { NotesList } from "@/components/notes-list";

export const revalidate = 60;

const title = "Notes & Writing";
const description =
  "Technical case studies, reflections on craft, and engineering notes on building and shipping software.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/notes" },
  openGraph: {
    title,
    description,
    url: "/notes",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default async function NotesPage() {
  const [notes] = await Promise.all([
    getNotes(),
    getCvData(),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-4 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">Notes</h1>
        <p className="mb-10 max-w-[60ch] text-[19px] leading-[1.5] text-muted">{description}</p>
        <NotesList initialNotes={notes} />
      </main>
      <SiteFooter />
    </>
  );
}

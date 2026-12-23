import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import {
  getNote,
  getNavigationNotes,
  formatNoteBody,
  resolveNoteCoverImage,
} from "@/lib/notes";
import { siteUrl } from "@/lib/site-url";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ProjectBackLink } from "@/components/project-back-link";
import { ProjectNavigation } from "@/components/project-navigation";
import { ShareButtons } from "@/components/cv/share-buttons";
import { JsonLd } from "@/components/json-ld";
import { formatNoteDate } from "@/lib/note-date";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNote(slug);

  if (!note) {
    return { title: "Note not found" };
  }

  const title = note.title;
  const description = note.meta_description || note.excerpt;
  const url = `${siteUrl}/notes/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: note.published_at || note.date,
      authors: ["Ajibola Akelebe"],
      images: note.og_image ? [{ url: note.og_image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: note.og_image ? [note.og_image] : undefined,
    },
  };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [note, { personalInfo }, nav] = await Promise.all([
    getNote(slug),
    getCvData(),
    getNavigationNotes(slug),
  ]);

  if (!note) {
    notFound();
  }

  const coverImage = resolveNoteCoverImage(note.og_image);
  const canonical = `${siteUrl}/notes/${slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: note.title,
          description: note.meta_description || note.excerpt,
          datePublished: note.published_at || note.date,
          dateModified: note.created_at,
          image: note.og_image || undefined,
          url: canonical,
          author: {
            "@type": "Person",
            name: personalInfo?.name || "Ajibola Akelebe",
            url: siteUrl,
          },
          publisher: {
            "@type": "Person",
            name: personalInfo?.name || "Ajibola Akelebe",
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": canonical,
          },
        }}
      />
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <article className="min-w-0">
          <div className="mt-6">
            <ProjectBackLink href="/notes" />
          </div>

          <header style={{ viewTransitionName: `note-${note.slug}` }} className="mt-8 border-b border-line pb-10">
            <p className="flex flex-wrap gap-x-2 text-[14px] text-muted">
              {[note.category, note.date && formatNoteDate(note.date), note.read_time].filter(Boolean).join(" · ")}
            </p>
            <h1 className="mt-4 max-w-[20ch] text-[clamp(30px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em] text-balance">
              {note.title}
            </h1>
            {note.excerpt && (
              <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.5] text-muted sm:text-[19px]">{note.excerpt}</p>
            )}
          </header>

          {coverImage && (
            <div className="relative mt-10 aspect-16/9 w-full overflow-hidden rounded-q border border-line bg-surface">
              <Image
                src={coverImage}
                alt=""
                fill
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-cover"
                priority
                unoptimized={
                  !coverImage.includes("supabase.co") &&
                  !coverImage.includes("images.unsplash.com")
                }
              />
            </div>
          )}

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
            <div
              className="prose-editorial min-w-0 max-w-[68ch] break-words text-[17px] leading-relaxed text-ink [overflow-wrap:anywhere]"
              dangerouslySetInnerHTML={{ __html: formatNoteBody(note.body) }}
            />

            <aside aria-label="About this note" className="flex flex-col gap-6 border-t border-line pt-6 text-[14px] lg:sticky lg:top-24 lg:self-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 lg:grid-cols-1 lg:gap-y-0.5">
                <dt className="text-muted">Written by</dt>
                <dd className="lg:mb-3">{personalInfo?.name || "Ajibola Akelebe"}</dd>
                {note.date && (
                  <>
                    <dt className="text-muted">Published</dt>
                    <dd className="lg:mb-3">{formatNoteDate(note.date)}</dd>
                  </>
                )}
                {note.read_time && (
                  <>
                    <dt className="text-muted">Reading time</dt>
                    <dd>{note.read_time}</dd>
                  </>
                )}
              </dl>
              {note.tags && note.tags.length > 0 && (
                <ul aria-label="Tags" className="flex flex-wrap gap-2">
                  {note.tags.map((tag) => (
                    <li key={tag} className="rounded-q border border-line px-2.5 py-1 text-[13px] text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
              <ShareButtons url={canonical} title={note.title} />
            </aside>
          </div>

          <div className="mt-16">
            <ProjectNavigation
              prefix="/notes"
              prev={nav.prev ? { slug: nav.prev.slug, name: nav.prev.title } : null}
              next={nav.next ? { slug: nav.next.slug, name: nav.next.title } : null}
            />
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

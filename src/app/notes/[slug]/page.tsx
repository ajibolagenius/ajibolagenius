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
          <header style={{ viewTransitionName: `note-${note.slug}` }} className="border-b border-line pb-8">
            <h1 className="mt-6 max-w-[22ch] text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">
              {note.title}
            </h1>
            {note.excerpt && (
              <p className="mt-4 max-w-[60ch] text-[19px] leading-[1.5] text-muted">{note.excerpt}</p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14px] text-muted">
                {[personalInfo?.name || "Ajibola Akelebe", note.date, note.read_time, note.category]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <ShareButtons url={canonical} title={note.title} />
            </div>
          </header>

          {/* Optional cover hero image */}
          {coverImage && (
            <div className="relative my-8 aspect-16/9 w-full overflow-hidden rounded-q border border-line bg-surface">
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

          {/* Article Body */}
          <section className="mt-10 w-full min-w-0 max-w-[72ch] break-words [overflow-wrap:anywhere]">
            <div
              className="prose-editorial text-[17px] leading-relaxed text-ink"
              dangerouslySetInnerHTML={{ __html: formatNoteBody(note.body) }}
            />
          </section>

          {/* Tags */}
          {note.tags && note.tags.length > 0 && (
            <div className="mt-12 flex max-w-[72ch] flex-wrap items-center gap-2 border-t border-line pt-6">
              <span className="text-[14px] text-muted">Tags</span>
              {note.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-q border border-line px-2.5 py-1 text-[14px] text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Navigation to previous / next notes */}
          <div className="mt-8 max-w-[72ch]">
            <ProjectNavigation
              prefix="/notes"
              prev={
                nav.prev
                  ? { slug: nav.prev.slug, name: nav.prev.title }
                  : null
              }
              next={
                nav.next
                  ? { slug: nav.next.slug, name: nav.next.title }
                  : null
              }
            />
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

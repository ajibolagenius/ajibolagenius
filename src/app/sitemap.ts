import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { listWork } from "@/lib/work";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const [work, { data: notes }] = await Promise.all([
    listWork(),
    supabase
      .from("blog_posts")
      .select("slug, created_at, published_at")
      .eq("published", true),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    // Never list a redirecting URL here (/projects, /sandbox, /cv redirect).
    { url: `${siteUrl}/work`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/notes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/lab`, changeFrequency: "monthly", priority: 0.4 },
    // Indexable, linked from the footer, and previously missing here.
    { url: `${siteUrl}/licenses`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = work.map(
    (project) => ({
      url: `${siteUrl}/work/${project.slug}`,
      lastModified: project.date || undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  const noteRoutes: MetadataRoute.Sitemap = (notes ?? []).map((note) => ({
    url: `${siteUrl}/notes/${note.slug}`,
    lastModified: note.published_at ?? note.created_at ?? undefined,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes, ...noteRoutes];
}

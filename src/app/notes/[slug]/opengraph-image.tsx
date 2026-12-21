import { OG_SIZE, quietOg } from "@/lib/og-template";
import { createClient } from "@/lib/supabase/server";
export const alt = "Note — Ajibola Akelebe";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { data } = await (await createClient())
    .from("blog_posts")
    .select("title")
    .eq("slug", (await params).slug)
    .eq("published", true)
    .maybeSingle();
  return quietOg(data?.title ?? "Notes", data ? "Notes" : undefined);
}

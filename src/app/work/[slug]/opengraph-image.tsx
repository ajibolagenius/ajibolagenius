import { OG_SIZE, quietOg } from "@/lib/og-template";
import { getWork } from "@/lib/work";
export const alt = "Case study — Ajibola Akelebe";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const work = await getWork((await params).slug);
  if (!work) return quietOg("Selected work");
  return quietOg(work.name, [work.sector, work.year].filter(Boolean).join(" · "), work.cover);
}

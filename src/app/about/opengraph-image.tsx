import { OG_SIZE, quietOg } from "@/lib/og-template";
import { listPracticeAreas } from "@/lib/practice";
export const alt = "About — Ajibola Akelebe";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const current = (await listPracticeAreas()).find((p) => p.end_year == null);
  return quietOg("About", current?.title);
}

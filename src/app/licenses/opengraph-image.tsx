import { OG_SIZE, quietOg } from "@/lib/og-template";

export const alt = "Licenses — Ajibola Akelebe";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return quietOg("Licenses");
}

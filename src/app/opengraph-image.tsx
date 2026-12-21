import { OG_SIZE, quietOg } from "@/lib/og-template";
import { getCvData } from "@/lib/cv-data";

export const alt = "Ajibola Akelebe";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const { personalInfo: info } = await getCvData();
  return quietOg(info?.tagline || "Ajibola Akelebe");
}

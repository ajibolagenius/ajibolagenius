import { ImageResponse } from "next/og";
import { siteUrl } from "@/lib/site-url";

/** Spec 0002 OgCard: off white card, name top left, route title large, accent dot. */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Load a remote image into a Base64 data URI for Satori, which cannot fetch.
 * Satori has no webp decoder, so those are transcoded to png on the way
 * through. Returns undefined for anything that doesn't resolve — callers
 * decide what to show instead.
 */
export async function loadImageSrc(
  url?: string | null,
): Promise<string | undefined> {
  if (!url) return undefined;
  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;

    const type = res.headers.get("content-type") ?? "image/png";
    const buffer = Buffer.from(new Uint8Array(await res.arrayBuffer()));

    if (type.includes("webp") || url.toLowerCase().endsWith(".webp")) {
      const sharp = (await import("sharp")).default;
      return `data:image/png;base64,${(await sharp(buffer).png().toBuffer()).toString("base64")}`;
    }

    return `data:${type};base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export function getSiteHost(): string {
  try {
    return new URL(siteUrl).host;
  } catch {
    return "ajibolagenius.vercel.app";
  }
}

// ponytail: Satori's default sans, not Geist; load a Geist .ttf here if the difference shows.
export async function quietOg(title: string, sub?: string, imageUrl?: string | null) {
  const img = await loadImageSrc(imageUrl);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#FAFAF7", color: "#141414" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, flex: 1 }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600 }}>Ajibola Akelebe</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", fontSize: img ? 58 : 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
            {sub && <div style={{ display: "flex", fontSize: 28, color: "#5E5E58" }}>{sub}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#5E5E58" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#FF4A26" }} />
            {getSiteHost()}
          </div>
        </div>
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" width={600} height={630} style={{ width: 600, height: 630, objectFit: "cover" }} />
        )}
      </div>
    ),
    OG_SIZE,
  );
}

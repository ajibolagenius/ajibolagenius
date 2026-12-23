import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LanguageScript } from "@/components/language-script";
import { SkipLink } from "@/components/skip-link";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { Toaster } from "@/components/toast/toaster";
import { FlashToaster } from "@/components/toast/flash-toaster";
import { AiAssistant } from "@/components/ai-assistant";
import { CommandPalette } from "@/components/command-palette";
import { PlayLayer } from "@/components/play-layer";
import { HolidaySnow } from "@/components/holiday";
import { AnalyticsListeners } from "@/components/analytics-listeners";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Site-wide fallbacks only. Every content route sets its own title and
 * description — the homepage and /cv derive theirs from `personal_info` — so
 * these apply to routes that have nothing more specific to say. Keep in sync
 * with `manifest.ts`, which the install prompt reads.
 */
const title = "Ajibola Akelebe — Portfolio";
const description =
  "Portfolio, CV, and sandbox of Ajibola Akelebe — a full-stack engineer and designer building for the web.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s — Ajibola",
  },
  description,
  authors: [{ name: "Ajibola Akelebe", url: siteUrl }],
  creator: "Ajibola Akelebe",
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Ajibola Akelebe — Portfolio",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ajibola",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0C" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <LanguageScript />
      </head>
      <body
        className="min-h-full flex flex-col font-sans"
        suppressHydrationWarning
      >
        <SkipLink />
        {children}
        {/* One stack for the whole app — client-facing pages and /admin both
            render inside this layout. AiAssistant is the one exception: it
            hides itself on /admin via usePathname rather than being excluded
            here, since a visitor-facing widget has no place in the CMS. */}
        <Toaster />
        <FlashToaster />
        <ServiceWorkerRegistration />
        <AiAssistant />
        <CommandPalette />
        <PlayLayer />
        <HolidaySnow />
        <AnalyticsListeners />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

import type { NextConfig } from "next";

// Complete Content Security Policy applied to every route.
const isProd = process.env.NODE_ENV === "production";
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
const posthogAssetsHost = posthogHost?.replace(".i.", "-assets.i.");

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com ${posthogHost ?? ""} ${posthogAssetsHost ?? ""}${!isProd ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://images.unsplash.com https://*.unsplash.com https://unsplash.com",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vitals.vercel-insights.com https://va.vercel-scripts.com ${posthogHost ?? ""}`,
  "worker-src 'self' blob:",
  // The vintage radio streams Apple's preview clips rather than hosting them.
  "media-src 'self' https://audio-ssl.itunes.apple.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Only in production — this would break http://localhost in development.
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: {
    root: __dirname,
  },

  // Required by the PostHog reverse proxy below: posthog-js posts to paths
  // with and without a trailing slash, and Next's normalising redirect would
  // turn those into 308s that the SDK does not follow.
  skipTrailingSlashRedirect: true,

  experimental: {
    // React <ViewTransition> for the tile to case study morph (spec 0002 AC-11).
    viewTransition: true,
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "unsplash.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },

  // /work and /side-projects merged into /projects. These URLs are on
  // submitted job applications, so every one of them must keep resolving.
  //
  // Config redirects (not proxy.ts) because they compile into the routing
  // manifest and are handled before any function runs — no Supabase client,
  // no cold start, and they can't be defeated by a stale route file.
  // Reverse proxy for PostHog. Ad blockers and DNS filters block
  // *.i.posthog.com by hostname; served from our own origin the requests are
  // indistinguishable from any other first-party fetch. `api_host` in
  // instrumentation-client.ts points here.
  async rewrites() {
    if (!posthogHost || !posthogAssetsHost) return [];
    return [
      // Static assets (the recorder bundle, surveys, toolbar) come from the
      // separate assets host — must be matched before the catch-all below.
      {
        source: "/ingest/static/:path*",
        destination: `${posthogAssetsHost}/static/:path*`,
      },
      { source: "/ingest/:path*", destination: `${posthogHost}/:path*` },
    ];
  },

  async redirects() {
    // Exact sources before their `:path*` source (which also matches zero
    // segments). `:path*` keeps /<slug>/opengraph-image links working.
    // The ?from=projects hop breaks loops for browsers that cached the old
    // permanent /work -> /projects redirect (spec 0001 child 0002).
    const r = (source: string, destination: string, statusCode: 301 | 307 = 301) => ({
      source,
      destination,
      statusCode,
    });
    return [
      r("/projects", "/work?from=projects"),
      r("/projects/", "/work?from=projects"),
      r("/projects/:path*", "/work/:path*?from=projects"),
      r("/sandbox", "/work?type=sandbox"),
      r("/sandbox/", "/work?type=sandbox"),
      r("/sandbox/:path*", "/work/:path*"),
      r("/side-projects", "/work?type=side"),
      r("/side-projects/", "/work?type=side"),
      r("/side-projects/:path*", "/work/:path*"),
      // Temporary until /about ships (step 8), then 301 to /about (spec 0002).
      r("/cv", "/", 307),
      r("/cv/", "/", 307),
      r("/cv/:path*", "/", 307),
      r("/blog", "/notes"),
      r("/blog/", "/notes"),
      r("/blog/:path*", "/notes/:path*"),
    ];
  },
};

export default nextConfig;

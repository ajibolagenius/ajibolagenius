"use client";

import { useEffect } from "react";
import { trackException } from "@/lib/analytics";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    trackException(error);
    console.error("Global uncaught error:", error);
  }, [error]);

  // Renders without globals.css, so the Quiet index token values are inlined.
  const btn = {
    minHeight: 44,
    padding: "0 20px",
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 500,
    font: "inherit",
    display: "inline-flex",
    alignItems: "center",
    textDecoration: "none",
    cursor: "pointer",
  } as const;
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          background: "#FAFAF7",
          color: "#141414",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          padding: 20,
        }}
      >
        <main style={{ maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
          <p style={{ margin: 0, fontSize: 14, color: "#5E5E58", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: "#FF4A26" }} />
            Something went wrong
          </p>
          <h1 style={{ margin: 0, fontSize: 44, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            The site hit an error.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: "#5E5E58" }}>
            Reload to try again. If it keeps happening, the reference below helps me find it.
          </p>
          {error.digest && (
            <p style={{ margin: 0, fontSize: 13, fontFamily: "ui-monospace, monospace", color: "#5E5E58" }}>
              ref {error.digest}
            </p>
          )}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ ...btn, background: "#141414", color: "#FAFAF7", border: "none" }}>
              Try again
            </button>
            {/* A full reload: this page replaces the root layout, so a client <Link> has nothing to route within. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...btn, background: "#F0EFEA", color: "#141414", border: "1px solid #E2E1DA" }}>
              Home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

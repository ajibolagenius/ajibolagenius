"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export function NotFoundCopy() {
  const { t } = useLanguage();

  // /work, /side-projects and /blog are on CVs already sent out. Their
  // redirects are in next.config.ts, but anything they miss lands here — and
  // a dead URL on a submitted job application is worth knowing about.
  useEffect(() => {
    track("page_not_found", {
      attempted_path: window.location.pathname + window.location.search,
      referrer: document.referrer || null,
    });
  }, []);

  return (
    <>
      <h1 className="text-[clamp(28px,4vw,40px)] font-semibold leading-[1.05] tracking-[-0.03em]">
        {t.notFound.title}
      </h1>
      <p className="max-w-[52ch] text-[17px] text-muted">{t.notFound.description}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-q bg-ink px-5 text-[15px] font-medium text-bg">
          {t.actions.returnHome}
        </Link>
        <Link href="/work" className="inline-flex min-h-11 items-center rounded-q border border-line bg-surface px-5 text-[15px] font-medium hover:border-muted">
          {t.notFound.seeWork}
        </Link>
      </div>
      <p className="text-[13px] text-muted">{t.notFound.toyHint}</p>
    </>
  );
}

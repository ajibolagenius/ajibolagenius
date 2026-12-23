"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[640px] flex-col justify-center gap-5 px-5 py-24">
      <p className="flex items-center gap-2.5 text-[14px] text-muted">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-fill" />
        Something went wrong
      </p>
      <h1 className="text-[clamp(32px,5vw,48px)] font-semibold leading-[1.05] tracking-[-0.03em]">
        This page didn&rsquo;t load.
      </h1>
      <p className="max-w-[52ch] text-[17px] text-muted">
        Reload to try again. If it keeps happening, the reference below helps me find it.
      </p>
      {error.digest && (
        <p className="font-mono text-[13px] text-muted">ref {error.digest}</p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-q bg-ink px-5 text-[15px] font-medium text-bg"
        >
          {t.actions.tryAgain}
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-q border border-line bg-surface px-5 text-[15px] font-medium hover:border-muted"
        >
          {t.actions.returnHome}
        </Link>
      </div>
    </main>
  );
}

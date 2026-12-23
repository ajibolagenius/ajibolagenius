"use client";

import { useLanguage } from "@/lib/i18n";

export function SkipLink() {
  const { t } = useLanguage();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-q focus:bg-ink focus:px-4 focus:text-[15px] focus:font-medium focus:text-bg"
    >
      {t.nav.skipToContent}
    </a>
  );
}

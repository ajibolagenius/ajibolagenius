"use client";

import { useLanguage, type TranslationBundle } from "@/lib/i18n";

/** A translated Quiet index string inside a server component. */
export function T({ k }: { k: keyof TranslationBundle["quiet"] }) {
  return <>{useLanguage().t.quiet[k]}</>;
}

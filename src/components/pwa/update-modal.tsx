"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

/** A bottom toast, not a modal: an update is never urgent enough to block reading. */
export function UpdateModal({
  onUpdate,
  updating,
}: {
  onUpdate: () => void;
  updating: boolean;
}) {
  const { t } = useLanguage();
  const [later, setLater] = useState(false);
  if (later) return null;

  const btn =
    "inline-flex min-h-9 cursor-pointer items-center rounded-q border px-3 text-[14px] font-medium disabled:opacity-60";
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-md items-center gap-3 rounded-q bg-ink px-4 py-3 text-[15px] text-bg sm:inset-x-auto sm:right-4"
    >
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent-fill" />
      <span className="flex-1">{t.update.ready}</span>
      <button type="button" onClick={() => setLater(true)} className={`${btn} border-bg/30`}>
        {t.update.later}
      </button>
      <button type="button" onClick={onUpdate} disabled={updating} className={`${btn} border-bg bg-bg text-ink`}>
        {updating ? t.update.reloading : t.update.reload}
      </button>
    </div>
  );
}

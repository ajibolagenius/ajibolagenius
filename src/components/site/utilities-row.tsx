"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/lib/i18n";
import { sound } from "@/lib/sound";

const noop = () => () => {};
const subscribeSound = (cb: () => void) => {
  window.addEventListener("portfolio-sound-change", cb);
  return () => window.removeEventListener("portfolio-sound-change", cb);
};

const btn =
  "inline-flex min-h-11 items-center text-muted transition-colors duration-150 hover:text-ink md:min-h-0";

/** Search, Ask AI, language and sound: shared by the footer and mobile menu. */
export function UtilitiesRow({ className = "", onOpen }: { className?: string; onOpen?: () => void }) {
  const isMac = useSyncExternalStore(noop, () => /mac/i.test(navigator.userAgent), () => true);
  const soundOn = useSyncExternalStore(subscribeSound, () => sound.isEnabled(), () => false);
  const { locale, toggleLocale } = useLanguage();

  const fire = (event: string) => {
    sound.playTap();
    onOpen?.(); // the mobile menu is a modal with a focus trap: close it first
    window.dispatchEvent(new CustomEvent(event));
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-5 font-mono text-[13px] ${className}`}>
      <button type="button" className={btn} onClick={() => fire("open-command-palette")}>
        {isMac ? "⌘K" : "Ctrl K"} search
      </button>
      <button type="button" className={btn} onClick={() => fire("open-ai-assistant")}>
        Ask AI
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          sound.playTap();
          toggleLocale();
        }}
        aria-label={`Language: ${locale === "yo" ? "Yorùbá" : "English"}. Switch language`}
      >
        <span className={locale === "en" ? "text-ink" : ""}>EN</span>
        <span className="mx-1 opacity-50">/</span>
        <span className={locale === "yo" ? "text-ink" : ""}>YO</span>
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => sound.toggle()}
        aria-pressed={soundOn}
      >
        Sound {soundOn ? "on" : "off"}
      </button>
    </div>
  );
}

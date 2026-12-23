"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PLAY_EVENT, QUESTS, quest, questsDone } from "@/lib/play";
import { toast } from "@/lib/toast";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const TOTAL = Object.keys(QUESTS).length;

/** Quest progress bar, route quests and two keyboard secrets. Mounted once in the layout. */
export function PlayLayer() {
  const pathname = usePathname();
  const router = useRouter();
  const [done, setDone] = useState(0);

  useEffect(() => {
    const sync = () => setDone(questsDone().length);
    sync();
    window.addEventListener(PLAY_EVENT, sync);
    window.addEventListener("storage", sync); // quests finished in another tab
    return () => {
      window.removeEventListener(PLAY_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (/^\/work\/[^/]+/.test(pathname)) quest("case-study");
    else if (/^\/notes\/[^/]+/.test(pathname)) quest("note");
    else if (pathname.startsWith("/lab")) quest("lab");
  }, [pathname]);

  useEffect(() => {
    let k = 0, typed = "";
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      k = e.key === KONAMI[k] ? k + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (k === KONAMI.length) {
        k = 0;
        toast.info("Studio mode", { description: "The accent cycles for a few seconds." });
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const root = document.documentElement.style;
        let h = 10;
        const t = setInterval(() => root.setProperty("--accent", `hsl(${(h = (h + 7) % 360)} 100% 57%)`), 60);
        setTimeout(() => {
          clearInterval(t);
          root.removeProperty("--accent");
        }, 4000);
      }
      typed = (typed + e.key).slice(-4).toLowerCase();
      if (typed === "hire") {
        toast.info("Recruiter mode", { description: "Taking you to the contact page." });
        router.push("/contact");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  if (!done) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-accent-fill transition-transform duration-[var(--dur-4)] ease-out-expo"
      style={{ transform: `scaleX(${done / TOTAL})` }}
    />
  );
}

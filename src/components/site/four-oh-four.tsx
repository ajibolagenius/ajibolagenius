"use client";

import { useRef } from "react";
import { quest } from "@/lib/play";
import { useLanguage } from "@/lib/i18n";

type Drag = { x: number; y: number; dx: number; dy: number; vx: number; vy: number };

/** The 404 with a toy zero: drag or flick it (or press the button) and it settles back. */
export function FourOhFour() {
  const { t } = useLanguage();
  const zero = useRef<HTMLSpanElement>(null);
  const drag = useRef<Drag | null>(null);

  /** Throw the zero from (dx, dy) with velocity (vx, vy), let it settle, record the quest. */
  const fling = (d: Pick<Drag, "dx" | "dy" | "vx" | "vy">) => {
    const el = zero.current!;
    const from = el.style.transform || "none";
    el.style.transform = "";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate(
        [{ transform: from }, { transform: `translate(${d.dx + d.vx * 6}px,${d.dy + d.vy * 6}px)`, offset: 0.25 }, { transform: "none" }],
        { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    quest("toy");
  };

  /** A cancelled or lost drag: put the zero back, no quest. */
  const cancel = () => {
    drag.current = null;
    if (zero.current) zero.current.style.transform = "";
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <p aria-label="404" className="flex select-none text-[clamp(84px,14vw,148px)] font-bold leading-none tracking-[-0.06em]">
        <span aria-hidden="true">4</span>
        <span
          ref={zero}
          aria-hidden="true"
          className="inline-block cursor-grab touch-none text-accent active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, vx: 0, vy: 0 };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            Object.assign(d, { vx: dx - d.dx, vy: dy - d.dy, dx, dy });
            e.currentTarget.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-5, Math.min(5, d.vx))}deg)`;
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            if (Math.hypot(d.dx, d.dy) > 20) fling(d);
            else cancel();
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={() => drag.current && cancel()}
        >
          0
        </span>
        <span aria-hidden="true">4</span>
      </p>
      <button
        type="button"
        onClick={() => fling({ dx: 0, dy: 0, vx: 6, vy: -8 })}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-q border border-line px-4 text-[14px] text-muted hover:border-muted hover:text-ink"
      >
        {t.notFound.flick}
      </button>
    </div>
  );
}

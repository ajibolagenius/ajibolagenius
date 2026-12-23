"use client";

import { useRef } from "react";
import { quest } from "@/lib/play";

/** The 404 with a toy zero: drag or flick it and it settles back. */
export function FourOhFour() {
  const zero = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; y: number; dx: number; dy: number; vx: number; vy: number } | null>(null);

  const move = (dx: number, dy: number, vx = 0) => {
    zero.current!.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-5, Math.min(5, vx))}deg)`;
  };

  return (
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
          move(dx, dy, d.vx);
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const el = zero.current!;
          const from = el.style.transform;
          el.style.transform = "";
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            el.animate(
              [{ transform: from }, { transform: `translate(${d.dx + d.vx * 6}px,${d.dy + d.vy * 6}px)`, offset: 0.25 }, { transform: "none" }],
              { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
            );
          if (Math.hypot(d.dx, d.dy) > 20) quest("toy");
        }}
      >
        0
      </span>
      <span aria-hidden="true">4</span>
    </p>
  );
}

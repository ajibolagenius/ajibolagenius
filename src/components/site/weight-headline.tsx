"use client";

import { Fragment, useEffect, useRef } from "react";

const RANGE = 240; // px within which a letter reacts

/**
 * Hero headline whose letter weights follow the cursor (Geist is variable, so
 * weight changes cost no layout shift beyond glyph width). Mouse only; touch
 * and reduced-motion visitors get the static 600 headline.
 */
export function WeightHeadline({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const frame = useRef(0);

  const letters = () => ref.current?.querySelectorAll<HTMLSpanElement>("[data-ch]") ?? [];
  const reset = () => {
    cancelAnimationFrame(frame.current);
    letters().forEach((c) => (c.style.fontWeight = ""));
  };

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { clientX: x, clientY: y } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      letters().forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = Math.min(Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)), RANGE);
        c.style.fontWeight = String(Math.round(800 - (d / RANGE) * 400));
      }),
    );
  };

  // Also settle when the window loses focus or the pointer leaves the page mid-frame.
  useEffect(() => {
    const settle = () => {
      cancelAnimationFrame(frame.current);
      ref.current?.querySelectorAll<HTMLSpanElement>("[data-ch]").forEach((c) => (c.style.fontWeight = ""));
    };
    window.addEventListener("blur", settle);
    document.addEventListener("mouseleave", settle);
    return () => {
      window.removeEventListener("blur", settle);
      document.removeEventListener("mouseleave", settle);
    };
  }, []);

  return (
    <h1 ref={ref} aria-label={text} onPointerMove={onMove} onPointerLeave={reset} className={className}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {[...word].map((ch, i) => (
              <span key={i} data-ch className="transition-[font-weight] duration-[var(--dur-2)]">
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}

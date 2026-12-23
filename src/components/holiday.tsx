"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

/* ── Season and switch ──────────────────────────────────────────────────── */

/** 15 December to 6 January, in the visitor's own time zone. */
export function inHolidaySeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate();
  return (m === 11 && day >= 15) || (m === 0 && day <= 6);
}

const KEY = "holiday-off";
const EVT = "holiday:change";
/** Set only when a storage write fails, so the switch still works for this page load. */
let memOff: boolean | null = null;
/** Re-read on the switch, other tabs, tab resume and once a minute (the season can start or end while open). */
const subscribe = (cb: () => void) => {
  const onVisible = () => document.visibilityState === "visible" && cb();
  const timer = setInterval(cb, 60_000);
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearInterval(timer);
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
    document.removeEventListener("visibilitychange", onVisible);
  };
};
const readOn = () => {
  if (!inHolidaySeason()) return false;
  if (memOff !== null) return !memOff;
  try {
    return localStorage.getItem(KEY) !== "1";
  } catch {
    return true;
  }
};
function setHolidayOff(off: boolean) {
  try {
    if (off) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
    memOff = null;
  } catch {
    memOff = off; // storage write failed: memory carries the choice
  }
  window.dispatchEvent(new Event(EVT));
}

/** True in season unless the visitor switched it off. False on the server. */
export function useHoliday() {
  return useSyncExternalStore(subscribe, readOn, () => false);
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ACCENT = "#FF4A26";

/** Footer switch; renders only in season. */
export function HolidayToggle() {
  const on = useHoliday();
  const season = useSyncExternalStore(subscribe, () => inHolidaySeason(), () => false);
  if (!season) return null;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setHolidayOff(on)}
      className="cursor-pointer hover:text-ink"
    >
      {on ? "Holiday mode: on" : "Holiday mode: off"}
    </button>
  );
}

/* ── Snow ───────────────────────────────────────────────────────────────── */

type Flake = { x: number; y: number; r: number; v: number; s: number; a: boolean };

/** Runs a flake field on a canvas sized to its box. Returns a stop. */
function runFlakes(cv: HTMLCanvasElement, n: number, opts: { color: string; speed?: number }) {
  const c = cv.getContext("2d")!;
  const dpr = devicePixelRatio || 1;
  let W = 0, H = 0, raf = 0;
  const size = () => {
    W = cv.width = cv.clientWidth * dpr;
    H = cv.height = cv.clientHeight * dpr;
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(cv);
  const make = (y?: number): Flake => ({
    x: Math.random() * W,
    y: y ?? -10,
    r: (Math.random() * 2 + 1) * dpr,
    v: (Math.random() * 0.6 + 0.3) * dpr * (opts.speed ?? 1),
    s: Math.random() * 6,
    a: Math.random() < 0.12,
  });
  const flakes = Array.from({ length: n }, () => make(Math.random() * H));
  const frame = (t: number) => {
    c.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v;
      f.x += Math.sin(t / 1200 + f.s) * 0.4;
      if (f.y > H + 10) Object.assign(f, make());
      c.fillStyle = f.a ? ACCENT : opts.color;
      c.beginPath();
      c.arc(f.x, f.y, f.r, 0, 7);
      c.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return {
    stop: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}

/** Site-wide falling snow; mounted once in the layout. */
export function HolidaySnow() {
  const on = useHoliday();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-holiday", on);
    if (!on) return;
    // Phones, touch screens and reduced motion get no falling snow: it costs battery and fights scrolling.
    const queries = [matchMedia("(prefers-reduced-motion: reduce)"), matchMedia("(max-width: 640px), (pointer: coarse)")];
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = undefined;
      const cv = ref.current;
      if (!cv || queries.some((q) => q.matches)) {
        cv?.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
        return;
      }
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#A3A29B";
      stop = runFlakes(cv, 40, { color: ink, speed: 0.7 }).stop;
    };
    sync();
    queries.forEach((q) => q.addEventListener("change", sync));
    return () => {
      queries.forEach((q) => q.removeEventListener("change", sync));
      stop?.();
    };
  }, [on]);
  if (!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-60" />;
}

/* ── Countdown and fireworks ────────────────────────────────────────────── */

function Fireworks({ year }: { year: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const burst = useRef<(x: number, y: number) => void>(() => {});
  const [left, setLeft] = useState<number | null>(null);
  const target = new Date(year, 0, 1).getTime();

  useEffect(() => {
    const cv = ref.current!;
    const c = cv.getContext("2d")!;
    const dpr = devicePixelRatio || 1;
    type P = { x: number; y: number; vx: number; vy: number; l: number; col: string };
    let W = 0, H = 0, raf = 0, ps: P[] = [];
    const size = () => {
      W = cv.width = cv.clientWidth * dpr;
      H = cv.height = cv.clientHeight * dpr;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    burst.current = (x, y) => {
      if (reduced()) return;
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2, s = (Math.random() * 2.5 + 1.5) * dpr;
        ps.push({ x: x * W, y: y * H, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, col: Math.random() < 0.6 ? ACCENT : "#F2F1EC" });
      }
    };
    const frame = () => {
      c.fillStyle = "rgba(14,14,12,.22)";
      c.fillRect(0, 0, W, H);
      ps = ps.filter((p) => p.l > 0);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.04 * dpr; p.vx *= 0.985; p.l -= 0.012;
        c.globalAlpha = Math.max(p.l, 0);
        c.fillStyle = p.col;
        c.fillRect(p.x, p.y, 2.4 * dpr, 2.4 * dpr);
      }
      c.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    let fired = false;
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setLeft(ms);
      if (ms === 0 && !fired) {
        fired = true;
        for (let i = 0; i < 6; i++) setTimeout(() => burst.current(Math.random(), Math.random() * 0.5), i * 400);
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [target]);

  const parts =
    left === null
      ? []
      : ([["days", 864e5], ["hours", 36e5], ["min", 6e4], ["sec", 1e3]] as const).reduce<[string, number, number][]>(
          (acc, [n, m]) => {
            const rest = acc.length ? acc[acc.length - 1][2] : left;
            return [...acc, [n, Math.floor(rest / m), rest % m]];
          },
          [],
        );
  const arrived = left === 0;

  return (
    <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-2" aria-label={arrived ? `Happy ${year}` : "Time until the new year"}>
        {(arrived ? [] : parts).map(([n, v]) => (
          <div key={n} className="rounded-q border border-[#2A2A26] bg-[#0E0E0C] px-3 py-2 text-center sm:min-w-[72px]">
            <b className="block text-[22px] font-semibold leading-tight tracking-[-0.03em] tabular-nums">{String(v).padStart(2, "0")}</b>
            <small className="text-[12px] text-[#A3A29B]">{n}</small>
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label="Launch a firework"
        className="relative grid h-[136px] cursor-pointer place-items-center overflow-hidden rounded-q border border-[#2A2A26] bg-[#0E0E0C]"
        onClick={(e) => {
          // detail is 0 for keyboard activation: launch from the middle-top instead of the pointer.
          if (e.detail === 0) return burst.current(0.5, 0.35);
          const r = e.currentTarget.getBoundingClientRect();
          burst.current((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }}
      >
        <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
        <span className="pointer-events-none relative text-[clamp(44px,7vw,72px)] font-bold tracking-[-0.06em]">
          {arrived ? year : year - 1}
        </span>
      </button>
    </div>
  );
}

/* ── Home band ──────────────────────────────────────────────────────────── */

export type Gift = { label: string; value: string; href: string };

export function HolidayBand({ gifts }: { gifts: Gift[] }) {
  const on = useHoliday();
  const [open, setOpen] = useState<string[]>([]);
  if (!on) return null;
  const now = new Date();
  const year = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;

  return (
    <section aria-labelledby="holiday-h" className="mb-14 grid gap-6 rounded-q bg-[#141414] p-5 text-[#F2F1EC] sm:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
      <div>
        <h2 id="holiday-h" className="text-[clamp(22px,2.6vw,30px)] font-semibold tracking-[-0.02em]">
          Season&rsquo;s greetings
        </h2>
        <p className="mt-1 text-[15px] text-[#A3A29B]">Counting down to {year}. Tap the year to launch a firework.</p>
        {gifts.length > 0 && (
          <ul aria-label={`Unwrap ${year - 1}`} className="mt-5 grid grid-cols-3 gap-2">
            {gifts.map((g) => (
              <li key={g.label}>
                {open.includes(g.label) ? (
                  <Link href={g.href} className="flex h-16 flex-col justify-center rounded-q border border-[#2A2A26] bg-[#1A1A17] px-3 hover:border-[#A3A29B]">
                    <b className="text-[20px] font-semibold leading-none tracking-[-0.03em]">{g.value}</b>
                    <span className="mt-1 truncate text-[12px] text-[#A3A29B]">{g.label} →</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpen((o) => [...o, g.label])}
                    aria-label={`Unwrap ${g.label}`}
                    className="relative h-16 w-full cursor-pointer overflow-hidden rounded-q border border-[#2A2A26] bg-[#1A1A17] before:absolute before:inset-y-0 before:left-[calc(50%-3px)] before:w-1.5 before:bg-accent-fill after:absolute after:inset-x-0 after:top-[calc(50%-3px)] after:h-1.5 after:bg-accent-fill"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Fireworks year={year} />
    </section>
  );
}

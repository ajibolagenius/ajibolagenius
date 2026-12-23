"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { quest } from "@/lib/play";

/* ── Season and switch ──────────────────────────────────────────────────── */

/** 15 December to 6 January, in the visitor's own time zone. */
export function inHolidaySeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate();
  return (m === 11 && day >= 15) || (m === 0 && day <= 6);
}

const KEY = "holiday-off";
const EVT = "holiday:change";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
};
const readOn = () => {
  if (!inHolidaySeason()) return false;
  try {
    return localStorage.getItem(KEY) !== "1";
  } catch {
    return true;
  }
};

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
      onClick={() => {
        try {
          if (on) localStorage.setItem(KEY, "1");
          else localStorage.removeItem(KEY);
        } catch {}
        window.dispatchEvent(new Event(EVT));
      }}
      className="cursor-pointer hover:text-ink"
    >
      {on ? "Holiday mode: on" : "Holiday mode: off"}
    </button>
  );
}

/* ── Snow ───────────────────────────────────────────────────────────────── */

type Flake = { x: number; y: number; r: number; v: number; s: number; a: boolean };

/** Runs a flake field on a canvas sized to its box. Returns the live flakes and a stop. */
function runFlakes(cv: HTMLCanvasElement, n: number, opts: { color: string; big?: boolean; speed?: number }) {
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
    r: (Math.random() * 2.5 + 1) * dpr * (opts.big ? 1.8 : 1),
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
      c.arc(f.x, f.y, f.a && opts.big ? f.r * 1.3 : f.r, 0, 7);
      c.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return {
    flakes,
    respawn: (f: Flake) => Object.assign(f, make()),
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
    if (!on || reduced() || !ref.current) return;
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#A3A29B";
    return runFlakes(ref.current, 40, { color: ink, speed: 0.7 }).stop;
  }, [on]);
  if (!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-60" />;
}

/* ── Snow catch game ────────────────────────────────────────────────────── */

const GOAL = 20;

export function SnowGame() {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof runFlakes>>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    field.current = runFlakes(ref.current, 26, { color: "#F2F1EC", big: true, speed: reduced() ? 0.3 : 1.1 });
    return field.current.stop;
  }, []);

  const hit = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const f = field.current;
    if (!f || score >= GOAL) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    const flake = f.flakes.find((k) => Math.hypot(k.x - x, k.y - y) < 28 * dpr);
    if (!flake) return;
    const next = Math.min(GOAL, score + (flake.a ? 3 : 1));
    f.respawn(flake);
    setScore(next);
    if (next >= GOAL) quest("snow");
  };

  return (
    <div className="relative h-[300px] overflow-hidden rounded-q border border-[#2A2A26] bg-[#0E0E0C]">
      <canvas ref={ref} onPointerDown={hit} className="block h-full w-full cursor-crosshair touch-none" aria-label="Snowflake catching game" />
      <p aria-live="polite" className="pointer-events-none absolute left-4 top-3 font-mono text-[14px] text-[#F2F1EC]">
        {score >= GOAL ? "Cleared. Winter collector unlocked." : `${score} / ${GOAL}`}
      </p>
    </div>
  );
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
    <div>
      {!arrived && (
        <div className="mb-4 flex flex-wrap gap-2.5" aria-label="Time until the new year">
          {parts.map(([n, v]) => (
            <div key={n} className="min-w-[76px] rounded-q border border-[#2A2A26] bg-[#0E0E0C] px-3.5 py-2.5 text-center">
              <b className="block text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] tabular-nums">{String(v).padStart(2, "0")}</b>
              <small className="text-[13px] text-[#A3A29B]">{n}</small>
            </div>
          ))}
        </div>
      )}
      <div
        className="relative h-[240px] cursor-pointer overflow-hidden rounded-q border border-[#2A2A26] bg-[#0E0E0C]"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          burst.current((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }}
      >
        <canvas ref={ref} aria-hidden="true" className="block h-full w-full" />
        <p className="pointer-events-none absolute inset-0 grid place-items-center text-[clamp(56px,10vw,110px)] font-bold tracking-[-0.06em]">
          {arrived ? year : year - 1}
        </p>
      </div>
      <p className="mt-2 text-[13px] text-[#A3A29B]">Click to launch. At midnight your time, it goes off by itself.</p>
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
    <section aria-labelledby="holiday-h" className="mb-14 rounded-q bg-[#141414] px-5 py-10 text-[#F2F1EC] sm:px-10">
      <h2 id="holiday-h" className="mb-2 text-[clamp(26px,3vw,36px)] font-semibold tracking-[-0.02em]">
        Season&rsquo;s greetings
      </h2>
      <p className="mb-8 max-w-[60ch] text-[#A3A29B]">Catch the snow, count down to {year}, and unwrap the year.</p>
      <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))]">
        <div>
          <p className="mb-3 text-[14px] text-[#A3A29B]">Catch {GOAL} flakes. Accent flakes count three.</p>
          <SnowGame />
        </div>
        <Fireworks year={year} />
      </div>
      {gifts.length > 0 && (
        <>
          <h3 className="mb-3 mt-10 text-[19px] font-semibold">Unwrap {year - 1}</h3>
          <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))]">
            {gifts.map((g) => {
              const isOpen = open.includes(g.label);
              return (
                <li key={g.label}>
                  {isOpen ? (
                    <Link href={g.href} className="grid aspect-square place-items-center rounded-q border border-[#2A2A26] bg-[#1A1A17] p-3 text-center hover:border-[#A3A29B]">
                      <span>
                        <b className="block text-[32px] font-semibold tracking-[-0.03em]">{g.value}</b>
                        <span className="text-[14px] text-[#A3A29B]">{g.label} →</span>
                      </span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpen((o) => [...o, g.label])}
                      aria-label={`Unwrap ${g.label}`}
                      className="relative grid aspect-square w-full cursor-pointer place-items-center overflow-hidden rounded-q border border-[#2A2A26] bg-[#1A1A17] before:absolute before:inset-y-0 before:left-[calc(50%-5px)] before:w-2.5 before:bg-accent-fill after:absolute after:inset-x-0 after:top-[calc(50%-5px)] after:h-2.5 after:bg-accent-fill"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

"use client";

import dynamic from "next/dynamic";

/** Spec 0002 AC-13: three.js is never in a route's initial JS; it loads when this mounts. */
export const MeshLabLazy = dynamic(
  () => import("./mesh-lab").then((m) => m.MeshLabExperiment),
  { ssr: false, loading: () => <div className="aspect-[16/10] w-full rounded-q bg-surface" /> },
);

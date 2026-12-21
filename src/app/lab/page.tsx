import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MeshLabLazy, RadioPanel } from "@/components/lab-extras";

export const metadata: Metadata = {
  title: "Lab",
  description: "Small experiments: a vintage radio and a three.js scene.",
  alternates: { canonical: "/lab" },
};

const h2 = "mb-4 text-[clamp(22px,2.4vw,28px)] font-semibold tracking-[-0.02em]";

/** Spec 0002 AC-13: the playful extras live here and nowhere else. */
export default function LabPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-4 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">Lab</h1>
        {/* ponytail: placeholder intro; replace with your own words. */}
        <p className="mb-14 max-w-[60ch] text-[19px] leading-[1.5] text-muted">
          Small things I build for fun. Nothing here is client work.
        </p>
        <section aria-labelledby="radio-h" className="mb-14">
          <h2 id="radio-h" className={h2}>Vintage Radio</h2>
          <p className="mb-4 text-muted">Press play, or Shift+M.</p>
          <RadioPanel />
        </section>
        <section aria-labelledby="mesh-h">
          <h2 id="mesh-h" className={h2}>Mesh Lab</h2>
          <MeshLabLazy />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

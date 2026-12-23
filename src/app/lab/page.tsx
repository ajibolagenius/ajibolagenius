import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { LabIndex } from "@/components/lab-index";
import { listLabItems } from "@/lib/lab";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Lab",
  description: "Small tools, toys and experiments you can use.",
  alternates: { canonical: "/lab" },
};

/** Spec 0002 AC-13: the playful extras live here. Entries come from lab_items. */
export default async function LabPage() {
  const items = await listLabItems();
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-4 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">Lab</h1>
        <p className="mb-10 max-w-[60ch] text-[19px] leading-[1.5] text-muted">
          Small things I build that you can use. Nothing here is client work.
        </p>
        <LabIndex items={items} />
      </main>
      <SiteFooter />
    </>
  );
}

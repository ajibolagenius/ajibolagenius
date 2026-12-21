import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata: Metadata = {
  title: "Lab",
  alternates: { canonical: "/lab" },
};

/** Placeholder route (spec 0002 step 5); radio and 3D scene arrive in step 9. */
export default function LabPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-10">
        <h1 className="mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">
          Lab
        </h1>
      </main>
      <SiteFooter />
    </>
  );
}

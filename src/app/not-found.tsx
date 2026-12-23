import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { NotFoundCopy } from "@/components/not-found-copy";
import { FourOhFour } from "@/components/site/four-oh-four";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-5 px-5 py-16 focus:outline-none sm:px-10">
        <FourOhFour />
        <NotFoundCopy />
        <p className="text-[13px] text-muted">The 0 is loose. Drag it.</p>
      </main>
      <SiteFooter />
    </>
  );
}

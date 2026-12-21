import Image from "next/image";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { NotFoundCopy } from "@/components/not-found-copy";

export default async function NotFound() {

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="page-enter flex-1 focus:outline-none"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <Image
            src="/illustration-404.svg"
            alt=""
            width={100}
            height={100}
          />
          <NotFoundCopy />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusLine } from "@/components/site/status-line";
import { ContactForm } from "@/components/cv/contact-form";
import { T } from "@/components/site/t";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch about a project, a role or a copy of my CV.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ reason?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const [{ personalInfo: info }, { reason }] = await Promise.all([getCvData(), searchParams]);
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-6 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]"><T k="getInTouch" /></h1>
        <StatusLine status={info?.availability_status} />
        <div className="mt-10 grid gap-12 md:grid-cols-[1fr_1.2fr]">
          <div className="text-[17px] leading-[1.6]">
            {info?.email && (
              <p>
                <a href={`mailto:${info.email}`} className="underline hover:text-accent">{info.email}</a>
              </p>
            )}
            <ul className="mt-4 flex gap-5 text-muted">
              {Object.entries(info?.social ?? {}).filter(([, url]) => url).map(([k, url]) => (
                <li key={k}><a href={url as string} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-accent">{k}</a></li>
              ))}
            </ul>
          </div>
          <ContactForm defaultReason={reason ?? ""} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

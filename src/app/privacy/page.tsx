import type { Metadata } from "next";
import { getCvData } from "@/lib/cv-data";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Privacy",
  description: "How this site handles contact messages and analytics.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { personalInfo: info } = await getCvData();
  const email = info?.email ?? "";
  const sections: [string, string][] = [
    ["What you share", "When you use the contact form you send your name, email, an optional reason and your message. It is stored in a private database so I can reply."],
    ["How I use it", "Only to reply to you. I never sell, rent or trade it."],
    ["Hosting", "The site runs on Vercel and Supabase. They keep request logs (IP address, browser details) needed to serve pages safely."],
    ["Cookies and analytics", "No advertising or tracking cookies. PostHog and Vercel Analytics give me aggregate numbers on visits, performance and errors."],
    ["How long it is kept", `Messages stay until I delete them. To have yours removed sooner, email ${email}.`],
    ["Your rights", `Under the NDPR and GDPR you can ask to see, correct or delete your data. Email ${email}.`],
  ];
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <h1 className="mb-10 mt-10 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">Privacy</h1>
        <div className="grid max-w-[72ch] gap-8">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h2 className="mb-2 font-mono text-[13px] uppercase tracking-[0.08em] text-muted">{title}</h2>
              <p className="text-[17px] leading-[1.65]">{body}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

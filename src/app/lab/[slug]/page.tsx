import { createElement, type ComponentType } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { RadioPanel } from "@/components/lab-extras";
import { getSandboxExperiment } from "@/lib/sandbox-experiments";
import { getLabItem } from "@/lib/lab";

export const revalidate = 60;

/** Lab entries built into this codebase. A new in-site entry adds its component here. */
const BUILT_IN: Record<string, ComponentType> = { "vintage-radio": RadioPanel };
const componentFor = (slug: string) => BUILT_IN[slug] ?? getSandboxExperiment(slug)?.component;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getLabItem((await params).slug);
  if (!item) return {};
  return { title: item.title, description: item.summary, alternates: { canonical: `/lab/${item.slug}` } };
}

export default async function LabItemPage({ params }: Props) {
  const { slug } = await params;
  const item = await getLabItem(slug);
  const Toy = componentFor(slug);
  if (!item || !Toy) notFound();

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-5 pb-20 focus:outline-none sm:px-10">
        <Link href="/lab" className="mt-6 inline-flex min-h-11 items-center text-[15px] text-muted hover:text-ink">
          ← Lab
        </Link>
        <h1 className="mb-3 mt-4 text-[clamp(32px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em]">{item.title}</h1>
        <p className="mb-10 max-w-[60ch] text-[19px] leading-[1.5] text-muted">{item.summary}</p>
        {createElement(Toy)}
      </main>
      <SiteFooter />
    </>
  );
}

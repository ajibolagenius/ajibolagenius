"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { NAV_LINKS, SITE_NAME } from "@/lib/site";
import { UtilitiesRow } from "./utilities-row";

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** Name on the left, nav on the right; a full screen menu under 640px. */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useFocusTrap(menuRef, open, () => setOpen(false));

  const links = (onClick?: () => void, cls = "") =>
    NAV_LINKS.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        onClick={onClick}
        aria-current={isActive(pathname, href) ? "page" : undefined}
        className={`text-muted transition-colors hover:text-ink aria-[current=page]:text-ink ${cls}`}
      >
        {label}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 bg-bg">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-5 py-4 sm:px-10 sm:py-5">
      <Link href="/" className="holiday-hat font-semibold tracking-[-0.01em] text-ink">
        {SITE_NAME}
      </Link>
      <nav aria-label="Primary" className="hidden gap-6 text-[15px] sm:flex">
        {links()}
      </nav>
      <button
        type="button"
        className="-mr-3 inline-flex h-11 w-11 items-center justify-center text-ink sm:hidden"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {open && (
        <div
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col bg-bg px-5 py-6 sm:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">{SITE_NAME}</span>
            <button
              type="button"
              className="-mr-3 inline-flex h-11 w-11 items-center justify-center text-ink"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
          <nav aria-label="Primary" className="my-auto flex flex-col gap-4 text-[32px] font-semibold">
            {links(() => setOpen(false))}
          </nav>
          <UtilitiesRow onOpen={() => setOpen(false)} />
        </div>
      )}
      </div>
    </header>
  );
}

import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { UtilitiesRow } from "./utilities-row";
import { HolidayToggle } from "@/components/holiday";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-[1200px] flex-col gap-4 border-t border-line px-5 py-8 text-[14px] text-muted sm:px-10">
      <UtilitiesRow />
      <div className="flex flex-wrap justify-between gap-4">
        <span>
          © {new Date().getFullYear()} {SITE_NAME}
        </span>
        <span className="flex gap-5">
          <HolidayToggle />
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/licenses" className="hover:text-ink">Licenses</Link>
        </span>
      </div>
    </footer>
  );
}

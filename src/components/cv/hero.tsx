import { HeroIntro } from "@/components/cv/hero-intro";
import type { PersonalInfo } from "@/types/cv";

/**
 * Above the fold, so nothing here uses `.reveal` (Chrome can paint the 0%
 * state of a scroll-driven animation on load), only the time-based `.enter`
 * stagger inside HeroIntro. No employer or live commit line (spec 0002).
 */
export function Hero({ info }: { info: PersonalInfo | null }) {
  if (!info) return null;
  return <HeroIntro info={info} />;
}

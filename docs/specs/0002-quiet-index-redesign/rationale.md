# 0002 rationale

## Context

The site is partway through the CommonGround redesign (spec 0001): its additive data migration is on `main`, but no public page has been rebuilt. For 2027 you want a fresh look and one more rule: the site must never hint that you work for more than one organisation at the same time.

Today that rule is broken in three places. The `experience_entries` table is publicly readable and holds two rows marked "Present". The `/cv` page lists them with dates. The AI assistant puts every row into its prompt and picks the "present" one to describe your current role, so a visitor can simply ask.

Other forces: most visitors (recruiters, clients) see the site on a phone, often on a slow connection; you are the only maintainer; the stack is Next.js 16, Tailwind 4 and Supabase, and the design research report ([artifact](https://claude.ai/artifact/HwFd5pc8b33q4BPKAsV3q9)) found that calm, type led layouts with one accent, bento grids, and native view transitions are the lasting trends for 2027, while decorative 3D and heavy intros are not.

## Options considered

### Option 1: Quiet index on the 0001 foundation, practice areas replace public employer history (chosen)

Keep 0001's data, routes, admin and extras. New look, new `practice_areas` table, `experience_entries` private, radio and 3D on `/lab`.

**Pros**: the leak is closed at the data layer, not by hiding fields in the UI; reuses the migration already on `main`; smallest bundle.
**Cons**: discards CommonGround design work; one more admin table to maintain; no dated history for recruiters on the site.

### Option 2: Quiet index, keep employer rows, render years only

Show `experience_entries` with years and no "Present".

**Pros**: no new table; recruiters see company names.
**Cons**: overlapping years still reveal two concurrent roles; the assistant and any future page can still read the rows.

### Option 3: Finish CommonGround, only fix the history leak

**Pros**: least redesign work.
**Cons**: dark only, condensed display type does not match what you now want; no light mode for phone reading in daylight.

### Option 4: Static content (MDX) for history and practice areas

**Pros**: no DB changes.
**Cons**: needs a deploy to change; splits content between the DB and code, unlike every other section.

## Rationale

The rule about concurrent roles is a privacy rule, and privacy rules hold only when enforced where the data lives. Option 2 keeps the data public and relies on every future page and prompt remembering to filter it; the assistant shows how that fails. Revoking public read on `experience_entries` and giving the public a separate, purpose built `practice_areas` table makes the leak impossible rather than unlikely, and the partial unique index stops two "now" rows by construction.

Reusing 0001's foundation is the cheap, safe path: the migration is live, the routes and redirects are thought through, and only the look changes. The orange red accent is kept for continuity, with a darker text tone because the original fails contrast on a light ground. Native view transitions and CSS replace the planned animation library, and moving three.js and the radio to `/lab` keeps them without paying for them on every visit, which is what the 1.5s LCP target needs.

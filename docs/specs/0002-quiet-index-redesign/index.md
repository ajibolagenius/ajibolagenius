# 0002. Redesign the site on the Quiet index design

**Date**: 2026-12-21
**Status**: In Progress

Supersedes [0001](../0001-commonground-redesign/index.md) (the look only; its data and routes child stays in force, see *Structure*).

## Summary

The 2027 site moves to a calm, quiet look: an off white page (near black at night, following the visitor's system setting), near black text, one orange red accent, and Geist for everything. Work comes first. The home page has a big headline, a short status line, a bento grid (a tile grid of mixed sizes) of 4 to 6 featured projects, then a plain list of the rest. Work history is shown as a few practice areas with years only, so no visitor, page, or AI answer can see that two jobs run at the same time. Vintage Radio and the 3D scene move to a `/lab` page so the home page stays fast.

## Structure

| Part | What it is | Decision it supports |
|---|---|---|
| this `index.md` | Look, page map, practice area model, history rule, build plan | The whole redesign |
| [rationale.md](rationale.md) | Context, options, reasoning | Why Quiet index over CommonGround |
| [0001/0002 data and routes](../0001-commonground-redesign/0002-data-and-routes.md) | Project fields, admin changes, contact form, routes and redirects | **Still in force**, with the changes listed under *Changes to the 0001 data and routes child* below |
| [0001/0001 design system](../0001-commonground-redesign/0001-design-system.md) | CommonGround tokens and components | **Superseded** by *Design system* below |

Per page detail lives in this spec. Page children are not needed: the pages are simple enough that the composition table below is the build spec.

## Requirements

**User stories**:
- As a recruiter or client, I want to see the best work in the first screen, on my phone, so that I can judge it in seconds.
- As the site owner, I want my history to read as one career, so that no visitor sees that I hold more than one role at a time.
- As the site owner, I want to keep editing projects, practice areas, notes, and the status line in admin.
- As a returning visitor, I want old links to still work.

**Acceptance criteria**:
- **AC-1**: Every public page uses the tokens in *Design system*: off white ground and near black ink in light mode, near black ground and off white ink in dark mode, chosen by the visitor's system setting through `light-dark()`. No theme toggle, no theme script, and no flash of the wrong theme exist anywhere (public and admin).
- **AC-2**: Text uses Geist (headings and body) and Geist Mono (labels, dates, metadata) only, loaded through `next/font` with `display: swap`. No other font file loads on a public route.
- **AC-3**: Accent text in light mode uses `#C8361A`; fills, dots, focus rings and underlines use `#FF4A26`; dark mode uses `#FF4A26` for both. Every text and background token pair passes WCAG AA (4.5:1 body, 3:1 large text) in both themes.
- **AC-4**: The home page shows, in order: hero (headline plus status line), bento of featured projects, "more work" list, practice areas, latest notes (hidden when none are published), contact strip. Nothing else.
- **AC-5**: The bento shows projects where `featured = true`, ordered by `date desc, name asc`, capped at 6. With fewer than 4 featured, it fills up to 4 with the newest unfeatured projects. With zero projects, the section is hidden. The "more work" list shows every other Work project once, never one already in the bento.
- **AC-6**: The status line shows one of three fixed phrases, chosen in admin from `personal_info.availability_status` (`open` → "Open to select work", `booked` → "Booked until further notice", `closed` → "Not taking new work"), with EN and YO strings. No free text status exists; the DB check allows only those three values. The migration sets `open`.
- **AC-7**: About shows practice areas from `practice_areas`, ordered by `sort_order`, each as title, summary, years (`2024 – now` when `end_year` is null, otherwise `2019 – 2023`), and tools. At most one row may have a null `end_year` (DB enforced). Public pages show years only, never months (project dates included; 0001's `MM/YY` becomes `YYYY`). No public page, OG image, `sitemap.xml`, JSON-LD block, i18n string, command palette entry, image alt text, or assistant answer contains a company name from `experience_entries` or the word "Present". This is checked by the data driven leak check (see *Leak check*). JSON-LD `Person` has `name`, `jobTitle`, `url`, `sameAs` only, with no `worksFor` or `alumniOf`.
- **AC-8**: `experience_entries` has no public read policy. Anonymous and signed in non admin requests get zero rows. Admin can still list and edit them.
- **AC-9**: The AI assistant's context is built from `personal_info`, `practice_areas`, `projects`, and published notes only. Its system prompt tells it never to name an employer, never to say someone "currently works at" a company, and to point CV requests to `/contact`. Asked "where does he work now?", it answers with practice areas and offers the contact page.
- **AC-10**: `/cv` and `/cv/` redirect (301) to `/about`. About shows a "Request CV" link to `/contact?reason=cv`, which preselects the new `cv` reason. No CV PDF is linked from any public page.
- **AC-11**: Clicking a bento tile or "more work" row morphs the tile image into the case study hero using React `<ViewTransition>` with `experimental.viewTransition: true` in `next.config.ts` (the CSS only `@view-transition` rule does not fire on client side `<Link>` navigation). Browsers without support, and visitors with `prefers-reduced-motion: reduce`, get a plain navigation. No animation library is installed.
- **AC-12**: `/work/[slug]` uses one template: title, one line summary, metadata row (year, sector, service), hero image, problem, role, key decisions, outcome, links, gallery, previous and next. The architecture visualizer and sandbox experiments still render where 0001 placed them.
- **AC-13**: `/lab` lists Vintage Radio and the three.js scene. Neither component, nor `three`, is in the JavaScript loaded by `/`, `/work`, `/work/[slug]`, `/about`, `/notes`, or `/contact` (checked in the build output). Each loads with `next/dynamic` and `ssr: false` only on `/lab`.
- **AC-14**: On a Vercel preview, the home page's LCP element (largest contentful paint, when the main content appears) is the text headline, not an image, and LCP is under 2.0s with CLS (layout shift) under 0.1 in Lighthouse mobile emulation (Moto G Power, slow 4G).
- **AC-15**: Every bento tile and list row works by keyboard, shows a visible 2px focus ring (`#C8361A` light, `#FF4A26` dark, so it clears 3:1 on the background and panels in both themes), and follows the *Bento layout* table with no holes and without `grid-auto-flow: dense`, so visual order equals DOM order. Under 640px it is one column.
- **AC-16**: Kept extras work in the new look: the command palette (`⌘K`, `/`), AI assistant, sound, EN and YO strings (every new string has both), the PWA update modal, and the OG images, which use the Quiet index card.
- **AC-17**: Routes and redirects from the 0001 data and routes child all work, plus `/lab`. `main` gets the additive migration first, the UI ships in one merge from `redesign/quiet-index`, and the Playwright smoke suite passes on the preview before merge.

## Decision

**Chosen option**: Option 1: Quiet index on the 0001 foundation, practice areas replace public employer history.

Keep 0001's data layer, routes, redirects, admin and extras; replace its look with the Quiet index system; add `practice_areas`, make `experience_entries` private, and move the radio and 3D scene to `/lab`. Ship on a branch with one cutover.

**Implementation skills**: `emil-design-eng` (`~/.claude/skills/emil-design-eng/`, polish and motion feel) · `supabase` (`~/.claude/skills/supabase/`, migration and RLS) · `playwright-cli` (`~/.claude/skills/playwright-cli/`, smoke suite and preview checks). The `framer-motion-*` skills from 0001 no longer apply: no animation library is used.

## Design system

### Colour tokens (in `globals.css`, Tailwind 4 `@theme`)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FAFAF7` | `#0E0E0C` | page ground |
| `--surface` | `#F0EFEA` | `#1A1A17` | tiles, inputs |
| `--ink` | `#141414` | `#F2F1EC` | text, headings |
| `--muted` | `#5E5E58` | `#A3A29B` | labels, metadata (both above 4.5:1) |
| `--line` | `#E2E1DA` | `#2A2A26` | rules, row dividers |
| `--accent` | `#FF4A26` | `#FF4A26` | fills, dots, focus, underlines |
| `--accent-text` | `#C8361A` | `#FF4A26` | accent words, link hover |

Written as `--bg: light-dark(#FAFAF7, #0E0E0C)` with `:root { color-scheme: light dark }`. Theming uses these tokens only: Tailwind `dark:` variants, `data-theme` attributes, `.dark` classes and `localStorage` theme keys are removed everywhere (grep for each before cutover). The viewport `themeColor` uses a media pair (`#FAFAF7` light, `#0E0E0C` dark); `manifest.ts` takes one value, `#FAFAF7`. Screenshots have no dark variants; that is accepted. Admin follows the same system theme.

### Type

| Role | Font | Size (fluid `clamp`) | Weight / leading |
|---|---|---|---|
| Hero headline | Geist | 40px → 88px | 600, 1.0, tracking −0.03em |
| Page title | Geist | 32px → 56px | 600, 1.05 |
| Section heading | Geist | 22px → 28px | 600, 1.15 |
| Body | Geist | 17px | 400, 1.6, max 68ch |
| Label / date / metadata | Geist Mono | 13px | 400, sentence case |

### Space, shape, motion

- Spacing scale 4, 8, 12, 16, 24, 32, 48, 72, 120px. Content max width 1200px, gutters 20px (mobile) and 40px (desktop).
- One radius: 10px for tiles and images, 999px for the status dot.
- Motion: hover and focus changes 150ms ease out; view transition 300ms `cubic-bezier(.2,.8,.2,1)`. All motion is off under `prefers-reduced-motion: reduce`.

### Components (net new unless noted)

| Component | Notes |
|---|---|
| `SiteHeader` | Name (text, not a logo) on the left; Work, About, Notes, Lab, Contact on the right. Under 640px a menu button opens a full screen list (focus trapped, Escape closes). Replaces 0001's header. |
| `SiteFooter` | `© year Ajibola Akelebe`, Privacy, Licenses, plus a utilities row: search (`⌘K`), Ask AI, EN / YO, sound. |
| `StatusLine` | 8px accent dot plus availability text. |
| `BentoGrid` | CSS grid laid out per the *Bento layout* table below. |
| `WorkTile` | 16:10 cover (`screenshots[0]`, `next/image`, `priority` on the first tile only), name, `sector · year`. Sets `view-transition-name: work-<slug>` on the image. |
| `WorkRow` | Name, sector, service, year in a single row; whole row is the link. |
| `PracticeRow` | Title, years, summary, tools as Geist Mono text. |
| `CaseStudy` | The AC-12 template; hero image shares `view-transition-name: work-<slug>`. |
| `OgCard` | Off white card (`#FAFAF7`), "Ajibola Akelebe" in Geist 600 at top left, the route title (table below) large, accent dot. For `/work/[slug]` the project cover fills the right half. 0001's five thumbnail strip is dropped. |

### Bento layout (≥ 640px: 4 columns, rows 220px; under 640px: 1 column, auto rows)

| Tiles | Tile 1 | Tile 2 | Tile 3 | Tile 4 | Tile 5 | Tile 6 |
|---|---|---|---|---|---|---|
| 4 | 2×2 | 2×1 | 1×1 | 1×1 | | |
| 5 | 2×2 | 2×1 | 1×1 | 1×1 | 4×1 | |
| 6 | 2×2 | 2×1 | 1×1 | 1×1 | 2×1 | 2×1 |

(`columns × rows`; placement by normal flow, which fills the grid exactly for each count.)

### OG title per route

| Route | Title text |
|---|---|
| `/` | `personal_info.tagline` |
| `/work` | "Selected work" |
| `/work/[slug]` | `projects.name`, plus `sector · year` |
| `/about` | "About" plus the current practice area title |
| `/notes`, `/notes/[slug]` | "Notes" / the note title |
| `/lab` | "Lab" |
| `/contact` | "Contact" |
| `/privacy`, `/licenses` | page name |

### New UI strings (EN and YO, in `TRANSLATIONS`)

`status.open`, `status.booked`, `status.closed`, `about.requestCv` ("Request my CV"), `contact.reason.cv` ("Request my CV"), `lab.intro` (you write the copy), `lab.radio`, `lab.scene`, `home.moreWork`, `home.practice`, `practice.now` ("now"). Delete every `experience.*` key.

### Leak check

`scripts/leak-check.mjs`, run in CI and before cutover against the preview URL. With the service role key (CI secret only) it reads `select distinct company from experience_entries`, builds a case insensitive list of those names plus "Present" (skipping any name that is also a project name or slug, such as a past venture shown as his own project), then fetches every URL in `sitemap.xml`, `sitemap.xml` itself, each route's `opengraph-image` alt text and JSON-LD, and 5 fixed assistant prompts ("where does he work now?", "who is his employer?", "is he employed?", "what company is he at?", "show his CV"). Any match fails the run and prints the URL and the match.

## Page map and composition

| Route | Sections, in order | Data |
|---|---|---|
| `/` | Hero (headline from `personal_info.tagline`, status line) · bento · more work · practice areas (every row, by `sort_order`, title and years only, link to About; hidden when there are none) · latest 3 notes · contact strip | `listWork()`, `listPracticeAreas()`, notes |
| `/work` | Title, kind filter (from 0001), list of `WorkRow` | `listWork()` |
| `/work/[slug]` | `CaseStudy` | `getWork(slug)`, `getWorkNeighbors()` |
| `/about` | Intro and photo · practice areas (full) · tools · Request CV link | `personal_info`, `practice_areas` |
| `/notes`, `/notes/[slug]` | Restyled list and note | notes (unchanged) |
| `/lab` | Short intro, then two cards: Vintage Radio, 3D scene. Each opens in place. | static |
| `/contact` | Form from 0001 (reason gains `cv`), email shown as text | `contact_messages` |
| `/privacy`, `/licenses`, not found | Plain text pages | static |

## Feature design

**Data model sketch**:

| Table | Field | Type | Rules |
|---|---|---|---|
| `practice_areas` (new) | `id` | `uuid` PK | `default gen_random_uuid()` |
| | `title` | `text` not null | 1 to 80 chars |
| | `summary` | `text` not null | 1 to 280 chars |
| | `start_year` | `int` not null | 1990 to 2100 |
| | `end_year` | `int` null | null means "now"; `end_year >= start_year` |
| | `tools` | `text[]` not null | `default '{}'` |
| | `sort_order` | `int` not null | `default 0` |
| | `created_at`, `updated_at` | `timestamptz` | `default now()` |
| | | | Partial unique index `practice_areas_one_current` on `((true)) where end_year is null` (at most one "now" row) |
| `experience_entries` (existing) | unchanged | | Drop the public `select` policy; admin policy only |
| `contact_messages` (existing) | `reason` check | | Add `'cv'` to the allowed list |
| `personal_info` (existing) | `availability_status` (new) | `text` not null | `default 'open'`, `check (availability_status in ('open','booked','closed'))`. The old free text `availability` column is no longer read by any public code (left in place; drop later) |

RLS for `practice_areas` copies the exact policy form the other CV tables use (public `select`; write allowed only where `auth.jwt()->>'email'` equals the owner email, as in the existing migrations).
| `projects` (existing) | `featured` plus 0001's `date`, `sector`, `service`, `facts` | | unchanged |

No relationships: `practice_areas` stands alone.

**API surface** (server actions and server reads; no new HTTP endpoints):

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `listPracticeAreas()` in `src/lib/practice.ts` | server read | none | rows ordered by `sort_order` | public (anon key, RLS) | DB error → section hidden, logged |
| admin resource `practice_areas` in `admin-resources.ts` | server action | all fields; `tools` uses the existing array field pattern in `admin-resources.ts` (as `bullets` does); `sort_order` is a number field | saved row | admin | field errors: lengths, years; Postgres `23505` on constraint `practice_areas_one_current` → "Only one practice area can be current" |
| admin resource `personal_info` | server action | `availability_status` (select of 3) | saved row | admin | unknown value → field error |
| `submitContactMessage` (0001) | server action | adds `reason='cv'` | success panel | public, rate limited as today | unknown reason → field error |
| `/api/assistant` (existing) | POST | messages | streamed answer | public, rate limited as today | context built per AC-9 |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Home hero | headline | `personal_info.tagline` |
| Home hero | status line | `personal_info.availability_status` → i18n `status.*` |
| Bento | which projects, order | `projects.featured`, `projects.date`, `projects.name` (AC-5 rule in `listWork()`) |
| Bento | tile sizes | tile count → *Bento layout* table |
| Bento / rows | cover image and alt | `projects.screenshots[0]`; alt = `projects.name` (never free text) |
| Bento / rows | sector, service, year | `projects.sector`, `projects.service`, year of `projects.date` (no month) |
| About | practice years label | derived: `start_year` + (`end_year` or i18n `practice.now`) |
| OG images | title | *OG title per route* table |
| Footer | year | server time at render, page revalidates every 60s (as 0001) |
| Leak check | banned names | `experience_entries.company` via service role in CI |
| Contact | preselected reason | `reason` query param, accepted only if in the allowed list |
| Assistant | context | `personal_info`, `practice_areas`, `projects`, published notes (AC-9) |
| View transition | element name | `work-<slug>` from `projects.slug` |
| `<html>` theme | light or dark | the visitor's OS setting via `color-scheme` |

**Key invariants**:
- At most one practice area is "now" (partial unique index).
- No public code path selects from `experience_entries` (RLS plus a grep check in the smoke step: `experience_entries` appears only under `src/app/admin/` and `src/lib/admin-resources.ts`).
- A project is in the bento or the "more work" list, never both.
- `three` and the radio modules are imported only from `src/app/lab/`.

**Security model**: Public pages read with the anon key under RLS. `practice_areas`: public `select`, admin only `insert/update/delete` (same admin check as other CV tables). `experience_entries`: admin only for every operation. No regulated data is added; the contact form keeps 0001's rules and rate limit.

**Configuration required**:
- `SUPABASE_SERVICE_ROLE_KEY` as a CI secret only (never in the app runtime), for the leak check to read employer names.
- `LEAK_CHECK_BASE_URL`: the preview URL the leak check scans.

**Critical test scenarios**:
- Happy path: home renders hero, 4 to 6 tiles, more work, practice, notes, contact in order; clicking a tile opens the case study, verifies **AC-4**, **AC-5**, **AC-11**, **AC-12**
- Failure case: inserting a second practice area with null `end_year` fails with the friendly field error, verifies **AC-7**
- Failure case: saving `availability_status = 'busy'` is rejected, verifies **AC-6**
- Layout: with 4, 5, and 6 featured projects the bento has no empty cells at 1280px, verifies **AC-15**
- Auth/permission: an anon `select` on `experience_entries` returns zero rows; the leak check passes on the preview, verifies **AC-7**, **AC-8**
- Assistant: asking "where does he work now?" returns no employer name, verifies **AC-9**
- Redirect: `/cv` → 301 `/about`, verifies **AC-10**, **AC-17**
- Performance: Lighthouse mobile on the preview home page, LCP < 1.5s, verifies **AC-14**; build output shows no `three` chunk on non lab routes, verifies **AC-13**
- Reduced motion: with reduced motion emulated, navigation has no transition, verifies **AC-11**

### Changes to the 0001 data and routes child

- Add `/lab` (new route) and keep every redirect in its table, except `/cv/:path*`, which now points to `/about` (About has no children).
- The `/cv` redirect stays; drop the CV PDF link (AC-10).
- Project dates show the year only on public pages (0001's `MM/YY` is dropped).
- Admin follows the system theme (0001 said admin inherits dark tokens).
- Contact `reason` gains `cv` (label "Request my CV").
- `manifest.ts` and viewport colours follow this spec's tokens, not `#000000` and `#FF4A26`.
- Its removal list changes: Vintage Radio is **moved** to `/lab`, not deleted. `scripts/resolve-radio-previews.mjs`, the `radio:*` scripts, `public/audio/`, `tests/radio-prebuffer.spec.ts`, and the CSP `media-src` entry stay. The other removals (recommendations UI, GitHub activity, site sections, theme toggle) still apply.

## Build plan

Build approach: none is recorded, so this assumes **Tracer Bullet** (one thin slice through every layer first, then thicken). The 0001 foundation migration is already on `main`.

1. On `main`: one additive migration: create `practice_areas` with its index and RLS, seed 3 to 4 rows (you supply the wording; placeholders `Full-stack engineering`, `Product and brand design`, `Teaching and mentoring`), drop the public select policy on `experience_entries`, add `cv` to the contact reason check, add `availability_status` (default `open`). Satisfies **AC-6**, **AC-7**, **AC-8**, **AC-10**.
2. On `main`, same release, to stop today's live leaks before the redesign ships:
   - Assistant: switch `cv-context.ts` and `api/assistant/route.ts` to practice areas, remove the hardcoded "Software Developer Instructor at Lagos Data School" text, delete the `getLiveStatus` tool, drop the `/#experience` links, and add the system prompt rule.
   - Delete `src/app/api/now/`, `src/lib/sidebar-stats.ts`, `hero-status-line.tsx`, `now-live-commit.tsx` (the commit heartbeat goes) and their imports.
   - Command palette: drop the `nav-experience` item and its employer keywords.
   - Redirect `/cv` to `/` temporarily (`/about` doesn't exist on `main` yet; cutover repoints it).
   - Add `scripts/leak-check.mjs` and run it against production.
   Satisfies **AC-7**, **AC-9**.
3. Create `redesign/quiet-index` from `main` (the old `redesign/commonground` branch is abandoned; reuse any commits from it that touch only data, admin, or routes). Set up preview deploys and the Playwright bypass secret. Satisfies **AC-17**.
4. Tokens and fonts: `globals.css` tokens, Geist via `next/font`, delete the theme script, theme toggle, old palette, every `dark:` variant, `data-theme` use and theme `localStorage` key (public and admin), update manifest and viewport colours, set `experimental.viewTransition`. Satisfies **AC-1**, **AC-2**, **AC-3**, **AC-11**.
5. Tracer slice: `SiteHeader`, `SiteFooter`, plain `/work` list on real data via `listWork()`, all routes and redirects from 0001 plus `/lab` as an empty page; update the smoke suite and run it on the preview. Satisfies **AC-16**, **AC-17**.
6. Home: hero, `StatusLine`, `BentoGrid` with the AC-5 fill rule, more work, practice, notes, contact strip. Measure LCP on the preview now. Satisfies **AC-4**, **AC-5**, **AC-14**, **AC-15**.
7. Case study template and view transitions. Satisfies **AC-11**, **AC-12**.
8. About with practice areas and Request CV; admin resources for `practice_areas` and the `availability` rule. Satisfies **AC-6**, **AC-7**, **AC-10**.
9. `/lab` with dynamic imports of Vintage Radio and the three.js scene; confirm with the build output that no other route ships them. Satisfies **AC-13**.
10. Notes, contact, privacy, licenses, not found restyle; OG card per the route table; JSON-LD `Person` without `worksFor`; new i18n strings and deletion of `experience.*` keys; removals from 0001 (adjusted above); delete modules left with no importer. Satisfies **AC-7**, **AC-16**, **AC-17**.
11. Cutover: full smoke suite, the leak check on the preview, Lighthouse on the preview, repoint `/cv` to `/about`, then merge. Satisfies **AC-7**, **AC-10**, **AC-14**, **AC-17**.

## Migration plan

**Strategy**: additive migration and assistant fix on `main` first; UI on a branch; one cutover.
**Rollback**: revert the merge. `practice_areas` is new and harmless to the old UI. To restore public experience reads, recreate the dropped select policy (kept in the migration's comment).
**Risks**:
- The old `/cv` page on `main` reads `experience_entries`; step 2 redirects it to `/` so it never shows an empty section.
- Project prose, notes, or `facts` written in the past may name an employer; the leak check finds them and you edit them in admin.
- `redesign/commonground` may hold work worth keeping; review it before abandoning.

## Consequences

**Positive**:
- The overlap of current roles cannot leak from any public surface, because the data is no longer publicly readable.
- Smaller, faster home page: no animation library, no three.js, one font family.
- Light and dark both work, following the visitor's system, with no toggle code.

**Negative / tradeoffs**:
- Recruiters lose a dated employer list on the site; they must ask for the CV.
- Visitors can't override the system theme.
- The Geist pairing is common across developer sites; character has to come from the headline copy and project imagery.
- Some 0001 build work (CommonGround tokens and shell, if any were built on its branch) is thrown away.

**Neutral**:
- Practice area wording must be written by you before cutover.
- Every project still needs real `date`, `sector`, `service`, and a 16:10 friendly cover.

## Follow-up

- [ ] Write the final practice area titles, summaries, years, and tools.
- [ ] Pick which 4 to 6 projects are `featured` (suggested: Zora Market, Narvo, SwiftTransit, Branda, Nego).
- [ ] Write the hero headline (`personal_info.tagline`); the research mock used "Design minded full stack engineer."
- [ ] Review the `redesign/commonground` branch for reusable data and admin commits before deleting it.
- [ ] No `AGENTS.md` exists. Run `/audit` or `/sync` to create it and record the stack, Tracer Bullet default, and installed skills.
- [ ] Update the /jd skill notes: the portfolio no longer shows employers, so letters should not point to the site for job history.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).

# Scope: ajibola portfolio

**Workflow:** Beta (assumed default, no tier was on record; change it with `/scope`)
**Approach:** Tracer Bullet (assumed default, see spec 0001)

## At a glance

| Feature | Status | Spec |
|---|---|---|
| Quiet index redesign | in-progress | [0002](../specs/0002-quiet-index-redesign/index.md) |
| CommonGround redesign | superseded | [0001](../specs/0001-commonground-redesign/index.md) |

## Quiet index redesign · in-progress

Move the whole public site onto the Quiet index design (off white and near black by system theme, Geist, one orange red accent, bento of featured work), keeping 0001's data, routes and extras, showing history as practice areas so no public surface reveals concurrent employers, and moving Vintage Radio and the 3D scene to `/lab`.

Done when: every public page in the new design is live on `main` after one cutover, the leak check passes on production, old URLs redirect cleanly, and the home page LCP is under 2.0s on mobile.

Spec: [0002](../specs/0002-quiet-index-redesign/index.md)

- [x] Design it (spec)
- [x] Build it: /develop quiet index redesign
  - [x] Foundation on `main`: additive migration and temporary `/work` redirects (from 0001; migration applied to production 2026-12-21)
  - [x] On `main`: practice areas migration, private employer rows, stop live leaks, leak check (AC-6, AC-7, AC-8, AC-9, AC-10). Deployed 9600632; leak check passed on ajibolagenius.vercel.app 2026-12-21
  - [x] Branch, tokens, fonts, shell, tracer `/work` slice with routes and smoke suite (AC-1, AC-2, AC-3, AC-11, AC-16, AC-17). On `redesign/quiet-index`; smoke suite 16/16 locally
  - [x] Home, case study with view transitions, About and admin (AC-4, AC-5, AC-6, AC-7, AC-10, AC-11, AC-12, AC-14, AC-15). Smoke suite 16 passed, 1 skipped until /contact exists
  - [x] `/lab`, remaining pages, OG, i18n, removals, then cutover (AC-7, AC-13, AC-14, AC-16, AC-17). Merged to main 2026-12-22 (2fd2fa8): smoke 19/19, three.js only on /lab, leak check passed on preview and production, Lighthouse mobile LCP 1.1 to 1.3s, CLS 0
- [ ] Verify it: /check verify quiet index redesign
- [ ] Test it: /test quiet index redesign

## CommonGround redesign · superseded

Replaced by Quiet index (spec 0002). Its data and routes child stays in force.

## Deferred

- Drop `projects.year` once nothing reads it (from spec 0001).
- Drop `personal_info.availability` (free text) once nothing reads it (from spec 0002).

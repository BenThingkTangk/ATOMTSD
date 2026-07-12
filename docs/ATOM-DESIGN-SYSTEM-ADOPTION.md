# ATOM design system adoption — Avant Pathfinder powered by ATOM

This app adopts the **ATOM + Nirmata Holdings Brand Design Standard v2.2.2**
(source ref `4dc80b9`). This document records how the system is applied here, how
to keep it in sync with upstream, and how to roll back if needed.

## What this surface is

A single, statically served concept deck: one file, `index.html`, at the repo
root. It is deployed by Vercel as a static site — there is no build step that
emits a bundle. All design-system tokens are therefore inlined into `index.html`
as CSS custom properties that mirror the canonical `src/tokens/*.ts` and
`globals.css` from the standard.

## How the standard is applied

- **Identity.** Single-source canonical teal `#00F0DF` (`--teal-core`). Product
  accent is `atom-core` (`data-product="atom-core"`), so the accent *is* the
  identity teal — no competing brand hue. One accent per surface.
- **Theme.** Dark-first. `<html data-theme="dark">` with layered near-black
  surfaces starting at `--bg-base: #050607` (never flat black). A light theme and
  a high-contrast opt-in are included and switchable via the header toggle
  (`data-theme` attribute).
- **Mark.** The ATOM orbital mark is inlined as SVG in the header lockup: teal
  nucleus + three elliptical orbits at 60° offsets + one traveling electron that
  encodes "live agent." The electron animation is disabled under
  `prefers-reduced-motion`.
- **Endorsement.** "ATOM, a Nirmata Holdings company" (comma, lowercase "a")
  appears in the header lockup and footer. Partner naming follows
  "{Partner} powered by ATOM".
- **Typography.** Cabinet Grotesk (display, 900), Satoshi (body), JetBrains Mono
  (mono), loaded with `display=swap` and a metric-matched display fallback.
  Fluid `clamp()` scale; 12px text floor.
- **Chrome.** The Ask ATOM panel uses the canonical traffic-light window chrome.
  Controls are **functional** (red = reset conversation, yellow = minimize
  transcript, green = expand transcript) so there are no dead controls.
- **Motion / a11y / state.** `--ease-atom` (cubic-bezier(0.16,1,0.3,1)); orbit /
  scan / breathe motifs; reduced-motion honored. Skip link, semantic landmarks,
  single h1, scroll-spy nav with `aria-current`, visible focus, `aria-live`
  status, designed loading/empty/ready states, 44×44 touch targets, no
  horizontal overflow at 320px.

## Prohibited patterns removed

No grid background, no gradient button fills (primary button is a solid accent
fill), no blue-purple gradient wallpaper (replaced by a single `.ambient-field`
radial), no neon blobs, no glassmorphism-everywhere, no dead controls, no rainbow
accent mixing. Off-canonical teals/blues from the previous design (`#2563eb`,
`#06b6d4`) were removed.

## Version metadata

`ATOM_DESIGN_SYSTEM_VERSION.json` is the machine-readable source of truth. It is
mirrored in-page by `<meta name="atom-design-system" content="2.2.2">` and
`window.ATOM_DESIGN_SYSTEM_VERSION`. Bump all three together.

## Keeping in sync with upstream

1. Pull the latest standard and note the new short ref and version.
2. Diff `src/app/globals.css` and `src/tokens/*.ts` in the standard against the
   inlined `:root` token block in `index.html`. Update changed token values.
3. Update `ATOM_DESIGN_SYSTEM_VERSION.json` (`version`, `sourceRef`,
   `adoptedAt`), the `<meta>` tag, and `window.ATOM_DESIGN_SYSTEM_VERSION`.
4. Run `npm run verify` (brand guard + tests). Fix any drift the guard reports.
5. QA on desktop and at 320px, dark and light, with reduced motion.

## Rollback

The change is delivered as a single squash-friendly branch and reviewed as a
draft PR, so rollback is a plain git revert of the merge/commit — no data
migration, no infrastructure change. Because the Vercel deploy stays static
(`vercel.json` sets `outputDirectory: "."`), reverting `index.html` restores the
exact prior deployment. To roll back only the design system while keeping content
edits, restore the previous `index.html` from git history and re-apply content
diffs manually.

## Known deviations from a literal upstream copy

- Tokens are **inlined** rather than imported, because this surface has no build
  pipeline. The inlined values are a mirror, not a fork — treat the standard as
  authoritative and re-sync per the steps above.
- SalesOS (the reference PR) is a full Vite/React app; this surface intentionally
  does **not** adopt its component/module structure. Only the visual + behavioral
  standard is adopted, adapted to a single static file.

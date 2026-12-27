---
title: Website
type: module
status: active
summary: The public Vite/React site in web/; configured single-file build and Pages deployment, with observed results owned by testing
tags: [website, docs, deploy]
covers: ["web/**"]
confidence: unverified
updated: 2026-12-27

verified_at: 4939e19fa97b1c89daa3c683b92f5ff46552c47b
verified_by: "Ctxfolio website source review agent"
verified_by_type: agent
---

# Website

## TL;DR

- The public site lives in `web/`: a static document with React islands, built by Vite. Its current editorial context-atelier direction is documented in [the design contract](../../../web/design-system/CONTRACT.md) and [the built design record](../../../web/DESIGN.md).
- A source and browser review of main checkpoint `4939e19fa97b` on 2026-12-27 confirmed the built/deployed artifact identity, current design and scoped behaviors. [Current website testing evidence](../../testing.md#current-website-source-review-2026-12-27) owns the observed results, caveats and deployment run.
- Static content and fallbacks remain useful without JavaScript. Demo data, confidence metadata, legacy transcripts and cost inputs are illustrative, not measured answer quality, security or performance.
- Candidate folio refresh: the compact hero uses a genuine original Blender-rendered sculpture at `web/src/art/folio.webp` (fictional source, layered wiki, next session); browser motion is optional CSS perspective, not live WebGL. The existing compilation controls move immediately below the hero. Dark canvas is pure black. The source fixes live motion preference changes by detaching pointer listeners and resetting depth; the previous limitation remains documented for the older checkpoint.

## Why it is built, not static

`web/index.html` is the static document; `web/src/main.tsx` calls
`mountApp` in `web/src/App.tsx` to mount only the interactive placeholders.
Typed demo data lives in `web/src/data/transcripts.ts` and
`web/src/data/page.ts`. When a claim changes, review both that data and the
static/accessibility fallbacks; a shared data module does not make all copy a
one-file update.

`web/package.json` declares website dependencies separately from the
zero-dependency CLI. `web/vite.config.ts` enables
`vite-plugin-singlefile` with no Vite base setting. Inlining is
configuration, not proof that every future asset is self-contained. The
current measured build and deployed subpath are recorded in
[testing evidence](../../testing.md#current-website-source-review-2026-12-27).
The renderer does not need a font CDN. Optional public release/CI badges in
`startLiveFacts` fetch two Shields JSON endpoints; when unavailable they
retain the static text. The document is self-contained for rendering, not
guaranteed to make zero network requests.

## Contracts

| Contract | Rule |
|---|---|
| No JavaScript | Core product copy and readable, illustrative fallbacks live in `web/index.html`. The theme control and enhanced demo interactions require JavaScript. |
| Reduced motion | Honor reduced-motion preference; retain functional manual controls. Startup and live reduced-motion changes disable pointer listener registration, reset angles and remove resting perspective; manual controls remain. The 4939e19 review below records the earlier limitation. |
| Off screen | `CompiledPage` uses `useOnScreen` and a timer; its autoplay is gated by intersection and cleaned up offscreen. Do not generalize that contract to every timer. |
| Contrast | Aim for WCAG AA text and applicable non-text contrast. Selected palette pair results and scope limits belong to the current testing evidence, not a site-wide conformance assertion. |
| Facts | Current runtime/version/dependency declarations come from their manifests/CLI; measured test/build/deploy results link [testing evidence](../../testing.md#verification-evidence). Examples and cost assumptions stay visibly illustrative or legacy and explicitly unmeasured. |
| Copy | ASD-STE100 guidance in `references/prompt-craft.md` informs clear, precise wording; avoid unsupported claims. |

## Layout

| Path | What lives here |
|---|---|
| `web/index.html` | static factual copy, tables, all static demo fallbacks and canonical published URL |
| `web/src/index.css` | token contract, light/dark, instrument styling, responsive breakpoints and CSS 3D depth |
| `web/src/fonts.css` | four self-hosted Fontsource WOFF2 faces, from three font families |
| `web/src/lib/theme.ts` | light/system/dark choice, session/persistent state and resolved token event |
| `web/src/lib/motion.ts` | reduced-motion and intersection hooks, reveal observer, scroll spy and optional public badge fetches |
| `web/src/lib/depth.ts` | `startDepthScenes`, pointer tilt with live media-query registration/reset/cleanup |
| `web/src/art/folio.webp`, `web/scripts/render-folio.py`, `web/scripts/prepare-folio.py` | original local Blender sculpture, optional offline preparation, embedded poster |
| `web/src/data/transcripts.ts`, `web/src/data/page.ts` | synthetic CLI, ledger and compiled-wiki fixtures and cost assumptions |
| `web/src/islands/` | compiled-page phases, Stop hook, CLI, ledger, cost chart and theme control |
| `web/src/App.tsx` | registry for page, hook, cli, ledger, cost, copybtn, theme; app mount and pagehide cleanup |

## Reviewed prior visual direction (main 4939e19)

The source at `4939e19fa97b` is a warm editorial publication with
Cormorant Garamond display type, Geist body and Geist Mono code, paper/light
and warm olive-gray dark surfaces, and vermilion/coral accent. The hero
places the proposition beside a dimensional synthetic workspace. The
[design contract](../../../web/design-system/CONTRACT.md) owns visual values;
do not replace this identity on the basis of the older cobalt workbench
description alone. Three typesetting families are served as four
OFL-licensed normal/italic/variable faces; Radix icons are MIT licensed.

The cost island uses an SVG plot and native accessible range input, not a
canvas. Compiled document playback uses an intersection-gated interval;
streaming terminal and Stop hook examples use their own finite intervals
and respond to live reduced-motion changes. Keyboard shortcuts refuse
modified keys, and the Stop example follows scroll only while following the
bottom. Theme metadata reads the CSS surface and an in-session choice survives
blocked storage; BFCache pagehide preserves roots.

The 2026-12-27 fresh-browser review confirmed real CSS pointer tilt,
compiled-page autoplay/offscreen pause, and reduced-motion manual phases;
it also reproduced that `startDepthScenes` installs listeners only
according to the initial media query. After a live change to reduced motion
the installed listener still updates depth angles on pointer movement.
The claim that all pointer motion stops on live preference changes is
not supported. A future targeted fix should watch preference changes and
remove/reset the tilt state; no source behavior was changed in this review.

## Theming

Light and dark themes, plus a system option. The choice is stored under
the `pcs-theme` key in localStorage when available. An inline head script
sets the initial theme before the island mounts. The console has its own
dark tokens in both appearances; its surface is deeper in dark mode.
The live system preference and theme events are handled by
`web/src/lib/theme.ts`. Retain the intentional editorial light mode.

## Gotchas

- Current plot and depth rendering use SVG/CSS. Do not infer an active canvas
  animation from the historical canvas-related utility comments.
- Streamed terminal output is aria-hidden and accompanied by a full
  unstreamed screen-reader representation. Demo text must remain versioned
  or illustrative, including when JavaScript is disabled.
- `vite-plugin-singlefile` inlines dependencies; new public-file assets
  could remain external. Always inspect the generated build before release.
- `web/README.md` still describes the old project name, amber style and
  original Pages path. The current canonical URL comes from the root
  manifest and static HTML, the current visual contract from the design
  files. That older README needs a separately reviewed refresh; changes
  under web can trigger Pages publication on main.

## Deploy

`.github/workflows/pages.yml` runs on main pushes touching web or the
workflow itself, and on manual dispatch. It uses Node 24, installs from
the website lockfile, runs the build, checks for an HTML output, uploads
the distribution and deploys the Pages artifact. The asset-directory
check only warns; the workflow configuration alone does not prove an
entirely inline artifact. Actual current build and Pages evidence belongs
to [testing](../../testing.md#current-website-source-review-2026-12-27).
This review did not trigger deployment.

## Historical provenance

The 2026-10-21 legacy checkpoint `b7e58d6586c2` was explicitly unverified;
the 2026-10-24 local review recorded dirty snapshot
`e2d778dd481d718c35d99aa6dec3af4ccf6a055941d55abcbeb9853b0442016d`.
These historical records are not clean proof or renewed semantic
verification. The new declared agent checkpoint is a clean source-review
reference, not authenticated human signoff or broad verified confidence.

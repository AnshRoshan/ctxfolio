---
title: Website
type: module
status: active
summary: Static Vite/React product site with frameless native WebGL illustrations, local stills, and interactive documentation
tags: [website, docs, deploy]
covers: ["web/**", "tests/website/**", ".github/workflows/website-check.yml"]
confidence: unverified
updated: 2026-12-27
---

# Website

## TL;DR

- The public Vite/React site lives in `web/`. Its open-canvas design uses original
  frameless procedural WebGL sculptures, local renderer-derived stills, and
  Geist typography on a pure-black default canvas. [Design contract](../../../web/design-system/CONTRACT.md)
  and [design record](../../../web/DESIGN.md) own layout and scoped visual evidence.
- It retains the original synthetic workbench, CLI, cost, ledger and hook
  examples. Dense technical content is grouped into native expandable chapters;
  original fragment links and static fallback copy remain available.
- The three sculptures are conceptual source/wiki/session, selective evidence
  reading and agent-continuity illustrations, not real model state or measured
  performance. Native animation is optional; reduced motion or unavailable
  WebGL uses the same locally bundled stills.
- A local built preview is not publication. Existing Pages deployment remains
  unchanged. [Historical website evidence](../../testing.md#current-website-source-review-2026-12-27)
  is for its named earlier checkpoint until a new artifact is verified.

## Boundaries and owner paths

| Path | Contract |
|---|---|
| `web/index.html` | Static factual copy, chapter anchors, demo fallbacks and canonical URL |
| `web/src/index.css` | Effective design palette, frameless layout, responsive instruments |
| `web/src/fonts.css` | Self-hosted Geist and Geist Mono variable faces |
| `web/src/lib/theme.ts` | Theme choice, default dark, explicit system persistence |
| `web/src/lib/studio.ts` | Original procedural geometry and local WebGL animation/fallback |
| `web/src/art/scene-hero.webp`, `scene-route.webp`, `scene-team.webp` | Native renderer-derived stills |
| `web/src/lib/depth.ts` | Existing pointer depth and live motion-preference cleanup |
| `web/src/data/transcripts.ts`, `web/src/data/page.ts` | Synthetic / legacy examples and cost assumptions |
| `web/src/islands/` | Real browser controls, not model or repository calls |
| `web/src/App.tsx` | Mount, motion setup/cleanup and chapter fragment navigation |

`web/package.json` declares website dependencies separately from the
zero-dependency CLI. `vite-plugin-singlefile` inlines the local website
assets; the artifact itself must be verified for each new build. The
previous optional Shields badge fetch is not mounted in this design. A
static release value links to the published release and the verification
link leads to the evidence owner; it does not imply live CI status.

## Contracts

- No JavaScript: the static document, native chapter disclosures and
  locally embedded images stay readable. Enhanced phase controls require JS.
- Motion: native geometry has a visible-area/visibility gate, explicit pause
  and reduce-motion/context-failure still fallback. Existing manual demo
  controls remain usable when decorative animation is disabled.
- Content: preserve synthetic, legacy and illustrative qualifiers. A
  confidence stamp is metadata, not proof of review; graph inputs are not
  measured token savings.
- Design: decorative sculptures and related supporting exhibits have no
  enclosing stage/card background, border, grid, header/footer or shadow.
  Functional instrument surfaces remain readable.
- Evidence: scope tests to the actual checked build; never equate local
  visual screenshots with remote deployment.

## Historical provenance

Main checkpoint `4939e19fa97b` documented a warm editorial site with older
CSS depth behavior. The later linked-folio checkpoint `cb1cbcd974dc`
introduced original Blender still art with CSS motion. Those records
are intentionally historical; the current source changes to native
procedural WebGL and a different visual identity. Their prior verification
lives in the testing owner; this design note is not semantic verification
of a newly deployed artifact.

## Deploy

The existing Pages workflow runs a locked Node 24 website build on main
pushes that touch `web/**` or the workflow, and on manual dispatch.
The source branch does not publish anything. Verify a normal deployment's
exact artifact and public URL separately before claiming it is live.

## Pull-request verification candidate

The dedicated `.github/workflows/website-check.yml` is a read-only, path-filtered
PR gate, not the existing main Pages publication. It verifies the locked
website build with dependency install lifecycle scripts disabled, TypeScript,
the depth lifecycle, one bounded HTML artifact (static asset references),
and local browser controls. `tests/website/check-built-site.py` uses only the
Python standard library; `tests/website/ci-browser.mjs` serves the built file on
loopback and runs the existing CDP tests with isolated browser profiles.

Incoming PRs retain the Chrome sandbox and default safe graphics policy.
Native pixels are checked when available and the still fallback is explicitly
reported otherwise; this is not an unconditional hardware/SwiftShader gate.
Unsafe software rendering or no-sandbox options are rejected for PR events.
Local verification and source scope are recorded with the testing owner;
no site content, release, deploy permissions or hosting changed.

The new QA scripts and [contributor guide](../../../docs/website-verification.md) are outside `web/` so a verification-only merge does not trigger the existing Pages path filter.

- 2027-01-01 grouped dependency candidate: web-only Vite 8.3.5 requires a Vite-8-compatible React plugin; @vitejs/plugin-react 6.0.5 was selected and validated with Tailwind 4.3.3, tailwind-merge 3.7.0 and singlefile 2.3.4. Exact versions remain in the manifest/lock. A clean locked install, TypeScript, depth lifecycle and single-file artifact guards passed locally on Node 24.24.0 (631,679 UTF-8 bytes). Mounted-browser and deployment checks are separate.

---
title: Website redesign
type: feature
status: complete
summary: User-authorized modern redesign of the public website with factual content and interactive/static behavior preserved
tags: [website, design, accessibility]
covers: [web/**]
related: [../codebase/modules/website.md, ../testing.md]
updated: 2026-12-30
confidence: unverified

verified_at: 4939e19fa97b1c89daa3c683b92f5ff46552c47b
verified_by: "Ctxfolio website source review agent"
verified_by_type: agent
---

# Website Redesign

## TL;DR

- The user requested a complete, beautiful modern website redesign and approved creative control, preserving product facts, install commands, demos, themes, and no-JavaScript support.
- Boundary: public website presentation and UI behavior only. CLI behavior, release versions and remote publication are unchanged.
- Visual decisions belong to [the design contract](../../web/design-system/CONTRACT.md); actual checks belong to [testing evidence](../testing.md#verification-evidence).

## What to build

Historical design brief (2026-10-24): The earlier brief requested replacing the cream/serif engineering folio with a neutral/cobalt context workbench, self-hosted Geist typography, a clear two-line proposition, source/wiki/session demonstration, responsive navigation and varied content rhythm. Reuse the real React islands; keep every fragment target and synthetic/legacy qualification. Repair chart contrast, motion liveness, keyboard shortcut handling, clipboard error feedback, and theme/BFCache behavior.

## Explicitly NOT in this spec

No CLI changes, invented customer proof or savings, release changes, remote deploy, or new application framework.

## Clarifications

The 2026-10-24 completion record says the user delegated the design choice and subsequently requested quicker completion; this is historical context, not fresh human signoff. This supersedes Feature 09's historical no-redesign boundary for this new unit, not its factual-truth requirements.

## Value sources

Existing factual passages and installation commands: web/index.html. Synthetic demonstration content: web/src/data/page.ts and web/src/data/transcripts.ts. Design choices: user's approved creative control and web/design-system/CONTRACT.md. Verification: web/tests/browser-check.mjs and testing evidence.

## Verification checklist

Historical completion checklist recorded on 2026-10-24, not refreshed by the current source review.

- [x] Production build and TypeScript check pass
- [x] Desktop and mobile layouts have no document overflow
- [x] Light/dark selection and persistence work
- [x] Real no-JavaScript static fallbacks remain readable
- [x] Demo rails, keyboard slider/Stop, CLI switch, ledger cycles and copy commands work
- [x] Factual truth guard and design token contract pass
- [x] Primary and secondary text pairs pass WCAG AA contrast checks

## Evidence and remaining closure

The historical completion record referred to local browser evidence at
web/.impeccable/review/checks.json, an independent ship review and full
self-test. That original ignored evidence is not present in the checked-in
main checkpoint; none of those October assertions are freshly certified by
this review. The earlier dirty snapshot
`ece5d7c80d2e7b21cbbcc7cfd7e2d5ef55560188533fcb98ccb2daa06d3f1329`
remains historical and unverified.

## Approved candidate follow-up (2026-12-27)

The newer website preference calls for a purposeful glossy original 3D illustration, a compact hero and clean black dark canvas. The linked-folio sculpture represents the actual source-to-wiki-to-session workflow; the original compilation demo, section anchors, install commands, system/light/dark choices and no-JavaScript text are retained. This is a local candidate, not a published result. The renderer and optional artifact preparation are art-development tools, not CLI or runtime browser dependencies. Live reduced-motion pointer handling now responds to media changes. See [the design contract](../../web/design-system/CONTRACT.md) and [testing](../testing.md#verification-evidence). The prior declared main stamp remains a historical scoped checkpoint; no confidence status is upgraded.

## Prior source review (2026-12-27)

Prior checkpoint `4939e19fa97b` is the **editorial context atelier**,
not the neutral/cobalt direction in the historical brief. The source
uses an asymmetrical editorial heading, Cormorant display type,
Geist/Geist Mono, a synthetic compilation instrument, paper light and
olive-toned dark palettes, single vermilion/coral accent, real CSS
perspective and fine-pointer tilt. The current
[design contract](../../web/design-system/CONTRACT.md) owns that direction;
the [website owner](../codebase/modules/website.md) describes the source
contracts. Do not reinterpret the older design brief as a new design request.

Fresh local build, type check, browser interaction and responsive checks,
genuine script-disabled fallback, sampled contrast pairs, pointer depth
and current Pages byte identity were measured independently. The final
motion check was completed in a fresh browser after the original harness
stalled during its final no-JavaScript-to-JavaScript reload. Live reduced
motion prevents autoplay, but a preference change on an already-mounted
page still leaves the pointer tilt handler active. No comprehensive WCAG
certification, historical finish-review score or user approval was reasserted.
All observed results and limitations live in
[current testing evidence](../testing.md#current-website-source-review-2026-12-27).
The clean declared agent checkpoint references that scoped current source
review; the historical feature retains unverified confidence. No source design,
package release or remote deployment changed in this review.
.
## Open-canvas design follow-up (2026-12-27)

The user-reviewed frameless design uses actual local WebGL geometry and native-rendered stills directly on the pure-black page. It retains the synthetic workbench and existing CLI/guide controls, including static fallbacks and all original anchors. The source-only follow-up does not claim a new publication or semantic verification. [Current design record](../../web/DESIGN.md) owns the scoped visual decisions and exact local checks; the previous main stamp is historical.

## Compact navigation follow-up (candidate)

The existing native mobile Menu closes on ordinary valid local fragment activation (including the current hash) and moves focus to the selected section; Escape closes it and returns focus to Menu. Native fragment URL/scroll and no-JS disclosure are preserved, with no desktop layout change or redesigned content. The production-module lifecycle and focused TypeScript probes passed locally. Real pointer/keyboard and no-JS checks at 320/390 px are added to the existing mounted fixture, not yet executed; no publication occurred.

The first hosted candidate reached the mounted keyboard test but failed an unexpected Tab focus assertion. The fixture now asserts actual summary opening and link order with native keyboard event data. No product styling, navigation logic or publication changed; hosted revalidation is pending.

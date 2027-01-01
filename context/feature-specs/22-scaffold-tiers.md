---
title: Scaffold tiers
type: feature
status: complete
summary: Useful small scaffolds with explicit profile extras and preservation-first upgrades
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Scaffold tiers

## TL;DR

- Goal: reduce setup placeholder debt while retaining useful routing, memory and architecture owners.
- Boundary: new scaffold selection, never deletion or rewriting of user-owned pages.

## What to build

Lite creates populated core knowledge owners plus shared entrypoints, the shared issue owner and memory. Standard is the default and adds useful testing, manifest and planning owners. Full explicitly enables detected profile extras and retains template-based authoring. Conflicting tier selectors fail before writes. Existing files and unknown config keys survive upgrades and downgrades. Queues start blank.

## Explicitly NOT in this spec

No inferred application architecture, automatic task generation or user-file deletion.

## Clarifications

Legacy no-full/no-ui/portable-pointers remain supported. Full/no-full resolves conservatively without extras. Every existing file remains authoritative.

## Value sources

| Value | Source |
|---|---|
| Tier selection | Explicit CLI flags; standard default |
| Languages and kinds | Existing detect API |
| Architecture claims | Deliberately unknown until source verification |

## Verification checklist

- [x] Focused tier selection and populated-lite checks
- [x] Upgrade preserves authored files and blank queue
- [x] Consolidated local review/fixes and functional suite by integrating parent


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (22): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Tier selection, defaults, generated templates and preservation of human files are unchanged. No new default presentation or install option; bounded optional cache refresh cannot cancel a successful authored change. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Scaffold tier selectors, INIT_MAP, templates and preserve-existing behavior are unchanged. The tutorial uses explicit synthetic local setup; packet and federation modes are read-only and do not silently install a tier. Profile selection remains distinct from tier. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Scaffold tiers, selectors/defaults, INIT_MAP/templates and preserve-existing/blank queues are unchanged. Implicit cursor preflight is on the read-only packet, not scaffold/init/setup; shared boundary installs no tier. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Lite/standard/full tier selection, `INIT_MAP` and existing-page preservation are untouched; protocol setup remains an explicit server invocation rather than a new scaffold operation. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: No tier-selection predicates, INIT_MAP, templates, queue or existing file preservation rules change. Only an explicit local read-only brief can reserve currently selected project owners. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Actual setup keeps the same `INIT_MAP` predicates, pure shared `scaffoldEntries(tier)` filter and preserve-existing logic. `setup --dry-run` now reports bounded static/conditional candidate destinations, excludes impossible explicit `--no-ui` rows, does not classify actual manifest contents, and separates tier from later handoff profile. It is not a complete future write set or apply permission. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Existing tier and template selection rules stay intact. A completed ordinary setup still refreshes the index; compact fallback only changes its generated block when necessary. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Init/setup help exits before planning or applying a tier, including explicit layout and dry-run arguments. Ordinary tier exclusivity/default, scaffoldEntries, and authored-content preservation remain unchanged; help is not tier validation or setup approval. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: The explicit search runs after existing disposable setup and changes no tier selectors, LITE/STANDARD pages, scaffoldEntries or setup/init preservation. No new tier or generated scaffold is claimed. Scoped ADR list review: List uses existing canonical wiki after local context preflight, not a tier decision or scaffold proposal. Ordinary tier predicates/defaults, INIT_MAP/scaffoldEntries and authored-content preservation unchanged; projection completeness is not scaffold inventory/approval.

Read-only decision checks inspect the selected root; they do not choose a scaffold tier or repair an absent context directory. The tier predicates and setup writes are unchanged.

A missing import is reported unknown rather than creating a scaffold or rebuilding one. The tier selection and initialization predicates are unchanged.

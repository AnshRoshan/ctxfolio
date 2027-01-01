---
title: Declared host matrix
type: feature
status: complete
summary: Make host capabilities and install destinations explicit without guessing discovery
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Declared host matrix

## TL;DR

- Goal: Make host capabilities and install destinations explicit without guessing discovery.
- Boundary: Add ctx hosts with named evidence and declared-not-live-verified capability rows.

## What to build

Add ctx hosts with named evidence and declared-not-live-verified capability rows. Skill installation defaults to the shared ~/.agents/skills destination; Claude and Qoder remain explicit targets, and legacy auto selects only shared home. --host selects declared ids and persists unknown-safe config. Explicit Qoder project skill discovery uses existing generated adapters or staged relative symlink transaction; preserve all D-7 native aliases and conflicts.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

Implemented and integrated; the single consolidated local review/fix pass and functional verification are complete. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Capability evidence | Existing templates, adapter targets and D-6/D-7 contracts |
| Host selection | Explicit --host or persisted config |
| Install home | TOOL_HOMES and os.homedir, never environment secrets |

## Verification checklist

- [x] Matrix distinguishes declarations from live verification
- [x] Unknown host rejected before writes; Qoder opt-in discovery resolves
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (24): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Host matrix, aliases, declared destination and install behavior remain unchanged. Profile preference is explicit and independent of model/provider environment hints; no live host capability inference. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Declared HOST_MATRIX, settings destinations and host capability verification remain unchanged. The optional packet tool is an explicit server startup feature, not a provider/host inference or live native integration claim. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Host IDs/capability declarations, TOOL_HOMES and installation/Qoder/resource aliases are unchanged. The guide clarifies explicit absolute root, opt-in tools and decoded readiness without live host verification, modern protocol claims or identity inference. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The declared host capability matrix, `TOOL_HOMES`, native config paths and declared-not-live-verified scope are unchanged. A legacy client must accept the actual returned implemented revision; date fallback does not certify a newer protocol or infer model identity. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Active compact/guided profile is the existing declared project/agent/CLI preference; no new host or capability inference. Host IDs, TOOL_HOMES, Qoder opt-in discovery and native adapter configuration are unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Existing host settings are presence-only, not parsed; directory aliases are checked only against declared relative metadata, not a live host. The host matrix/TOOL_HOMES remain unchanged; no global home lookup or guessed host/model choice in preflight. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: No host capability, loader, native layout or install destination change is involved in the catalog slice; no native-host certification. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

A version request combined with help and operational extras fails before declaration lookup; innocuous root is inert. Ordinary declared host matrix, tool homes, explicit Qoder adapter/destination and preservation remain unchanged. No live-host certification is claimed. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Declared host matrix, tool homes, Qoder destinations and adapter rules remain unchanged. Locale-folding of stored text is not host/provider inference or live-host verification. Scoped ADR list review: List generic refusal uses existing local configuration/root, not host/provider probing. Declared matrix, tool homes, Qoder destinations and adapter logic unchanged; no live-host inference or certification.

The decision validator does not query a host or establish host compatibility. The declared host table and its verification labels are unchanged.

The option does not execute a host probe or claim native host availability. Existing hosts data and platform checks are unchanged.

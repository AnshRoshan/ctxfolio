---
title: Derived facts
type: feature
status: complete
summary: Generate source-backed project facts and flag unowned live copies of measurable counts or versions
tags: [facts, derived, lint]
covers: [scripts/ctx.mjs, tests/run.mjs]
related: [../testing.md, ./12-cli-library-profile-gating.md]
updated: 2026-12-30
---

# Derived Facts

## TL;DR

- Goal: current derived counts/declared versions have one generated owner with named sources; old handwritten live inventories are detectable.
- Boundary: facts JSON/markdown derived block and focused lint rule. Historical evidence remains historical.

## What to build

1. Add `ctx facts --json` as a read-only report of deterministic page/source/stale/coverage/orient facts and declared package/CLI versions. Each value names its source; never invent a test result.
2. Add explicit `ctx facts --write` to refresh a marked generated block in context/facts.md using the existing lock/atomic writer. Preserve surrounding authored content.
3. Lint generated block drift and narrowly recognized live copied test/page/doctor counts or versions without an owning-source link. Exclude dated evidence, historical specs/logs, code/examples and the generated owner; avoid blanket number lint.
4. Add targeted tests for correct sources/JSON, idempotent preservation, mismatches and legitimate historical/source-linked claims.

## Explicitly NOT in this spec

- Do not execute the full suite to claim a test count, call models/network or add dependencies.
- Do not implement provenance16, retrieval17 or eval18.
- Do not run separate review/full CI; final verification is consolidated by D-15.

## Clarifications

- Derived facts mean deterministic current project metadata; measured test/eval outcomes require their separately recorded evidence.
- Writing is explicit; read-only report never stamps/logs/updates files.

## Value sources

| Value | Comes from |
|---|---|
| Current page/source/coverage/orient metrics | Existing pages/sourceFiles/staleReport/orientationFiles helpers |
| Declared versions | package.json and copied CLI VERSION |
| Mutation safety | Existing withLock/atomicWrite |

## Verification checklist

- [x] Fact values have named sources and read-only mode writes nothing
- [x] Explicit generated block refresh preserves authored content and detects drift
- [x] Focused copied-live-claim lint triggers without flagging dated/source-linked evidence
- [x] Targeted checks and final consolidated local verification pass


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (13): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The deterministic facts calculation, source attribution and truth guard remain unchanged. New storage totals and synthetic efficiency results are distinct from canonical page facts; regenerate the marked facts block after the actual changes. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Facts source/count calculation, explicit marked-block writes and lint drift guard remain. The new developer and regression source inventory requires actual generated facts refresh; packet bytes, audit counts and fixture evidence are distinct declared measurements, not model usage. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Facts calculation and marked-block drift guard remain unchanged; refresh generated facts against the genuinely reviewed documentation and current source. Packet trust results are fixture evidence, not generated counts or model measures. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: `factsReport`, named inventory sources and generated-block truth check are unchanged. Refresh the recorded facts from the current checkout after owner review; the negotiation test count is focused test evidence rather than a derived inventory. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: No change to facts definitions, read-only reporting, named sources or marked-block update rule. New measured route fixture evidence belongs to testing; live facts must be recounted after this actual owner review. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Derived `factsReport` inventory and named sources remain unchanged. The preflight reports fixed-path states and an explicit incomplete flag, not a new source count or generated persisted fact; refresh existing facts after this scope review. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Fact inventory, coverage and orientation-estimate attribution remain unchanged. Recalculate actual facts on the integrated source; isolated byte measurements are not universal live counts. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Early help performs no facts calculation or marked-block write. Ordinary facts definitions, named source attribution, explicit lock/write and drift guard are unchanged. The generated block is recomputed from actual reviewed source state, not manually adjusted; historical evidence remains unchanged. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Lookup status/count/limit/truncation are ephemeral imported-index observations, not persisted generated facts, owner counts or model results. Named facts definitions and explicit block write/drift guard remain unchanged; actual facts are recomputed from reviewed source. Scoped ADR list review: ADR projected counts and count-only validation are ephemeral observations, not persisted generated facts or exhaustive inventory. Named facts, explicit marked-block write and drift guard unchanged; actual generated facts are recomputed from reviewed state.

Validator counts are per invocation, not persisted facts, model evidence or a generated fact block. The facts reader and writer were not changed.

The optional counts derive from an existing transient search; they neither write facts nor establish a complete source inventory.

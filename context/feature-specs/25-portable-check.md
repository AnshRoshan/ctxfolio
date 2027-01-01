---
title: Portable context checks
type: feature
status: complete
summary: Expose one read-only gate summary usable by every host and CI
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Portable context checks

## TL;DR

- Goal: Expose one read-only gate summary usable by every host and CI.
- Boundary: Add ctx check --gates lint,stale,coverage,impact,doctor using existing JSON APIs in bounded Node subprocesses without a shell.

## What to build

Add ctx check --gates lint,stale,coverage,impact,doctor using existing JSON APIs in bounded Node subprocesses without a shell. Default gates are lint and stale, optional coverage/impact/doctor are explicit. Return a single JSON or human summary and nonzero failure exit; never repair or assume Claude hook availability. Existing doctor remains available explicitly, including its declared Claude wiring checks.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

Implemented and integrated; the single consolidated local review/fix pass and functional verification are complete. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Gate status | Existing gate JSON ok and errors contracts |
| Default gates | CLI portable policy: lint, stale |

## Verification checklist

- [x] One JSON summary and unchanged files on a read-only check
- [x] Invalid gates and repair flags refused; failed lint visible
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (25): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The existing bounded no-shell read-only check gate set and default lint/stale remain. Explicit storage and federation status are separate diagnostics rather than silently expanding those gates; no automatic repair. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Existing bounded no-shell check summary and opt-in gate set remain, with no automatic repairs. Versioned local packet/shared federation commands are separate read-only surfaces rather than silently adding to check gates. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: The portable check/no-shell gate map, default lint/stale and opt-in selection are unchanged. Additional cursor and cross-scope preflight are explicit packet/shared operations, not implicit check-gate expansion or repair. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: `ctx check` gate map, subprocess limits, no-shell invocation and lint/stale defaults are unchanged. The legacy handshake fallback is not a new gate, a repair action or an implicit MCP launch. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The read-only check gate list and JSON aggregation, lint/stale/coverage/impact/doctor APIs and nonzero failure semantics are unchanged. Literal selection review changes only its explicit brief readiness and is not a new global gate. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: `setup --dry-run` is a separate read-only branch, not an implicit `ctx check` expansion. Existing default lint/stale gates, selected gate execution and no-shell subprocess contract remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Read-only check gate, JSON/failure semantics and mutation refusals are unchanged; bounded catalog functional evidence belongs to the separate focused harness. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help exits before check dispatch or subprocess invocation and gives usage, not a gate result. Ordinary explicit gate allowlist, no-write/fix refusal, bounded child-process execution and aggregate check status remain unchanged. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Ordinary portable check defaults, allowlist, bounded subprocess, repair refusal and aggregate exit contract remain unchanged. Lookup metadata is not a check verdict or freshness proof. Scoped ADR list review: Counting existing ADR diagnostics is not a new check or lint gate, exhaustive inventory, or semantic verification. Existing check defaults/allowlist/no-repair/bounded child and JSON exits remain unchanged.

Standalone `adr check` is not a new gate in `ctx check`. The existing lint gate still consumes the same detailed ADR diagnostics; the portable gate list and exit rules are unchanged.

Standalone symbol explanation is not a portable health gate. The existing check-gate list, invocations, diagnostics and exit policy are unchanged.

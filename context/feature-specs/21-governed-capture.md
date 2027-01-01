---
title: Governed git session capture
type: feature
status: complete
summary: Deterministic metadata-only git digest with isolated inbox and hash-bound declared-human approval before draft promotion
covers: [scripts/ctx.mjs, tests/batch17-21.mjs]
updated: 2026-12-30
confidence: inferred
---

# Governed git session capture

## TL;DR
- Goal: retain a deterministic session digest without covertly copying prose, leaking secrets or promoting untrusted claims.
- Boundary: ctx capture digest/approve/promote; explicit inbox is outside wiki retrieval.
- Three focused checks passed; shared Feature 15/16 quarantine/provenance guard hooks are integrated and final consolidated local verification passed (D-15).

## What to build
1. Hash local HEAD/base plus sorted changed/dirty project paths and opaque content hashes; no diffs, file prose, commit messages or model summaries.
2. Default digest is read-only; --write explicitly stores a content-addressed inbox JSON without overwriting edited records.
3. Require separate full-hash --human --approved-by declared-human approval; never automatically approve/promote.
4. Promote only approved digest with unchanged HEAD/source hashes to a new ordinary context markdown draft/inferred page, with authored attribution and provenance; refuse raw/inbox/core/secret/outside/existing destinations.
5. Invoke available propagationProblems/pageProvenance validators at capturePromotionGuard before publication; never stamp verified status or bypass raw quarantine.

## Explicitly NOT in this spec
- Source prose or secret-file capture, automatic promotion, source edits/overwrites, self-verification, authenticated identity claims or model memory.

## Clarifications
- --human is declared attestation, not identity authentication; agents must not impersonate the approving human.
- Raw and secret paths are excluded before content reads. Generated draft contains metadata only and must not be treated as a claim owner without later evidence.
- Integrated Feature 15/16 helpers block promotion on errors; warnings retain draft/inferred status.
- Approval preserves hash and actor/date; freshness checks repeat before promotion.

## Value sources
| Value | Comes from |
|---|---|
| Observed digest | Reliable git HEAD/status/changedSince and SHA-256 of permitted present files |
| Approval provenance | Explicit separate declared-human flags plus stored full digest hash |
| Claim confidence | Always inferred draft; no verified_by written |
| Check evidence | node tests/run.mjs Feature21: 3 passed, 0 failed, 0 skipped |

## Verification checklist
- [x] Deterministic metadata-only digest, default no writes and secret/raw exclusions driven.
- [x] Explicit approval/promotion, new-owner-only behavior and stale source-hash refusal driven.
- [x] Tampered record and unsafe destination refusal driven; syntax passed.
- [x] Parent checks final 15/16 shared guard adapter contracts and consolidated local verification.


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (21): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Local metadata-only capture, inbox, full-hash approval and guarded promotion are unchanged. Foreign queries exclude private capture/quarantine content; explicit inventory counts metadata only. Optional derived failure does not waive approval or trigger capture. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Digest/inbox, declared approval/full-hash and governed promotion remain unchanged. Private capture/quarantine pointers refused. Local packet may inspect ordinary own provenance but projects no raw body; bounded shared member mode skips raw/source/history checks. Neither records or approves a capture. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Capture digest, approve/promote, raw exclusion, hash linkage and declared-human approval are unchanged. Shared physical preflight is metadata boundary checking, not captured prose or new approval; implicit cursor validation does not modify capture. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The supported legacy date is selected entirely within the local transport. Governed capture digest/approve/promote, raw exclusion and declared-human acknowledgment remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The collector references loaded page declaration metadata, not changed-source content or new captured dossiers; capture digest/approval/promotion and its raw/secret boundaries are untouched. It provides no automatic approval or verification. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The metadata-only setup preview is independent of `capture` digest/approve/promote. It collects no transcript/prose, persists no inbox, creates no approval and does not change governed maintenance or raw exclusions. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: No capture, approval, promotion or authored-page truncation. A bounded catalog projection does not replace the explicit governed evidence lifecycle. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Early help cannot invoke capture writer/lock or establish approval. Ordinary metadata digest, explicit inbox, declared human hash-bound review, fresh nonoverwriting promotion and prior guards remain unchanged. No new authentication claim is made. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Capture digest, inbox, explicit human hash-bound approval, fresh promotion and guards remain unchanged. Imported-match metadata is not a capture record, claim, or approval; lookup writes no cache or promotion. Scoped ADR list review: The metadata list does not invoke digest/inbox/hash-bound declared-human approval or fresh promotion. Declared or legacy ADR acceptance is not capture attestation; list emits no rationale or raw validator text and changes no capture guards.

Decision validation does not create an inbox entry or promote a captured record. Existing capture approval, hash checks and destination restrictions are unchanged.

No session digest, capture approval or promotion can be created by the explanation; capture routes and their authorization are unchanged.

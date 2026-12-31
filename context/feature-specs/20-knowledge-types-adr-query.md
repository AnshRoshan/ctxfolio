---
title: Knowledge types ADR lifecycle and query filing
type: feature
status: complete
summary: Optional neutral security quality risk debt pages, stable ADR split and explicit evidence-linked query filing
covers: [scripts/ctx.mjs, assets/decisions.md.template, tests/batch17-21.mjs]
updated: 2026-12-30
confidence: inferred
---

# Knowledge types ADR lifecycle and query filing

## TL;DR
- Goal: own missing security/NFR/risk/debt knowledge without inventing project defaults, and preserve decision/query knowledge explicitly.
- Boundary: new optional types, ADR lifecycle validation/split and ctx query file.
- Three focused checks passed in isolation; parent final integrated consolidated local verification/fixes are complete (D-15).

## What to build
1. Add neutral draft/inferred security, quality, risk and debt templates with source/owner/unknown sections; no unconditional scaffold expansion.
2. Add proposed/accepted/deprecated/superseded lifecycle fields to decision records and validate replacement ID links reciprocally.
3. Split a decision log only on explicit ctx adr split past a configurable line threshold into stable D-ID owners; preserve original headings/anchors and refuse overwrites.
4. File explicit answers with existing safe evidence paths into uniquely identified draft query pages, without self-verifying or overwriting owners.

## Explicitly NOT in this spec
- Preset security controls/NFR numbers, automatic ADR acceptance, silent historical ID renumbering, automatic query generation.

## Clarifications
- Legacy chosen decisions default to accepted; lifecycle is separate from general page status.
- Superseded requires a replacement ID; Supersedes/Superseded by references must exist, not self-reference and be reciprocal.
- Split uses existing maxPageLines by default and --threshold to override; incomplete crash publication fails closed rather than overwrite.
- Query filing uses --answer and --evidence; inferred filing is not verification.

## Value sources
| Value | Comes from |
|---|---|
| Type contents | Named unknown sections, never invented project claims |
| ADR IDs/lifecycle | Existing record headings and explicit Lifecycle/Supersedes/Superseded by fields |
| Split threshold | CONFIG.maxPageLines or explicit --threshold |
| Query identity/evidence | Question SHA-256 prefix and validated named existing files |
| Check evidence | node tests/run.mjs Feature20: 3 passed, 0 failed, 0 skipped |

## Verification checklist
- [x] Optional neutral type creation and overwrite refusal driven.
- [x] Explicit evidence-linked query filing, duplicate and secret-path refusal driven.
- [x] ADR stable split/anchor preservation, idempotence and invalid lifecycle links driven; syntax passed.
- [x] Parent integrated consolidated local verification.


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (20): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Typed templates, ADR lifecycle, explicit query evidence/duplicate refusal and author ownership are unchanged. Optional post-write cache refresh may warn rather than obscure the completed authored change; no automatic owner merge or acceptance. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Optional knowledge templates, ADR lifecycle/split and explicit query draft filing stay unchanged. Packets do not create, automatically accept, merge or promote owner pages. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Optional templates and new/adr/query lifecycle, evidence-path filing, stable split and duplicate refusal are unchanged. New guards are read-only and do not create, merge or verify owners. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: ADR/query filing, optional knowledge types, canonical owner templates and duplicate refusal are unchanged. Version negotiation adds no writable tool or approval to create/verify these pages. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The policy recognizes any safe scalar type slug and existing non-retired lifecycle values without defining a registry; malformed/unknown metadata declines reservation. Optional security/quality/risk/debt templates, ADR lifecycle and query filing remain unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Existing decision/ADR candidates are named as paths and require explicit owner review when multiple exist; no content comparison, duplicate claim adjudication, ADR split or write occurs. Existing knowledge types, query filing and decision lifecycle remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: No change to knowledge page types, ADR/query filing, evidence links or lifecycle. Canonical owner pages remain discoverable by ordinary search/brief even if their catalog lines are omitted. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help exits before ordinary authoring/writer locks. Optional template types, stable decision split/anchors/lifecycle, explicit evidence-linked draft filing and duplicate refusal remain unchanged; usage cannot author or promote records. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Optional schema/template, decision lifecycle/split, query filing and hash-bound evidence/duplicate refusal remain unchanged. Standalone lookup reads existing derived rows and does not file knowledge or promote claims. Scoped ADR list review: Explicit read-only `adr list` reuses existing ADR parser/validator, emitting observed IDs, relative canonical owners, lifecycle source and literal links plus counts. Legacy default and templates remain distinct; missing root/config refuses generically. Projection completeness means observed rows/links emitted, inventoryComplete is null; caps apply after existing page enumeration, not to an exhaustive scan. Existing split, lifecycle predicates, optional templates, and evidence-linked query writes remain unchanged; list does not imply semantic acceptance.

## Scoped decision-validation review

`adr check` consumes the same findings as lint and split; only its projection is new. Duplicate, missing, invalid and nonreciprocal links keep their established decisions/diagnostics. The read-only result groups codes and bounded stable IDs; counts are unknown on refusal. A clean result does not verify rationale or approve a record. See the [command contract](../../references/ctx-cli.md#decision-records) and [fixture results](../testing.md).

The new flag is rejected outside standalone symbol search. ADR, query and typed authoring paths and validation remain unchanged.

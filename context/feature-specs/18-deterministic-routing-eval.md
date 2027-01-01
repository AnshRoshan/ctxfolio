---
title: Deterministic routing evaluation
type: feature
status: complete
summary: Frozen real-wiki question fixtures and fail-closed routing metrics without model calls
covers: [scripts/ctx.mjs, tests/batch17-21.mjs, context/evals/questions.json]
updated: 2026-12-30
confidence: inferred
---

# Deterministic routing evaluation

## TL;DR
- Goal: expose reproducible routing hits, precision, estimates and blind spots over frozen real owner questions.
- Boundary: ctx eval and validated question JSON; no answer-generation/evaluator model in CLI.
- Three focused checks and final integrated local verification passed; additive routing/functional CI gates are integrated (D-15). Actual remote batch CI/publication remains pending.

## What to build
1. Validate schemaVersion/name/questions/gates, unique IDs, nonempty inputs/rubrics and existing safe context owner expectations; fail closed before any write.
2. Share briefData for k task pages plus mandatory orientation, reporting per-question hits/precision/skips/trust/blind spots.
3. Report macro hit@k/precision and summed estimated full-page tokens, fixture hash and explicit metric definitions in --json.
4. Fail process status for configured metric gates or routing/budget errors; provide additive existing-job CI steps.

## Explicitly NOT in this spec
- Model calls, semantic correctness claims, real token/cost savings, CI success claims or fixture adaptation after seeing answers.

## Clarifications
- Hit means any expected owner in orientation plus k task pages; precision denominator includes unique orientation owners.
- Trust warnings are visible but are not answer-quality scores.
- The actual parent cold-start pack may substitute a validated fixture before freezing, never after scoring.

## Value sources
| Value | Comes from |
|---|---|
| Questions and expected owners | context/evals/questions.json: ten real owner questions and source-grounded rubrics |
| CI floor | Fixture gates, not an achieved benchmark or answer score |
| Token estimates | Existing characters/4 estimator, explicitly not measured model usage |
| Check evidence | node tests/run.mjs Feature18: 3 passed, 0 failed, 0 skipped |

## Verification checklist
- [x] Deterministic exact output and hand-computable metric/estimate/blind-spot fixture.
- [x] Malformed/empty/duplicate/unsafe fixtures fail closed without writes.
- [x] Gate exit failures and hard budget/invalid k driven; syntax passed.
- [x] Parent integrates additive CI steps and performs final consolidated local gates.


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (18): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The existing frozen eval still calls briefData directly, without selecting a presentation profile. The fixture and routing gate are unchanged. The separate synthetic efficiency harness does not grade answers or measure actual model usage. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Frozen eval directly invokes ordinary brief without either packet path; questions, metrics and gate unchanged. The tutorial, observed packet sizes and audited bytes are synthetic structural evidence, not answer quality or actual token/billing measurements. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: The frozen evaluator still invokes ordinary briefData; fixture questions, definitions, thresholds and legacy gates remain unchanged. Guarded packet tests give structural boundary evidence, not a new evaluation score. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Frozen `ctx eval` questions, route metrics, blind spots, thresholds and `briefData` invocation remain unchanged; the focused MCP fixture measures protocol behavior, not evaluation scores or model quality. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The frozen evaluator still calls ordinary briefData without the private reservation switch; fixture, thresholds, metrics and source paths are unchanged. The separate explicit selection test measures declared owner selection under fixed caps, not a new evaluator score. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Frozen evaluation questions/metrics and ordinary `briefData` are unchanged. First-run metadata and no-write fixtures provide deterministic scope evidence, not retrieval score, model quality or efficiency improvements. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Frozen evaluator fixture, gates and default ranking are unchanged by the index optimization; actual generated-page sizes can influence estimated read cost, not answer-quality evidence. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Valid ordinary eval invocation, fixture questions/gates, metric definitions and briefData remain unchanged. Malformed help refusals are not routing-evaluation observations and do not change existing thresholds or estimates. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Existing eval fixture, thresholds, briefData, metrics, read estimates and exit gates are unchanged. The 21-row imported-index lookup fixture is not a frozen evaluation score, answer-quality result or cost observation. Scoped ADR list review: ADR projection/count and exit status are independent of frozen question fixture, briefData, evaluation metrics/thresholds/read estimates and CI gates. Row/record caps are not routing evaluation observations or a new check gate.

No decision finding enters evaluation scoring or expected-owner labels; frozen routing fixtures and `commands.eval` were not changed. Validation samples are not a quality metric.

Search explanation counts are not added to frozen evaluator scoring or expected-owner criteria; deterministic eval code is unchanged.

---
title: Retrieval precision
type: feature
status: complete
summary: Unicode and IDF routing with code-history discount and capped one-hop relation expansion
covers: [scripts/ctx.mjs, tests/batch17-21.mjs]
updated: 2026-12-30
confidence: inferred
---

# Retrieval precision

## TL;DR
- Goal: route multilingual and current code tasks to owner guidance without bypassing trust or budgets.
- Boundary: wordTokens, briefData and commands.brief in the existing dependency-free CLI.
- Implemented and locally complete: three isolated focused checks and the final integrated consolidated verification passed (D-15).

## What to build
1. NFKC Unicode word segmentation through Intl.Segmenter, with Unicode-run fallback and CJK matching.
2. IDF-weight existing title/tag/summary/path/body signals while retaining covers ownership dominance.
3. Discount complete feature history for detected or explicit code tasks; retired history remains opt-in.
4. Expand related targets from selected direct hits only, using the same trust warnings, hard page limit and token budget.

## Explicitly NOT in this spec
- Model calls, embeddings, dependencies, persistent indexes or recursive graph traversal.
- Treating freshness/bookkeeping as semantic proof.

## Clarifications
- --code-task overrides keyword detection; complete feature discount is separate from archived/superseded visibility.
- Mandatory orientation still counts before task selection. Related warnings can make ok false.
- Related expansion uses spare capacity after direct matches and is one hop only.

## Value sources
| Value | Comes from |
|---|---|
| IDF | 1 + log((1 + page count)/(1 + term document frequency)) over current page corpus |
| History factor | Existing retired quarter-weight reused for complete code-task feature history |
| Estimated tokens | Existing full-page UTF-16 characters / 4 rounded up, not actual model usage |
| Check evidence | node tests/run.mjs Feature17: 3 passed, 0 failed, 0 skipped in isolated Windows copy |

## Verification checklist
- [x] Unicode/CJK retrieval and rare-term weighting driven through installed CLI.
- [x] History discount preserves covers dominance.
- [x] One-hop trust/history/limit/budget guards driven; syntax checks passed.
- [x] Parent integrated consolidated local review/fixes and verification.


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (17): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Local NFKC/IDF, covers priority, one-hop and history discount remain; active brief presentations share their explicit routing defaults and scores. The distinct restricted member snapshot skips local orientation and uses verification-required projected metadata. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Ordinary NFKC/IDF, covers priority, current/history weighting and one-hop rank remain. Local packet projects ordinary route and trust; shared packet ranks bounded canonical per-scope snapshots using the same core, then round-robin allocates under global explicit caps. Scores across unrelated roots are not compared and all foreign projections require verification. Historical confidence and verification records remain unchanged.

- 2026-12-27 scoped recall diagnostic: the frozen five-owner synthetic pressure case illustrates why declared cover availability is not selected owner coverage. Active local presentations distinguish exact omitted and broader-only/ambiguous cover evidence with explicit review and unchanged ranking/budgets. Later recall-preserving selection policy is separate; no provider or semantic recall claim.

- 2026-12-27 packet-boundary scoped source review: NFKC/IDF/covers scoring, tie-break, history discount, one-hop expansion and caps are unchanged. Shared scope boundary refusal precedes briefData; local cursor validation precedes routing, without reranking or recall claim. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The only runtime delta precedes any tool dispatch; `briefData`, NFKC/IDF/covers routing, ranking tie-breaks, expansion and caps are unchanged. Negotiation tests assert readiness, not retrieval accuracy. Historical confidence and verification records remain unchanged.

- 2026-12-27 isolated recall-policy source review: the separate explicit local compact/guided `--selection literal-owners` option reserves a complete unambiguous declared literal-owner union before ordinary optional ranking only when existing orientation, limit and budget permit. One bounded metadata collector feeds both planning and diagnostics; no source scans or new scores. Explicit reservation alone requires a scalar-safe type and known non-retired lifecycle for every owner, including mandatory pointers; malformed or unknown metadata retains ordinary selection and adds review, while draft/stale keep their existing VERIFY warnings. Default/standard, no-option active profiles, packet and restricted member selections retain established behavior. Fictional paired tiny/medium broad-cover fixtures improve 1/2 to 2/2 required declared owners under the same two-task-page cap (345 to 431 estimated page-read tokens); five owners remain infeasible at four slots. This is isolated synthetic route/serialization evidence, not semantic recall, provider usage, published CI or release verification. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: `setupInventory` does not invoke `briefData`, ranking, tokenization, tie-breaks or related-page expansion. Existing compact/guided/standard suggestions are later task choices, not a route decision or model capability inference. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Bounded index changes the generated orientation estimate after an index refresh, not Unicode/IDF/covers scoring, tie-breaks or one-hop expansion. Explicit selection work in the separate slice preserves its own caps and trust. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help returns usage, not route evidence. Ordinary Unicode tokenization, IDF, covers/history priority, one-hop relation/trust and ranking limits remain unchanged; no retrieval reranking or precision claim is introduced. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Exact/prefix/substring ordering is exclusive to explicit symbol search. Ordinary wordTokens, IDF, covers/history/one-hop and cap paths remain unchanged. The 21-row fixture separates exact lookup from legacy one-owner brief; known literal source path still routes to the canonical owner. No improved owner rank or precision is claimed. Scoped ADR list review: Stable decision ID/owner projection is separate from Unicode tokenization, IDF, covers/history/one-hop scoring and page budgets. Existing parser sees decision text internally, no rationale emitted; no search/routing quality improvement or new retrieval metric is claimed.

Validator ID samples are labels for findings, not ranked owner suggestions. Tokenization, brief ranking, required owners and their trust/budget rules are unchanged.

The new flag is accepted only by standalone symbol search. The ordinary route ranker, scores and adaptive/literal selection are unchanged; follow-up path selection remains explicit.

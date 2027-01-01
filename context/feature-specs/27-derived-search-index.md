---
title: Derived search and hierarchy
type: feature
status: complete
summary: Scale retrieval with deterministic derived indexes without hidden read writes
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Derived search and hierarchy

## TL;DR

- Goal: Scale retrieval with deterministic derived indexes without hidden read writes.
- Boundary: Add ctx search rebuild and bounded read-only query.

## What to build

Add ctx search rebuild and bounded read-only query. Fingerprints derive from canonical page bytes, ordering is deterministic, stale indexes fall back to current canonical pages without writing. Explicit rebuild creates separate .indexes type catalogs; ctx index compacts only its existing generated block above 150 pages, 6000 current/prospective orientation estimates (characters/4), or a 24,000-byte flat generated block. Other existing locked write commands may attempt derived search refresh after threshold; manual routes and canonical page contents remain unchanged.

## Explicitly NOT in this spec

No network, dependency additions, hidden reads that write or automatic deletion of canonical repository material. Explicit rebuilds only create/update managed derived artifacts.

## Storage refinement

- The optional schema-2 search view persists page paths and fingerprints, not wiki body text. Legacy schema-1 reads remain compatible; canonical text determines scores. Do not claim a retrieval speedup.
- The generated search, hierarchical and symbol views share a configurable lower cap within the existing 4 MiB hard limit. Preflight all replacement sizes and retained managed derived files; never evict authored or unrecognized files. Automatic optional rebuild failure warns without misreporting completed authored changes. Canonical query fallback applies to missing, stale, invalid or oversized optional metadata; unsafe path/I/O failures still fail closed. Budget rejection occurs before generated writes; individual writes remain atomic, not a multi-file transaction.
- `ctx storage` is an explicit bounded metadata-only inventory of managed logical file bytes. Categories distinguish runtime, canonical project material (not a verified owner inventory), raw, archive, captures, artifacts and derived files. Local graphify output is opt-in. Unsafe or truncated scans return lower bounds and non-green status.

## Clarifications

The original completion evidence below remains historical; the storage refinement uses additional focused and integrated checks. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Index fingerprints | SHA256 of sorted page names and canonical page bytes |
| Automatic trigger | User-requested >150 pages or >6000 orientation token estimate |
| Search terms | Unicode query terms, title/summary/body literal matches |

## Verification checklist

- [x] Deterministic rebuild; query leaves stale bytes unchanged
- [x] Threshold index compacts generated catalog only and preserves canonical pages
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (27): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26: An optional cache with missing/mixed rows or malformed JSON cannot override the canonical search records. CLI and MCP queries fall back without writing. Unrecognized cache files are preserved; an explicit rebuild refuses them. The regression fixture is in `tests/features22-29.mjs`.

- 2026-12-27 scoped source review: authorized caller-root aliases continue to work for ordinary search/symbol operations; explicit storage inspection refuses aliased roots and internal generated subtree aliases are refused. Cache schema 2 remains optional, with canonical source scoring and compatible schema-1 reads. No speedup or source-proportional footprint claim.

- 2026-12-27 packet/workspace scoped source review: Derived search cache schema, budget/preflight and canonical fallback remain unchanged. Shared packet costed ranking uses audited canonical snapshots and bypasses foreign optional indexes; local packet may consume the existing explicit symbol route. New queries do not rebuild or write any index. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Derived search schemas, canonical scoring/fallback, generated budget/threshold/write rules remain unchanged. Metadata-only lexical/physical checks before shared canonical audit and child mandatory refusal do not require derived writes, foreign indexes or a whole-workspace cache. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: `searchIndex`, derived cache schema, canonical fallback and bounded write/accounting rules are unchanged, as is the read-only MCP search argument contract. The requested revision never changes selected data sources. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The declaration collector lives only during a local brief; it adds no store/cache, persistent hierarchy, rebuild or automatic write. Existing canonical search fallback, storage cap and index fingerprint/ranking remain unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Dry-run does not read or rebuild derived caches or measure managed storage. It inventories bounded fixed owner paths; canonical search ranking, cache schema, generated budget and rebuild semantics remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 isolated bounded-router source review (#41): the generated block checks its prospective small-wiki orientation and UTF-8 ceiling, retains the established flat display when it fits, uses complete bounded hierarchical links when available, and otherwise explicitly omits the full flat list with canonical search/brief guidance. No additional persisted view, deletion, authored truncation, search/ranking or cache-schema change. Paired local measurements and focused tests are recorded in [testing](../testing.md#verification-evidence); not hosted/release verification. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help exits before ordinary root/config/cache access or query/rebuild/index writers. Ordinary schema2, canonical scoring/fallback, explicit rebuild and storage safeguards remain unchanged. No speed or footprint improvement is claimed. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit symbol lookup sorts existing validated schema1 rows in memory; no cache write or automatic refresh. Existing canonical search schema2 scores/fallback, generated hierarchy/index thresholds and storage safeguards remain unchanged. No speed or footprint reduction claim. Scoped ADR list review: The existing read-only variant bypasses writers and autoindex, emitting a projection without cache registration or rebuild. Canonical parser may read bodies and omit failed enumeration; list limits are not scan/storage caps. Existing derived schemas, scoring, hierarchy, storage safeguards and speed claims unchanged.

The check reads current decision pages without rebuilding or trusting a derived search cache. The search query/rebuild commands and their storage policy are outside this change.

The explanation uses the currently validated symbol index only. No additional path, page cache or source body is loaded; storage budget and derived rebuild semantics are unchanged.

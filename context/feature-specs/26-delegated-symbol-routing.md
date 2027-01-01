---
title: Delegated symbol routing
type: feature
status: complete
summary: Route symbol names to owner pages using imported tool output
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Delegated symbol routing

## TL;DR

- Goal: Route symbol names to owner pages using imported tool output.
- Boundary: Add ctx symbols import/search for Universal Ctags JSONL or tab tags and Graphify nodes JSON.

## What to build

Add ctx symbols import/search for Universal Ctags JSONL or tab tags and Graphify nodes JSON. Store a derived bounded symbol index with source hash, validated relative non-secret paths, optional project-files filtering and deterministic ordering. brief --symbols expands queries with delegated file ownership; source files are never parsed and delegated tools are optional.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

Implemented and integrated; the single consolidated local review/fix pass and functional verification are complete. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Symbol names and locations | Imported ctags/graphify output, never inferred from code |
| File membership | Existing sourceFiles inventory with --project-files |
| Import provenance | SHA256 of imported file bytes |

## Verification checklist

- [x] Ctags name routes to covered wiki owner via brief
- [x] Graphify import works and traversal/secret import preserves previous index on failure
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (26): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The explicit import retains schema-1 source hash, validated Ctags/Graphify inputs and optional symbol routing, but now uses compact JSON and shares the bounded derived budget/preflight in Feature 27. Generated internal aliases and unsupported destinations are refused before writes; authorized caller-root aliases remain usable. Restricted member queries do not read foreign symbols. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Symbol import schema/source hash, generated storage checks and ordinary --symbols route remain unchanged. Explicit local packet --symbols may use the existing validated local imported index, never runs delegated tools or copies untrusted symbol evidence; shared member snapshot never reads symbol caches. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Explicit Ctags/Graphify import/search, source hash/schema and local symbol routing remain unchanged. Packet implicit cursor is boundary-checked before routing, and shared disjoint-root preflight precedes canonical body audit without foreign symbol indexes or delegated execution. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Imported Ctags/Graphify schemas, source hash validation, local symbol routing and delegated-tool execution boundaries are unchanged. Negotiation does not add symbols or cross-scope access. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Existing delegated symbol selection still contributes to scoring when requested, but symbols/prose are not converted into literal ownership obligations. The new policy reads no symbol-source files, delegates no tools and changes neither symbol import nor derived index behavior. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The optional `graphify-out/` and `tags` candidates are observation-only metadata. No tool probe, invocation, symbol import or map parsing is performed; existing delegated import/schema/path/routing behavior remains unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: No symbol producer/import/lookup or delegated path changes. Optional derived preflight and retained artifacts are not evicted to force a catalog view. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Pre-dispatch help cannot import/search or parse delegated symbol output. Ordinary local validation/index/query, explicit import and optional brief symbol expansion remain unchanged. No external graph tool or new capability has been exercised. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit local search alone now ranks exact, prefix and substring matches with locale-folded terms and deterministic code-unit ties, returning the first 20 matching validated rows with lookup metadata and human status. Existing schema1 import/digest/path guards, symbolQuery and legacy brief/packet/MCP/federated caller remain unchanged; exact hit inclusion does not fix one-page owner rank. No actual Graphify/Ctags process, semantic graph or freshness proof. Scoped ADR list review: ADR list projects canonical decision metadata, not imported symbols, external producer output, source parser or route scores. Explicit symbol lookup/ranking, import digest/schema/path rules and legacy brief/packet/MCP projections remain unchanged.

Decision validation follows literal D-ID fields only, not imported symbols or name matches. The symbol importer and ranked explicit-search code are unchanged.

Local explicit routing-explanation follow-up: `symbols search --explain-routing` counts exact name matches and distinct imported path strings over the validated rows, separately from the display cap. It reports omitted exact counts, not omitted locations. Single-path evidence is not an owner, uniqueness of real files or freshness. Multi-term/absent-index counts are unknown. Default search and all existing route ranking and trust semantics are preserved. [Operator contract](../../references/scale-and-hosts.md#delegated-symbols).

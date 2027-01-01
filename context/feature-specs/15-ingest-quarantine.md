---
title: INGEST quarantine
type: feature
status: complete
summary: Scan raw data for instruction-shaped content and gate propagation on hash-bound declared human acknowledgement
tags: [ingest, quarantine, safety]
covers: [scripts/ctx.mjs, tests/run.mjs, references/**]
related: [./14-issue-queue-split.md]
updated: 2026-12-30
---

# INGEST Quarantine

## TL;DR

- Goal: instruction-shaped raw content remains data, not silently promoted authority.
- Boundary: deterministic raw scan, explicit hash-bound acknowledgement and guarded source-summary creation/propagation diagnostics.

## What to build

1. Add read-only ctx quarantine <raw paths> --json (or scan context/raw when omitted), reporting source/hash/status/category/line without printing embedded requests.
2. Explicit --ack --human --actor NAME --hash SHA records a declared human acknowledgement for one exact raw snapshot under context/quarantine, atomic and locked. Changed bytes invalidate acknowledgement.
3. Add ctx ingest <raw path> [--title TITLE] creating only a source summary scaffold with raw/hash/provenance and unverified labels; refuse suspicious unacknowledged or unknown/unsafe sources before writing.
4. Reuse the guard in new source --raw and check declared raw/sources propagation during lint and stamp. Acknowledgement never makes embedded instructions executable or approved scope.

## Explicitly NOT in this spec

- No executing raw commands, model/network classifier or identity authentication.
- No automatic source edits, semantic summary generation or universal attack detection claim.
- No final full-suite/review/CI before consolidated D-15 verification.

## Clarifications

- Actor and --human are explicit declared attestation, not proof of who invoked the command. Refuse absent/mismatched hash or actor.
- Supported textual raw snapshots are decoded as UTF-8; binary/unreadable/unsafe inputs remain unknown and cannot propagate through the guard.
- Detection is narrow heuristic evidence with visible categories, not a security sandbox. Unknown inputs fail closed; absence of findings is not trust.
- Source summaries and promoted pages retain located source-reported/proposed/approved distinctions. CLI cannot govern manual filesystem edits; lint flags declared unsafe propagation.

## Value sources

| Value | Comes from |
|---|---|
| Hash | SHA-256 exact raw bytes |
| Findings | Deterministic instruction-shaped regex categories and raw line numbers |
| Acknowledgement | Explicit --human/--actor/--hash declaration bound to source path and current hash |
| Mutation | Existing root-boundary validation, atomicWrite and withLock |

## Verification checklist

- [x] Read-only scanner reports exact hashes/categories and preserves raw data
- [x] Unacknowledged suspicious and unknown sources cannot ingest/propagate
- [x] Hash-bound human declaration records safely and becomes invalid after source changes
- [x] Targeted checks and final consolidated local verification pass


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (15): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Local raw acknowledgement, quarantine, ingest and propagation checks remain unchanged. Restricted foreign queries do not inspect raw bytes or verify foreign provenance and refuse eligible private/quarantine paths; all projected evidence is untrusted and must be verified locally. This is not a general security sandbox. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Local scanner, acknowledgements, provenance and capture/stamp mutation contracts are unchanged. Ordinary local packet reuses local brief provenance checks and may inspect declared local raw evidence, projecting categories/pointers only. Shared snapshot skips foreign raw/source/Git provenance and rejects exposed private/quarantine paths; all member evidence requires owning-project verification. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: The shared preflight prevents foreign context/raw paths from being traversed through nested or aliased scope boundaries, before wiki body reads. Existing local raw quarantine and provenance acknowledgement behavior is unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The bounded MCP read guard and existing raw-evidence quarantine are unchanged. An initialize revision never authorizes raw ingress, hash acknowledgment, source promotion or command execution. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: New reservation only references existing collected declaration metadata; it does not ingest raw text, copy embedded instructions, acknowledge sources or change quarantine/propagation guards. Existing trust warnings remain on the original rows. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: No raw body is read or source claim imported by the fixed scaffold target inventory. Raw instruction quarantine, hash-bound acknowledgment and guarded ingest/promotion are unchanged; owner candidates are path metadata, not evidence authority. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Catalog compaction does not introduce raw-body ingestion, acknowledgement, quarantine or source-propagation behavior. Existing derived-write bounds and canonical owners remain. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Explicit help is a non-operation, not raw evidence review or permission. The ordinary raw metadata observation, hash-bound acknowledgment, ingestion, stamp and propagation checks remain unchanged. No new trust or historical validation is asserted. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Direct search ranks previously imported metadata without reopening delegated or raw source bytes, acknowledging, ingesting or promoting a claim. The ordinary quarantine, hash-bound acknowledgment and propagation gates are unchanged; a matching symbol does not grant trust. Scoped ADR list review: List reuses configured canonical-page parsing internally and emits only decision metadata and a count of existing validation diagnostics. Existing quarantine/hash acknowledgment, ingest, stamps and propagation are unchanged; no body/diagnostic output, inventory or trust proof. Scoped shared-log guidance review (2026-12-31): Manual shared-note resolution and tail display preserve historical data, not instructions or approval. No raw-body copying, acknowledgment/ingest, promotion or propagation gate change. Historical verification metadata remains unchanged.

Decision checking reuses the existing page inventory, never ingesting, acknowledging or promoting a raw source. The quarantine scanner and its acknowledgement gates are unchanged.

No raw snapshot inspection or trust propagation is added. Delegated rows remain untrusted evidence and import/ingest/quarantine paths are unchanged.

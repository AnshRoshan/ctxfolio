---
title: Issue queue split
type: feature
status: complete
summary: Share sanitized issue summaries while retaining private diagnostics in ignored local files
tags: [issues, ownership, safety]
covers: [scripts/ctx.mjs, tests/run.mjs, assets/**, references/**]
related: [./13-derived-facts.md, ../ownership.md]
updated: 2026-12-30
---

# Issue Queue Split

## TL;DR

- Goal: durable sanitized issues remain visible at handoff; private diagnostics remain local.
- Boundary: scaffolds, ownership routes and doctor checks. No automatic diagnostic promotion.

## What to build

1. Scaffold frontmatter-backed context/issues.md for sanitized symptom, suspected path, fix direction, success condition and evidence pointers.
2. Scaffold ignored context/issues.local.md for private diagnostics; preserve legacy context/current-issues.md verbatim and keep it ignored.
3. Route shared bug work through issues.md; local queues are optional and never a required tracked router target.
4. Doctor checks both private paths are ignored and shared issues.md is not ignored, using Git's actual ignore behavior when available.

## Explicitly NOT in this spec

- Do not read or auto-copy legacy/private diagnostics into tracked pages.
- No issue tracker service, token extraction or automatic sanitization claim.
- No separate full-suite/review/CI; D-15 consolidates final verification.

## Clarifications

- Humans/authorized writers explicitly summarize safe diagnostics; ignoring a file does not erase already tracked history.
- Existing authored issue pages survive setup unchanged. Legacy diagnostics stay in place, not destructively migrated.

## Value sources

| Value | Comes from |
|---|---|
| Shared summary fields | Authored issue record and linked reproduction/evidence |
| Ignore state | git check-ignore --no-index, or explicit ignore lines without Git |
| Preservation | Existing init skip-existing and atomicWrite helpers |

## Verification checklist

- [x] Shared/local owners scaffold with safe routes and actual ignore boundaries
- [x] Existing authored and legacy bytes survive upgrades without promotion
- [x] Doctor detects missing local ignore and incorrectly ignored shared owner
- [x] Targeted checks and final consolidated local verification pass


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (14): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Shared/local queue scaffolds, exclusion and doctor rules are unchanged. Restricted member queries refuse exposed private queue pages and never project them; storage reports aggregate managed-file metadata, not queue content or verified owner count. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Shared/local issue scaffolds, ignored paths and doctor behavior unchanged. Packet preflight refuses eligible/configured private queue paths; bounded shared audits refuse these from foreign member evidence, no private content is emitted. Tutorial's actual ignored toy paths do not imply history erasure. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Shared declared-scope preflight prevents a child wiki from becoming caller canonical by overlap, and caller mandatory references cannot cross child roots. Shared/local issue scaffolds and queue ownership are untouched. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: No issue queue, private diagnostic promotion or scaffold path changes. The adoption/reference correction concerns stdio protocol revision selection only, not issue ownership or permissions. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The policy selects only already-loaded routable canonical declarations and retains the existing private-wiki lexical exclusion. Shared/ignored-local queue ownership, doctor ignore checks, scaffolds and private diagnostics are not read or promoted by the new collector. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight may list the known issue page destinations from `INIT_MAP`, but does not read private diagnostic bodies, promote them, create queues or rewrite ignore files. Existing explicit shared/local issue setup and sanitation remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: The generated block uses the same active-page inventory and exclusions; shared/private queue and ignore contract are unchanged, no private diagnostic promotion. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help stops before project/scaffold inspection, not issue handling. Ordinary shared/private/legacy queue ownership, preservation and Doctor ignore checks remain unchanged. No private diagnostic was read or history-erasure claim made. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Ranking rearranges existing validated imported pointers without reading private diagnostic bodies or modifying shared/local/legacy queues. Existing Doctor ignore rules remain unchanged; no new privacy or history-erasure guarantee is made. Scoped ADR list review: List uses existing configured page eligibility/decision parser and does not promote or change shared/private/legacy queues or ignore rules. Existing Doctor checks remain unchanged; no new privacy or erasure claim. Scoped shared-log guidance review (2026-12-31): Shared log reconciliation is limited to existing sanitized entries, not ignored private/legacy diagnostic content; shared/local queue, ignore/Doctor and preservation rules unchanged. No automatic sanitation or history-erasure claim. Historical verification metadata remains unchanged.

The new JSON and human report suppresses malformed relationship text and rationale. It does not forward local lint messages into the shared issue queue; the queue and its ignore policy are unchanged.

No omitted path names or source bodies enter the new routing explanation, and nothing is added to the sanitized or private issue queue.

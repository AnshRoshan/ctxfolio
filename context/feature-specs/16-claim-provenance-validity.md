---
title: Claim provenance and temporal validity
type: feature
status: complete
summary: Diagnose declared verification identity, main-reachable evidence and validity intervals without granting trust from stamps
tags: [provenance, validity, trust]
covers: [scripts/ctx.mjs, tests/run.mjs, references/**]
related: [./15-ingest-quarantine.md]
updated: 2026-12-30
---

# Claim Provenance and Temporal Validity

## TL;DR

- Goal: declared actors, reachable evidence and validity intervals make unsupported verification visible.
- Boundary: additive page metadata, stamp semantics and lint/brief trust diagnostics. No external identity proof.

## What to build

1. Reuse frontmatter for authored_by, verified_by, valid_from and review_by; validate calendar dates/order and warn when not yet valid or review-expired.
2. Resolve verified_at only as a real commit reachable from main (origin/main first, local main fallback); without main, report repository-HEAD reachability explicitly as unknown main provenance.
3. Stamps with explicit --actor NAME --actor-type human|agent record declared verifier only for reliable clean-tree/main-reachable checkpoints; agent actor matching authored_by is refused. No implicit human/independent verifier claim.
4. Dirty/unknown stamps retain an explicitly unverified content snapshot and do not leave a clean verified_at proof. Unknown actor stamps are bookkeeping only, marked unverified.
5. Expose additive provenance warnings/metadata in brief and lint; do not change ranking or treat a clean checkpoint as semantic claim verification. New --actor pages record declared authorship.

## Explicitly NOT in this spec

- No authenticated identity, external corroboration or automatic confidence promotion.
- No retrieval ranking, model/network calls or provenance service.
- No consolidated full-suite/review/CI before D-15 final verification.

## Clarifications

- Actor labels and actor types are caller declarations. Equality prevents declared agent self-verification, not impersonation; explicit evidence still requires review.
- Legacy stamps without an actor remain allowed as unverified bookkeeping, never a named human verification.
- Dirty means reliable tracked/nonignored-untracked project status has pending paths; failed/no-Git status is unknown, never clean.
- Main reachability does not prove covered claims or independent review. Existing verified pages lacking declared verifier/validity are warned, not silently upgraded.
- The snapshot hashes page body and current covered file bytes; it is a local unverified observation, not a commit identity.

## Value sources

| Value | Comes from |
|---|---|
| Actors and validity | Explicit frontmatter/caller declarations |
| Reachability | Safe read-only Git rev-parse/merge-base against main, origin/main, or qualified HEAD fallback |
| Dirty state | Existing safe repoRead project-scoped status observation |
| Snapshot | SHA-256 current page body and covered source bytes |
| Diagnostics | Existing parsed frontmatter and local calendar today() |

## Verification checklist

- [x] Date/order/expiry and declared verifier diagnostics are exposed in lint/brief
- [x] Unreachable/missing main proof remains untrusted and fallback is labeled unknown
- [x] Dirty/unknown stamps cannot record clean verification; declared agent self-verification refused
- [x] Targeted checks and final consolidated local verification pass


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (16): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Local stamp/date/reachability and verification warning checks remain unchanged. The adaptive presentation quotes diagnostics. Foreign member projection intentionally omits actor/date/raw/Git evidence and always marks verificationRequired; it does not attest to provenance. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Existing stamp/date/actor/reachability/confidence semantics remain. Local packet preserves verification flags and mandatory STOP rather than exposing raw provenance text/actors. Shared fingerprint is of bounded canonical/config and caller mandatory bytes, not a Git commit or valid claim; no foreign actor/date/raw/source proof or automatic confidence upgrade. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Claim actor/date/reachability and stamp semantics remain as before. The new packet preflight validates physical boundary and local cursor shape, not claim correctness or verification provenance. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Supported/selected protocol revision is declared transport compatibility, not verified actor identity or claim provenance. Page trust, evidence reachability, validity and stamp rules are unaffected; no provenance stamps are renewed here. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Reservation requires scalar facet type and a recognized non-retired status, but not a new provenance claim. Existing actor/date/reachability/raw confidence checks and verification warnings stay on the same rows, including draft/stale; stamp and lint provenance are unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The first-run plan cannot label any document content verified or adjudicate decisions. `reviewRequired` and `applyReady:false` are advisory scope states; provenance actors, validity intervals, evidence reachability and stamp semantics are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Smaller generated orientation has no provenance or freshness authority; existing verification warnings remain on selected source pointers and no confidence is promoted. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Early help/version exits cannot invoke stamp or declare verification. Ordinary actor/date/validity rules, main reachability, dirty/anonymous snapshot handling and brief/lint provenance remain unchanged; help does not establish authority. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Lookup presence/count/truncation are imported-row observations; the fixture edits delegated input while index bytes and search still use the existing import. No refresh of source hash, verifier/actor/validity, confidence, stamp or ordinary brief/lint provenance occurs. Scoped ADR list review: Lifecycle and literal relation metadata plus a validator message count are not verified actors, valid dates, main-reachable provenance, confidence or stamp. Inventory remains unknown and template/legacy labels do not certify semantic authority. Scoped shared-log guidance review (2026-12-31): Git conflict resolution, diff checks and lint are structural/history checks, not semantic verification. No automatic stamp, confidence escalation or actor/date/reachability rule change. Historical verification metadata remains unchanged.

A clean decision report means the existing lifecycle/link predicates emitted no findings for observed records. It is not a verifier identity, evidence stamp or grant of trust; provenance checks were not changed.

Symbol explanation sets both owner resolution and source freshness to not-assessed. It changes no evidence, validity, verifier or routing trust calculation.

---
title: Team scoping and federation
type: feature
status: complete
summary: Keep parallel agent cursors independent and cross-repository reads explicitly allowlisted
updated: 2026-10-21
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Team scoping and federation

## TL;DR

- Goal: Keep parallel agent cursors independent and cross-repository reads explicitly allowlisted.
- Boundary: authored context/team.json declarations, fixed per-agent cursors and explicitly allowlisted read-only federation.

## What to build

Add authored context/team.json schema with validated agent IDs, fixed owned cursor paths and canonical glob ownership declarations. ctx cursor --agent reads or explicitly writes only that agent memory, and brief/status/facts orientation routes to it; default shared memory is unchanged. ctx team reports ambiguous owner matches instead of merging them. Opt-in --federate brief/search reads only explicitly enabled relative allowlist roots, validates real directory boundaries and non-secret config/page paths, runs fixed readonly bounded APIs and never rebuilds sibling indexes. Unsupported scoped mutations fail closed.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

The original completed implementation evidence below remains historical; the bounded workspace refinement is a separate reviewed change. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Agent identity and ownership | Human-authored context/team.json declarations |
| Cursor destination | Fixed context/agents/<declared-id>/MEMORY.md |
| Federated roots | Explicit enabled project-relative allowlist, never CLI arbitrary paths |

## Verification checklist

- [x] Independent scoped cursors and ambiguous ownership fail closed
- [x] Federated query obeys enabled allowlist and performs no sibling writes
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (29): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: federated search delegates to the same [per-root read-only search](27-derived-search-index.md); its root allowlist, ownership and cursor rules were unchanged at that checkpoint.

## Workspace status and bounded preflight (issue #15)

The existing team map remains the only declaration; no replicated index, account, network or discovery is introduced. The read-only `federation status` command and existing explicit federated queries share `federationDeclarations`, `auditFederationMember`, `federationRoots` and `federationView` in the portable CLI. The human-facing [workspace inspection contract](../../references/scale-and-hosts.md#inspect-the-explicitly-linked-workspace) specifies path syntax, bounded wiki observations, member state, revision meaning and current query limits. Explicit named wider-workspace relative roots remain possible; duplicate or overlapping roots and unsafe/noncanonical reads fail closed per member. No resolver chooses an ambiguous owner or substitutes a missing member. Revision is a bounded canonical Markdown/config fingerprint; status cannot establish source health or human verification. The restrictive member projection deliberately does not run foreign raw/source/history/provenance checks, profile adoption, orientation or resume-cursor reads; member title/summary/path/rank/status are untrusted evidence and require local verification. Only the current CLI executes. The child audits its configuration before reading it and routes from that exact bounded canonical snapshot; a differing parent/child fingerprint requires retry. Quarantine and other private evidence paths cannot be projected. Ordinary local brief/search retain their existing verification and derived-index behavior.

Acceptance: the copied CLI's existing federation regression and the new `node tests/features22-29.mjs federation` fixtures exercise named nested and sibling Git roots, deterministic observations, source-only edit honesty, missing/duplicate/overlapping members, Windows-style path refusals, symlink/junction and hardlink refusal, custom raw/private orientation refusal, no recursive queries/member writes and file/page limits. A synthetic read/open/Git instrumentation fixture additionally guards foreign raw/cursor/cache/source/history accesses and proves the current CLI, not the member executable, produced the projected result. Whole-query token allocation remains separate work (issue #18).

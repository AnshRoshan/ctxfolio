---
title: Team scoping and federation
type: feature
status: complete
summary: Keep parallel agent cursors independent and cross-repository reads explicitly allowlisted
updated: 2026-12-30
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

Acceptance: the copied CLI's existing federation regression and the new `node tests/features22-29.mjs federation` fixtures exercise named nested and sibling Git roots, deterministic observations, source-only edit honesty, missing/duplicate/overlapping members, Windows-style path refusals, symlink/junction and hardlink refusal, custom raw/private orientation refusal, no recursive queries/member writes and file/page limits. A synthetic read/open/Git instrumentation fixture additionally guards foreign raw/cursor/cache/source/history accesses and proves the current CLI, not the member executable, produced the projected result. Legacy --federate retains independent member limits; the separate explicit shared-budget opt-in is described below.

## Shared-budget cross-root packet (issue #18, first slice)

`ctx federation brief` explicitly opts into a bounded workspace packet independently of the existing per-member `--federate` API. [User-facing shared-budget contract](../../references/scale-and-hosts.md#shared-budget-workspace-brief-explicit-packet) owns the commands and schema interpretation. `sharedFederationBrief`, `sharedCandidate`, `sharedPacketBytes` and the primary-only bounded snapshot mode reserve caller policy/mandatory Markdown; any missing, unverifiable or over-budget mandatory pointer is a STOP rather than a discarded owner. Ready members use the same trusted restricted CLI, revision equality and separate bounded candidate projection; costed projection is opt-in. Selection is deterministic round-robin by scope, not cross-repository score normalization. Every considered relative owner remains visible with a selected/omitted reason; same path in different scopes is distinct, not a merged fact. UTF-8 JSON-line accounting is exact and separate from full-page chars/4 estimates. Packet metadata that cannot fit causes explicit whole-packet refusal, never implicit truncation. No export ACL, repository discovery, source copying or contract-version inference is claimed.

Focused disposable-repository checks in `node tests/features22-29.mjs federation` include the legacy federation shape, caller-only mandatory policy and STOP conditions, declared member readiness and stale labels, actual page and UTF-8 output costs under token/result/byte pressure, omissions/collision identity, unrelated scope non-discovery, foreign no-read instrumentation and partial member availability. Consolidated source-owner reconciliation and hosted matrix checks remain required before merge.

- 2026-12-27 packet/workspace scoped source review: Existing per-member federation stays opt-in and independent of shared-budget allocation; explicit local packet uses only its own declared scoped agent cursor and opt-in MCP adapter. No foreign cursor/adoption. The new shared snapshot race test changes only a synthetic canonical page during the parent-to-child window, proves mismatched projected revision refused while stable scope remains. Revision is wiki evidence, not semantic attestation. Historical confidence and verification records remain unchanged.

- 2026-12-27 shared-packet trust-boundary review: before wiki body audit, `sharedCallerRoot` compares bounded declared lexical/physical roots against each scope’s canonical context tree, refuses ambiguous malformed/inaccessible declarations and canonical scope overlap, and fences caller mandatory orientation against declared child roots. Ordinary missing members remain explicit unavailable scopes; valid non-context monorepo children and the revision race check remain supported. This correction is scoped to the shared-budget operation; legacy independent federation retains its existing contract.

- 2026-12-27 legacy negotiation scoped source review: Explicit `--agent` scope, local packet profile validation, shared/legacy federation roots and member projections are unchanged. MCP initialization still advertises only the existing local tools (packet only if explicitly enabled), so fallback adds no foreign tool or authority. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The explicit selection is rejected for federation and restricted costed/member reads, so no new member/adoption/approval behavior or cross-scope reads. Existing declared agents and scoped cursors resolve as before; foreign scope/shared budget and legacy allowlist behavior are not modified. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight stays inside the selected root and does not discover/declare other repositories, assign agents or expose foreign cursors. Existing explicit team/federation and shared/local packet operations are unaffected; users review each root separately. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Catalog compaction only affects the existing caller project writer; no foreign scope/cache rebuild, federation/member behavior, declared root or cursor logic change. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Team, cursor and federation help exits without interpreting project declarations or selecting a member. Ordinary declared-agent cursor, owner, member/root configuration and read-only scoped query checks remain unchanged. Usage is not authorization or a scoped query. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: No declared-agent/member/root/cursor or federation projection change. Legacy combined federated symbol brief retains its old caller projection/cap; explicit native lookup imports no foreign root and broadens no scoped read. Scoped ADR list review: List reads the selected local canonical page collection and admits root/json, not agent or federation flags. No member declaration, cursor or remote query; root/member guards and scoped projection unchanged. Result is not exhaustive inventory or authority.

Decision checks use a single project root. They neither federate decision records nor change team routing, agent cursors or cross-root permission checks.

The new advice does not resolve foreign owners or add a federation or agent flag. Cross-root member and team cursor rules remain unchanged.

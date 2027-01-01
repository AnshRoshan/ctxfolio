---
title: Resume-cursor liveness
type: feature
status: complete
summary: Read-only advisory signals when recorded memory lags HEAD or a current clean-tree claim contradicts reliable Git status
tags: [memory, cursor, liveness]
covers: [scripts/ctx.mjs, tests/run.mjs, assets/memory.md.template, references/ctx-cli.md]
related: [../testing.md, ../decisions.md, ./10-cli-honesty-housekeeping.md]
updated: 2026-12-30
---

# Resume-cursor Liveness

## TL;DR

- Goal: status, brief and SessionStart expose cursor contradictions before a recorded next step is treated as current guidance.
- Boundary: one shared read-only observation of project memory and Git history/status. Warnings are advisory, not verification or a hard execution gate.
- Depends on Feature 10. D-14 approves committed-history/reliable-status advisory defaults.

## What to build

1. Observe the fixed project-root memory.md without writes. Validate its real project boundary and regular-file shape before reading.
2. Report current HEAD and the last committed memory touch from successful Git observations. When they differ, warn that the recorded cursor may lag, not that it is proven wrong.
3. Report local cursor edits separately. Touching memory never grants freshness; committed-history lag stays a qualified observation.
4. Recognize only a canonical Current state line `Working tree: nothing pending.` or legacy standalone `Nothing pending.`. Strip fenced/inline code and quotations; do not search history/debt or infer product/task state.
5. Compare that claim with successful project-scoped NUL Git status including staged, unstaged, deleted, renamed and nonignored untracked/wiki/cursor paths. Preserve unavailable versus clean; nested siblings are excluded from pending paths.
6. Add an additive resumeCursor diagnostic to status/brief JSON and one human advisory block. SessionStart labels an actionable next step as recorded/reconcile-required when warnings exist. Stop behavior and command ok/exit semantics remain unchanged.
7. Use no-optional-locks and disabled fsmonitor for Git read observations on these paths. No cursor/config/index/stamp/log/lock mutation or automatic acknowledgement.
8. Handle absent/untracked memory, no Git/unborn HEAD, shallow/failed history/status, unsafe paths and local edits as explicit unknown/limited observations. No unknown becomes false/clean/verified.
9. Add focused diagnostics/nontrigger/Unicode/rename/nested/failure/read-only tests. Refresh the copied CLI with backup, update public/template wording, and pass full gates.

## Explicitly NOT in this spec

- Do not add author verification, validity intervals, dirty-stamp provenance or reachability-from-main enforcement. Feature 16 owns those.
- Do not change Stop gates, lint/CI policy or status/brief health flags based on an advisory.
- Do not create background capture, per-agent cursors, arbitrary path/config thresholds or a disable switch without a request.
- Do not rewrite memory automatically or treat a recorded claim as proof.

## Clarifications

- The minimal implementation is always-on and advisory, with no new config key. D-14's approved conservative policy permits this read-only signal without hard gating.
- HEAD is repository-global; even a sibling commit can advance it. The advisory states that limitation, while pending paths remain project-scoped.
- Dirty memory keeps qualified committed-history evidence plus a local-modification warning; it never becomes fresh because touched.
- `nothing pending` means only tracked/untracked nonignored working-tree changes under the chosen project root, not absence of tasks/issues/releases.
- Current section recognition accepts `Current state` or `Current State`; the two exact claim lines are case-insensitive. Incidental prose/quotes/examples are not claims.

## Value sources

| Value | Comes from |
|---|---|
| Cursor path | memory ownership and fixed project-root memory.md |
| HEAD | successful Git rev-parse --verify HEAD |
| Last committed cursor update | successful Git log -1 --format=%H -- memory.md |
| Dirty/current paths | reliable NUL porcelain Git status with project-prefix normalization |
| Narrow pending claim | present Current state section after code/quote exclusion |
| Advisory policy | human-approved D-14 |
| Baseline | Feature 10 testing evidence: full147/0/0 and six-job candidate/main CI |

## Implementation checkpoint

- Implemented on 2026-10-21. Targeted Feature11 checks: 11 passed; original unsafe-orientation, symlink and Stop filters passed. The single consolidated local review/fix pass and final integrated verification are complete (D-15); remote batch CI/publication is still pending.

## Verification checklist

- [x] All three consumers expose consistent advisory observations without changing health/Stop semantics
- [x] HEAD lag and local cursor edits are qualified, never self-verified
- [x] Canonical/legacy current clean-tree claims detect reliable pending paths; examples/history do not trigger
- [x] Git failure/missing/shallow/unsafe cursor states remain explicit unknown or limited
- [x] Unicode/rename/nested paths remain exact
- [x] Read paths do not write cursor/config/index/locks or invoke fsmonitor
- [x] Focused/full tests, syntax, copied parity, truth/baseline/version guards and strict wiki/doctor gates pass
- [x] Specs/tracker and parent-owned testing, memory and public/template owners record local closure; final log/catalog publication bookkeeping remains in the common publication gate


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (11): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Ordinary local brief/status/hooks keep their existing advisory checks; adaptive presentation quotes existing diagnostics. The restricted foreign member view deliberately excludes resume cursor, history and pending-path checks; foreign evidence always requires local verification. MCP retains its ordinary local brief response shape. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Ordinary local brief/status/SessionStart cursor advisories remain. Local packet reports local advisory count and an explicitly selected own-agent pointer without cursor body; age advisory is not proof of authority. Shared snapshot counts configured caller memory orientation but does not inspect foreign cursor, Git history or pending-path claims. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Local packet now applies its path boundary to default/scoped implicit cursor before resume observation even if not in orientation; a missing cursor remains advisory. Ordinary status/brief cursor and history logic is untouched. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Negotiation readiness (`negotiated`/`initialized`) is per stdio session, not persisted agent memory. Resume cursor liveness, advisory status/brief evidence and local cursor path checks are untouched. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Existing cursor observation, pending-path and liveness advisories are reused unchanged. The explicit policy can stop reservation for blocked mandatory orientation; it cannot refresh a cursor, assert health or alter standard cursor/brief output. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight observes `memory.md` presence without reading or returning its body, never infers cursor state or recalls a conversation. Ordinary `resumeCursor` observation and Git-history liveness remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Cursor liveness, Git observation and memory writes stay unchanged; an explicit refreshed generated index may reduce existing mandatory orientation estimates but cannot prove current knowledge. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Explicit status or brief help displays usage rather than an advisory and does not read or mutate a cursor. Ordinary committed-memory/head/pending observations, scoped Git read, health and Stop paths remain unchanged. No historical liveness evidence is renewed. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit lookup does not observe or update a resume cursor. Ordinary status/brief/SessionStart advisories, scoped Git liveness and Stop remain unchanged; matching delegated metadata is not freshness evidence. Scoped ADR list review: The decision projection uses existing page parsing and does not observe or mutate the cursor, HEAD/pending advisory or Git liveness. Ordinary status/brief/SessionStart/Stop behavior remains unchanged; a list is not freshness proof.

The decision check has no resume action: it reads records without refreshing project or agent memory. Status/brief/SessionStart cursor observations are unchanged.

Symbol explanation does not inspect or refresh a cursor. Status, brief and hook resume behavior is unchanged.

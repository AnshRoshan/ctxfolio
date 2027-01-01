---
title: CLI honesty and housekeeping
type: feature
status: complete
summary: Count source impact honestly, validate archive windows before writes, use local calendar dates and refresh log metadata
tags: [cli, impact, archive, dates]
covers: [scripts/ctx.mjs, tests/run.mjs, references/ctx-cli.md]
related: [../testing.md, ../decisions.md, ./09-dogfood-truth-repair.md]
updated: 2026-12-30
confidence: unverified
---

# CLI Honesty and Housekeeping

## TL;DR

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: dated evidence/checklist below and ../testing.md#verification-evidence.

- Goal: source counts and archive/log dates describe what the CLI actually operates on, without crashes or partial writes.
- Boundary: shared source classification, impact/Stop consumers, archive input/cutoff formatting, log metadata and local legacy-worktree cleanup.
- Depends on Feature 09. The human approved conservative semantics in D-14; local calendar policy is D-12.

## What to build

1. Reuse one path classifier for sourceFiles and impact source counts. Respect configured extensions, ignored directories and ignored source globs; do not require a changed path to still exist.
2. Exclude docs/reference examples from default app-source counts. Retain explicitly covered non-context materials and raw source snapshots as owner-review hits; never silently bypass documentation contracts. Ordinary wiki bookkeeping remains excluded from material review.
3. Keep deleted paths and both rename sides routable. Preserve current NUL/Unicode/nested-root handling. Make Stop use the same source/material classification without manufacturing a source blocker for unowned docs-only changes.
4. Validate both archive windows before any source/archive/index mutation. Accept finite non-negative whole days, including zero; reject invalid/overflowing dates with actionable errors, not stack traces.
5. Use local calendar dates for human-facing updated/log/tracker/archive fields. Subtract calendar days with local Date setters across DST; leave machine timestamps and lock durations precise.
6. Capture one local date per log/archive invocation. Update log frontmatter and append its new heading in one atomic locked write; preserve metadata/history. Tail remains a non-mutating read.
7. Correct archive's no-op sentence to name the day window and local cutoff accurately. Preserve dry-run, replay identity and locking behavior.
8. Remove the registered legacy editor worktree using Git only after rechecking its exact path, clean status, ignored data and detached-history reachability. Keep its reachable history and do not force-delete unknown content.
9. Add focused source/docs/delete/rename/config, archive-invalid/no-write/zero/cutoff and frozen-clock/timezone/DST regressions. Refresh the copied CLI with recovery bytes and verify full gates.

## Explicitly NOT in this spec

- Do not implement cursor liveness, facts, quarantine, provenance or retrieval scoring; Features 11-18 own those.
- Do not change safe install/symlink publication or archive replay semantics.
- Do not change release identities or publish another release tag.
- Do not delete detached unique history, ignored content or an unverified worktree.

## Clarifications

- D-14: archive zero means today. Inputs are non-negative integers and must produce a representable cutoff before writes.
- Default docs/reference sample exclusion affects app-source classification only. Explicit covers still produce owner-review obligations.
- Source classification works on path strings, including deleted and renamed sources. Existence checks belong only to inventory commands.
- D-12 local human dates do not alter installedAt/lock/backup machine timestamps.
- The inspected worktree is clean, ignored and detached at a commit reachable from main; recheck before approved Git removal.

## Value sources

| Value | Comes from |
|---|---|
| impact classifies almost every changed non-context path as code | scripts/ctx.mjs impactData source review |
| archive invalid windows crash and no-op sentence uses date as day count | scripts/ctx.mjs commands.archive source review |
| log updated missing and UTC/local split | scripts/ctx.mjs today/commands.log; D-12 |
| Source filtering configuration | scripts/ctx.mjs sourceFiles/DEFAULTS/context config |
| Archive/input/cursor/worktree defaults | Human confirmation recorded in D-14 |
| Legacy worktree safe-state evidence | git worktree list --porcelain, status, ignored inventory, merge-base against main |
| Baseline suite | testing evidence: 132 passed / 0 failed / 0 skipped for Feature 09 |

## Verification checklist

- [x] Counts exclude unowned docs/reference examples but retain explicit owner-review hits
- [x] Configured filters and deleted/renamed sources remain correct
- [x] Invalid archive windows fail before any write; zero and cutoff boundaries work
- [x] Local-calendar dates and DST subtraction pass frozen-clock checks
- [x] Log updated/heading agree and tail preserves bytes
- [x] Registered clean reachable legacy worktree is removed via Git with no data loss; detached commit b59ed5d remains reachable
- [x] Focused regressions, full CLI suite, syntax, copied parity, truth/baseline/version checks pass (147/0/0 final full run)
- [x] Strict lint/stale and doctor pass; owner pages, tracker, log and memory record evidence (28 pages 0/0, stale clean, doctor13/13)

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (10): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Source classification/impact, Stop/archive cutoff/replay and log/date contracts are unchanged. An existing optional derived refresh may report failure instead of misreporting a completed authored mutation as failed; see Feature 27 for its scoped storage contract. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Source classifier, impact/Stop, archive/log local dates and atomic mutation path unchanged. Explicit local/shared packet flags have scope guards preventing silent ignored caps on other commands. Packet queries themselves are read-only. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Source classification, archive/log metadata and cleanup behavior are unchanged; new declared-root validation and implicit cursor check are restricted to the explicit packet operations and do not change accounting fields. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Only the initialize result version is selected through a new helper; source classification, archive/cutoff dates, log bookkeeping, source counts and stale handling are unmodified. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Literal selection accepts existing project-relative lexical selectors only; source inventory and impact classification, Git rename handling, archive windows, dates and log mutation remain as before. No additional source filesystem reads. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The finite candidate inventory is not `sourceFiles()` or a code census; it does not calculate app coverage or archive/log housekeeping state. Source classification, named tally sources, local calendar and archive/log behavior remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Index output explicitly discloses full-list omission and the separately requested llms export now describes the root catalog accurately. Source classification, dates, archive and log contracts stay unchanged. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Explicit help performs no log append or project work. Source/impact/Stop classification, deleted/renamed material covers, archive cutoff and replay, local date and log mutation bodies remain unchanged for ordinary invocations. Legacy cleanup was not exercised by the help review. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Lookup counts matching imported rows only, not source/impact inventory. Source classifier, Stop/impact accounting, deleted/renamed paths, archive cutoff/replay/date and ordinary log paths remain unchanged. Scoped ADR list review: ADR recordsSeen and projection counts describe existing parsed decisions, not source/impact inventory; exhaustive inventory remains unknown. Source classification, material covers/Stop accounting, archive cutoff/replay, dates/log and ordinary mutations remain unchanged.

Decision check counts observed validator findings, not a source inventory. Source-impact classification, archive windows and log mutation are outside the changed code.

Counts describe rows and distinct imported path strings, not source inventories or impact coverage. Existing source classification and archive/log behavior are unchanged.

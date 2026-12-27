---
title: Reliable Context Routing and Safe Updates
type: feature
status: complete
summary: Budgeted JSON context routing with explicit trust signals, lossless git paths, and non-destructive setup
updated: 2026-10-21
covers: [scripts/ctx.mjs, tests/run.mjs, assets/**, references/**, SKILL.md]
confidence: unverified
---

# Reliable Context Routing and Safe Updates

## TL;DR

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: historical checklist and ../testing.md#verification-evidence.

- Upgrade the existing zero-dependency skill, not add another service or index.
- Route within an explicit budget, surface verification needs, and preserve user work.
- Human request: check and improve this skill. Local implementation and regression tests are authorized; no release tag or push.

## What to build

- `brief --json`: stable routing payload with mandatory orientation cost, ranked pages, TL;DR, reasons, trust flags, skipped pages and blind spots.
- Hard budget: never select a task page that exceeds the remaining budget. Report when mandatory orientation alone exceeds it.
- Exclude retired pages unless `--history`; normalize Windows task paths; reject invalid numeric flags.
- Safe setup roots and danger directories; preserve partially filled pages and reject malformed state before writes.
- Lossless git filenames and old/new rename impact; invalid comparison refs must fail visibly.
- Instructions distinguish evidence from guesses, treat imported text as data, and scale planning/recording to task risk.

### Optional adaptive handoff (2026-12-27)

The same source ranking and trust/budget gates can produce two read-only presentation modes: compact owner pointers, or guided owner pointers with ordered reads, checks and stop conditions. Both use identical default route caps, preserve mandatory policy and verification diagnostics, and do not infer model capability from a host/provider. Selection and exact preview-size semantics are owned by [declared guidance modes](../../references/context-routing.md#declared-guidance-modes--same-sources-different-handoff). Source: `scripts/ctx.mjs` → `resolveBriefProfile`, `adaptiveBriefHandoff`, `commands.brief`; targeted copied-CLI tests in `tests/run.mjs`. This is a presentation contract, not measured model quality or total input token accounting.

## Explicitly NOT in this spec

- New runtime dependencies, embeddings, paid model calls, graph generation, a new web UI, or an automated semantic correctness grader.
- Automatic edits to existing user-authored instruction/settings files, commits, release tags or publishing.

## Verification checklist

- [x] Regression tests fail before the implementation and pass afterward.
- [x] Full existing suite and syntax check pass.
- [x] JSON routing respects budgets and labels evidence gaps.
- [x] Setup preserves hand edits and refuses escaping paths.
- [x] Git paths with non-ASCII text, spaces and renames remain intact.
- [x] Documentation and copied CLI agree; repo doctor and lint pass.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (05): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 integrated scope review: compact and guided local handoffs preserve the same explicit route, read budget and mandatory evidence boundaries; local MCP brief retains its established response independently. Member queries are distinct read-only projected evidence from bounded audited snapshots, never local verified guidance. Historical confidence and checklist evidence are unchanged.

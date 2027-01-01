---
title: Reliable Context Routing and Safe Updates
type: feature
status: complete
summary: Budgeted JSON context routing with explicit trust signals, lossless git paths, and non-destructive setup
updated: 2026-12-30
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

Without the separate explicit literal-owner selection option, the same source ranking and trust/budget gates can produce two read-only presentation modes: compact owner pointers, or guided owner pointers with ordered reads, checks and stop conditions. Both use identical default route caps, preserve mandatory policy and verification diagnostics, and do not infer model capability from a host/provider. Selection and exact preview-size semantics are owned by [declared guidance modes](../../references/context-routing.md#declared-guidance-modes--same-sources-different-handoff). Source: `scripts/ctx.mjs` → `resolveBriefProfile`, `adaptiveBriefHandoff`, `commands.brief`; targeted copied-CLI tests in `tests/run.mjs`. This is a presentation contract, not measured model quality or total input token accounting.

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

- 2026-12-27 packet/workspace scoped source review: The local version-1 packet explicitly chooses compact/guided and uses ordinary brief ranking, local evidence checks, selected-page estimate and exact Markdown/JSON UTF-8 caps. Mandatory policy/orientation missing or requiring verification, budget overflow and routing errors produce STOP. AGENTS and nested policy are named, not counted unless configured orientation; the local corpus traversal is not newly globally bounded. The separate federation brief audits bounded caller/member snapshots, reserves caller AGENTS/configured orientation, STOPs before ranking on missing/unverified/over-budget mandatory data and separately accounts shared page costs and JSON bytes. Ordinary brief is unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 declared literal-cover diagnostic refinement: active local adaptive brief and versioned local packet expose bounded selected/omitted/ambiguous/glob-only/uncovered/unknown cover metadata from the existing loaded wiki; an otherwise-ready explicit omission now requires review. No reranking, extra source probes, cap increase, completeness inference or standard/member response change. This is a structural diagnostic, not full recall or model-quality proof.

- 2026-12-27 packet-boundary scoped source review: The local packet now validates its implicit cursor before ordinary brief reads. Shared scope preflight rejects ambiguous canonical boundaries before collection; ordinary ranking, required owner ordering and hard budgets are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: `commands.mcp` still invokes ordinary `brief` with explicit `--profile standard`; the initial version response is the only changed capability-advertising path. The adaptive/legacy route payload, budget, mandatory checks and serialized handoffs are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The explicit local compact/guided option adds a selection policy, not a different budget or trust engine. Mandatory orientation is charged first, full owner union must fit both caps or ordinary ranking remains, retired owners are not reserved and warnings/missing policy still block readiness. Default and ordinary compact/guided byte contracts remain. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The new `setupInventory` is separate from actual setup, loads no authored config or document bodies and refuses malformed dry-run/options and unsafe path candidates before mutation. Ordinary brief ranking, budget/profile/packet semantics and setup apply path guards remain unchanged. [Read-only preflight](../../references/scale-and-hosts.md#read-only-brownfield-preflight) owns the advisory contract. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Bounded catalog generation prevents its duplicate flat listing from unnecessarily consuming mandatory orientation; ordinary brief caps/trust remain, and authored routes are not removed. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Standalone/command help and structural parse errors return before project-root/config or command work. Ordinary parsed setup root resolution, configuration validation, path guards, brief ranking, budget and trust paths remain unchanged; malformed-value and JSON error behavior is retained. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit search adds ordering and lookup metadata over imported rows. Ordinary brief ranking, hard budgets, orientation/trust checks and legacy packet/member/stdio projections are unchanged; explicit known source paths remain the recovery route for a capped owner match. Scoped ADR list review: ADR list uses existing local root/config/path and per-file page reads, rejects invalid args/root/config and emits generic/count-only diagnostics, with no writer or lock. Incomplete projected rows or existing diagnostics produce failure; inventory remains unknown. Ordinary setup, trust, brief budget and member/packet behavior remain unchanged. Scoped shared-log guidance review (2026-12-31): Manual shared-log conflict procedure preserves authorized history and checks Git resolution separately from context lint; no path/route/trust/budget or setup mutation changes. Historical verification metadata remains unchanged.

The decision check takes no routing query, history or budget. The before/after runtime comparison leaves `briefData`, canonical path matching and orientation behavior unchanged.

Opt-in symbol search warns about candidate ambiguity before a user supplies a literal file. `briefData`, scores, hard budgets and orientation selection were not changed.

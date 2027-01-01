---
title: Codebase Map
type: architecture
status: active
summary: The CLI, behavior suite, baseline/release probes and markdown layers — where each behavior lives
tags: [map, structure, entry-points]
covers: [scripts/ctx.mjs, tests/**, examples/first-run.mjs, examples/after-task-review.mjs, dev/portable-compiler/**]
related: [../architecture.md]
updated: 2026-12-31
confidence: inferred
---

# Codebase Map

## TL;DR

- Developer-only portable compiler pilot: `dev/portable-compiler/` verifies an ordered manifest, small inert MCP fragments, legacy substrate and exact source/mirror bytes. It cannot independently regenerate the full CLI and does not narrow stale ownership. See [pilot design](../../docs/portable-compiler-pilot.md); existing shipped CLI remains unchanged.

- The source-checkout [after-task reviewer](../../examples/after-task-review.mjs) composes the canonical capture-digest and impact projections. See the [operator example](../../docs/brownfield-first-run.md#review-the-changed-paths-after-a-task); it is not a packaged command or an additional capture store. The first-run tour additionally rehearses one normal pointer setup interruption and explicitly reviewed retry; the runtime writer and native migration remain unchanged.

- Baseline fixture history repair: `tests/check-baseline.mjs` mirrors the source checkout's main ref into its disposable clone, never candidate HEAD. Existing CLI/module routes are unchanged; [testing](../testing.md#baseline-and-release-gates) owns the guard behavior.

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Current claims remain inferred, not finally verified. Source: scripts/ctx.mjs dispatch and source pointers below.

- CLI entrypoint: `scripts/ctx.mjs`; behavior checks: `tests/run.mjs`; development-only baseline/release gates: tests/check-baseline.mjs and tests/check-versions.mjs.
- Use the symbol routing table below for changes. Component roles and invariants live in [architecture](../architecture.md), not this navigation map.
- Project-generated catalogs and native adapters are views; edit their canonical inputs.

## Annotated tree

```
SKILL.md              the router agents load (mode table, bootstrap, core loop, recording table)
scripts/ctx.mjs       the entire CLI: args → root/config (skipped for help/errors) → help/error return or commands.{setup,init,task,lint,doctor,impact,stale,brief,rules,index,coverage,log,stamp,new,status,detect,tools,archive,hook,install}
  ├ utils/frontmatter glob engine         parseFrontmatter (folded/literal scalars, named errors) / globToRegex (nested braces, fail-closed) / matchers — shared by every command
  ├ atomicWrite/withLock/archiveEntries   temp+fsync+rename writes, external advisory lock, idempotent archive replay
  install transaction              SHIP-only staged copy, symlink refusal, local manifest, recoverable two-rename backup/publication; setup CLI backup and config schema migration
  roadmapReservations()            parses build-plan numeric rows; guards new feature/task add and lint queue coherence
  scanCodeSpans()/related check    validates router backticks and page-relative related targets during lint
  ├ pages()/isSourcePath()/sourceFiles()/staleReport()   source inventory/counting reuses configured path filters; impact separately reviews explicit material owners
  today()/archiveWindow()/commands.log   local calendar dates, validated no-write archive cutoffs, one-date atomic log metadata/entry
  resumeCursor observation             advisory committed-memory/HEAD/pending claims for status, brief and SessionStart; no hidden recording
  ├ detect() + DEP_MARKERS + INTEL_TOOLS  profile detection and delegation-tool probing (setup/init read it)
  facts/quarantine/ingest/pageProvenance   derived owner metrics, explicit raw acknowledgements, temporal/actor trust
  adrRecords/adrFindings/adrCheck    canonical records → shared lifecycle/link findings → bounded read-only check; adrErrors renders local lint/split diagnostics
  briefData/eval/evalpack/query/capture Unicode routing, frozen evidence and draft inbox
  scaffoldTier/hosts/check/symbols/search/storage/mcp/team/cursor/federation  tiers, discovery, bounded derived stores and scoped member reads
  └ commands.*                            each subcommand; emit() wraps human/JSON output ({command, ok})
references/           deep playbooks, one per operation (ctx-cli.md documents every flag)
assets/               templates for every scaffolded file; *.template suffix stripped on copy
tests/context-efficiency.mjs  developer-only synthetic footprint/routing probe; pairMode compares same-profile owner gains/losses across CLI revisions
examples/first-run.mjs       offline brownfield tour: installer preview, setup preview, explicit fictional fixture apply; see testing.md
tests/trust-interop.mjs       copied-CLI local transport and trust checks
tests/run.mjs         self-test: sandbox() builds throwaway git repos, ctx() drives the copied CLI
```

## Entry points

| Kind | File | Notes |
|---|---|---|
| CLI | `scripts/ctx.mjs` | `node scripts/ctx.mjs <command>`; help text is the file's own header comment |
| bin | package.json `bin.ctx` | same file |
| Test | `tests/run.mjs` | `node tests/run.mjs [filter]` |
| Retrieval attribution diagnostic | `tests/context-efficiency.mjs` | Synthetic page selection precision and observed bytes by orientation/fixture label |
| Static truth guard | `tests/check-truth.mjs` | `node tests/check-truth.mjs`; current live claims, install boundary, evidence links and illustrative demo labels |

## Where is X?

| I need to… | Go to |
|---|---|
| change scaffold behavior / add a shipped file | `commands.init` + `INIT_MAP` in scripts/ctx.mjs, template in assets/ |
| change profile detection | `detect()` / `DEP_MARKERS` / `MANIFEST_LANG` |
| add a lint rule | `commands.lint` (+ document in references/ctx-cli.md, test in tests/run.mjs) |
| change context routing/budgets/trust | `commands.brief` + `orientationFiles()`; adaptive presentation resolves in `resolveBriefProfile` / `adaptiveBriefHandoff`; references/context-routing.md + ctx-cli.md |
| change local declared path-cover diagnostic or explicit literal-owner reservation | `collectDeclaredPathCoverage` / `declaredPathCoverage` / `literalOwnerReservation` / `recallDiagnosticLines`; tests/recall-diagnostics.mjs (including missing/restored owners and keyword hints versus explicit paths at a fixed cap) |
| change portable context packets | `packetRequest` + `createContextPacket` + `finalizePacket`; optional MCP `packet` tool; references/context-routing.md and tests/context-packet.mjs |
| change git filenames/impact | `gitFiles()` / `changedSince()` / `dirtyFiles()`; NUL-delimited records |
| change safe setup boundaries | `projectPathError()` / `assertProjectPath()` + init preflight + pristine-template `mapDraft()` |
| inspect derived budgets and compact cache | derivedWritePlan / generatedPathStat / searchIndex / commands.storage |
| bound the generated root catalog | commands.index (existing markers, prospective orientation and explicit omission summary) |
| change member wiki scope and isolation | federationDeclarations / auditFederationMember / federatedRead / federationPage |
| change read-only MCP transport | commands.mcp / mcpCall / bounded response |
| change canonical host integration | `resourceInventory()` / `adapterReport()` / `commands.adapters` |
| change real symlink layout/migration | `SYMLINK_LAYOUT` / `symlinkReport()` / `probeSymlinks()` / `commands.symlinks` |
| change file separation checks | `ownershipHealth()` / `duplicateProse()` + ownership template |
| change task-ledger states | `commands.task` + `TASK_SECTIONS` + tracker template |
| edit what agents are told | SKILL.md (router) or references/*.md (depth) — never both |
| ship a new file into projects | assets/*.template + INIT_MAP entry with a profile predicate |

Source review: scripts/ctx.mjs → imports, commands dispatch, SHIP/install, gitFiles/dirtyFiles/staleReport, doctor/hook and INIT_MAP; tests/run.mjs → sandbox/ctx/filter and install no-leak case; package.json → bin/scripts, at `b7e58d6586c2` on 2026-10-21. Full-run results remain in [testing evidence](../testing.md#verification-evidence).

## Generated / do-not-edit

- `context/ctx.mjs` (a copy — refresh via setup) and the catalog block between `<!-- ctx:index:* -->` markers in context/index.md are generated views.
- The former legacy editor worktree was safely removed through Git in Feature 10; its reachable commit history is retained. Cleanup evidence and recovery limits live in [operational gotchas](../library-docs.md#known-operational-gotchas).

- 2026-10-21 navigation checkpoint: portable facts attribution now survives either CLI entrypoint. File-location routes remain unchanged; the shared invariant note is owned by [architecture](../architecture.md). This is bookkeeping evidence, not new semantic verification.

- 2026-10-21 publication checkpoint (map): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](../feature-specs/27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 design-branch fixture review: `tests/check-baseline.mjs` seeds the positive and negative provenance cases inside its disposable clone, rather than requiring existing verification metadata on the real website owner. No CLI source path changed.

- 2026-12-27 website-verification candidate: `tests/website/check-built-site.py` audits the built static HTML, and `tests/website/ci-browser.mjs` orchestrates the existing `web/tests/` CDP proofs. The PR entrypoint is `.github/workflows/website-check.yml`. No website source, CLI entrypoint or shipping boundary changed.

- 2026-12-27 scoped shared packet test map: tests/features22-29.mjs includes a disposable synthetic parent/child revision-change regression; no new source location or mutation authority in runtime. Existing route locations and historical confidence retained.

- 2026-12-27 packet boundary test map: `tests/features22-29.mjs` adds guarded nested-context, mandatory cross-member and inter-member alias/ambiguous path cases; `tests/context-packet.mjs` adds local implicit cursor hardlink and decoded-readiness parity cases.

- 2026-12-27 legacy negotiation scoped source review: `negotiateLegacyMcpVersion` is the only new runtime helper, called by `commands.mcp` initialize handling. `tests/trust-interop.mjs` covers exact supported offers, valid fallbacks, malformed/reset and bounded response cases; routing, tools and all ordinary CLI dispatch remain as before. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: New read-only helpers split collected literal metadata from selection-aware diagnostic projection, and reserve the complete unique owner union in briefData only with the local CLI flag. No new source module or shipped runtime entrypoint. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: `setupPlanning` guards config load and invalid dry-run dispatch; `setupInventory` uses bounded fixed paths and known native link contracts, not `detect` or any writer. `scaffoldEntries` is the shared pure template filter with existing init. `tests/run.mjs` brownfield dry-run cases exercise real entrypoints, byte/mtime/Git state, malformed options, no-body-open checks and native aliases. The developer first-run tour additionally exercises the installed CLI against an unscaffolded docs-only root without local Git, manifest or source; the preview guard refuses synchronous body opens, directory enumeration and child processes. Historical confidence and verification records remain unchanged.

- 2026-12-30 footprint benchmark scope: The synthetic efficiency harness checks assertOriginalPreserved at setup, index and derived rebuild and exercises in-memory changed, missing and link-replaced original records. The intentional branch revision measures generated-byte delta, not a fixed-source ratio. No shipped CLI change.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

The `VALUE_FLAGS` parser and `helpRequested` gate distinguish literal values from help. The root/config paths are skipped for help or structural parse errors; `printHelp` reuses the header before ordinary command dispatch. Source and portable copies remain byte-identical. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit `commands.symbols search` now calls `rankedLocalSymbols` and `symbolLookupText` over existing `symbolIndex`; `briefData` retains the old `symbolQuery`. The focused Feature26 case in tests/features22-29.mjs separates those two paths. Scoped ADR list review: `adrList` uses `adrRecords` and `adrErrors` through `commands.adr` and existing readVariant; two Feature20 cases in tests/batch17-21.mjs imported by the existing harness verify metadata projection and unchanged split. Prior help and explicit-symbol routes remain.

- Development-only package-documentation check: `tests/package-doc-links.mjs` checks README/INSTALL in unpacked candidates and optionally prepares separate documents for a verified public release source. `tests/package-doc-links.test.mjs` exercises actual missing-file detection and synthetic tagged-source staging. See [operator runbook](../../docs/runbooks/package-doc-links.md). The shipped entrypoints and package inventory remain unchanged.

Scoped symbol explanation: `rankedLocalSymbols` projects exact-match counts only when called by explicit `symbols search --explain-routing`. The separate legacy `symbolQuery`, importer, declared-cover matcher and route selection are unchanged.

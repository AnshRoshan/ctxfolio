---
title: Architecture
type: architecture
status: active
summary: Component roles, compilation flow and system invariants; file policy, runtime declarations and decisions have separate owners
tags: [architecture,components,boundaries]
covers: [scripts/**, assets/**, references/**, tests/**, SKILL.md]
updated: 2026-12-31
confidence: inferred
---

# Architecture

## TL;DR

- 2026-12-27: The development-only baseline fixture carries the source checkout's actual main provenance into its local clone. This repairs detached-CI history transport, not CLI or runtime contract behavior; see [testing](testing.md#baseline-and-release-gates).

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Current claims remain inferred, not finally verified. Source: scripts/ctx.mjs profile/scaffold flow; existing Evidence section.

- The skill compiles project-local knowledge and shared agent resources into routable markdown and native host adapters.
- Canonical instruction bodies and native discovery views are separate; configuration formats are not shared across hosts.
- Tests exercise the installed CLI in disposable projects. The offline efficiency probe compares actual routed owner sets across CLI revisions; production routing never consumes those scores. Development-only baseline and live-truth probes guard repository claims separately. Results and commands belong in [testing](testing.md), not here.

## Components and roles

| Component | Role | Detail owner |
|---|---|---|
| SKILL.md | Entry router for the reusable skill | The skill's references |
| references/ | Operation and format specifications | Each focused reference |
| assets/ | Project-neutral scaffold inputs | File ownership contract |
| scripts/ctx.mjs | Profile detection, markdown bookkeeping and native adapter compilation | [Code map](codebase/map.md) |
| context/ | This project's normative knowledge pages | [File Ownership](ownership.md) |
| .agents/ | Shared authorable resource bodies | [Resource entrypoint](../.agents/README.md) |
| Native host folders | Loader/discovery adapters and host-owned configuration | The host's native files |
| tests/run.mjs | CLI behavior checks on copied tooling | [Testing](testing.md) |
| tests/context-efficiency.mjs | Offline synthetic retrieval, placement/label byte attribution and footprint | [Testing](testing.md) |

Runtime requirements and installed versions are declared in package.json/manifests. Library usage lives in [library docs](library-docs.md). Design rationale lives in [decisions](decisions.md), including D-01, D-06 and D-07; this page does not repeat it.

## Compilation and lookup flow

1. Project manifests feed profile detection and select applicable scaffold inputs.
2. Setup creates missing owner pages and canonical resources under lite/standard/full tier selection; existing human content stays at its owner. Only explicit full setup drafts a source census map; standard keeps a populated starter map.
3. Compatible native entrypoints/resource folders become real relative symlinks to canonical owners. Cursor metadata is generated once in a central view directory and directory-linked; checks compare both physical link targets and generated metadata.
4. Page frontmatter generates the catalog; task routing selects relevant pages and evidence review needs. Optional compact/guided handoffs normally change presentation; a separate explicit local literal-owner selection can reorder existing pointers within unchanged caps. Neither changes canonical ownership: a shared keyword suggests pages, but only an explicit path can establish a literal cover obligation. A mixed explicit-path route with an uncovered source still requires review even if another current owner is selected.
5. Git paths and covers globs identify affected owner pages. The main writer updates those owners; the next session resumes through pointers.

## System invariants

- The CLI is self-contained and portable; no external runtime install is required for a scaffolded project's bookkeeping.
- Development repository, installed skill and scaffolded project are distinct shipping boundaries; project output contains no development narrative.
- Project file operations stay within the chosen lexical and real root. User-authored sources are not silently overwritten; competing owners require deliberate resolution.
- Native adapter bodies never become independent procedure stores. Derived metadata can be regenerated; canonical bodies remain the editable source.
- Host configuration folders stay independent. Only compatible resource folders share filesystem aliases; incompatible Cursor metadata has one central generated view owner.
- Native permissions are checked before link replacement; validated snapshots/staged expected contents protect concurrent edits. Installed resource mode is committed last, and rollback never overwrites a newly occupied destination.
- Wiki writes are atomic (temp + fsync + rename); cooperating writers serialize on an external advisory lock; archive replay is idempotent. Install publishes through staged tree swaps with recoverable backups (not a crash-atomic directory exchange); setup backs up changed CLI bytes before atomic file replacement; `.ctx.json` migrates forward under `schemaVersion` without dropping unknown keys.
- Roadmap numeric IDs reserve the spec queue. `new feature` and `task add` only claim a reserved ID deliberately, and lint keeps roadmap, spec and tracker states coherent with required Wave 0 sections.
- Router backticks and `related:` edges must resolve. Shipped routing templates point only at always-created pages; optional contract/UI/ops pages are discovered through the catalog.
- App-source inventory/counting and explicitly covered materials are distinct: docs/reference examples are not app sources, but their declared owners still require review. Human dates use the local calendar; archive inputs validate before mutation and log heading/metadata publish together.
- Resume-cursor liveness is a read-only advisory, separate from code-page staleness and provenance. Repository history or reliable pending paths can flag a recorded claim; local edits and lack of warnings never grant verification.
- Code intelligence tools are optional producers of evidence, not required stores or permission boundaries. Optional derived search/symbol/hierarchy files share a bounded local storage budget; their logical-byte inventory does not imply source-relative physical disk savings.
- The independently generated root catalog block is bounded to 24,000 UTF-8 bytes and checks prospective orientation when using the small-wiki flat listing. When its optional hierarchy cannot fit or is unavailable, a short omission summary points to canonical `ctx search` / `ctx brief` rather than expanding a duplicate mandatory catalog. Manual routes, authored pages and retained derived files remain intact.
- Federated context is opt-in, declared, bounded and read-only. Only the current trusted CLI handles exact audited member wiki snapshots; projected member metadata remains untrusted and does not import raw evidence, source/Git history, cursors or model/agent preferences.

## Evidence

Source review: scripts/ctx.mjs → profile/scaffold flow, resourceInventory, adapterReport, ownershipHealth and git routing; tests/run.mjs → regression checks. Verification results are recorded at [their owner](testing.md#verification-evidence).

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (architecture): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](feature-specs/27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: optional handoff presentation, bounded derived storage, restricted member snapshots and MCP response negotiation extend the existing self-contained CLI; no database/service dependency, new canonical store, native host layout or release change. Historical confidence is unchanged.

- 2026-12-27 design-branch fixture review: the disposable baseline fixture explicitly constructs its synthetic main-reachable provenance record, then tests a candidate-only checkpoint. A real website page may intentionally omit verification metadata; no production provenance or CLI contract is changed.

- 2026-12-27 website-verification candidate: `tests/website/` is developer-only local artifact/browser verification, separate from the portable CLI and existing Pages workflow. The PR check has read-only permissions and no deployment path; moving these tests outside `web/` avoids triggering the Pages directory filter. No runtime contract changed.

- 2026-12-27 packet/workspace scoped source review: explicitly versioned local pointer packets reuse ordinary brief and optionally extend the MCP tool list; the distinct shared-budget workspace operation ranks bounded audited canonical snapshots, reserves caller orientation and enforces separate result/read-estimate/output limits. Both preserve canonical knowledge and expose verification/omissions rather than copying owner bodies or assuming authority. Shared mode imports no foreign profiles, cursors, raw/source history or cache. No required runtime service or native host settings change. Historical confidence is unchanged.

- 2026-12-27 shared/local packet trust review: shared-budget federation preflights all bounded declared lexical and physical scope roots before canonical body collection, and local packet preflights the implicit default/scoped cursor. No change to independent legacy federation or standard brief.

- 2026-12-27 legacy negotiation scoped source review: The legacy stdio lifecycle now negotiates a valid unsupported date to the newest actually implemented revision; it still requires a fitting initialize response followed by acknowledgment. No new service, discovery model, host authority, tool capability or canonical knowledge store. The precise transport contract belongs to [Feature 28](feature-specs/28-readonly-mcp.md). Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The new bounded in-memory declaration collector and explicit reservation reuse the loaded wiki, existing scored/mandatory rows and trust gates. No new store, service, model or source scan; ordinary routes and foreign member projections do not opt in. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: `setup --dry-run` now branches before config loading or scaffold mutation and returns a finite metadata-only owner/destination inventory; it is not an apply plan. Ordinary init/setup retains one shared pure tier filter and existing mechanics. Owner suggestions do not authorize native settings changes, content consolidation or additional root discovery. [Preflight contract](../references/scale-and-hosts.md#read-only-brownfield-preflight). Historical confidence and verification records remain unchanged.

- 2026-12-30 footprint benchmark scope: Fixed-source ratios require preserved original fixture paths, file kinds, byte counts and content hashes at setup, index and derived rebuild. This test-only check reuses existing snapshots; no runtime, storage, discovery or ownership contract changes.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Exact command help now returns after structural parsing, before project-root discovery, configuration, command dispatch or writer lock. Normal setup, routing, canonical/native layout and storage paths remain unchanged; help still comes from the CLI header. No service, store or dependency was added. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit delegated-symbol search ranks validated imported rows and reports missing/present index, match count and truncation. It does not reopen delegated input, refresh the store, establish freshness, or change canonical ownership or ordinary routes; the legacy symbol-assisted brief path remains separate. Scoped ADR list review: Read-only ADR list projects bounded IDs, owner paths, lifecycle and explicit links from the existing canonical parser and validator without a new store. Only output is metadata; the existing parser reads eligible bodies internally. Projection completeness is about returned observed rows; inventoryComplete remains unknown and no semantic verification is implied. Scoped shared-log guidance review (2026-12-31): Clarified manual ordinary Git log reconciliation versus cooperating local advisory locking and generated catalog; no runtime, shipping, owner or native layout change. Historical verification metadata remains unchanged.

The decision-log boundary separates the validator (`adrFindings`) from its consumers: local lint/split retain detailed diagnostics, while `adr check` reports only finite codes, counts and short ID samples. Checking does not enter the mutation path.

## Package-documentation scope (2026-12-31)

The development-only [entry-document checker](../tests/package-doc-links.mjs) runs against local unpacked npm candidates and checks supported relative file destinations. Explicit source-tag staging only writes two reviewable README/INSTALL documents to a new external directory. Neither mode installs or publishes a package; the package and SHIP file lists, copied CLI, scaffolds, stores and workflow are unchanged. Public source availability is an operator prerequisite, not locally detected.

The opt-in local symbol routing explanation reads the same ranked import only; distinct exact path strings and omitted-row counts remain candidate evidence, never a new ownership, source or trust lookup.

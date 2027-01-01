---
title: Native Git-Compatible Symlink Layout
type: feature
status: complete
summary: Real relative symbolic links for shared agent files and resource folders, with local Git configuration and preservation-first migration
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/run.mjs, assets/**, references/**, SKILL.md]
confidence: unverified
---

# Native Git-Compatible Symlink Layout

## TL;DR

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: historical acceptance record and ../testing.md#verification-evidence.

- The human clarified that native host entries must be real filesystem symlinks, not regular pointer copies.
- Canonical content remains under AGENTS.md and .agents/. Native host settings remain independent; incompatible Cursor .mdc views are stored centrally and linked.
- Initial Windows probing failed with EPERM; after the human enabled Developer Mode, native file/directory creation and the actual project migration succeeded. Dated results are owned by testing.md.

## Acceptance criteria

- [x] New project setup defaults to real relative symlinks; explicit --portable-pointers preserves the legacy pointer-only strategy.
- [x] Git core.symlinks is enabled locally when a repository is present; check mode never changes config.
- [x] CLAUDE.md/GEMINI.md/Copilot entrypoints share AGENTS.md, while compatible agent/rule/skill resource folders share their canonical directories.
- [x] Cursor rules use one central native-format view directory, linked into the host, without duplicated instruction bodies.
- [x] Capability checks happen before existing resource entries are altered; unsupported hosts fail clearly, never silently substitute junctions/copies.
- [x] Custom content, competing owners, wrong links and fake-symlink checkout files are preserved or reported for manual resolution.
- [x] Migration stages validated paths and restores existing entries if installation fails.
- [x] Existing valid links can be read/checked and ordinary canonical resources updated after Developer Mode is turned off.
- [x] Tests distinguish native success, native permission denial and explicitly skipped positive cases; no Windows success is claimed from simulation.
- [x] This project's actual links are created and verified after the host prerequisite is enabled, or the exact remaining prerequisite is recorded for handoff.

## Verification

Outcome: [Testing evidence](../testing.md#verification-evidence). Native fs.symlink/lstat/readlink and disposable Git index checks verify actual relative file/directory links and link-target blobs; fault injection separately verifies permission denial and concurrent-edit/rollback preservation. Absolute junction substitutes are refused.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (07): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The native link layout and migration are unchanged. Explicit storage inspection and foreign member audits reject unsafe aliases; ordinary search/symbol operations retain authorized caller-root alias support. No new native privilege claim. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Native link layout and migration are unchanged. Local packet preflight refuses unsafe internal symlink/hardlink/nonregular Markdown targets and shared packet retains bounded member alias checks; authorized physical caller-root alias works. No new native discovery or platform privilege claim. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: The packet cursor uses the existing non-link/regular-file boundary, while shared preflight uses bounded metadata-only realpaths for explicit declarations. Native Git symlink setup and pointer migration remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The legacy initialize exchange validates a date string, not a filesystem link. Native host symlinks, alias layout, link validation and pointer fallback handling remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The policy uses the existing lexical recall page/path validator without additional realpath or source probes. It neither changes native symlink handling nor performs migration/copy/upgrade; the inherited source/install boundaries remain. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight recognizes only existing native aliases from `SYMLINK_LAYOUT` by exact relative literal target and safe canonical metadata; a child beneath a recognized directory alias is deferred, not traversed. Unrecognized/unsafe links are reported without target output. No native creation probe or Git configuration write occurs in dry-run; ordinary link setup/migration is unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: No native link creation, migration, adapter or physical path contract changes in bounded catalog generation; the existing optional derived-write preflight and index writer still apply. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Init/setup help, including root/layout and dry-run flags, exits before config or native capability probing and link writes. Ordinary native layout, symlink reporting, install links, local Git configuration and rollback remain unchanged. The synthetic help fixture is not native privilege or migration proof. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Explicit ranking reuses the existing symbol reader, validation and local path checks. No link creation, migration, Git configuration, resource mode or alias rule changes; synthetic ordering is not native privilege proof. Scoped ADR list review: List prechecks context with existing local-path validation and uses existing page enumeration. Ordinary link layout, probing, native migrations, Git config and rollback unchanged; this local projection is not native privilege or alias verification. Scoped shared-log guidance review (2026-12-31): Scoped to regular shared log content conflicts, not native alias recovery. Real relative-link layout, local Git configuration and preservation/migration remain unchanged; no native privilege claim. Historical verification metadata remains unchanged.

The new read-only variant neither probes nor installs checkout links. Its dispatcher was already in the lock-free read set; native adapter and symlink migration code is unchanged.

No link configuration, migration or new destination is reached by the explanation; the existing safe symbol path validation remains its only path boundary.

---
title: Single-Source Agent Resources and File Ownership
type: feature
status: complete
summary: Canonical agent resources with portable host adapters and explicit non-overlapping markdown ownership
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/run.mjs, assets/**, references/**, SKILL.md]
confidence: unverified
---

# Single-Source Agent Resources and File Ownership

## TL;DR

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: historical acceptance record and ../testing.md#verification-evidence.

- Direct follow-up request: include memory, decisions, rules, skills and internally created agent folders; eliminate repeated facts and unclear ownership.
- Canonical resources live in `.agents/`; host adapters point there and never own reusable instruction bodies.
- Native settings remain host-specific. No whole-directory symlinks, new dependencies, external install, or destructive migration.

## Acceptance criteria

- [x] Scaffold memory.md, context/decisions.md, ownership.md, rules, agent definitions and local skill directories.
- [x] Root AGENTS.md owns shared agent policy; CLAUDE.md imports it and owns only Claude-specific notes; Cursor/Copilot/Gemini adapters point to it.
- [x] `.agents/agents`, `.agents/rules`, `.agents/skills` are canonical; tool adapters contain only discovery metadata and links.
- [x] `ctx new agent|rule|skill` creates canonical authorable resources with safe paths; copied CLI works without skill assets.
- [x] Generated adapters refresh from canonical metadata, but hand edits and existing custom legacy files are preserved and reported as conflicts.
- [x] `ctx rules` follows canonical routes and includes native Cursor .mdc files without duplicate page lists.
- [x] Lint/doctor find broken adapter sources, competing instruction bodies and likely exact prose duplication; semantic uniqueness remains a reviewed rule, not a guarantee.
- [x] Templates clearly separate session state, task ledger, decision rationale, architecture, data/API/UI details, host config and reusable procedures.
- [x] Existing regression suite plus focused adapter/ownership/migration cases pass; dogfood scaffold and handoff agree.

## Verification

Verification outcome: [Testing evidence](../testing.md#verification-evidence). Source review covers fresh/upgrade scaffolds, copied-CLI authoring, adapter parity, broken routes, quoted/brace metadata and custom-content preservation. No live-host loader behavior is claimed without host verification.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (06): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The adaptive presentation points to AGENTS.md, orientation and ranked owner pages; no extra canonical procedure body, host adapter or resource owner is created. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Both packet surfaces point to the canonical policy and owner pages, not copied instruction or wiki bodies. Shared member aliases keep equal relative pages as independent scoped owners instead of merging authority; native adapters and ownership remain. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Shared lexical/physical scope checks preserve independent canonical ownership; caller mandatory orientation cannot adopt a declared child’s Markdown. No canonical .agents resources or adapters are created, copied or reassigned. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The negotiated revision is transport metadata, not another owner or resource body. Canonical `.agents` resources, native adapters, Markdown ownership and generated host views are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The reservation uses existing Markdown declaration pointers and existing rows only; no canonical body is duplicated or new instruction authoring route added. Canonical resources, ownership lint, adapters and user-content preservation are untouched. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight identifies likely existing instruction/architecture/decision owners by fixed path metadata only, labels competing candidates for human review, and offers pointers rather than copying/merging bodies. The `.agents` canonical resource layout, migration authority and ordinary adapter generation remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: The generated block remains a replaceable projection, not a new canonical owner or store. When full flat display is omitted, existing canonical search/brief remains available; native ownership is unchanged. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help does not invoke canonical authoring, setup or adapter refresh. The guarded fictional snapshot retains independently authored AGENTS/CLAUDE, settings and custom rules; ordinary resource inventory, adapter reporting and ownership health remain unchanged. This is not live loader or semantic uniqueness proof. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: The ranking uses the existing derived imported projection; canonical Markdown/resource bodies, adapter generation and ownership rules are unchanged. An exact imported match does not create or grant a canonical owner. Scoped ADR list review: List preserves observed D-IDs and canonical owner paths; existing parser excludes split pointers and duplicate IDs remain visible to the validator. Synthetic pre/post split checks stable identities, explicit links and legacy/template labels. No copied rationale, canonical owner creation or adapter/layout changes. Scoped shared-log guidance review (2026-12-31): Clarifies authored log versus regenerable catalog and manual reconciliation of distinct entries, without another owner or changes to canonical resources, adapters or conflict-preservation semantics. Historical verification metadata remains unchanged.

Validation reads the same canonical decision pages as lint, not host instruction aliases. The shared resource/adaptor route is unchanged; checking cannot create a competing resource.

The explanation reads the same imported view and authors no resource. Canonical agent resources and adapter resolution are unchanged.

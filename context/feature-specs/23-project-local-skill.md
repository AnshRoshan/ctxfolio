---
title: Project-local discovery skill
type: feature
status: complete
summary: Route skill-loading hosts into the wiki without a global install
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs]
---

# Project-local discovery skill

## TL;DR

- Goal: Route skill-loading hosts into the wiki without a global install.
- Boundary: scaffold the canonical project-context discovery skill and preserve declared native discovery adapters.

## What to build

Generate .agents/skills/project-context/SKILL.md during every scaffold tier. Existing canonical user content survives reruns; existing adapter inventory supplies Claude/Cursor discovery views or D-7 relative directory aliases. The skill uses project-root wiki paths, trust rules and optional agent routing, not copied wiki facts.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

Implemented and integrated; the single consolidated local review/fix pass and functional verification are complete. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Skill body | assets/project-skill.md.template |
| Discovery aliases | Existing adapterTargets and SYMLINK_LAYOUT |

## Verification checklist

- [x] Copied CLI sees project-context in canonical inventory
- [x] Existing user skill body is unchanged during setup
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (23): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: The local SKILL template, native discovery and resource aliases are unchanged. Explicit brief presentation uses the same portable project CLI, not a new global install or duplicate instruction store. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Canonical project-local discovery template and native adapter inventory remain unchanged. The new versioned pointer packet can be requested from the existing local CLI or explicitly opted-in MCP tool; it creates no new native loader, installation path or duplicated knowledge. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Project-context SKILL template, adapter targets, native link layout and alias discovery remain unchanged. The guide pins reviewed local host config and decoded readiness, not a new loader, global install or duplicate instruction store; the cursor check is read-only. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: Project-local skill template, discovery symlinks, loader targets and install boundaries remain unchanged. The host adoption guide documents fallback to offline `ctx packet` without claiming a new native loader or modifying host settings. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: No project-context skill template, loader, native discovery aliases or canonical resource publication changes. The explicit flag changes only the local route result, not an agent instruction installation. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Preflight lists the existing project-local skill destination and known native directory aliases by metadata, with child pointer work deferred; it does not install, run, copy or read skill bodies. Existing canonical project skill template and loader targets remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: The portable runtime stays self-contained; bounded generated catalog is not a shared-runtime migration. Installed runtime byte overhead remains distinct from scoped fixture reductions. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Init/setup/install help exits before project-skill publication. Ordinary canonical skill template, tier-independent destinations, adapterTargets, native layout and preservation remain unchanged. No live host discovery is established by help. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Project-skill template, canonical per-tier destination, adapters/native layout and user-authored preservation remain unchanged. The copied-CLI search fixture is not native/global loader installation or discovery. Scoped ADR list review: ADR list is local CLI output, not new loader/global install, templates or aliases. Project-skill template/destinations, adapterTargets/native layout and authored preservation remain unchanged; no actual native discovery.

The copied CLI gains a decision-check entry point; this does not create or install a project discovery skill. Local skill setup and conflict preservation were not changed.

The explanation is a local copied-CLI feature, not a discovery adapter or registered skill. Existing local-skill scaffold/migration remains unchanged.

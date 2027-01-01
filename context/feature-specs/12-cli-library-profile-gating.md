---
title: CLI and library profile gating
type: feature
status: complete
summary: Scaffold applicable public-contract, environment and operations owners for detected CLI/library profiles without unrelated UI extras
tags: [profiles, cli, library]
covers: [scripts/ctx.mjs, tests/run.mjs, assets/api-contracts.md.template, assets/env-vars.md.template, assets/runbook.md.template]
related: [../testing.md, ./11-resume-cursor-liveness.md]
updated: 2026-12-30
---

# CLI and Library Profile Gating

## TL;DR

- Goal: detected CLI/library projects receive applicable contract/env/runbook pages under existing full predicates.
- Boundary: three scaffold predicates and their neutral templates; no detector or tier redesign.
- Features 11–29 passed the single consolidated local verification/fix pass (D-15); remote batch CI/publication remains pending.

## What to build

1. Add CLI/library eligibility to API-contracts, env-vars and runbook gates only. Preserve existing backend/UI/data/mobile behavior.
2. Generalize templates to CLI streams/flags/exit codes, library exports/returns/errors and HTTP where applicable. Avoid guessed Next/database/server assumptions; verified none/N/A is valid.
3. Preserve default full behavior, --no-full precedence, --no-ui isolation and --no-detect empty signals. --full does not force unrelated optional pages.
4. Test detected bin/main/exports profiles, CLI/library no-UI/no-DB extras, flag precedence and upgrade preservation with targeted checks.

## Explicitly NOT in this spec

- Do not add cross-language library detection, new templates by language, scaffold tiers or new host rules.
- Do not add optional pages to unconditional routes or invent environment names.
- Do not run another separate review/full CI; D-15 consolidates final verification.

## Clarifications

- Detector currently recognizes Node library exports/main and CLI dependencies/bin; preserve that scope.
- Upgrade adds eligible missing pages but never deletes or overwrites existing owner content.

## Value sources

| Value | Comes from |
|---|---|
| CLI/library signals and missing pages | detect JSON and INIT_MAP source, 2026-10-21 |
| Existing full/override semantics | fullOn/uiOn and commands.init |
| Neutral template scope | current API/env/runbook assets |

## Verification checklist

- [x] Eligible CLI/library profiles receive the three owner pages and no unrelated extras
- [x] Flag precedence and upgrades preserve existing behavior/content
- [x] Targeted syntax/profile checks pass
- [x] Consolidated local batch verification passes before local completion


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (12): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Detection, scaffold eligibility, profile-specific templates and preserve-existing behavior are unchanged. The optional briefProfile is a presentation preference independent of detected project type, scaffold tier, model and host. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Detection, INIT_MAP template eligibility, scaffold defaults and preserve-existing behavior unchanged. Packet profile/version and optional MCP startup flag are explicit, independent of project type, scaffold tier, host or model. There is no automatic setup or host setting modification. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: No project detector, tier predicate, template eligibility or generated setup action changes. The new packet guard is explicit and independent of project classification. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: No detector, `INIT_MAP`, CLI/library template predicate or scaffold profile is changed. The new date selection is confined to an explicitly invoked read-only MCP server. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The local selection option is a brief constraint, not a detector, manifest or template eligibility signal. Existing full/no-full and CLI/library page predicates are unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: `scaffoldEntries` reuses exactly the existing tier filter; dry-run applies the existing predicates only to generic explicit flags plus a possible-profile condition, not actual manifest classification. Normal detected CLI/library predicate behavior and templates are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: The bounded index does not change detector/template predicates or setup defaults. Existing setup uses the same explicit index writer; flat small-wiki format is preserved. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Init/setup help exits before detector/scaffold or template writes. Literal help text in an ordinary parsed detect value remains data; normal CLI/library profile eligibility, scaffold flags and upgrade preservation remain unchanged. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Ranking previously imported rows does not affect detection, CLI/library eligibility, full/no-full, no-ui/no-detect, template selection or upgrade preservation; the ordinary brief profile path remains unchanged. Scoped ADR list review: List reads existing project decision pages and refuses missing/invalid project context, not profile detection or scaffold creation. CLI/library eligibility, flag precedence, templates and upgrade preservation unchanged.

Checking existing decision records does not detect a project profile or add templates. CLI/library scaffold selection and missing-configuration behavior at setup are unchanged.

No profile detection, template choice or added scaffold entry depends on the explanation. Advisory text asks for confirmed paths, not setup.

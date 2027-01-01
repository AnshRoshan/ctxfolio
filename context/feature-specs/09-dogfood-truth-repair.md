---
title: Dogfood truth repair
type: feature
status: complete
summary: Repair remaining live claims and pointers against current source and published evidence, without inventing evaluation results
tags: [truth, dogfood, docs]
covers: [README.md, INSTALL.md, docs/**, web/**, references/ctx-cli.md, tests/check-truth.mjs, package.json, .github/workflows/ci.yml]
related: [../testing.md, ../overview.md, ../ownership.md, ./08-always-green-baseline.md]
updated: 2026-12-31
confidence: unverified

verified_at: 4939e19fa97b1c89daa3c683b92f5ff46552c47b
verified_by: "Ctxfolio website source review agent"
verified_by_type: agent
---

# Dogfood Truth Repair
## TL;DR

- Scoped setup recovery wording: the README, INSTALL guide and fictional tour distinguish repeatable setup from an all-or-nothing transaction. The tested pointer-layout retry is local and controlled; no public artifact, native migration, power-loss or concurrent writer recovery is claimed. Scoped after-task documentation review: the [brownfield guide](../../docs/brownfield-first-run.md#review-the-changed-paths-after-a-task) labels the checkout-only helper, measured projection limits and sequential observations. Owner candidates and file hashes are not verification or authorization; no npm, skill-pack or published CLI feature is claimed. 2026-12-30 scoped onboarding truth review: [brownfield first-run](../../docs/brownfield-first-run.md) now distinguishes the fictional [tour](../../examples/first-run.mjs)'s installer-only `install --dry-run` from the separate `setup --dry-run` inventory it does not run. [README](../../README.md) and [INSTALL](../../INSTALL.md) require reviewing existing configuration/layout and unsafe findings, preserve approved tier/layout choices between preview and apply, and do not treat `reviewRequired: true`/`applyReady: false` as approval or compatibility proof. The public annotated tag `v2.8.0` resolves to `2def944345745523f9145a75c39580cd9c269a17`; its `package.json` declares 3.8.0 and `scripts/ctx.mjs` declares 2.8.0 but lacks the native/opt-in MCP packet and federation command entries seen in the reviewed `a2fc3efa2652bac1730b2b4b83c076872abbd60e` source. The README now marks federation status/shared-budget brief and packet examples as current-checkout examples, not proven package availability. No npm artifact or live host was verified. Static example matching and the read-only truth guard passed for the exact documentation change; no tour/setup/install, live host, measurement or deployment was rerun. The historical website `verified_at` checkpoint and unverified confidence remain unchanged.

- 2026-12-27 tutorial scope: [brownfield first-run](../../docs/brownfield-first-run.md) uses the shared fictional fixture, not real agent/provider data. It records actual storage and handoff output bytes, required-owner coverage and exit codes without measured token, pricing or answer-quality claims. README removes the unsupported approximate universal orientation-token claim; the guide points to its actual runnable assertion source. Existing website, runtime version mapping and install commands remain unchanged. See [testing](../testing.md) for scoped evidence.

- 2026-12-27 candidate follow-up: README and hero illustration clarify the existing workflow without invented results, users, or performance metrics. The source-to-wiki-to-session graphic is fictional, and the actual demo remains synthetic. Version mapping and truthful install/runtime declarations are unchanged. See [website owner](../codebase/modules/website.md). The older clean main provenance stamp remains historical.

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: dated evidence/checklist below and ../testing.md#verification-evidence.

- Goal: every current user-facing count, runtime, release, verification statement and example label has a truthful owner or measured source.
- Boundary: live documentation and website copy. Preserve the incumbent visual design and behavior; distinguish illustrative fixtures from measured product evidence.
- Depends on: Feature 08 main-green baseline, now verified by main run 39553397681 and tag run 39553402796.

The 2026-10-24 human-approved [website redesign](35-website-redesign.md) separately authorizes a replacement visual world. The historical no-redesign scope below is unchanged; its factual/evidence/illustrative-content requirements remain preserved, as checked by `tests/check-truth.mjs`.

## Current website-specific review (2026-12-27)

The source review at `4939e19fa97b` checks the current website against
the historical truth boundary, not the incumbent 2026-10-21 layout or all
historical checklist items. The current declared skill/CLI and package/plugin
tracks agree under `node tests/check-versions.mjs` (tag not required in the
local check); the repository tag for the skill track resolves to a published
commit through the GitHub connector. The static installation commands and
interactive copy button match the declared package version. The runtime
declaration, SHIP-only setup instructions, static truth guard, synthetic
wiki/legacy transcript labels, illustrative token assumptions and historical
baseline labeling were reviewed against the named owners. The build is an
exact byte match to the already published site.

[Current website testing evidence](../testing.md#current-website-source-review-2026-12-27)
owns actual command results and limits. This is a website-specific source
checkpoint, not renewed verification of the older repository-wide completion,
historical deployment or all checklist statements. Baseline strict self-context
still has separate generated-facts drift before the adjacent CLI reliability
repair. No additional release, publication or new token/answer-quality
evidence was produced.

The historical dirty snapshot
`3b439390a859851eeea46cf75e4880d07c21b8f572ecd18861e65f1239b8e1d9`
is retained here as an unverified record, not clean proof. Confidence remains
unverified for the broad historical feature.

## Scoped delegated-symbol guide review (2026-12-30)

The [packet host guide](../../docs/packet-host-adoption.md#check-delegated-symbols-before-routing) documents the current 20-hit substring lookup limit and source-path fallback. On the copied CLI from `14cb96733bf4cf9ee623719b23976fb3a42adbf1`, a fictional 21-row Ctags import omitted the exact name from a 20-hit search. A one-owner symbol-assisted brief returned the alternate owner, while the explicit canonical source path returned the intended owner. Changing the synthetic delegated input did not refresh the index. No actual delegated tool, model, external repository, runtime change or answer-quality measurement was involved.

## Scoped runtime-source identity documentation (2026-12-30)

[INSTALL](../../INSTALL.md) now clarifies that the same reviewed CLI source should be used for preflight and apply. Exact current source `279d4e2910f04112c1ab8c4452a2edc5a96e7bb2` and the `v2.8.0` tag at `2def944345745523f9145a75c39580cd9c269a17` both declare CLI version 2.8.0, but the source scripts have different bytes (351,121 versus 256,587). Source review confirms external setup backs up and replaces a differing project-local CLI and Doctor checks structural wiring and the version marker, not identical source bytes or upgrade direction. The note qualifies existing-project reruns without modifying any setup command, runtime, or version mapping. No installed npm artifact, actual upgrade or host behavior was exercised; the previous historical verification stamp remains unchanged.

## Scoped shared-runtime pack identity baseline (2026-12-30)

[Shared runtime source-pack baseline](../../docs/shared-runtime-pack-identity.md) records three explicitly named Git snapshots’ tracked SHIP logical bytes and exact runtime hashes, including two identical-version/same-skill-hash but different-runtime builds. The fixed final snapshot 14cb96733bf4cf9ee623719b23976fb3a42adbf1 was used for the source installer dry-run that enumerated the same 70 paths without creating its synthetic destination. A private two-input file assembly experiment matched that snapshot’s source and mirror, passed syntax, rejected seven malformed inputs and preserved the input and checkout snapshots; the fragments were extracted from the reviewed source, not independently authored. These results are historical and do not measure the later runtime. No actual shared install, compiler migration, new report, installed-package integrity, supported-platform or token/cost result is claimed. No runtime, version, permissions, website, gates or historical verification metadata changed.

**Scoped workspace-packet documentation review (2026-12-30):** The [packet host guide](../../docs/packet-host-adoption.md#when-the-contract-spans-repositories) distinguishes the local host packet from the CLI-only workspace brief. Two fictional shared-budget cases in `tests/features22-29.mjs` exercised caller STOP, partial scope availability, omitted candidates and same-relative-path contract pointers on the project-local CLI. These are structural routing outcomes, not semantic compatibility, complete coverage, or live host verification. **Current-source packet guide adjustment (2026-12-30):** The earlier delegated-symbol observation above records the earlier CLI bytes, not the reviewed explicit-search behavior. The revised [packet host guide](../../docs/packet-host-adoption.md#check-delegated-symbols-before-routing) qualifies package availability and distinguishes ranked, count-reporting standalone search from unchanged brief/packet/MCP/federated symbol routing. Rechecked the fictional 21-row fixture against the reviewed current source: the exact name appears first (21 matches, cap 20, truncated), the one-owner legacy brief still selects the alternate owner, and the known literal source path selects the intended owner; index bytes and modification time remain unchanged. The [workspace guide](../../docs/packet-host-adoption.md#when-the-contract-spans-repositories) was also rechecked with fictional consumer/API/SDK roots: usable with omissions, partial with a missing member, caller STOP, and metadata-cap refusal. These checks are local structural observations, not complete coverage, compatibility adjudication, freshness, live host or owner-ranking/answer-quality proof. No installed release or historical confidence/verification record was reclassified.

## What to build

1. Replace obsolete live test inventories in overview and install docs with the testing evidence owner. Keep dated history unchanged.
2. Replace whole-repository install copies with the existing SHIP-only installer commands. Explain staged backup publication and recovery limits.
3. Narrow doctor/hook claims to structural bookkeeping and their actual contracts. Do not claim live loader or security enforcement verification.
4. Correct the legacy worktree description to registered, ignored and detached. Leave physical housekeeping to Feature 10.
5. Make optional contract/UI owners conditional. Remove obsolete self-scaffolding instructions from the live website module; describe configured and measured build/deploy evidence separately.
6. Scope zero-dependency prose to the copied CLI. Replace exported ADR copy instructions with links to canonical decisions.
7. Repair stale website runtime/release/test/doctor text using the declarations and Feature 08 evidence. Label synthetic/versioned transcripts and token-cost assumptions visibly, including static fallbacks and accessible output.
8. Add a runnable static truth regression for current live declarations, install boundaries and demo labels. Build the existing website and verify current deployment after publication. Preserve layout, tokens and component behavior.
9. Record unsupported benchmark/answer-quality claims as unmeasured. Do not turn model assumptions or illustrative output into measured success. The synthetic efficiency guide distinguishes same-profile revision deltas from cross-profile deltas against the default; unreported caps do not establish equality.

## Explicitly NOT in this spec

- Do not change CLI behavior, housekeeping, cursor liveness, profile gating or provenance enforcement. Features 10-16 own those.
- Do not generate facts or implement evals. Features 13 and 18-19 own those.
- Do not redesign the website or add dependencies/components.
- Do not bulk rewrite completed history or stamp unsupported provenance as verified.
- Do not remove the legacy editor worktree.

## Clarifications

- The direct end-to-end request authorizes factual corrections to the existing site after Feature 08, not a visual redesign.
- Current declarations come from manifests/CLI; observed success comes from run logs. A fixture may remain versioned only with a visible illustrative label.
- Existing token-cost inputs are assumptions, not measured bounds; they must say so. No new performance number is invented.

## Scoped ownership inventory review (2026-12-30)

- 2026-12-30 scoped ownership-inventory truth review: [Fixed-source inventory](../../docs/ownership-overlap-inventory.md) reports literal/prefix declaration matches on exact main `279d4e2910f04112c1ab8c4452a2edc5a96e7bb2`, not semantic impact or verified coverage reduction. Counts and canonical/mirror byte size were independently checked from original frontmatter and tracked source metadata. Its staged design is explicitly unimplemented. No owner covers, runtime, gates, installed versions, live deployment or historical verification claims changed.

## Scoped fictional preflight tour review (2026-12-30)

- The [fictional first-run tour](../../examples/first-run.mjs) now demonstrates two different previews: installer destination and existing-project setup inventory. Its [walkthrough](../../docs/brownfield-first-run.md) distinguishes owner review from approval to apply. A later scaffold is separately scripted inside the synthetic fixture. The earlier installer-only note describes the earlier tour revision. Local installed-CLI JSON fixture passed with zero writes and review required/not apply-ready; see [testing](../testing.md). No installed release, live project, tag or historical verification metadata is being reclassified.

## Value sources

| Value | Comes from |
|---|---|
| Supported runtime and version tracks | package.json, SKILL.md, scripts/ctx.mjs VERSION, plugin manifests, README mapping |
| Published baseline and release | Main run 39553397681, tag run 39553402796, release API v2.7.0, testing evidence |
| Obsolete live counts and copied install examples | context/overview.md and INSTALL.md source review on 2026-10-21 |
| Doctor/hook scope | scripts/ctx.mjs commands.doctor and hook; references/safety-permissions.md |
| Registered ignored legacy worktree | git worktree list --porcelain, git check-ignore .kilo/worktrees/super-raincoat |
| Demo and static site claims | web/index.html and web/src/data/transcripts.ts source review |
| Synthetic retrieval attribution | tests/context-efficiency.mjs and docs/context-efficiency-benchmark.md; optional pages outside fixture labels are not graded irrelevant |

## Verification checklist

- [x] Live counts and declarations route to current evidence/owners
- [x] Install examples ship only the intended boundary and describe recovery truthfully
- [x] Hook/doctor claims do not exceed the implemented checks
- [x] Optional owners and worktree prose match observed structure
- [x] Website static and interactive illustrative labels agree; benchmark assumptions are explicit
- [x] Static truth regression and website build pass
- [x] Full CLI suite, strict lint/stale, doctor and release consistency pass
- [x] Existing deployed site reflects the correction without layout/behavior regression
- [x] Tracker, log, memory and derived catalog reflect verified closure

- 2026-10-21 publication checkpoint (09): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-27 scoped source review: The separate local synthetic efficiency harness measures routing owner coverage, UTF-8/logical bytes and CLI timing, not model tokens, answer quality or cost. Website and release/install claims were not reverified in this change. Historical confidence and verification records are unchanged.

- 2026-12-27 scoped website source review: the open-canvas visual follow-up retains the synthetic, legacy and unmeasured-example qualifications, current CLI/runtime declarations and original install commands. The static truth guard passed locally. This checks only the website truth boundary; prior CLI/release/deployment evidence and historical confidence remain unchanged. See the [website design record](../../web/DESIGN.md).

- 2026-12-27 scoped contributor-guide review: `docs/website-verification.md` describes static artifact checks and observed browser-request limits, rather than a claim of arbitrary-code isolation, universal native GPU availability or new model-quality evidence. It is verification documentation only; the approved site, CLI/release claims and historical confidence are unchanged.

- 2026-12-27 packet/workspace scoped source review: actual serialized UTF-8 bytes, characters/4 selected-page estimates, bounded shared wiki preflight bytes and fixture measures are separate. Neither packet nor tutorial measures model usage/quality or live host compatibility. Existing release declarations remain; no updated semantic or deployment attestation.

- 2026-12-27 scoped adoption guide review: optional local packet/stdio setup documents official host configuration with explicit user trust, supported protocol revisions and CLI fallback. It does not claim live host compatibility or provider usage; historical evidence remains unchanged.

- 2026-12-27 packet-boundary scoped source review: The adoption guide distinguishes successful MCP transport from decoded evidence readiness and explicitly limits supported protocol revisions; guarded boundary results are reported separately from prior tutorial and runtime measurements. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The human adoption guide now separates implemented legacy revisions from valid offered dates and from unsupported modern per-request discovery. Exact old-version parity and focused local handshake evidence are not live host certification, semantic verification, or a deployment claim. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The CLI reference now points to an explicit local option with declared-cover rather than semantic claims; the synthetic route tradeoff uses estimated page reads and actual fixture serialization only. No live website, install/version, publication or model savings claim is modified. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: The installer/skill/CLI reference and walkthrough now describe the new checkout-only metadata preflight before actual setup, label profile-dependent destinations as conditional and avoid claiming content reconciliation or an apply guarantee. Historical fictional tour measurements, website and release facts remain unchanged. Historical confidence and verification records remain unchanged.
- 2026-12-30 scoped beginner report review: The brownfield walkthrough now explains reading the existing human or JSON inventory, the completion/no-write fields versus mandatory review, independently authored owner candidates versus content conflicts, and nonzero diagnostic/error output. These explanations match the current setup inventory renderer and synthetic fixtures; no command example, runtime, permission, release or gate behavior changed. This is a documentation source review, not a new tutorial, CLI-suite or deployment result. Historical confidence and verification records are unchanged.

## Scoped CLI usage documentation reviews (2026-12-30)

- [Human docs entry](../../docs/README.md) now qualifies command help to reviewed source containing the change, explains human overview versus an actual operation, and does not infer older package compatibility. No website, install command, historical verification or release assertion changed. The additional explicit-symbol usage note labels current reviewed source only, describes imported-row lookup/count/cap and human output, and distinguishes unchanged legacy routing; no source freshness, owner-ranking, published version or coverage improvement is asserted. The ADR list usage is qualified to reviewed current source, explicitly distinguishes bounded projection from unknown exhaustive inventory, existing validator counts from authority, and list from split/check. It makes no historical, package or release claim. Scoped Quick Start review (2026-12-31): the README no longer starts an arbitrary sample task ID and the human docs entry links the existing BUILD/HANDOFF and cursor procedures. Current-source help guidance remains as already reviewed; no older package behavior, task state or historical verification claim changed.
The decision command reference distinguishes requested local validation from semantic approval, documents unknown inventory and warns that older package bytes can lack the command. The fixture counts describe local runs only.

- 2026-12-31 scoped package-docs review: the [candidate check runbook](../../docs/runbooks/package-doc-links.md) distinguishes source links from actual archive members, requires explicit release-owner confirmation of an already public source revision and limits checks to supported inline relative file links before separate staged documentation can link to it, and does not imply a successful release or external link verification. No source-only evidence or website assets are added to the package; the original package README/INSTALL and historical verification claims are unchanged. The packet-host guide links the optional operator explanation and distinguishes omitted imported locations from inferred owner resolution. No broader availability or quality claim. Scoped compact-navigation candidate: the enhancement changes disclosure/focus behavior and preserves native fragment links, static fallback and public factual copy. Local lifecycle and focused TypeScript checks passed; mounted browser and new publication have not been verified. Historical truth and provenance records are unchanged. Compact-navigation fixture follow-up: the first hosted candidate built successfully but the mounted keyboard check failed. The correction is limited to browser-test input construction and explicit disclosure/focus assertions; factual copy, static fallback and deployment remain unchanged. The corrected mounted test is not yet verified.

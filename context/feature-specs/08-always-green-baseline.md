---
title: Always-Green Baseline
type: feature
status: complete
summary: Make main provably healthy — fix the macOS and Node 18 failures, gate this repo's own wiki in CI, and publish the unreleased v2.7
tags: [ci, testing, release, symlinks, quality]
covers: [scripts/ctx.mjs, tests/**, .github/**, package.json, README.md, INSTALL.md]
related: [../testing.md, ../decisions.md, ./07-native-symlinks.md]
updated: 2026-12-31
confidence: unverified
---

# Always-Green Baseline

## TL;DR
- Scoped setup documentation review: the checked README and INSTALL wording now explains possible partial scaffold after interruption, retained choices and reviewed retry. Existing CLI, package mapping, install commands, CI gates and release fixtures are unchanged. Local controlled pointer retry evidence belongs to [testing](../testing.md).

- 2026-12-30 scoped brownfield setup documentation review: [README](../../README.md) and [installation guide](../../INSTALL.md) now put existing-project preflight and explicit review before default setup, and the apply example retains the reviewed tier/layout flags. The README also distinguishes current-source packet/federation examples from tagged `v2.8.0` source (`2def944345745523f9145a75c39580cd9c269a17`, mapped to package/plugin 3.8.0; see the [truth owner](09-dogfood-truth-repair.md)). The skill/CLI and package/plugin version tracks, native layout code and unconditional CI/release gates are unchanged; no npm artifact was verified. Static example/flag checks and the existing read-only `tests/check-truth.mjs` passed on the exact documentation change with hash-matched inputs. No setup, install, new release or hosted result is claimed; historical confidence and verification records remain unchanged.

- 2026-12-27 tutorial scope: the existing efficiency job adds one offline developer walkthrough assertion step and README links it. The original OS matrix, strict self-context and release/tag guards are unchanged, with no new runtime dependency. Actual tutorial proof belongs to [testing](../testing.md); this scope check is not a new release result.

- 2026-12-27 design candidate: scoped README illustration/navigation only; current version mapping, install commands and all release/tag/CI gates remain unchanged.

- 2026-12-27 follow-up: a detached PR checkout retains the actual remote-tracking main ref, which a local fixture clone does not advertise by default. The fixture imports precisely that real ref, asserts its commit identity, and also injects a candidate-only provenance mutation that must fail. All original strict lint, stale, doctor and version/tag guards remain unconditional; [testing](../testing.md#baseline-and-release-gates) owns the harness details.

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: dated evidence/checklist below and ../testing.md#verification-evidence.

- Goal: every commit on `main` proves three things in CI — the CLI suite passes on all three OSes, this repo's own wiki passes `ctx lint --strict` and `ctx stale --strict`, and the published release matches the documented version mapping.
- Boundary: test harness, workflow files, and release/tag state. No CLI behavior change except where a test proves the CLI is wrong.
- Measurable: CI green on the 3 OS x 2 Node matrix (22 and 24); a new `self-context` job exists and fails on injected drift; tag `v2.7.0` exists with notes.

## Why now

`main` has been red since 2026-10-15 (run 38672645470): ubuntu and windows pass; macOS Node 20 and 22 fail the same three symlink rollback/concurrency cases — "concurrent native edits are preserved during migration validation", "rollback does not overwrite a concurrent replacement at the destination", "rollback preserves view edits made after publication" — at 98 passed / 3 failed / 0 skipped. macOS Node 18 fails a fourth case, "stop hook allows a stop when nothing changed", with first symptom `init failed: profile: node · kinds: web-app · signals: ui`, at 97 / 4. The README badge advertises a failing pipeline, and the newest published release is v2.4.1 while `package.json` says 3.7.0, `SKILL.md` says skill 2.7.0, and the CHANGELOG documents v2.5-v2.7.

A system whose job is "the docs stay true" cannot ship a red badge and an unreleased version. This spec restores the invariant before any new capability is built.

## What to build

1. Reproduce the macOS failures. Run the suite on macOS with `node tests/run.mjs symlinks` and capture the three failing cases with their assertion output. Run the Node 18 job separately and capture the fourth stop-hook failure.
2. Find the root cause. Inspect the rollback and migration paths in `scripts/ctx.mjs` (`commands.symlinks`, `installLinks`, `adapterReport`, backup/restore helpers). Check three hypotheses in order: platform rename/replace semantics, link-target resolution (`readlink` vs `realpath`), and filesystem timing/visibility between publish and rollback checks. Triage the Node 18 stop-hook path as its own failure, not as a variant of the symlink cases.
3. Fix the proven shared cause. Do not weaken preservation assertions to obtain green. If a harness bug prevents fault injection, repair it and prove injection plus outcomes; change CLI behavior only when source checks establish a CLI defect. Record invariant-changing tradeoffs before editing.
4. Add a deterministic guard. Make each failing case assert on observable state after the operation, so a silent platform difference cannot pass again.
5. Add the `self-context` CI job. Run `node context/ctx.mjs lint --strict`, `node context/ctx.mjs stale --strict`, and `node context/ctx.mjs doctor` against this repository on `ubuntu-latest`. Fail the build on any finding.
6. Add a two-track version-consistency check. Assert that the skill/CLI track agrees (`SKILL.md`, `scripts/ctx.mjs` `VERSION`, newest CHANGELOG heading) and the package/plugin track agrees (`package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`), that a documented mapping connects them (currently skill 2.7.0 ↔ package 3.7.0, per D-11), and that the newest git tag matches the skill track. Fail with every mismatch listed. Do not force the two tracks into one identity.
7. Refresh the runner matrix. Replace deprecated `actions/checkout@v4` and `actions/setup-node@v4` with the current majors, replace the EOL Node 18 and Node 20 entries with Node 22 and Node 24, raise `engines.node`, update the README badge, and name the runner image explicitly instead of relying on `ubuntu-latest` drift.
8. Publish. Tag the current version, create the release with notes drawn from the actual diff since v2.4.1, and confirm the README badges point at the new release.
9. Harden the workflow itself: `permissions: contents: read`, a concurrency group that cancels superseded runs, `timeout-minutes`, and Dependabot for Actions and `web/` dependencies.

## Explicitly NOT in this spec

- Do not repair the stale wiki claims found in the 2026-10-20/21 audits (including `memory.md` and `current-issues.md`). That is Feature 09 (dogfood truth repair) and Feature 11 (resume-cursor liveness).
- Do not build `ctx facts`, `ctx eval`, retrieval scoring changes, or new page types. Each has its own numbered spec in `../build-plan.md` Phase 4.
- Do not add a macOS-specific test skip. A skip that hides a real defect is forbidden; only a genuinely unavailable privilege may report SKIP, and it must say so.
- Do not collapse the skill/CLI and package/plugin versions into one identity; D-11 records the two-track mapping.
- Do not use `ubuntu-latest` as an unexamined moving target or add a Node 18 skip; Node 18 is EOL.
- Do not change the zero-dependency policy (D-01) or the real-symlink policy (D-07) to make a test pass.
- Do not update `main` or tag until the suite is green on all three OSes. The human approved a temporary CI-validation branch to obtain that evidence (D-13).

## Clarifications

- The synthetic efficiency CI job tests the paired-mode scorer with in-memory control cases. End-to-end revision comparison requires an explicit candidate CLI; the default CI run does not supply one.

- "Always green" means: every check that CI runs on `main` passes, and every claim the README makes about CI is true.
- Node support floor: Node 22 and 24 only. Node 18 reached EOL on 2025-04-30 and Node 20 reaches EOL on 2026-04-30; do not claim support for either.
- Version identity: the skill/CLI version and the package/plugin version are separate tracks with a documented mapping (D-11). `ctx --version` reports the skill track.
- The `self-context` job lints this repository only. User scaffolds stay covered by the existing `scaffold-lint` job.

The offline synthetic efficiency gate checks byte attribution as a partition of its already observed selected pages, independently of the frozen routing score thresholds. The existing recall test gate also checks missing/restored synthetic owners and the user-visible split-task advice when two named owners cannot fit one slot.

## Value sources

| Value | Comes from |
|---|---|
| 98 passed / 3 failed on macOS Node 20 and 22 | CI run 38672645470 logs, 2026-10-15 |
| 97 passed / 4 failed on macOS Node 18; fourth case `stop hook allows a stop when nothing changed` | same run, Node 18 job and `--log-failed` output |
| Failing case names | same run, `--log-failed` output |
| Local result 101 passed / 0 failed / 0 skipped | `node tests/run.mjs` on Windows, 2026-10-21 |
| Latest release v2.4.1, dated 2026-10-07 | `gh release list` |
| Package 3.7.0 / skill 2.7.0 / marketplace 3.7.0 | `package.json`, `SKILL.md`, `scripts/ctx.mjs` `VERSION`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `CHANGELOG.md` |
| Node 18 EOL 2025-04-30; Node 20 EOL 2026-04-30 | Node.js release schedule |
| Actions deprecation warning | CI annotations on run 38672645470 |

## Implementation evidence

- 2026-10-21: the unmodified harness reproduced all three macOS case names on Debian's POSIX filesystem when TMPDIR pointed through a symlink; 11 passed / 3 failed / 0 skipped in the symlink filter. The same path class did not reproduce on Windows junctions. Source: sandbox() and child process.cwd() path spelling, not a platform-specific rollback change.
- The patched Windows symlink filter passed every selected case. Each injected race now writes a hit marker and asserts human content plus recovery/configuration outcomes.
- Independent POSIX mutation checks on Node 20.19.2 (not supported-runtime evidence): all three patched cases passed individually; disabling each shared preservation defense produced its expected loss assertion. Actual macOS Node 22/24 validation later passed in candidate and main CI; see ../testing.md for the run evidence.
- Baseline probes and version-track checks live in tests/check-baseline.mjs and tests/check-versions.mjs; the production CI gates never use a test-only bypass.
- Actions current majors were read from the official checkout and setup-node release APIs on 2026-10-21; explicit runner labels were checked against actions/runner-images. Candidate publication follows D-13.

## Verification checklist

- [x] `node tests/run.mjs` passes every current case with 0 failures on Windows; 132 passed / 0 failed / 0 skipped recorded at ../testing.md
- [x] CI passes on ubuntu, macOS and windows for Node 22 and 24 (no FAIL line in any matrix job)
- [x] The three previously failing cases pass on macOS, and each still fails when its guard is deliberately broken
- [x] The fourth macOS Node 18 case is either fixed or the Node 18 job is removed as EOL; no skip hides it
- [x] `self-context` job exists and fails when a wiki page is left stale or a placeholder stays unfilled (exact negative fixture checks passed locally)
- [x] Version-consistency check fails when one file in a track is edited alone; passes when each track agrees and the mapping and tag are current
- [x] Workflow has read-only permissions, concurrency cancellation and a timeout
- [x] Tag plus release exist for the shipped version, and the README badge resolves to it
- [x] `../log.md`, `../progress-tracker.md` and `../decisions.md` are updated in the same candidate as the code; D-13 records the authorized validation branch

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (08): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Existing platform/runtime matrix, strict self-context, negative gates, version/tag checks and permissions remain. The matrix adds bounded trust regressions; a separate synthetic efficiency job measures structure and footprint without network or model calls. Current green status requires the actual checks. Historical confidence and verification records are unchanged.

- 2026-12-27 scoped baseline correction: the negative provenance fixture now builds an explicit synthetic main-reachable checkpoint and verifier, verifies the positive case, then checks the candidate-only rejection and restores the original page. An intentionally unverified website owner need not carry an old verification stamp. Existing strict-gate warning/failure requirements are unchanged.

- 2026-12-27 scoped website-check candidate: a separate path-filtered `pull_request` verification workflow uses contents-read only, non-persisted checkout credentials, locked installation without lifecycle scripts, build/TypeScript/depth and local disposable-browser checks. It neither uploads nor deploys Pages. Its mandatory no-WebGL controls and safe native availability/fallback are separate results; no unsafe SwiftShader flag is allowed on incoming PRs. Existing CLI/release/main deployment gates are unchanged; hosted website-check is not yet observed.

- 2026-12-27 packet/workspace scoped source review: the existing OS/Node matrix adds the focused packet regression; the existing feature suite includes the shared-budget fixture and the efficiency job adds the actual offline first-run walkthrough. Strict self-context/version/tag, negative gates and permissions remain. Results belong to the testing owner, not a current release claim.

- 2026-12-27 scoped onboarding review: README links the opt-in packet setup with explicit protocol and live-host limitations. Baseline/version/release gates and measured evidence requirements are unchanged.

- 2026-12-27 scoped diagnostic test review: existing portable matrix adds the bounded local recall-diagnostic fixture, which may run standalone in CI or compare exact trusted prior CLI via an optional local argument; all existing platform and strict gates remain.

- 2026-12-27 packet-boundary scoped source review: The existing matrix already runs the newly expanded packet and federation test files; no workflow, strict gate, version or release rule changed. Added synthetic read guards and decoded-readiness assertions, not a new release claim. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: The existing CI matrix already runs `tests/trust-interop.mjs`; the expanded synthetic negotiation cases fit that existing job. No workflow, tag/version guard, dependency or release contract changes. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: The existing supported Node/OS matrix already exercises tests/recall-diagnostics.mjs; new cap, facet/lifecycle and fallback cases are additive. Optional exact pre-selection byte comparison complements the existing historical pre-diagnostic comparison. No CI job, assertion relaxation, version or tag change. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Seven new disposable cases live in the existing `tests/run.mjs` matrix, not a new CI workflow. They distinguish successful read-only plan, refusal before writes, existing setup/idempotence and link guards. Version/release and strict context gate contracts remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Existing CI runs the expanded features22-29 harness: exact small flat format, bounded zero/low-cap fallback, retained bytes and successful hierarchy. No workflow, release or negative-gate changes. Historical confidence and verification records remain unchanged.

- 2026-12-30 efficiency-gate scope: The existing context-efficiency job now rejects changed or missing original fixture paths before reporting fixed-source ratios. Its negative cases use synthetic in-memory records. CI workflow, strict gates and historical verification records are unchanged.

- 2026-12-30 installation-source scope: INSTALL now distinguishes structural/version checks from identical runtime bytes. The existing version mapping and all fenced commands, CLI behavior, platform matrix, strict self-context and version/tag gates remain unchanged. This is scoped source and documentation review, not proof of a live upgrade or release.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

The existing six OS/Node jobs still invoke tests/run.mjs with two additive help cases; matrix, failure/skip policies, strict lint/stale/facts, Doctor, version/tag and release workflows are unchanged. Local checks do not substitute for exact hosted main verification. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: The existing functional harness adds one synthetic explicit-ranking/count/missing/empty/locale-tie and legacy-route-parity case. The six-job matrix, strict/facts/Doctor/version/release gates and failure policies remain unchanged. Scoped ADR list review: Two Feature20 list cases are added in the existing batch harness invoked by the existing six OS/Node jobs. Prior help and explicit-symbol operation contracts remain; strict/facts/Doctor/version/release gates and CI are unchanged. Local results are not hosted verification. Scoped Quick Start review (2026-12-31): the README lists actual task IDs and states rather than starting an illustrative numeric task. The reviewed source and read-only listing established that placeholders are not real IDs and a sample numeric ID can be completed. The example links the actual procedure; no task state, runtime, install command or CI gate changed.

The added ADR cases use the existing disposable copied-CLI harness and do not replace the hosted matrix or negative baseline checks. Neither CI configuration nor its assertions changed.
- 2026-12-31 scoped package-documentation review: the new optional development check fails on absent local entry-document targets and never silently tolerates missing package files. Explicit staging requires an operator-verified public source release and a locally consistent tag/package mapping. It is not wired into the always-green CI workflow or any release automation; the existing matrix, negative gates, package allowlist and published-release assertions are unchanged. See [verification record](../testing.md#verification-evidence).

The added Feature26 fixture drives actual copied CLI search and checks unchanged snapshots and pre-existing route trust. CI configuration and existing baseline assertions are untouched.

2026-12-31 bounded Windows CI allowance: [PR #59 run 52920132219](https://github.com/AnshRoshan/ctxfolio/actions/runs/52920132219) initially cancelled both Windows matrix jobs at about 15 minutes after earlier test steps passed. The retry for Node 22 succeeded, while the [Node 24 retry](https://github.com/AnshRoshan/ctxfolio/actions/runs/52920132219/job/163846105854) again logged cancellation at 15 minutes during the portable storage/federation suite. The cap is a strong timing explanation, not an explicitly reported cause. Give windows-2025 jobs 20 minutes; keep Ubuntu/macOS at 15 and preserve every matrix entry, test step, failure condition, permission and release gate. This is a source change proposal, not proof of faster tests or hosted success.

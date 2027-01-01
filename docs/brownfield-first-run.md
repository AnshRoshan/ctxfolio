# Adopt Ctxfolio in a brownfield project

Start with a fictional project, not your own repository. This walkthrough uses the same tiny ledger-and-dispatch fixture as the [offline context-efficiency benchmark](context-efficiency-benchmark.md). It runs the real local installer and CLI, creates a separate scratch Git repository, exercises the project's actual synthetic boundary test, and prints current evidence. No model, provider, dependency download, network request or real record is involved.

## Run the tour

From a Ctxfolio checkout containing `examples/first-run.mjs` (supported Node 22 or 24 and Git):

```bash
node examples/first-run.mjs
```

For the complete actual handoff texts and measured logical bytes:

```bash
node examples/first-run.mjs --json
```

For hands-on inspection, pass `--keep`. The script prints the temporary fictional project path; run the commands below from that path. The tool otherwise removes only the scratch tree it made. Nothing is installed globally. Do not assume this checkout's newer profile/storage flags exist in an older published CLI; consult its version and upgrade deliberately.

## 1. Preserve the project you already have

The toy project starts with source files, a test, a README, project-specific `AGENTS.md` and an existing ignore rule. The installer previews and then installs the skill into an isolated directory. Before creating project context, the installed CLI runs a separate `setup --dry-run --lite --portable-pointers --json` inventory. The fictional project’s `AGENTS.md` is reported as `preserve-owner`; the inventory requests review and does not authorize setup. The tour checks that the project’s non-Git file/link snapshot is unchanged and `context/` is still absent. Only then does the scripted fictional example separately apply the same tier and layout. For your own project, stop after the preview and review it first. The installed CLI and the project-local `context/ctx.mjs` must match the checkout bytes. The walkthrough checks that the authored files survive and that pre-existing ignore rules remain after setup.

The underlying commands are `ctx install --dest <isolated-directory>` and `ctx setup --lite --portable-pointers`. The latter uses the portable pointer layout on purpose, rather than assuming the platform has symbolic-link privileges. This is a scaffold tier, not a handoff profile; see [setup and operating modes](../references/scale-and-hosts.md).

The tour creates toy ignored files after setup and proves they are not tracked with Git, including `.env`, `context/issues.local.md`, a build artifact, and the project's pre-existing local cache rule. An ignore rule is not a security boundary: never put genuine credentials or private logs into the wiki. It also explicitly keeps optional generated index views local in this tiny, flat-index fixture. That is a fixture-specific decision, not an automatic default: if your canonical index links to a generated hierarchy, ensure a clone can rebuild it or preserve the required catalog.

Setup provides structure, not verified business knowledge. A human-authored fictional module page records each source path in `covers:` and marks its claim `confidence: inferred`. Running the artificial boundary test is evidence for that test, not proof that every page is correct.

### Recover from an interrupted setup

The tour exercises a separate fictional pointer-based project. It injects a process exit (73) immediately after the ordinary setup writer finishes publishing `context/.ctx.json`: the config and some scaffold files already exist, but the project-local CLI does not. The tour keeps those partial files, adds a fictional owner note, and verifies the next metadata-only preview writes nothing. Only after that simulated review does it separately retry with the same explicit lite/pointer flags. The existing instructions, source, edited owner, configuration and native settings survive; the new portable CLI passes all 13 doctor wiring checks. Another identical apply creates no additional files, and all completed files retain their content bytes and kinds.

This is one controlled interruption point and retry, not a power-loss test, concurrent writer test, claim of automatic rollback or proof that any interrupted native symlink migration is recoverable. Follow [the installation guide's recovery steps](../INSTALL.md#setup-after-an-interruption) for your own project.

## 2. Route the same task with three handoffs

The task crosses `src/ledger.js` and `src/dispatch.js`. Use the same page budget and selection limit before comparing formats:

```bash
node context/ctx.mjs brief src/ledger.js src/dispatch.js --profile standard --budget 6000 --limit 4
node context/ctx.mjs brief src/ledger.js src/dispatch.js --profile compact --budget 6000 --limit 4
node context/ctx.mjs brief src/ledger.js src/dispatch.js --profile guided --budget 6000 --limit 4
```

- **Standard** retains the traditional/static routing text.
- **Compact** returns the ranked owner pointers, mandatory orientation, review warnings and next actions.
- **Guided** presents the same evidence with an ordered reading and verification procedure.

The walkthrough asserts that all three find both required owner pages and select the same evidence at these explicit limits. It measures actual serialized UTF-8 output bytes, not model tokens. The guided format may be longer than standard or compact. The page-read estimate is characters divided by four, not model tokenization, total model context, a cost estimate or guaranteed savings. Read the named source whenever an owner is inferred, stale or otherwise marked for verification.

### A real coverage tradeoff

The shared fixture also has a five-owner pressure task:

```bash
node context/ctx.mjs brief src/identity.js src/ledger.js src/dispatch.js src/catalog.js src/receipt.js --profile standard --budget 6000 --json
node context/ctx.mjs brief src/identity.js src/ledger.js src/dispatch.js src/catalog.js src/receipt.js --profile compact --budget 6000 --json
node context/ctx.mjs brief src/identity.js src/ledger.js src/dispatch.js src/catalog.js src/receipt.js --profile compact --budget 6000 --limit 8 --json
```

Standard's default task-page limit is eight; compact's is four. On this **fixed fictional task**, standard routes five of five required owners, compact defaults to four of five, and an explicit higher compact limit restores all five. The script prints the missing owner and the actual omission reasons. This is measured owner coverage on a declared fixture, not answer correctness. If a needed owner is omitted, read that source or deliberately increase the limit or budget; never treat a smaller packet as complete evidence.

## 3. Know how much storage you are adding

Before scaffolding, the explicit inventory is incomplete because no context tree exists. After setup the tour measures the actual managed storage before and after a deliberate derived rebuild:

```bash
node context/ctx.mjs storage --json
node context/ctx.mjs search rebuild --json
node context/ctx.mjs storage --json
```

The retained example has already performed this rebuild. The tour's JSON contains both measurements from the actual initial run. It sets a **fixture-only** lower `maxDerivedBytes` of 65,536 bytes in `context/.ctx.json` and verifies that the generated views fit. A fresh setup without this optional setting retains the CLI's 4 MiB fused ceiling for the known derived view namespaces. A smaller configured cap limits optional generated files, not authored wiki pages, raw evidence or the fixed installed CLI.

Compare the reported categories: canonical knowledge, installed portable runtime, raw/archived/capture records, artifacts and derived data. The total is scoped logical file bytes, not filesystem allocation, global skill installation, all source files or a universal target relative to repository size. Ignored local artifacts can still occupy managed storage. The compact cache stores page paths/fingerprints; the canonical wiki determines search scoring. See [managed storage budget](../references/scale-and-hosts.md#managed-storage-budget). Do not delete authored data to make a footprint number look good.

## 4. Resume a second local session

Record the exact next step in `memory.md` as part of the first session, and save relevant owner pages/decisions in their own files. The tour commits the fictional state and invokes a fresh CLI process:

```bash
node context/ctx.mjs brief src/ledger.js src/dispatch.js --profile guided --limit 4 --budget 6000 --json
```

Read `AGENTS.md`, `context/index.md`, `memory.md` and the relevant owner/source pointers. The result reports the actual resume-cursor/head relationship and selected owners. A matching committed cursor is not proof that its instructions are current or authorized. No prior chat, model or simulated agent answer is needed for this file-based demonstration.

## 5. Prove the stale boundary

The tour deliberately changes the toy dispatch function to multiply an integer minor-unit amount incorrectly. During that deliberate fixture edit, it runs the actual source checks (the retained fixture is restored by the end):

```bash
node context/ctx.mjs stale --json
node context/ctx.mjs impact --check --json
node context/ctx.mjs brief src/ledger.js src/dispatch.js --profile guided --budget 6000 --limit 4 --json
node tests/dispatch-check.mjs
```

The covered dispatch owner becomes stale, impact exits 2 for a review obligation, the guided route marks the claim for verification, and the fictional boundary test fails. The script restores the original source bytes, runs the test again successfully, and leaves the inferred owner untouched. It does **not** stamp, approve, claim a semantic verification or repair a real project. This is how to distinguish a routing aid from proof of correct behavior.

## Adopt this pattern in a real repository

Before any scaffold writes, use the reviewed checkout CLI's [read-only setup preflight](../references/scale-and-hosts.md#read-only-brownfield-preflight) from an explicitly chosen project root. Select the tier and resource layout you intend to apply; the example chooses lite and portable pointers:

```bash
node /path/to/ctxfolio/scripts/ctx.mjs setup --dry-run --lite --portable-pointers --json
```

Inspect the existing owner candidates, diagnostics, configuration and native layout before applying. The inventory does not read or reconcile competing instruction/decision bodies, infer the stack from manifests, change settings, or establish compatibility or a complete write set. Even a complete inventory has `reviewRequired: true` and `applyReady: false`. Use existing owners by reference, not duplicate content; preserve authored instructions and settings. Portable pointers are not a reverse migration for an installed symlink layout. Resolve incompatible or unsafe findings before applying. The fictional walkthrough above demonstrates the separate preview, scripted fixture apply and later routing/maintenance; it is not a real-project audit. Older published CLI bytes may not contain this operation; use a reviewed checkout/new installation rather than trying an unknown dry-run flag.

1. Commit or back up the existing project and review the scope of a local setup.
2. After explicit approval of the exact selection, run setup from the same authorized root with the same tier and layout flags, omitting only dry-run/JSON. For the example above, that means `node /path/to/ctxfolio/scripts/ctx.mjs setup --lite --portable-pointers`. If you choose another tier/layout, review a matching preflight first. Keep existing project instructions and settings and inspect the diff.
3. Add only owner pages for facts and boundaries your team actually understands. Use inferred/unverified labels where source evidence is missing.
4. Choose a declared brief mode and a page budget for the task. Inspect coverage/omissions with `--json`.
5. Measure optional generated storage before making it a policy. Review `ctx storage` diagnostics; keep raw snapshots, caches and approvals under deliberate ownership.
6. Check the real implementation and record its actual outcomes. Keep the resume cursor small; a stale or incomplete route calls for review, not automatic approval.

### Read the preflight report

The preflight prints its report rather than creating a report file. For a readable list in the terminal, omit only the output-format flag `--json`; keep `--dry-run`.

- A successful inventory (`ok: true`, `inventoryComplete: true`) with `writesPerformed: 0` means the scoped metadata inventory completed without writes. It is not an approval to apply: `reviewRequired: true` and `applyReady: false` remain intentional.
- Start with the role list (`roles` in JSON). For example, independently authored `AGENTS.md` and `CLAUDE.md` can give `shared-instructions: review-candidates`. The planner found alternatives; it did not compare their contents or establish a conflict. Review the candidates yourself before choosing a canonical owner.
- If the preview fails (nonzero exit), read the JSON `diagnostics` or `error`; human-readable path diagnostics begin with `REVIEW`. Leave the reported paths unchanged and stop for review. A failed inventory is not a reason to remove `--dry-run` or to proceed with setup.

### Review the changed paths after a task

From a **Ctxfolio source checkout**, aim the reviewer at an existing, trusted local Git project. Supply the full commit from just before the task, or `HEAD` for uncommitted changes only:

```sh
node examples/after-task-review.mjs --root /path/to/project --since HEAD
```

Start with a row's path, observed state and SHA-256 (null for deletions). Its candidate owners are ordinary pages whose declared coverage matched that path in the separate impact report. For example, the tour's changed `src/dispatch.js` points at `context/codebase/modules/dispatch.md`; inspect the change and decide whether the page needs a correction. A touched page is **not** a verified page, and an empty list is not proof that no owner exists. The review cannot assign shared working-tree changes to a particular task or contributor. It does not run tests.

Output lists at most 12 paths and four candidates per path. Check the omitted counts; excluded path names and page bodies are not printed. Each CLI receipt is capped at 256 KiB with a 15-second timeout; if either command fails the helper emits no report. These are display and receipt limits, not a bound on the underlying Git scan or hashing work. The two read-only observations are sequential, not an atomic snapshot.

The helper does not file, approve or promote anything. If you choose to retain evidence, inspect the full `ctx capture digest --since <same-full-base> --json` locally; the helper's display filters are **not** the inbox's retention policy. Only after deciding what may be stored, request that digest with `--write` and compare the returned full hash to the review's `digestHash`. If it differs, review the new snapshot. Human approval of the exact hash and promotion to a new inferred draft are separate existing steps; neither edits or verifies the existing owner page. No transcript is needed. The helper is not installed by the npm or skill package.

See [CLI reference](../references/ctx-cli.md), [declared guidance modes](../references/context-routing.md#declared-guidance-modes--same-sources-different-handoff), and the [safety boundaries](../references/safety-permissions.md).

# Ctxfolio

<div align="center">
  <img src="web/src/art/folio.webp" width="610" alt="Original 3D illustration of source code, linked context pages and a subsequent session" />
  <p><strong>Context is compiled, not retrieved.</strong></p>
  <p>Illustrative source → linked Markdown wiki → next session.</p>
  <p><a href="https://anshroshan.github.io/ctxfolio/">Website</a> · <a href="#60-second-start">Get started</a> · <a href="docs/README.md">Documentation</a> · <a href="https://github.com/AnshRoshan/ctxfolio/releases">Releases</a></p>
</div>

**[Live site: anshroshan.github.io/ctxfolio](https://anshroshan.github.io/ctxfolio/)**

A project-local context wiki lets a fresh coding agent recover decisions, contracts and next steps without rediscovering everything. This skill scaffolds that wiki, routes tasks to relevant pages, and flags context that needs review.

[![release](https://img.shields.io/github/v/release/AnshRoshan/ctxfolio?color=blue)](https://github.com/AnshRoshan/ctxfolio/releases)
[![ci](https://github.com/AnshRoshan/ctxfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/AnshRoshan/ctxfolio/actions/workflows/ci.yml)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](scripts/ctx.mjs)
![node](https://img.shields.io/badge/node-22%20%7C%2024-brightgreen)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![agents](https://img.shields.io/badge/Claude·Code-Codex·Cursor·Copilot·Gemini·Qoder-lightgrey)](references/multi-agent-interop.md)

Coding agents often rediscover the same facts about a repository. **Context is compiled, not retrieved**: this system has the agent *write down* what it learns at change time into an interlinked markdown wiki (`context/`). Future sessions can orient through those files and budgeted source pointers, then verify the source when needed. Page-read estimates are not measured model usage or guaranteed token savings.

```
raw (code + context/raw/)  ──►  wiki (context/** pages)  ◄──  schema (AGENTS.md + context/index.md)
   code + source snapshots       agent-owned, human-reviewed      how to maintain it
```

Hooks and lint check context bookkeeping alongside the code diff. In configured Claude sessions, Stop can request missing page/coverage/state updates; its repeat-pass bypass and no-git limits mean it is not a safety or correctness guarantee. Other tools use explicit checks or CI. [Hook contract](references/safety-permissions.md).

## 60-second start

**Adopting an existing project?** Start with the [read-only brownfield preflight](references/scale-and-hosts.md#read-only-brownfield-preflight) using a reviewed CLI that supports it. Review the existing owner candidates, configuration and resource layout before approving setup. The inventory is not approval to apply. The [offline brownfield walkthrough](docs/brownfield-first-run.md) demonstrates explicit setup, declared handoffs, managed storage and a second-session stale-source check on a fictional repository.

**Using a coding agent?** Try the [versioned local packet and optional MCP setup](docs/packet-host-adoption.md) or the [shared-budget linked-repository brief](references/scale-and-hosts.md#shared-budget-workspace-brief-explicit-packet). These examples require a reviewed current source-checkout CLI: the tagged `v2.8.0` source (mapped to package/plugin `3.8.0`) lacks native and opt-in MCP packets, federation status and the shared-budget brief. Do not infer their availability from the pinned installation version below. Local CLI use remains available if a host cannot negotiate the supported protocol; host-specific configuration is opt-in and has not been live-certified.

**Windows:** enable Developer Mode (or obtain the symbolic-link privilege) before creating/cloning real links. `Start-Process 'ms-settings:developers'` opens the setting; the skill never toggles it automatically. You may turn it off after verified creation, but future clones/checkouts/link repairs can require it again. New setup uses real relative symlinks and local Git `core.symlinks=true`; unsupported permissions fail clearly, not as copied files. `--portable-pointers` is an explicit legacy opt-out.

The commands below apply setup using its default tier and resource-layout selection. Use them from the intended project root for a new project, or only when those exact choices have been reviewed and approved for an existing project. For other choices, repeat the preflight with the selected flags and keep those flags when applying (see [installation guide](INSTALL.md)). An older published CLI may not support setup dry-run; don't try an unknown flag on a real project.

```bash
npx ctxfolio@3.8.0 setup
```

Or install the zero-dependency CLI globally:

```bash
npm install -g ctxfolio@3.8.0
ctx setup
```

The [npm package](https://www.npmjs.com/package/ctxfolio) installs the `ctx` command. Setup creates the project-local CLI and routing skill; no separate global skill install is required.

```bash
# Alternative: clone and install the skill into ~/.agents/skills/ctxfolio
# Use --tool claude|qoder or --dest to steer discovery
git -c core.symlinks=true clone https://github.com/AnshRoshan/ctxfolio
node ctxfolio/scripts/ctx.mjs install

# 2 — apply setup from its authorized root after reviewing the chosen tier/layout
cd your-project && node <skill-dir>/scripts/ctx.mjs setup

# 3 — work. The agent orients, routes, records, and hands off through files.
node context/ctx.mjs brief src/auth/login.ts   # illustrative path; use the actual task file
node context/ctx.mjs task list                # inspect actual task IDs and states
```

Choose your project’s actual, approved task ID and read its spec and acceptance checklist before starting it. Follow BUILD and HANDOFF in the [operation playbooks](references/operations.md) to verify, record evidence and leave the exact next step in your project’s `memory.md`; that cursor is not a second task ledger.

Once the default setup choices are explicitly approved, tell your agent: *"Run `npx ctxfolio@3.8.0 setup` from this repository's root."* For a skill-only install, clone `https://github.com/AnshRoshan/ctxfolio` and run its installer. Setup is **idempotent and upgrade-safe** — re-run `setup` any time; filled content is never clobbered, and after updating the skill it upgrades the project in place.

## What lands in your repo

| Piece | What it does |
|---|---|
| `AGENTS.md` | the schema every agent reads first — ≤120 lines, routed, with a **Lessons** section that turns each of your corrections into a permanent one-liner |
| `context/` | the wiki: router index, append-only log, architecture/standards/decisions pages, **codebase map + module pages with `covers:` globs**, feature specs, immutable `raw/` for ingested docs |
| `context/progress-tracker.md` | the task ledger — In progress (max one) / Blocked / Up next / Completed, moved by `ctx task` |
| `context/ownership.md` | the responsibility map: where a fact belongs, and where it must not be repeated |
| `.agents/{agents,rules,skills}/` | canonical reusable instruction bodies, rule routers and internally authored skills |
| Native resource symlinks | Claude agents/rules/skills and Cursor skills share canonical folders; Cursor rules link one central native-format view folder; host settings remain separate |
| `docs/` | human-facing docs; agents read `context/` — one fact, one home, linked never duplicated |
| `context/ctx.mjs` | the zero-dependency CLI the project carries forever |

## Why it holds up

- **Any project, detected not assumed** — `ctx setup` reads manifests (Node, Python, Go, Rust, Java, Ruby, PHP, Dart, Elixir, C++…), classifies the shape (web-app / api / cli / library / mobile / data / monorepo), and scaffolds only what fits. A FastAPI repo gets no Next.js-flavored pages.
- **Delegates, doesn't hand-roll** — `ctx tools` finds graphify, ctags, aider, dependency-cruiser; the structural pass runs on real code-intelligence, the wiki keeps the distilled result.
- **Evidence-aware routing** — `ctx brief <task> --budget 6000 --json` returns ranked pages, TL;DRs, costs, skipped candidates and verification warnings. Retired pages stay out unless `--history`.
- **Git-backed review signals** — `ctx stale`/`ctx impact` map changed paths to responsible pages. Checks identify review work; they do not prove claims are true.
- **Built for teams** — one unit = one branch = one owner; merge collisions (duplicate task/spec/decision IDs) surface as lint errors, not arguments. `ctx archive` rotates growth out of the hot files. See [references/multi-user.md](references/multi-user.md).
- **Prompts are products** — specs and subagent briefs follow ASD-STE100 (Simplified Technical English) discipline: one action per sentence, one word one meaning. [references/prompt-craft.md](references/prompt-craft.md).
- **Tested as a CLI** — this repo runs its own context system; `node tests/run.mjs` drives disposable git repos and the copied tool, including budgets, filenames, hook edge cases and non-destructive setup. Supported-platform CI and published release results live in [verification evidence](context/testing.md#verification-evidence); local results alone do not certify remote CI.

## The CLI

```
setup · init · detect · tools         one-command scaffold, profile, delegation targets
brief · rules · coverage · status     route a task to pages; what applies to THIS file
task add|start|block|done|list        the ledger, one unit at a time
impact · stale · stamp · lint --fix   keep pages true to code (git-based)
index · log · new · archive           catalog, timeline, page scaffolds, growth rotation
doctor · install · hook               wiring checks, skill installer, Claude hooks
adapters [--check] [--migrate]          recorded layout refresh and central metadata views
symlinks [--check] [--migrate]          real relative link audit/migration and local Git configuration
facts [--write] · quarantine · ingest  derived metadata and hash-bound raw-source governance
eval · evalpack · query file · adr     routing measurements, evidence packets, filed answers, decision lifecycle
capture digest|approve|promote         metadata-only digest and explicit draft promotion
hosts · check · symbols · search       declared compatibility, portable checks and derived tooling
mcp · team · cursor --agent ID          read-only protocol tools and explicit team cursor ownership
```

Read-only commands speak `--json` (`{command, ok}`) for scripts and CI. Configured Claude hooks provide orientation reminders and limited working-tree bookkeeping checks; see the [hook contract and bypass limits](references/safety-permissions.md#hooks-shipped-with-this-skill-v2).

## Measured evidence and limits

The frozen ten-question routing fixture is measured by `ctx eval`, not an LLM judge. Its current result is **hit@8 1.0, precision 0.15**; see [routing output](context/evals/routing-result.json). These measure whether expected pages were retrieved, not answer correctness, billed tokens or savings. The actual ten-question cold-start run was independently graded **8 correct and 2 partial**; see [raw answers](context/evals/cold-start-reader.json), [grades](context/evals/cold-start-grades.json), and [testing evidence](context/testing.md#verification-evidence). This is one reader/grader pair with concurrent-checkout limits; unavailable token/cost fields remain unknown. No matched with/without-wiki baseline was run, so this project does not claim measured token savings or generalized task-success improvements.

## The five laws

1. **Decide what to build first** — a line changed in a plan is free; a decision spread through the codebase is a rewrite.
2. **Make the hard calls on purpose** — every addition gets an explicit cost recorded.
3. **Keep the state in files** — updated *while* working, enforced by tooling, not goodwill.
4. **Never let the AI decide something important silently** — conflicts are flagged to the human.
5. **Read cheap, then deep** — index line → TL;DR → page → source. Stop at the first level that answers.

## Release tracks

The skill/CLI and npm/package/plugin versions have separate identities. Tags follow the skill track; `node tests/check-versions.mjs --require-tag` checks each track, this mapping and the newest reachable release tag.

| Skill / CLI | Package / plugin | Release tag |
|---|---|---|
| 2.8.0 | 3.8.0 | v2.8.0 |

## Docs

[INSTALL.md](INSTALL.md) · [SKILL.md](SKILL.md) (the method agents follow) · [references/ctx-cli.md](references/ctx-cli.md) (every flag) · [references/operations.md](references/operations.md) (the nine playbooks) · [references/llm-wiki-pattern.md](references/llm-wiki-pattern.md) (the architecture) · [CHANGELOG.md](CHANGELOG.md)

**This repo vs your project:** dev history (CHANGELOG, tests, this README) stays here; `ctx install` ships only the skill; `ctx setup` writes only pages about *your* project — no version chatter, no lineage, test-guarded on both boundaries.

## Lineage & license

v1 distilled five senior-engineer AI-build courses plus audits against Anthropic docs, agents.md, OpenAI Codex guidance, GitHub Spec Kit and obra/superpowers. v2 rebuilt it on Andrej Karpathy's LLM-Wiki pattern (raw / wiki / schema; ingest / query / lint) with progressive-disclosure context engineering, git-backed staleness, and enforcement tooling.

MIT — see [LICENSE](LICENSE). Copy, adapt, reuse.

## Product information

[About, privacy, cookies/local data, terms, licensing, security, accessibility and support](references/product-information.md). Review the draft against the real deployment before accepting real users or releasing software.

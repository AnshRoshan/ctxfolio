# Docs

User-facing entry points: [Getting started](../README.md), [Brownfield first-run walkthrough](brownfield-first-run.md), [Optional local packet and MCP host setup](packet-host-adoption.md), [CLI flags and routing JSON](../references/ctx-cli.md), [Upgrade changes](../CHANGELOG.md). Existing project upgrades refresh the CLI but preserve user-authored instructions/settings; review and merge relevant template guidance deliberately.

In a reviewed checkout containing the command-help change, `node context/ctx.mjs --help` and `node context/ctx.mjs <command> --help` show the same human-readable overview without running the command, even with `--json`. A malformed help spelling or unknown command exits nonzero; a plain `--version` reports the runtime version. Older deployed CLI bytes may not have this behavior. See the [CLI reference](../references/ctx-cli.md) for options.

Human-facing documentation lives **here**. Agent-facing knowledge lives in `context/`.
One fact, one home: a doc page explains to a person how to use or operate the thing;
if it also constrains the agent, the rule belongs in `context/` and this page links to it.

| Write it here | Write it in context/ instead |
|---|---|
| User guides, tutorials, CLI usage | module pages, contracts, invariants |
| `runbooks/` — operator steps for humans | `context/runbook.md` — the agent's operational duties |
| `adr/` — human-facing navigation linking canonical D-NN records | `context/decisions.md` — the decision sink; do not export copies |
| Onboarding for a new teammate | `context/overview.md`, `AGENTS.md` |

Rules:
- Never restate a `context/` page — link to it. Duplicated prose drifts.
- A feature is not documented until its user-facing behavior is written here (part of "done").
- `context/log.md` records when docs were regenerated so staleness is visible.

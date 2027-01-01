# Docs

User-facing entry points: [Getting started](../README.md), [Brownfield first-run walkthrough](brownfield-first-run.md), [Optional local packet and MCP host setup](packet-host-adoption.md), [CLI flags and routing JSON](../references/ctx-cli.md), [Upgrade changes](../CHANGELOG.md). Existing project upgrades refresh the CLI but preserve user-authored instructions/settings; review and merge relevant template guidance deliberately.

In a reviewed checkout containing the command-help change, `node context/ctx.mjs --help` and `node context/ctx.mjs <command> --help` show the same human-readable overview without running the command, even with `--json`. A malformed help spelling or unknown command exits nonzero; a plain `--version` reports the runtime version. Older deployed CLI bytes may not have this behavior. See the [CLI reference](../references/ctx-cli.md) for options.

In reviewed current source containing the explicit symbol-search follow-up, `node context/ctx.mjs symbols search FetchResult --json` orders matching imported rows by exact, prefix and then substring matches. The additive `lookup` reports `indexState`, `matchCount`, `limit` (20), and `truncated`; a present empty import is distinct from an absent index. Human output adds a status line. Machine consumers should use JSON. These counts describe imported rows, not complete source coverage or freshness. Ordinary brief, packet, MCP and federation still use the previous symbol projection; known direct source paths remain useful when routing misses an owner. See the [delegated symbol reference](../references/scale-and-hosts.md#delegated-symbols). Older package bytes may not include the follow-up.

In reviewed source containing the decision-list follow-up, `node context/ctx.mjs adr list --json` reports observed decision IDs, relative owner paths, lifecycle/default/template labels, literal links and existing-validator counts, not rationale bodies or raw diagnostics. `projectionComplete` refers to returned observed records; `inventoryComplete` is always unknown (`null`). The list caps validation after discovery at 2,048 observed records and returns at most 128 rows of 1,024 serialized row bytes each; these are not bounds on total filesystem traversal. Omitted rows/links or validator findings produce a nonzero exit. Missing project/context or invalid config fails explicitly. Use [the decision commands](../references/ctx-cli.md#decision-records) to distinguish list, lifecycle validation and explicit split. Older installations may not contain list or check.

For recurring work, use the [BUILD and HANDOFF playbooks](../references/operations.md) and [resume-cursor advisories](../references/ctx-cli.md#resume-cursor-advisories).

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

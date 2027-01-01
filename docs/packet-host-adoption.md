# Use a local context packet in your coding agent

**Prerequisite:** a trusted checkout, supported Node.js 22 or 24, and an existing project-local `context/ctx.mjs` that supports version-1 packets. These are optional contributor-operated configurations, not files Ctxfolio creates or approves. In a project's root, first try the local CLI with a non-sensitive task:

```sh
node context/ctx.mjs packet "src/ledger.js" --packet-version 1 --profile compact
node context/ctx.mjs packet "src/ledger.js" --packet-version 1 --profile guided --json
```

Use compact when a reader can work from concise owner pointers; use guided when the task benefits from an ordered read, source-check and verification sequence. Choose explicitly for this task, irrespective of the host, provider, model name, size, or whether it is local. Both modes use the same local route/evidence when limits are equal. The optional project/agent `briefProfile` setting affects ordinary `brief`; a packet requires an explicit profile on each request. Existing default MCP brief calls continue using their ordinary presentation.

## Check delegated symbols before routing

When an imported symbol index is available, inspect the hit list first. Replace the example name and path with the symbol and actual project-relative source file:

```sh
node context/ctx.mjs symbols search FetchResult --json
node context/ctx.mjs brief src/canonical.js --limit 1 --json
```

These lookup details describe reviewed source containing the explicit-search change in [issue #49](https://github.com/AnshRoshan/ctxfolio/issues/49). An older installed or tagged CLI may not contain it even if the displayed version matches; check the actual [reviewed source identity](../INSTALL.md) rather than assuming package availability.

The explicit `symbols search` matches any whitespace-separated term using the existing locale-sensitive lowercasing. It ranks exact names, then prefixes, then substrings, with stable code-unit ties within the same locale, and returns at most 20 matches. Inspect the JSON `lookup`: `indexState` distinguishes a missing index from a present one, `matchCount` counts matching imported rows, and `limit` and `truncated` disclose the cap. A zero count is not proof that a symbol is absent from the source.

This ordering is **only** for standalone search. Ordinary `brief --symbols`, `packet --symbols`, and their MCP/federated paths retain the earlier first-20 imported-order matching; they do not return the new lookup metadata. In a fictional import of 20 earlier-sorting names `A00FetchResult` to `A19FetchResult` and `FetchResult` itself, standalone search now returns the exact name first and reports 21 matches with truncation. A one-owner symbol-assisted brief still selects the alternate owner. This is not an owner-ranking or recall improvement.

If all visible rows are exact matches, the cap can still conceal a competing declaration. In reviewed source with the optional [routing explanation](../references/scale-and-hosts.md#delegated-symbols), add `--explain-routing` to standalone search to distinguish one imported path from multiple candidates without naming omitted paths. This is not owner selection. Read the intended source location, then use the actual relative path in the local brief or packet when you know it. The explicit path gives the router direct ownership evidence rather than relying on the symbol hit cap. Read the returned owner's sources before relying on claims. The optional symbol-assisted route uses existing imported rows: editing the delegated tool's input alone does not refresh the index. See the [delegated-symbol import reference](../references/scale-and-hosts.md#delegated-symbols) for an explicit refresh. The index is a pointer aid, not full symbol coverage or verified source provenance.

## Optional stdio setup

The command is `node context/ctx.mjs mcp --packets --root .`, from the authorized project root. The explicit server flag adds the `packet` tool to the four original read-only tools. Do not pass a task, profile, token, provider credential, HTTP URL or federation flag at startup. Pin the launch directory and root to the same reviewed checkout. Optional startup `--agent ID` selects a declared local cursor; it is not authentication. Review the command and local source before approving it; no automatic setup, shell wrapper, network download or trust bypass is needed.

### Codex CLI or IDE

Codex supports project-scoped `.codex/config.toml` in trusted repositories. Add the following table to your own reviewed configuration; replace every example root with the same absolute path of this checkout (forward slashes also avoid escaping Windows paths). Keep machine-specific paths local rather than committing them as team defaults.

```toml
[mcp_servers.ctxfolio]
command = "node"
cwd = "/REPLACE/WITH/YOUR/REPO"
args = ["/REPLACE/WITH/YOUR/REPO/context/ctx.mjs", "mcp", "--packets", "--root", "/REPLACE/WITH/YOUR/REPO"]
```

Do not overwrite an existing config or enable a server in an untrusted project. Check `codex mcp list` or `/mcp` in the terminal UI and, if necessary, start a fresh local session after changing the configuration. Local stdio is not a ChatGPT web or cloud deployment. See [official Codex MCP setup](https://developers.openai.com/codex/mcp) for project trust, stdio launch fields, and applicable client settings.

### Claude Code

For a personal, project-scoped experiment, run from the intended project root (replace the example path with the actual local root). The local scope stores your private per-project configuration rather than editing a shared team file:

```sh
claude mcp add --transport stdio --scope local ctxfolio -- node "/REPLACE/WITH/YOUR/REPO/context/ctx.mjs" mcp --packets --root "/REPLACE/WITH/YOUR/REPO"
```

Alternatively, a team that explicitly chooses shared configuration may review and merge a project-root `.mcp.json` entry. Define `CTXFOLIO_ROOT` in your own launch environment as the nonempty absolute approved repo path before starting Claude Code; confirm it resolves, since an unset variable may remain a literal placeholder. Do not include credentials or machine-specific paths in version control.

```json
{
  "mcpServers": {
    "ctxfolio": {
      "type": "stdio",
      "command": "node",
      "args": ["${CTXFOLIO_ROOT}/context/ctx.mjs", "mcp", "--packets", "--root", "${CTXFOLIO_ROOT}"]
    }
  }
}
```

Inspect with `claude mcp list`, `claude mcp get ctxfolio`, or `/mcp`. In an interactive session, accept project trust/server approval only after reviewing the local launch command; do not bypass managed policy. See [Claude Code local stdio and project configuration](https://code.claude.com/docs/en/mcp#option-3-add-a-local-stdio-server), [project approval](https://code.claude.com/docs/en/mcp#project-server-approvals-and-workspace-trust), and [environment variable expansion](https://code.claude.com/docs/en/mcp#environment-variable-expansion-in-mcpjson).

## Request one packet

A working MCP client discovers the named server's `packet` tool after its initialization handshake. Tool names may be prefixed by the client; use the discovered name. The arguments below are the actual packet request schema, not a CLI flag string:

```json
{
  "query": "src/ledger.js",
  "version": 1,
  "profile": "guided",
  "limit": 4,
  "budget": 6000,
  "maxBytes": 16384,
  "symbols": false
}
```

`query`, `version` (integer 1), and `profile` (`compact` or `guided`) are required. The other fields are optional: `limit` 1–20, `budget` 0–20,000 estimated page-read tokens, `maxBytes` 256–65,536 UTF-8 bytes, and boolean `symbols` (existing explicitly imported symbol index only). Defaults are shown above. The nonempty query is limited to 1,000 JavaScript string code units, rejects flag-like input and prohibited controls, and is echoed as task data. Unknown fields, unsupported versions, and oversize packets fail visibly. There is no arbitrary file-read/host/model/foreign-scope argument. The byte cap applies to both complete Markdown and JSON representations, including the final newline.

MCP returns the packet JSON serialized in `result.content[0].text`; the JSON-RPC envelope has its own 256 KiB limit. MCP `isError:false` (or a successful CLI exit) is not readiness: inspect the decoded packet's `ok`, `route.ready`, and STOP/verification diagnostics. If a host hides the full result, use the local CLI.

Treat the returned packet as a pointer handoff, not permission to edit or a source of newly verified facts. Review the actual `AGENTS.md`, resolve target-specific rules with local `ctx rules`, read necessary owner TL;DRs and cited sources, and honor mandatory STOP or verification diagnostics before taking action. A selected owner or matching cursor is not proof of correctness. When present, `route.routingCoverage` diagnoses literal path declarations and omissions, not semantic completeness; honor `requiresReview`. The packet's byte limit bounds the serialized packet; its character/4 estimate bounds selected full-page reads, **not** ordinary local wiki traversal, AGENTS/nested policy (unless included in configured orientation), tool/source reads or total model input. It does not establish token, latency, cost or quality savings. The server does not contact a provider, but an agent host may pass results to its model/service. Read-only is not a privacy sandbox: the other four MCP tools remain enabled and can return local wiki evidence, not just pointers. Never include secrets. The separate [shared-budget federation brief](../references/scale-and-hosts.md#shared-budget-workspace-brief-explicit-packet) is local CLI-only, not exposed by `packet` or MCP.

## When the contract spans repositories

A local packet cannot answer for a sibling repository. When the consumer already declares the relevant repositories, run the [shared-budget workspace brief](../references/scale-and-hosts.md#shared-budget-workspace-brief-explicit-packet) from the consumer. This is a separate CLI command, not an MCP request:

```sh
node context/ctx.mjs federation brief "check the API contract used by the consumer" --budget 6000 --limit 6 --json
```

Read the result in this order:

| Observation | What to do |
|---|---|
| Nonzero exit with `error` | Do not assume a packet was returned. For example, if the metadata alone exceeds the output cap, `selection` is absent. |
| Nonempty `stop` | Review the caller's mandatory pointers. Task ranking did not run; an empty selection here does not mean there is no matching owner. |
| Exit 0, `ok: false`, no STOP | Inspect `scopes[].state`, `queryState`, and `selection.selected`. Available scopes can contribute pointers even when another is unavailable. Do not treat partial results as a complete contract. |
| `ok: true` | Inspect `selection.rows` and each scope's `candidateOmissions`. A usable packet can omit pages. Open the selected owner **in its named scope**, not the first matching relative path. |

For example, the fictional fixture selects `context/shared-contract.md` in both `@caller` and `api`: one says the consumer uses v2 and the other says the API owns v1. `sameRelativePath: true` only flags the filename collision. Keep both pointers, read the owning sources, and check which versions actually interact before acting. The packet neither proves incompatibility nor resolves it.

## If the host does not connect

Ctxfolio implements only the legacy initialize-based newline-delimited JSON-RPC stdio revisions `2025-03-26` and `2024-11-05`. An exact supported offer is returned unchanged; another valid date in a legacy initialize request selects the newest implemented revision (`2025-03-26`), while malformed date offers are rejected. Packet schema version 1 is separate. See the [MCP stdio transport](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#stdio) and [version negotiation](https://modelcontextprotocol.io/specification/2025-03-26/basic/lifecycle#version-negotiation). The client must support the returned revision and acknowledge initialization; otherwise it should disconnect. This is legacy negotiation, not support for a newer offered revision or proof of live Codex/Claude compatibility. The [2026-07-28 modern protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) discovery/per-request lifecycle is not implemented. Do not disable security checks to force it to connect. Use the local `ctx packet` command above instead; it works without a host connection.

Developer smoke: in a source checkout, `node tests/context-packet.mjs` drives the real copied CLI and an isolated stdio client using fictional data. It checks native JSON/MCP equality, the default tool schema, explicit opt-in, size/version/unsafe-path refusal and read-only behavior. For legacy version-selection and transport sequencing, run `node tests/trust-interop.mjs`. These are protocol fixtures, not tests of either commercial host or a live model. See the project's [portable packet contract](../references/context-routing.md#portable-local-context-packet-version-1) for complete semantics.

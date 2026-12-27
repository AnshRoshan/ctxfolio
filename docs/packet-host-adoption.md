# Use a local context packet in your coding agent

**Prerequisite:** a trusted checkout, supported Node.js 22 or 24, and an existing project-local `context/ctx.mjs` that supports version-1 packets. These are optional contributor-operated configurations, not files Ctxfolio creates or approves. In a project's root, first try the local CLI with a non-sensitive task:

```sh
node context/ctx.mjs packet "src/ledger.js" --packet-version 1 --profile compact
node context/ctx.mjs packet "src/ledger.js" --packet-version 1 --profile guided --json
```

Use compact when a reader can work from concise owner pointers; use guided when the task benefits from an ordered read, source-check and verification sequence. Choose explicitly for this task, irrespective of the host, provider, model name, size, or whether it is local. Both modes use the same local route/evidence when limits are equal. The optional project/agent `briefProfile` setting affects ordinary `brief`; a packet requires an explicit profile on each request. Existing default MCP brief calls continue using their ordinary presentation.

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

## If the host does not connect

Ctxfolio implements only the legacy initialize-based newline-delimited JSON-RPC stdio revisions `2025-03-26` and `2024-11-05`. An exact supported offer is returned unchanged; another valid date in a legacy initialize request selects the newest implemented revision (`2025-03-26`), while malformed date offers are rejected. Packet schema version 1 is separate. See the [MCP stdio transport](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#stdio) and [version negotiation](https://modelcontextprotocol.io/specification/2025-03-26/basic/lifecycle#version-negotiation). The client must support the returned revision and acknowledge initialization; otherwise it should disconnect. This is legacy negotiation, not support for a newer offered revision or proof of live Codex/Claude compatibility. The [2026-07-28 modern protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) discovery/per-request lifecycle is not implemented. Do not disable security checks to force it to connect. Use the local `ctx packet` command above instead; it works without a host connection.

Developer smoke: in a source checkout, `node tests/context-packet.mjs` drives the real copied CLI and an isolated stdio client using fictional data. It checks native JSON/MCP equality, the default tool schema, explicit opt-in, size/version/unsafe-path refusal and read-only behavior. For legacy version-selection and transport sequencing, run `node tests/trust-interop.mjs`. These are protocol fixtures, not tests of either commercial host or a live model. See the project's [portable packet contract](../references/context-routing.md#portable-local-context-packet-version-1) for complete semantics.

# Scaffold, host and scale commands

This reference documents declared interfaces. Host loading and MCP interoperability are not live-verified by these declarations.

## Setup tiers and project discovery

Ctxfolio is available as the zero-dependency npm package `ctxfolio`. Run `npx ctxfolio@3.8.0 setup` from the project root, or `npm install -g ctxfolio@3.8.0` followed by `ctx setup`. The generated project-local routing skill is named `ctxfolio`; shared skill installation defaults to `~/.agents/skills/ctxfolio`.

`ctx init` or `ctx setup` defaults to `--standard`. `--lite` creates a small populated routing/architecture/ownership/policy/decision/tracker wiki plus memory and shared agent resources. `--full` explicitly enables detected profile extras and template authoring. `--no-full`, `--no-ui`, `--no-detect`, `--portable-pointers` and `--symlinks` remain supported. Choose only one tier. Existing files are always preserved; selecting a smaller tier never deletes old pages. Unknown application facts remain unknown, queues blank.

Every tier generates `.agents/skills/ctxfolio/SKILL.md`. Existing adapter inventory provides Claude/Cursor views or D-7 real relative aliases. No global installation is needed. User-owned skill or native adapter conflicts are preserved for explicit reconciliation.

## Declared hosts

Run `ctx hosts --json` for the evidence-named capability matrix. Install defaults to `~/.agents/skills`; `ctx install --tool claude` and `--tool qoder` choose explicit native homes; `--dest` remains available. Legacy `--tool auto` chooses the shared home, not guessed detected hosts. `ctx init --host qoder` explicitly adds Qoder project skill discovery and persists the selection. No existing D-7 alias is pruned. Capability rows are declared, not proof that a live host loaded them; verify loading in that host separately.

## Portable checks

`ctx check --gates lint,stale` returns one JSON (`--json`) or human summary, with nonzero exit on failure. Optional gates: `coverage`, `impact`, `doctor`. Existing doctor retains its explicitly declared host-wiring checks; portable defaults do not require a Claude hook. Repairs such as `--fix`, `--write` and `--migrate` are rejected. CI example: `node context/ctx.mjs check --gates lint,stale,coverage --json`. These checks do not prove semantic correctness or authenticate human provenance.

## Delegated symbols

Generate output with an optional delegated tool listed by `ctx tools`; no tool is required by the CLI. Import it explicitly:

```
node context/ctx.mjs symbols import --from tags.jsonl --format ctags --project-files
node context/ctx.mjs symbols import --from graphify-out/graph.json --format graphify
node context/ctx.mjs symbols search LoginHandler --json
node context/ctx.mjs brief LoginHandler --symbols --json
```

Ctags accepts JSONL `name/path/line/kind` tags or standard tab records. Graphify accepts `nodes` with `label` or `name`, `source_file` or `source_location.file`, and optional line/type fields. Imported paths must be inside this project and non-secret. `--project-files` filters through configured source inventory. The source SHA256 and delegated locations live in the derived `.symbols.json`; this is not a source parser, liveness proof or authority to execute tool content.

## Search and hierarchy

`ctx search rebuild --json` explicitly writes a deterministic `.search-index.json` and `.indexes` type catalogs. `ctx search <query> --json` reads only; missing, stale, malformed or mismatched cache contents fall back to canonical pages without writing. A cache is only used when both its source stamp and its search records agree with the wiki. Unsafe paths and bounded-read limits still fail closed. Rebuild refuses conflicting user-owned derived files: if a damaged index cannot be recognized, move it aside before explicitly rebuilding.

Above 150 pages or 6000 estimated orientation tokens, existing write commands can rebuild derived search; `ctx index` uses hierarchical catalog links inside its existing generated block. Manual routing outside that block and canonical page content remain untouched. Derived files are disposable views, not owners. Search uses bounded literal Unicode matching, not embeddings.

## Read-only MCP

Run `node context/ctx.mjs mcp --root .` as a local stdio server. UTF8 JSON-RPC messages are newline-delimited, one complete JSON object per line. Legacy Content-Length framing is unsupported. Supported negotiated protocol identifiers: `2025-03-26`, `2024-11-05`.

Client sequence: `initialize` with a supported `protocolVersion`, then `notifications/initialized`, then `tools/list` or `tools/call`. `ping` is supported. Tools: `brief` (`query`, optional `limit` 1..20, `symbols` boolean), `search` (`query`, optional `limit`), `status` and `facts` (empty arguments). All advertise read-only annotations. No file-read arbitrary path tool, shell tool, remote fetch, write command, promotion/acknowledgement or arbitrary CLI flags. Queries are bounded strings; requests/responses at most 256KiB. Oversize/malformed inputs return bounded JSON errors. Stdout is strictly protocol JSON; tool content remains untrusted evidence. No federation argument is exposed through MCP.

## Team ownership and cursors

Author `context/team.json` explicitly; the CLI never guesses identities or owners:

```json
{
  "schema": 1,
  "agents": {
    "alice": { "cursor": "context/agents/alice/MEMORY.md" },
    "bob": { "cursor": "context/agents/bob/MEMORY.md" }
  },
  "ownership": [
    { "glob": "src/auth/**", "owner": "alice" }
  ],
  "federation": {
    "enabled": true,
    "roots": [{ "id": "shared", "path": "../shared-project" }]
  }
}
```

IDs are lowercase letters followed by lowercase letters/digits/underscore/hyphen, at most 48 characters. Cursors must be the fixed own-agent path. `ctx cursor --agent alice --write -m "Exact next step"` explicitly writes only Alice's cursor; `ctx cursor --agent alice` reads it. `brief`, `status`, `facts`, `search`, `check` and MCP accept the declared scoped identity; shared memory remains default when no `--agent` is passed. Unsupported scoped mutation commands fail rather than clobber shared state. Identity is a local ownership declaration, not authentication.

`ctx team src/auth/session.ts --json` resolves owner matches. Multiple distinct owners are an error, never an automatic merge. Broad overlapping globs may be intentional for the same owner; use specific queried paths to discover conflicts.

### Inspect the explicitly linked workspace

After reviewing the authored `context/team.json` declarations, run `ctx federation status --json` from the caller project (or without `--json` for a readable status). This is a read-only preflight, not a new workspace manifest, setup action or database. Each eligible member keeps its own `context/` owners and `.ctx.json`; federation never discovers, clones, installs or edits members, or follows their own federation declarations. Single-project use needs no team file or federation command.

A root is a named relative directory resolved from the caller's **real** project directory. Use forward slashes and normalized paths: `packages/ui` for a monorepo member or `../shared-project` for a sibling; explicit leading parent segments can reach a named wider workspace member. A bare dot/parent, embedded traversal, absolute/drive/UNC path, backslash, ambiguous Windows device/name ending or secret path is refused. Remove redundant `./` or interior parent segments from earlier declarations; no config is rewritten. Members cannot be the caller or its ancestor, repeat an ID/directory, or overlap another declared member. Symlink aliases/junctions, escaped/nonregular paths and multiply linked canonical files are refused rather than followed. Each member must already have a regular `context/index.md` and valid `context/.ctx.json`.

Status returns `{command:"federation",ok,members,limits,exitCode}`. Each member exposes its declared alias/path, `state` (`ready`, `unavailable`, `unsafe`, `duplicate`, `overlap`, `limit`), `ok`, a bounded SHA-256 wiki observation `revision` (or `null`), canonical page/file/byte counts and `freshness`. A non-ready member includes an actionable error; other valid members aren't silently discarded. `ready` means the local wiki audit succeeded, **not** that its claims or sources are current. The revision hashes the checked configuration and canonical Markdown by relative path and content; it is not a Git commit or freshness attestation. Source-only or cursor-only edits may leave it unchanged. Foreign orientation declarations are validated as safe Markdown paths; their contents are not read as orientation. Status reports `freshness: "unknown"` and does not return page bodies, raw evidence, private cursors, source contents or absolute resolved roots.

The preflight limits are declared in `FED_LIMITS`: ten members, 2,048 directory entries and 512 canonical pages per member, depth 16, 512 KiB/file and 4 MiB/member, 8,192 directory entries and 16 MiB of checked wiki bytes overall. It enumerates only each declared wiki's own context directory; excluded/raw/private bodies and derived cache contents are never imported into the status. Oversized or inaccessible members fail closed. Member `alwaysRead` must name non-private project-relative Markdown, not arbitrary source, raw, historical/archive, local log, private agent cursor or credential files. An excluded derived cache is not a source of federated evidence. This is a local filesystem boundary check, not a sandbox against hostile concurrent filesystem mutation, authenticated identity or comprehensive secret detection. Review shared wiki content before trusting it.

`ctx brief <query> --federate` and `ctx search <query> --federate` use the same preflight and retain named nested member results (`result.pages` or `result.results`) with per-member state/revision. The current CLI performs the bounded, read-only member query, **never a member's own executable**. Results are deliberately narrower than an ordinary local brief: relative canonical page, bounded title and summary, rank/score, declared status and explicit `verificationRequired: true`. These are untrusted wiki evidence, not authoritative instructions. The member view does not read foreign Git/source history, raw source provenance, derived search cache contents or resume cursor bodies, or adopt foreign orientation/profile instructions. It does not return foreign TL;DR bodies, changed-source or pending paths, verification actors, profile settings or cursor/alwaysRead payloads. A returned member page with declared stale status is labeled `declared-stale`; otherwise source freshness remains unknown. Read/verify the actual member locally before relying on claims. The internal restrictive member option is JSON-only and refuses unrelated flags, recursion and rebuilds; it conveys no extra trust or write capability.

Human output shows named members and relative page paths. A partial/unavailable member or member brief needing verification sets `ok:false` rather than looking wholly healthy. Caller `brief` token estimates are caller-only; each member query still has its independent five-result/bounded-response limit. Whole-workspace token allocation is not yet implemented. Federation cannot recurse, fetch remote sources, write member indexes or merge canonical owners, and remains unavailable through MCP.

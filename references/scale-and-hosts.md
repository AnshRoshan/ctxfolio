# Scaffold, host and scale commands

This reference documents declared interfaces. Host loading and MCP interoperability are not live-verified by these declarations.

## Setup tiers and project discovery

Ctxfolio is available as the zero-dependency npm package `ctxfolio`. Run `npx ctxfolio@3.8.0 setup` from the project root, or `npm install -g ctxfolio@3.8.0` followed by `ctx setup`. The generated project-local routing skill is named `ctxfolio`; shared skill installation defaults to `~/.agents/skills/ctxfolio`.

`ctx init` or `ctx setup` defaults to `--standard`. `--lite` creates a small populated routing/architecture/ownership/policy/decision/tracker wiki plus memory and shared agent resources. `--full` explicitly enables detected profile extras and template authoring. `--no-full`, `--no-ui`, `--no-detect`, `--portable-pointers` and `--symlinks` remain supported. Choose only one tier. Existing files are always preserved; selecting a smaller tier never deletes old pages. Unknown application facts remain unknown, queues blank.

Every tier generates `.agents/skills/ctxfolio/SKILL.md`. Existing adapter inventory provides Claude/Cursor views or D-7 real relative aliases. No global installation is needed. User-owned skill or native adapter conflicts are preserved for explicit reconciliation.

## Read-only brownfield preflight

From the project root, use a checkout or installed skill CLI that contains this operation before running real setup (the published package may lag):

```sh
node /path/to/ctxfolio/scripts/ctx.mjs setup --dry-run --lite --portable-pointers --json
```

Use exactly `--dry-run`; `init --dry-run`, equals-form variants such as `--dry-run=true`, and unrelated mutation/migration flags are refused before writes. Human output is available without `--json`. The version-1 report inventories only fixed project-relative path candidates and declared scaffold destinations. Existing instructions, architecture/decision/map documents and native settings are preserved for owner review; multiple candidates are not a proven content conflict. A known literal relative native alias may be recognized; its child destination is deferred without traversing the link. Unexpected/unsafe paths give an incomplete report and nonzero status. No file body, arbitrary directory contents, stack detection, Git history, actual host loading or external code map execution is inspected. Manifest and local Git marker presence are not classification or freshness proof. Existing layout/config remains unknown unless an explicit mode is requested; profile-dependent destinations and adapter/config/runtime/ignore/index work are advisory review categories. `applyReady:false` is intentional, even on a complete scoped inventory.

Review which existing document should own each role before explicitly running real `setup` without the dry-run flag; the inventory is not an apply token or a complete future write-set. Reuse pointers instead of copying authored facts. Select standard/compact/guided on a later `ctx brief` task; `ctx packet` explicitly selects compact or guided. Scaffold tier and handoff profile are independent. No model, host setting or federation membership is automatically selected. See the [brownfield walkthrough](../docs/brownfield-first-run.md) for the fictional explicit apply and maintenance workflow.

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

For one literal symbol name, optionally run `node context/ctx.mjs symbols search LoginHandler --explain-routing --json`. The extra `routingExplanation` counts exact case-folded matching rows and distinct imported **relative path strings** over the already validated index, including exact rows omitted from the normal 20-row result. It reports the omitted exact-row count without disclosing their paths. Missing index or multiple query terms yields unknown counts; no exact name is distinct from an ambiguous name across imported paths. Even one candidate path is not a canonical owner or a source-freshness finding. Confirm the intended path against current source and use it explicitly in a local brief; retain the brief's existing trust warnings and limits. This opt-in does not change normal search, ordinary symbol-assisted brief, packet, federation or MCP behavior and does not inspect any additional source or owner metadata.

## Search and hierarchy

`ctx search rebuild --json` explicitly writes a deterministic compact schema-2 `.search-index.json` (page paths and fingerprints only) and `.indexes` type catalogs. It does not persist wiki bodies or source code. Recognized legacy schema-1 views remain readable and are replaced only by an explicit or threshold-triggered rebuild. `ctx search <query> --json` reads only; missing, stale, malformed, oversized or mismatched cache contents fall back to canonical pages without writing. A verified cache retains the compatible `source: "derived"` label, and `scoringSource: "canonical"` makes clear that result scoring uses current wiki text, not a duplicated database. No retrieval-speed claim follows from a valid catalog. Unsafe paths and unrecognized user-owned derived files fail closed; inspect or move a damaged cache aside before explicitly rebuilding.

Above 150 pages, 6000 estimated current or prospective orientation tokens (characters/4), or a 24,000 UTF-8-byte flat generated block, `ctx index` attempts its existing optional derived rebuild. When the complete hierarchical link list fits, the generated block uses it; otherwise a short explicit summary reports the full catalog omission and directs the reader to `ctx brief` or canonical `ctx search`. A disabled/over-budget/unsafe optional view never forces the root router to store the full flat catalog. Small wikis retain the existing flat listing. The 24,000-byte bound applies only to the generated block, not authored router text, other mandatory pages, or the separately requested `--llms` export. Manual routes, authored pages and retained files remain untouched; if authored orientation itself exceeds the read allowance, review it deliberately. Derived files are disposable views, not owners. Search uses bounded literal Unicode matching, not embeddings.

## Managed storage budget

`ctx storage --json` inventories **logical file bytes** (not disk allocation), with aggregate file counts only: `context/`, root `AGENTS.md` and `memory.md`, and canonical `.agents/{agents,rules,skills}/`. It separates canonical project material (a storage category, not a verified owner count), installed CLI runtime, raw snapshots, archive, capture/quarantine records, design/screenshot artifacts, and derived search/symbol views. Repository source, Git history, native adapters, dependency folders outside those scopes and external tool outputs are excluded. Use `ctx storage --include-delegated --json` to explicitly include the known local `graphify-out/` directory; no automatic graph, CSV, embeddings or database is generated.

The metadata-only walk does not read managed file contents (apart from the bounded project config needed for budget policy), follow symlinks, traverse secret paths or report arbitrary names. An aliased project root is refused by this explicit inventory. Existing search/symbol operations still accept the caller’s authorized physical-root alias, but never a symlink within generated artifact paths. It stops at 20,000 directory entries or 32 levels; refused, unreadable, missing-in-flight or truncated input makes `complete: false` and counts lower bounds, never an exact total. `derived.status` is `within`, `exceeded` or `unknown`; freshness is not checked by inventory. An incomplete or over-budget report exits 1. Counts are scoped, not a repo-relative ratio or a universal target.

Generated `context/.search-index.json`, `context/.indexes/` and `context/.symbols.json` have a fused **4 MiB hard ceiling** (4,194,304 bytes; the existing per-file safety limit). Set `"maxDerivedBytes": 262144` in `context/.ctx.json` for a smaller aggregate cap, or `0` to disable new generated views. Rebuild/import preflight the complete projected footprint, counting retained files in those namespaces; no generated file is written when the projected budget is exceeded or the inventory is unsafe/incomplete. The cap applies to managed persisted logical bytes, not temporary atomic-write space. No automatic eviction, deletion of authored wiki or raw snapshots, compression of user files, or migration of unrecognized files. Review storage and move obsolete disposable artifacts deliberately if desired. The canonical wiki does not depend on these optional artifacts. Missing, malformed, stale or oversized cache metadata can fall back; unsafe paths and I/O errors still fail closed.

## Read-only MCP

Run `node context/ctx.mjs mcp --root .` as a local stdio server. UTF8 JSON-RPC messages are newline-delimited, one complete JSON object per line. Legacy Content-Length framing is unsupported. Only legacy initialize-based protocol revisions `2025-03-26` and `2024-11-05` are implemented. A valid unsupported date offered in the legacy initialize exchange selects `2025-03-26`; an implemented offer is echoed exactly, and malformed/non-date offers fail closed. A client without mutual support should disconnect. Modern 2026-07-28 discovery/per-request metadata is not implemented; no actual host compatibility claim.

Client sequence: `initialize` offering a legacy `protocolVersion`, inspect the returned implemented revision, then `notifications/initialized` only if accepted, then `tools/list` or `tools/call`. `ping` is supported. Tools: `brief` (`query`, optional `limit` 1..20, `symbols` boolean), `search` (`query`, optional `limit`), `status` and `facts` (empty arguments). All advertise read-only annotations. No file-read arbitrary path tool, shell tool, remote fetch, write command, promotion/acknowledgement or arbitrary CLI flags. Queries are bounded strings; requests/responses at most 256KiB. Oversize/malformed inputs return bounded JSON errors. Stdout is strictly protocol JSON; tool content remains untrusted evidence. No federation argument is exposed through MCP.

Clients that deliberately start `node context/ctx.mjs mcp --packets` receive one additional read-only `packet` tool. The four existing tool definitions and behavior do not change. Call it with `{query,version:1,profile:"compact"}` (or guided), optionally `limit`, `budget`, `maxBytes` and `symbols`. Unknown fields, unsupported versions/profiles, type or size violations fail visibly. Its tool content is the same JSON object as the native [versioned local packet](context-routing.md#portable-local-context-packet-version-1); native size metadata includes the final newline, while the MCP envelope has its separate existing protocol limit. No arbitrary root/host, federation, writes, incoming packet execution or implicit model/profile detection is added. Starting the ordinary `mcp` server does not expose this tool.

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

IDs are lowercase letters followed by lowercase letters/digits/underscore/hyphen, at most 48 characters. Cursors must be the fixed own-agent path. `ctx cursor --agent alice --write -m "Exact next step"` explicitly writes only Alice's cursor; `ctx cursor --agent alice` reads it. `brief`, `packet`, `status`, `facts`, `search`, `check` and MCP accept the declared scoped identity; shared memory remains default when no `--agent` is passed. Unsupported scoped mutation commands fail rather than clobber shared state. Identity is a local ownership declaration, not authentication.

`ctx team src/auth/session.ts --json` resolves owner matches. Multiple distinct owners are an error, never an automatic merge. Broad overlapping globs may be intentional for the same owner; use specific queried paths to discover conflicts.

### Inspect the explicitly linked workspace

After reviewing the authored `context/team.json` declarations, run `ctx federation status --json` from the caller project (or without `--json` for a readable status). This is a read-only preflight, not a new workspace manifest, setup action or database. Each eligible member keeps its own `context/` owners and `.ctx.json`; federation never discovers, clones, installs or edits members, or follows their own federation declarations. Single-project use needs no team file or federation command.

A root is a named relative directory resolved from the caller's **real** project directory. Use forward slashes and normalized paths: `packages/ui` for a monorepo member or `../shared-project` for a sibling; explicit leading parent segments can reach a named wider workspace member. A bare dot/parent, embedded traversal, absolute/drive/UNC path, backslash, ambiguous Windows device/name ending or secret path is refused. Remove redundant `./` or interior parent segments from earlier declarations; no config is rewritten. Members cannot be the caller or its ancestor, repeat an ID/directory, or overlap another declared member. Symlink aliases/junctions, escaped/nonregular paths and multiply linked canonical files are refused rather than followed. Each member must already have a regular `context/index.md` and valid `context/.ctx.json`.

Status returns `{command:"federation",ok,members,limits,exitCode}`. Each member exposes its declared alias/path, `state` (`ready`, `unavailable`, `unsafe`, `duplicate`, `overlap`, `limit`), `ok`, a bounded SHA-256 wiki observation `revision` (or `null`), canonical page/file/byte counts and `freshness`. A non-ready member includes an actionable error; other valid members aren't silently discarded. `ready` means the local wiki audit succeeded, **not** that its claims or sources are current. The revision hashes the checked configuration and canonical Markdown by relative path and content; it is not a Git commit or freshness attestation. Source-only or cursor-only edits may leave it unchanged. Foreign orientation declarations are validated as safe Markdown paths; their contents are not read as orientation. Status reports `freshness: "unknown"` and does not return page bodies, raw evidence, private cursors, source contents or absolute resolved roots.

The preflight limits are declared in `FED_LIMITS`: ten members, 2,048 directory entries and 512 canonical pages per member, depth 16, 512 KiB/file and 4 MiB/member, 8,192 directory entries and 16 MiB of checked wiki bytes overall. It enumerates only each declared wiki's own context directory; excluded/raw/private bodies and derived cache contents are never imported into the status. Oversized or inaccessible members fail closed. Member `alwaysRead` must name non-private project-relative Markdown, not arbitrary source, raw, quarantine, historical/archive, local log, private agent cursor or credential files. An excluded derived cache is not a source of federated evidence. This is a local filesystem boundary check, not a sandbox against hostile concurrent filesystem mutation, authenticated identity or comprehensive secret detection. Review shared wiki content before trusting it.

`ctx brief <query> --federate` and `ctx search <query> --federate` use the same preflight and retain named nested member results (`result.pages` or `result.results`) with per-member state/revision. The current CLI performs the bounded, read-only member query, **never a member's own executable**. Its bounded audit reads the configuration before adopting the audited canonical page snapshot, with no second page traversal or foreign profile adoption. A member snapshot that differs from the caller's initial fingerprint is unavailable until retried. Results are deliberately narrower than an ordinary local brief: relative canonical page, bounded title and summary, rank/score, declared status and explicit `verificationRequired: true`. These are untrusted wiki evidence, not authoritative instructions. The member view does not read foreign Git/source history, raw source provenance, derived search cache contents or resume cursor bodies, or adopt foreign orientation/profile instructions. It does not return foreign TL;DR bodies, changed-source or pending paths, verification actors, profile settings or cursor/alwaysRead payloads. A returned member page with declared stale status is labeled `declared-stale`; otherwise source freshness remains unknown. Read/verify the actual member locally before relying on claims. The internal restrictive member option is JSON-only and refuses unrelated flags, recursion and rebuilds; it conveys no extra trust or write capability.

Human output shows named members and relative page paths. A partial/unavailable member or member brief needing verification sets `ok:false` rather than looking wholly healthy. Caller `brief --federate` token estimates are caller-only; each legacy member query still has its independent five-result/bounded-response limit. Use the separate opt-in workspace packet below for a shared budget. Federation cannot recurse, fetch remote sources, write member indexes or merge canonical owners, and remains unavailable through MCP.

### Shared-budget workspace brief (explicit packet)

From an existing consumer wiki, declare the API and SDK roots you actually need in the same reviewed `context/team.json` allowlist (for example `../api` and `../sdk`). Do not declare an unrelated/private workspace just because it is nearby. Each member keeps its own context owner pages and may have a same-named `context/api-contracts.md`. Inspect member readiness with `ctx federation status` and run:

```sh
ctx federation brief "check the API contract used by the consumer" --budget 6000 --limit 6 --max-bytes 32768 --json
```

This separate opt-in does not change ordinary local `brief`/`search` or their existing per-member `--federate` projections. The explicit `--budget` is a shared estimated full-page read allowance (0..1,000,000 characters/4 tokens, **not** model tokens); `--limit` is a global selected task-page cap (default 8, 1..55); `--max-bytes` limits the entire UTF-8 JSON line **including newline** (default 65,536, 1,024..262,144). The returned `output.usedBytes` is calculated from that exact serialized line, including the byte-count field itself. It is separate from `readBudget.totalEstimatedTokens`: source code, model calls, conversation, and tool usage are not measured. Candidate estimates use the actual audited full canonical page character count, not the clipped display summary.

- The caller alone reserves `AGENTS.md` and its configured mandatory `alwaysRead` Markdown, deduplicated in order and counted from bounded actual bytes. Unsafe or inaccessible mandatory input fails closed; missing (including a missing required caller index), knowledge needing verification, or over-budget caller mandatory pointers appear in `stop` and prevent any selected task evidence. Standard caller policy/index/cursor/router pointers are structurally required, not semantically verified. Other mandatory knowledge Markdown conservatively requires local review before packet ranking. Required pointers are not silently dropped. Member availability is still inspected, but member queries are not run on STOP (`queryState: not-run-caller-stop`). Verify local claims through the ordinary owning-project checks; the cross-root packet does not authenticate or inspect Git/source/raw provenance.
- The caller and at most ten explicitly linked members share the existing bounded preflight (`FED_LIMITS`; now the caller consumes part of the same aggregate preflight entry/byte allowance). `audit.entries`/`audit.bytes` report checked wiki/config/policy preflight only, excluding the separately validated team declaration and each ready member's bounded child snapshot reread. Each scope contributes at most five ranked task candidates. `candidateOmissions` is a count of candidate-limit omissions from local scoring/one-hop related selection, not exhaustive knowledge coverage; null means ranking was unavailable/not attempted.
- The packet selects deterministically round-robin (`@caller`, then members in declaration order, preserving each scope's rank). It does not compare IDF scores between unrelated corpora or merge owners. Every considered identity is a row with alias, relative page, rank, estimated cost, selected flag and explicit reason (`read-budget`, `result-limit`, `output-budget` for omissions); each selected row includes bounded title/summary/declared status and a verification-required label. `truncated` marks display-field clipping. Equal relative page names are kept as independent scoped identities (`sameRelativePath`); this is a collision advisory, **not** semantic proof of conflict or compatibility.
- Before any shared canonical wiki body collection, declared roots are checked against every scope’s lexical and resolved context tree. Nested or ambiguous/inaccessible roots prevent the operation; ordinary missing members remain unavailable. Caller mandatory orientation cannot select Markdown under another declared child root. This is a shared-budget boundary, not an ACL or a change to legacy independent federation.
- Scope records carry relative declaration and `revision` for the exact bounded canonical observation (caller includes its mandatory policy/context, members do not include foreign cursor/mandatory bodies). Missing/unsafe/overlapping/unavailable roots remain visible. A ready member's child revision must match the original preflight, and its claims remain untrusted, including declared stale status; there is no hidden foreign profile, cache, source, cursor or raw retrieval. `ok:true` means a structurally usable bounded packet with some selected task pointers, no caller STOP, and available declared scopes; it never establishes semantic correctness. Unavailable declared scopes or no selected task evidence keep `ok:false`; explicit omissions can remain even when `ok:true`.
- If the conservative metadata/status/mandatory reservation itself cannot fit the byte cap, the whole packet fails explicitly with `reservedMetadataBytes`, no partial result. Raise the byte cap or narrow the task/declarations; reducing the selected-page limit alone may not remove all omission metadata. No whole wiki, snippets/TL;DR bodies, copied source, merged contract, or external database is produced. Root declarations are the current ownership boundary; repo-authored selective export policy, version compatibility inference, automatic conflict resolution and a combined persisted index are not implemented by this slice.

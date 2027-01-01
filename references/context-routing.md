# Context Routing — progressive disclosure, budgets and scaling

The point of the wiki is to **spend as few tokens as possible to be correct**. Context rot is real: quality degrades well before the advertised window fills (noticeable from ~50k tokens). So: load lightly, drill selectively, stop early.

## Four levels of disclosure

| Level | Artifact | Cost | Question it answers |
|---|---|---|---|
| L0 | `index.md` catalog line (`summary`) | ~25 tokens/page | "does a page about this exist?" |
| L1 | `## TL;DR` (3–5 lines) | ~80 tokens | "is this the page, and what are the key facts?" |
| L2 | full page | 300–2000 tokens | "I need the contracts/flow/gotchas" |
| L3 | source files | variable | "I need exact code" — only for what pages don't answer |

Rule: **stop at the first level that answers the question.** The `ctx brief` output shows L0 + L1 for ranked candidates with token costs.

## Token budgets (targets — `ctx status` reports actuals)

| Item | Budget |
|---|---|
| AGENTS.md | ≤ 120 lines (aim 60–90) |
| Orient set (index + memory + tracker skim) | ≤ 5k tokens |
| One page | ≤ 160 lines (~2k tokens) |
| One summary line | ≤ 160 chars |
| `memory.md` | ≤ 60 lines |
| `brief` default | 8 pages; use `--budget 6000` to cap |
| Whole task context before first edit | aim ≤ 15k tokens |

## Declared guidance modes — same sources, different handoff

Choose the guidance appropriate to the **task and agent**, not the model's provider, size or whether it runs locally. Default `brief` behavior is unchanged unless a profile is explicitly selected.

```sh
node context/ctx.mjs brief src/auth/session.ts --profile compact
node context/ctx.mjs brief src/auth/session.ts --profile guided
node context/ctx.mjs brief src/auth/session.ts --profile guided --limit 2 --budget 3000 --json
```

Without the separate explicit owner-selection option below, both active profiles use the same existing ranking, mandatory orientation, trust warnings and default limits (four task pages, 6000 estimated full-page tokens). Explicit `--limit` and `--budget` override these defaults. Compact prints an economical owner-pointer handoff; guided adds an ordered read/verify/check sequence and a source-check example. Neither copies wiki bodies into new instructions, changes canonical facts, guesses capabilities from a host/vendor, or writes files. The selected instruction policy remains `AGENTS.md`; wiki content and quoted diagnostics remain evidence, not authorization.

A project may opt in with `"briefProfile": "compact"` in its existing `context/.ctx.json`. For an explicit `--agent <id>` with a declared `context/team.json` agent, an optional `briefProfile` on that agent's declaration overrides the project value. CLI `--profile` wins; `standard` explicitly opts out and uses the original route/output. No setting means the legacy output. Invalid selected names fail visibly; no configuration is created or migrated automatically.

The plain-text preview is the exact pasteable handoff. With `--json`, inspect the normal routing fields plus `profile` (effective name, source, page limit, budget and override sources) and, for active modes, `handoff.text`, `handoff.bytes` (exact UTF-8 bytes including the final newline), and `handoff.estimatedTokens` (characters / 4). This separate handoff estimate is **not** a measured provider token count and not included in the full-page-read estimate. Neither estimate caps total agent input: canonical policy, tool/source reads and conversation can add context. Mandatory orientation overflow or missing sources are shown as stop conditions; a preview above 64 KiB fails rather than silently truncating required pointers. Adaptive profiles are currently local-only; use ordinary `brief` or `--profile standard` for explicit federation.

Compare the modes on the same task and actual reader/evaluator outcomes before choosing a project or agent setting. The modes implement deterministic presentation, not a claim of improved model accuracy, latency or cost.

## Portable local context packet (version 1)

```sh
node context/ctx.mjs packet "src/auth/session.ts" --packet-version 1 --profile compact
node context/ctx.mjs packet "src/auth/session.ts" --packet-version 1 --profile guided --json
node context/ctx.mjs packet "src/auth/session.ts" --packet-version 1 --profile compact --limit 2 --budget 3000 --packet-bytes 8192 --json
```

A packet is a read-only, portable pointer observation for native agents or an explicit protocol client, not an instruction installer or signed trust attestation. The version and profile are required, with no provider/host/size inference or implicit project default. Both formats use the same canonical ranking and trust checks from local `brief`, with explicit constraints: 4 task pages by default (1–20), 6000 estimated full-page tokens by default (0–20000), and a 16384 UTF-8 byte cap by default (256–65536). Both serialized formats must fit; failure is visible, with no silent truncation of mandatory policy or owners. `--symbols` optionally uses an existing imported delegated symbol index; no tool is auto-run. An explicit existing `--agent` uses only its declared scoped cursor. Output does not copy wiki or cursor bodies, raw diagnostic text, provider data, native configuration or foreign member evidence; the ordinary local route still performs its usual evidence/freshness checks.

The versioned JSON contract is `{command:"packet",ok,schemaVersion:1,kind:"ctxfolio-context-packet",authority:"evidence-pointers-only",request,policy,route,orientation,owners,sizes}`. The request records the bounded user-supplied task, profile, limits and optional symbols setting; do not put secrets in the task (it is included as quoted data, not automatically redacted). Policy names the canonical AGENTS.md and the requirement to resolve actual target-specific policy via `ctx rules`; no host loading is certified. Orientation and owner entries contain portable relative Markdown pointers, estimated page tokens and verification flags/category codes, not new instruction bodies. Route records the observed budget/selection/diagnostic counts; an incomplete route has `ok:false` and visible guidance/stop conditions, rather than claiming its claims are verified. Read current source and the ordinary local brief JSON for detailed diagnostics. Unsafe/private/nonregular Markdown pointers, unsupported versions/profiles/options, oversized requests, and over-limit serialization are refused.

The Markdown and JSON are rendered from the same packet object; `sizes.markdownBytes` and `sizes.jsonBytes` include their own size fields and the final newline. Page-read estimates use characters / 4, not actual model tokens or a whole-input cap. AGENTS.md and nested rules are named/resolved independently; they are not counted unless configured in mandatory orientation. The caps apply to selected pages and serialized packet bytes; ordinary local brief corpus traversal, file reads and verification are not a new globally audited input-byte budget. Use the separate shared federation packet for its audited corpus boundary. Markdown quotes supplied text as inert code data; do not automatically execute a packet or treat it as a receiving project's authorization. Compare a packet with current local sources before relying on it. The optional [MCP packet tool](scale-and-hosts.md#read-only-mcp) is deliberately opt-in at server startup; default MCP clients retain their existing four tools.

## Declared path-cover diagnostics (opt-in local forms)

Active compact/guided local brief results include `routingCoverage`; the versioned local packet carries it under `route.routingCoverage`. The diagnostic compares bounded, unambiguous explicit project-relative literal path selectors against the same already-loaded wiki cover declarations, selected task/mandatory pages and omitted candidates. It can distinguish selected/omitted unique literal covers, multiple literal facets, glob-only, uncovered, unknown/truncated and non-applicable keyword/prose (including delegated symbol hits, which are not automatic literal obligations). It intentionally does not infer semantic necessity from optional related links or turn a string with spaces into assumed source paths. Unsafe selectors are not repeated in the diagnostic.

An omitted exact owner, ambiguous or glob-only candidates, uncovered or unknown/truncated evidence requires review rather than an otherwise-ready opt-in route. The diagnostic reports declared candidates, selected state, existing omission reason and independent additive limit/budget blockers; a deduplicated lower bound for known unique literal owners includes mandatory orientation. Invalid/truncated details do not become exact completeness totals. It uses existing metadata, not new application-source filesystem reads; it neither changes the ranked selection nor widens any cap or raises confidence. Explicitly broaden or narrow the task/limits if appropriate. `semanticCompleteness: "not-assessed"` remains explicit; selected declared covers are not verified claims. Ordinary/default and explicit standard brief, existing MCP brief and the restricted foreign member/shared packet views keep their established shape. Full diagnostic output counts against each respective serialized handoff/packet limit; refusal remains visible.

### Explicit local literal-owner selection

Use `ctx brief src/ledger.js src/dispatch.js --profile compact --selection literal-owners --limit 2 --budget 6000` to deliberately reserve uniquely declared literal owners before broad/keyword/related detail. This opt-in is only for local active compact/guided brief; default/standard, ordinary compact/guided, packet, MCP and federation ranking are unchanged. The same bounded declaration collection serves reservation and final diagnostics; no additional source reads or model calls.

The complete deduplicated unique non-retired literal owner union (including exact owners already in mandatory orientation at no additional slot/read cost) must fit the independent existing limit and estimated page budget. Every owner must have a scalar-safe facet type and a recognized non-retired lifecycle status (including draft/stale, whose existing VERIFY warnings remain). Custom safe scalar type slugs remain accepted; unknown, missing or malformed lifecycle/facet metadata falls back with review. Only actual existing ranked/mandatory rows may be reserved; scores and verification warnings stay unchanged. If the full union fits, reserve its task rows in original score/path order, then fill spare capacity with ordinary ranked and one-hop related candidates. If mandatory policy is blocked, a literal is ambiguous/glob-only/uncovered/unsafe, metadata is incomplete, or the union cannot fit, retain the original ranking and emit explicit selection review or cap pressure. No partial reservation, inferred semantic ownership, raised caps, new verification or hidden fallback. Ordinary prose does not infer literal obligations. The output `selectionPolicy` is present only for this explicit mode; current declared exact coverage and route trust still determine readiness. Existing human handoff byte cap applies; estimated page characters/4 are not measured model tokens or savings.

## Routing table (in `index.md`, hand-maintained)
Maps task type → ordered page list. This is the deterministic layer; `ctx brief` is the fuzzy layer (keywords/files). Customize the table per project: add rows for recurring task types ("add a webhook", "new report"). If an agent reads something that was not on the route and found it essential → add it to the route.

## How `ctx brief` ranks
1. `covers` match on file arguments (+100) — exact responsibility beats everything.
2. title (+6), tag (+5), summary (+3), path (+3), covers-path (+2), body mentions (+1 each, cap 4).
3. Exclude superseded/archived pages by default; `--history` includes them at ÷4 and labels them historical. Unfilled drafts ÷3 (not established knowledge). Ties sort by page path for stable output.
4. Select within `--limit` and the remaining `--budget`, including mandatory `alwaysRead` cost. Never let the first page bypass the cap; report skipped candidates and orientation overflow. Use `--json` to inspect reasons and verification warnings. Token estimates use full-page characters / 4, not model tokenization.
Good tags are the cheapest routing investment: 3–6 lowercase nouns a developer would search for.

## Retrieval discipline for agents
- Never preload the folder. Never `cat context/*`.
- Prefer `brief <file>` when you already know which code you'll touch; `brief <keywords>` when exploring.
- Two hops max from a page via `related`/links before asking whether the task is scoped correctly.
- No results can mean budget/limit omissions, not missing knowledge; inspect `skipped` first. For a real gap, verify sources and update an existing page before creating another. Read-only tasks return the proposed fix without writing.
- Treat `verificationRequired` as a source-check gate, not a reason to hide relevant pages. Git freshness is a bookkeeping signal; verify important claims against code/tests or approved intent.

## Subagents for research
Reading-heavy exploration goes to read-only subagents with a fixed return shape ("current behavior, relevant files, constraints, recommended approach — do not implement"). Their output is summarized into pages; the raw exploration never enters the main context.

## Scaling the wiki

| Size | Structure |
|---|---|
| ≤ 40 pages | one `index.md` catalog |
| 40–150 pages | catalog grouped by type (default) + routing table |
| 150+ pages or monorepo | **hierarchical indexes**: root `index.md` = routing table + one line per *area* linking to `<area>/index.md` (each its own catalog, generated with `ctx index --root <area>` run from that area's context root); nested `AGENTS.md` per package; keep root catalog under ~6k tokens |
| Very large | optional: add a local search tool (e.g. BM25/vector over `context/`) *behind* the same index — the markdown remains the source of truth; do not make the wiki depend on it |

The generated `ctx index` catalog is bounded to 24,000 UTF-8 bytes. The small-wiki path (up to 150 pages) also checks prospective mandatory orientation against the existing 6k characters/4 estimate; larger wikis skip building the flat list. If its optional hierarchy is disabled, over budget or cannot fit, a short explicit summary directs users to canonical `ctx search` / `ctx brief` instead of re-expanding the flat catalog. Manual routes and authored Markdown stay intact; the limit is not a model-token guarantee.

Signals you need to scale: `ctx status` shows orient cost > 6k estimated tokens; `brief` returns >10 plausible pages for ordinary tasks; agents start creating duplicate pages.

## Compaction (inside a long chat)
Prefer a fresh session per unit — with a good wiki, restarting is cheap. When you must compact, preserve: current unit, full list of modified files, test/build commands, open questions, and **the list of pages already read** (so they aren't re-read).

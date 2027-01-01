---
title: Page-Contract Integrity
type: feature
status: complete
summary: Make frontmatter parsing and covers matching fail closed instead of silently dropping data or crashing
tags: [frontmatter, glob, parsing, reliability]
covers: [scripts/ctx.mjs, tests/run.mjs]
related: [../build-plan.md, ../decisions.md, ./08-always-green-baseline.md]
updated: 2026-12-30
confidence: unverified
---

# Page-Contract Integrity

## TL;DR

- 2026-10-21 provenance review: legacy checkpoint `ef2b0df59c6a` (recorded 2026-10-21) is explicitly unverified; no declared verifier or validity interval is established. Historical completion dates/evidence/checks are retained, not reverified. Source: dated evidence/checklist below and ../testing.md#verification-evidence.

- Goal: every page contract either parses into exactly the values the author wrote or reports a named error; a `covers:` glob never crashes a command.
- Boundary: `parseFrontmatter`, `globToRegex`, and the `pages()` / `lint` / `brief` paths that consume them. No new frontmatter types, no route lint, no retrieval scoring.
- Measurable: a folded summary keeps its text; duplicate keys and `cover:` typos fail lint; `{*.ts,*.tsx}` compiles and matches; the full suite stays green.

## Why now

The 2026-10-21 audit found the checker is not fail-closed. `parseFrontmatter` stores `summary: >` as the literal `>`, so a valid block scalar loses its text. Duplicate keys silently keep the last value. A `cover:` typo is ignored, which disables staleness for that page. `globToRegex` builds `(?:*.ts|*.tsx)` for a brace glob with wildcards and throws `SyntaxError: Nothing to repeat`; because `lint`, `brief`, `impact` and `stale` compile covers, one page can take down the whole command. A green lint is not evidence if the page contract is being read wrong.

## What to build

1. Extend `parseFrontmatter` to support folded (`>`) and literal (`|`) block scalars, including the `-` chomping suffix, and normalize a `summary` to one line.
2. Return `errors` from `parseFrontmatter`. Report duplicate keys, nested mappings, tab indentation, top-level sequence items, and unparseable non-empty lines. Do not silently ignore them.
3. Add near-miss key detection in `lint` for `cover`/`covers`, `summery`/`summary`, `statuss`/`status`, `titel`/`title`, `updted`/`updated`, `tag`/`tags`, and `relateds`/`related` when the canonical key is absent.
4. Replace the brace branch in `globToRegex` with a recursive compiler that handles `*`, `?`, `**`, nested braces, and comma-separated alternatives. Escape every literal correctly.
5. Make glob compilation non-throwing for callers: return a never-matching regex carrying a `globError` description. `lint` reports that error for the page; `brief` adds it to the page's trust warnings; `stale` and `impact` simply do not match that glob.
6. Keep the existing dead-pointer warning: a covers glob that compiles but matches no tracked file stays a warning.
7. Add regression tests for folded and literal summaries, duplicate keys, a `cover:` typo, nested mappings, a brace glob with wildcards, and an invalid glob that must not crash.

## Explicitly NOT in this spec

- Do not validate `related:` targets or routing-table code spans. That is Feature 34.
- Do not change retrieval scoring, IDF, CJK tokenization or `status: complete` discounts. That is Feature 17.
- Do not make writes atomic or add locking. That is Feature 31.
- Do not change the page schema, required fields, or the `status` enum.
- Do not add a YAML dependency; D-01 keeps the CLI zero-dependency.

## Clarifications

- "Fail closed" means an unreadable contract is named and does not silently become empty data or a false match. It does not mean every malformed page aborts every command.
- A block scalar is supported for string fields. Arrays stay inline or block-list only. Leading indentation tabs are rejected before block/list parsing; tabs inside already-indented content are ordinary text.
- `globError` is an internal marker, not a page field. It is reported through lint and brief, never written to a page.
- Feature 30 starts before Feature 08 in the Wave 0 order recorded by F-01; it needs no macOS runner.

## Value sources

| Value | Comes from |
|---|---|
| `summary: >` becomes `>` | `parseFrontmatter` source, 2026-10-21; direct read |
| `{*.ts,*.tsx}` throws `Nothing to repeat` | `node -e` against `globToRegex`, 2026-10-21 |
| 101 passed / 0 failed / 0 skipped baseline | `node tests/run.mjs` on Windows, 2026-10-21 (before Feature 30) |
| 106 passed / 0 failed / 0 skipped | `node tests/run.mjs` on Windows, 2026-10-21 (after Feature 30) |
| 22 pages, 0 errors / 0 warnings | `node context/ctx.mjs lint --strict`, 2026-10-21 (after updating + stamping owners) |
| Nine pages cite unreachable `080a7adb7826` | `rg -l "^verified_at: 080a7adb7826" context`, 2026-10-21 |

## Verification checklist

- [x] A page with `summary: >` and two indented lines yields the joined sentence, not `>`
- [x] A page with a literal `summary: |` keeps both lines, and the index catalog joins them on one line
- [x] Duplicate frontmatter keys fail lint with the key name
- [x] A `cover:` typo fails lint and names `covers`
- [x] Nested mappings and tab indentation fail lint
- [x] `{*.ts,*.tsx}` compiles and does not throw; brace alternatives route a covered file
- [x] A malformed glob is reported by lint and does not crash `brief`, `impact` or `stale`
- [x] `node tests/run.mjs` passes with the new cases and 0 failures (106 passed)
- [x] `node context/ctx.mjs lint --strict`, `stale --strict` and `doctor` are green (22 pages 0/0; 13/13 checks)
- [x] `../progress-tracker.md`, `../../memory.md`, `../log.md` and `../index.md` reflect the unit

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (30): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26 scope check: the [derived-search correction](27-derived-search-index.md) changes cache selection and diagnostics only, not this page’s contract. No new semantic verification claimed.

- 2026-12-27 scoped source review: Frontmatter parsing, glob compilation and ordinary local malformed-cover diagnostics remain unchanged. Restricted foreign metadata does not project raw warning internals and always requires verification; it does not promote malformed claims. Historical confidence and verification records are unchanged.

- 2026-12-27 packet/workspace scoped source review: Frontmatter/glob contract parsing unchanged. contextPage accepts the actual audited relative identifier in snapshot-only mode. Local diagnostic pointer output and explicit unverified-mandatory STOP do not promote malformed claims; shared projected evidence always requires local verification. Historical confidence and verification records remain unchanged.

- 2026-12-27 packet-boundary scoped source review: Frontmatter parser, glob compiler, malformed keys and glob errors remain unchanged. Alias/scope and implicit cursor path checks occur before snapshot body parsing; no YAML schema or scoring change. Historical confidence and verification records remain unchanged.

- 2026-12-27 legacy negotiation scoped source review: JSON-RPC date validation lives outside page frontmatter/glob parsing. The page schema, `covers` compiler, duplicate/invalid contract diagnostics and `lint`/`brief` handling are unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 literal-owner selection scoped review: Frontmatter parser and glob engine are unchanged. The new policy consumes a scalar-safe projected type and recognized lifecycle only for explicit eligibility; malformed/unknown metadata falls back with review without coercion. The existing diagnostic serialization and lint parser contract stay intact. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Owner suggestions use path metadata only; do not parse Markdown/frontmatter or validate decisions against contents. Page schema, glob compiler, covers/related and malformed contract handling remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Existing parser/glob and generated marker replacement scope remain; no new repair claim for malformed marker layouts. The bounded generated block leaves authored surrounding routes intact in the valid-layout contract. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

Help exits before configuration and page inspection; it neither parses frontmatter nor attests lint. Ordinary parser, glob validation, pages, lint and brief implementations remain unchanged; malformed help is a structural error path. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Only existing validated imported rows are reordered for native search. Ordinary frontmatter/glob parsing, page loading, lint/brief owner matching and diagnostics remain unchanged. A symbol match is not a verified page claim. Scoped ADR list review: Existing canonical page/frontmatter parsing and ADR lifecycle predicates unchanged; list adds bounded projection and count, not new frontmatter/glob validation or lint/claim acceptance. InventoryComplete remains null; projected rows are not exhaustive wiki scan.

The decision reporter reuses `pages()` and the original ADR heading parser. Frontmatter syntax, glob matching and lint metadata checks have not been loosened.

No frontmatter or glob parser behavior is changed. Distinct imported path strings are deliberately not interpreted as canonical owner declarations.

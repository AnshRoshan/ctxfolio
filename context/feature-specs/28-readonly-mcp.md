---
title: Read-only MCP stdio
type: feature
status: complete
summary: Expose bounded context queries over standard initialized JSON-RPC stdio
updated: 2026-12-30
covers: [scripts/ctx.mjs, tests/features22-29.mjs, tests/trust-interop.mjs, tests/context-packet.mjs]
---

# Read-only MCP stdio

## TL;DR

- Goal: Expose bounded context queries over standard initialized JSON-RPC stdio.
- Boundary: Add ctx mcp with legacy initialize-based newline-delimited UTF8 JSON-RPC, initialize version negotiation, notifications/initialized, ping, tools/list and tools/call.

## What to build

Add ctx mcp with legacy initialize-based newline-delimited UTF8 JSON-RPC, initialize version negotiation, notifications/initialized, ping, tools/list and tools/call. By default advertise read-only brief/status/facts/search; explicit --packets enables the local packet tool documented below. Strictly validate arguments, preflight non-secret project paths and symlinks, bound request/response payloads and execution. No arbitrary commands, shell, remote fetch or writes. stdout contains JSON lines only; Content-Length legacy framing is intentionally unsupported.

## Explicitly NOT in this spec

No network, dependency additions, hidden writes or canonical repository edits.

## Clarifications

The original completed implementation evidence below remains historical; the transport refinement is a separate reviewed change. Existing user-owned files remain preserved; host/runtime capabilities are declarations unless explicitly functionally tested, not live discovery proof.

## Value sources

| Value | Source |
|---|---|
| Supported versions | Explicit protocol identifiers 2025-03-26 and 2024-11-05; not live host verified |
| Tool payloads | Existing readonly CLI APIs and derived search API |
| Limits | 256KiB RPC messages in both directions, bounded tool subprocess timeout |

Legacy negotiation returns an exact implemented offer unchanged or the newest implemented revision for another valid date offer; malformed dates fail closed. The client must accept the returned revision before acknowledgment. No modern discovery/per-request lifecycle or live host support is implied. Successful version negotiation must precede the initialized notification. A new negotiation resets readiness, and its response must fit the payload bound before tools can become available. Bounded transport errors preserve correlation identifiers when they fit; when they do not, the identifier is null. This does not add a new tool, host, or write permission. The brief tool explicitly uses the established standard route/response, independent of opt-in local CLI presentation preferences.

## Verification checklist

- [x] Initialize/list/search functional exchange over JSON-only newline stdout tested (not live host discovery proof)
- [x] Arbitrary tools/write args/malformed requests return bounded errors without files
- [x] Synthetic copied-CLI fixtures cover negotiation sequencing, bidirectional payload bounds, host declaration portability, excluded raw evidence and project path isolation (see [testing](../testing.md#verification-evidence)).
- [x] Parent consolidated local functional tests and review/fixes


## Local completion evidence

- 2026-10-21: Implemented capability and functional acceptance passed the final integrated local checks; commands and actual results are owned by [testing](../testing.md#verification-evidence), including `node tests/run.mjs` and `node tests/features22-29.mjs`. Syntax, copied-CLI parity, truth/baseline/version, strict lint/stale and doctor checks passed in that recorded run.
- This is local completion, not actual remote batch CI success, live native-host discovery or authenticated external identity proof. The common [publication gate](../progress-tracker.md#local-completion-and-publication-gate) remains pending.

- 2026-10-21: Portable facts source attribution was corrected and checked across source/project CLI; this unit's substantive scoped contracts are unchanged. This records a narrow bookkeeping review, not new semantic verification.

- 2026-10-21 publication checkpoint (28): ctxfolio metadata/versions updated; scoped behavior unchanged. Not semantic verification.

- 2026-12-26: The existing read-only search tool inherits [canonical fallback](27-derived-search-index.md). Its stdio test verifies a truncated local cache still returns the owning page, without modifying cache bytes or modification time.

## Explicit portable packet adapter (issue #19)

A server explicitly started with `--packets` adds the version-1 local pointer packet tool (including its explicit local declared-cover review diagnostic), with the same strict request/size validation and JSON envelope as native `ctx packet`; default MCP lists/schemas/ordinary brief responses remain unchanged. The [portable packet contract](../../references/context-routing.md#portable-local-context-packet-version-1) owns request/output and size semantics. No foreign member bodies, arbitrary root, host configuration, write, incoming packet execution or live-host/model compatibility claim. Copied-CLI/MCP roundtrip and failure cases live in `tests/context-packet.mjs`.

- 2026-12-27 packet/workspace scoped source review: Default server preserves all four original tool definitions, standard brief behavior, negotiation and bounded response contract. Explicit --packets adds one versioned local-only tool; exact decoded roundtrip, typed request validation, independent RPC and native format byte caps. No shared-workspace federation tool or native host installation. Historical confidence and verification records remain unchanged.

- 2026-12-27 local packet trust-boundary review: `packetPreflight` validates the default or declared scoped cursor even when omitted from orientation before the implicit resume-cursor read. Missing cursor remains advisory; linked cursor is refused by local packet/opt-in MCP. Transport success is distinct from decoded `packet.ok` and `route.ready`; legacy standard brief remains unchanged.

- 2026-12-27 legacy negotiation follow-up: the focused synthetic `node tests/trust-interop.mjs` run passed 9/9 (0 failed, 0 skipped). Exact before/after parsed replies and tool catalogs matched for both implemented revisions with ordinary and explicit packet-enabled stdio; newer legacy date offers selected 2025-03-26, and malformed/oversized negotiation remained locked. This is scoped local fixture evidence, not live-client certification, broader suite, or hosted CI.

- 2026-12-27 literal-owner selection scoped review: The explicit selection flag is rejected outside local brief; neither default MCP brief nor opt-in packet receives the private switch. Tool schemas, negotiation, message bounds, transport versus route readiness and packet payloads are unchanged. Historical confidence and verification records are unchanged.

- 2026-12-27 brownfield preflight scoped source review: Read-only setup inventory is a native CLI branch, not an MCP tool and not automatic server loading. Existing default/opt-in catalog, transport negotiation, local read guard and packet/standard brief behavior remain unchanged. Historical confidence and verification records remain unchanged.

- 2026-12-27 integrated bounded-router scoped review: Index refresh is an existing explicit write, not a new MCP tool or permitted query-side rebuild. Search, packet and legacy brief query boundaries remain unchanged by this optimization. Historical confidence and verification records remain unchanged.

## Scoped command-entry, explicit-symbol search and ADR-list reviews (2026-12-30)

MCP help returns human usage and exits before stdio server initialization; JSON-only stdout remains the contract of actual MCP sessions, not usage. Default/optional tool definitions, negotiation, argument/local-read bounds and subprocess paths remain unchanged. Historical verification/confidence records are unchanged. Scoped explicit-symbol search review: Ranked native `symbols search` is not an MCP tool or new field in ordinary brief/packet payloads. The old briefData symbolQuery and negotiation, guards, schemas and transport remain unchanged; synthetic parity does not certify a live host. Scoped ADR list review: Native ADR list is not an MCP tool or a packet/brief payload field. Existing tool catalog, negotiation, guards and local RPC paths unchanged; metadata and diagnostic count establish neither decision authority nor live-host verification.

The new projection is CLI-only. MCP discovery, tool allowlists and authorization paths are unchanged; no decision-check or mutation tool was added.

The explicit local flag is not exposed through MCP. Tool declarations, argument validation and ordinary brief/packet output stay unchanged.

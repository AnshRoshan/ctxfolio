# Portable CLI compiler pilot (P1)

This is a developer-only design proof for issue [#24](https://github.com/AnshRoshan/ctxfolio/issues/24), not a new installed command or an independent compiler for the whole CLI. It relies on the reviewed legacy portions of `scripts/ctx.mjs`. The existing self-contained source, `context/ctx.mjs` mirror, npm/package and skill installation contracts remain unchanged. Shared runtime migration is a separate later step.

## Run the proof offline

```sh
node dev/portable-compiler/compile.mjs --check
node dev/portable-compiler/test.mjs
```

`--check` emits a deterministic JSON digest and segment map. `--emit` produces the assembled portable CLI bytes on stdout only, with no repository write:

```sh
node dev/portable-compiler/compile.mjs --emit | node --input-type=module --check
```

Use a temporary output location when retaining these bytes. Do not replace either actual CLI artifact using this pilot; they remain maintained by the current reviewed source/mirror workflow. An absent canonical substrate or mirror is an explicit blocker. No tool installation, runtime dependency, network lookup, dynamic import of source fragments, or automatic source rewrite is performed. The developer directory is outside the package and skill shipping allowlists.

## Assembly and ownership

The [ordered manifest](../dev/portable-compiler/manifest.json) pins the full artifact size and SHA-256, all segment byte offsets/lengths and hashes, and existing owner-page pointers. The two inert `.inc` fragments contain the MCP schema/argument contract and MCP read-only transport implementation, copied exactly from the approved source (9,917 UTF-8 bytes at the pinned snapshot). The unextracted prefix and suffix are read from the canonical CLI instead of introducing a second full source tree. Assembly concatenates verified bytes; it never executes or rewrites fragments. `--check` reports deterministic byte and line ranges for each segment and the existing owner pointers, and refuses mismatch with the entire source and mirror. Those ownership pointers are review input, **not** proof of semantic coverage or a reason to suppress the existing broad stale check.

All inputs are bounded, regular checkout-relative files with UTF-8 LF text and a final newline. Repository attributes preserve exact line endings across checkout platforms. Manifest entries must cover the artifact in order with no gaps, overlaps, duplicate IDs or duplicate fragment paths. Unrecognized fragment-directory entries, deleted/changed input, malformed/duplicate JSON keys, missing/invalid owner paths, aliased files and any canonical/mirror drift fail closed. The strict source hash is intentional: a legitimate change requires an explicit reviewed manifest/fragment refresh; it is not silently accepted as a new baseline. Hashes identify reviewed bytes, not signer authenticity. The pilot assumes a trusted checkout and normal local filesystem; it is not a sandbox against malicious same-user modification of the compiler or concurrent hostile filesystem changes.

## Qualification and next step

The targeted harness rebuilds in different working directories and environments, compares reports and emitted bytes to the actual source/mirror, syntax-checks the result and drives both existing CLI entrypoints with `--version`. It exercises altered canonical/mirror/fragment bytes, missing and extra files, reordered/duplicated segments and sources, invalid/missing/duplicate owners, duplicate JSON keys, CRLF/invalid input and a native file-link refusal where supported. Synthetic fixture snapshots assert no compiler writes. Build and fixture inputs share the existing logical file-byte definition, not physical disk allocations or a memory/server performance claim.

After pilot acceptance, the proposed CI step is `node dev/portable-compiler/test.mjs` and `node dev/portable-compiler/compile.mjs --check` in each existing Node 22/24 OS matrix job. Do not activate it as a permanent contract until the pilot's source-review and platform evidence are accepted; the current workflow and stale/ownership behavior remain unchanged. The first full compiler milestone must independently regenerate the artifact with the existing runtime/mirror removed, using explicit source modules and reviewed dependencies rather than these legacy substrate offsets. Shared helpers must still identify every transitive affected owner, and unknown/missing mappings must fail closed. Only then may owner covers become granular through reviewed claims and negative stale tests. Archive/source data, installed runtime behavior, version tracks, release and Git-owned knowledge are not migrated by this pilot.

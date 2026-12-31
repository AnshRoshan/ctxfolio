# Shared runtime: source-pack identity baseline

Related to [#23](https://github.com/AnshRoshan/ctxfolio/issues/23) and [#24](https://github.com/AnshRoshan/ctxfolio/issues/24). This is a measurement of three dated source snapshots and proposed design, not a measurement of the later runtime or a shipped shared-runtime mode or migration procedure. The self-contained project copy remains the existing default.

## The source manifest must identify more than a version

The existing [installer](../INSTALL.md) records the skill name, version, install time, shipped paths and a checksum of `SKILL.md` only. Two distinct reviewed source trees can have the same version, file list and skill checksum. These checkpoints all declare CLI 2.8.0:

| Source commit | SHIP files | Runtime bytes | SHIP logical bytes |
| --- | ---: | ---: | ---: |
| `b79315bf85b3af975e83b60a24c4d0c988be3a65` | 70 | 295,042 | 510,859 |
| `b0745c1231ca59247849239ddd8f317bae9e987a` | 70 | 332,078 | 559,844 |
| `14cb96733bf4cf9ee623719b23976fb3a42adbf1` | 70 | 351,121 | 585,443 |

Measured on 2026-12-30 on Linux. Enumerate tracked regular blobs under `SKILL.md`, `assets/`, `references/` and `scripts/` with `git ls-tree -r -z`, read each blob by its object ID, sum its exact bytes and hash the runtime bytes separately. These are the SHIP roots of the reviewed installer at the recorded source checkpoints. The first two checkpoints have identical path sets and identical `SKILL.md` SHA-256 `c3f75c57bdc6d6623d962060d4088aedf7084216c50f6d645e33a66897d08bcd`. Their runtime SHA-256 values differ (`f615185593b73a57275d5e77439c37b1b9079b62ab951d1bb4299a554dcd5183`, `54309ffc442e1219de90e2b4ba511f4013298a4347db0e6709a6537f2f53c7d3`), as do three tracked reference files.

At the `14cb96733bf4cf9ee623719b23976fb3a42adbf1` checkpoint, the exact source entrypoint's `install --dry-run` against a nonexistent disposable destination listed those same 70 paths; every source worktree file matched its tracked bytes and the destination remained absent. That recorded payload splits into one runtime (351,121 bytes; SHA-256 `9413b79d4aac3a752349c46a173dcf99551cb60ead694bb2b849eefeff5c078e`), 48 assets (61,607), 20 references (153,253) and `SKILL.md` (19,462). The sum excludes generated install metadata, backups, package archives, caches and all project-local knowledge. It does not measure physical disk use, Git history or footprint of an installed shared mode. The previous two checkpoints are inspected source blobs, not executed installs.

## Offline assembly mechanism experiment

An offline experiment on the fixed `14cb96733bf4cf9ee623719b23976fb3a42adbf1` checkpoint extracted the existing 351,121 bytes into five temporary file fragments: shebang (20 bytes), help introduction (305), help catalog (3,269), help footer (302) and opaque executable residual (347,225). Two file-input directories, with different creation orders and time zones, independently assembled the same exact output using an ordered, size/hash-pinned manifest, without consulting the source or mirror in the assembler. Both outputs matched the original tracked source and mirror afterward, passed Node 24.24.0 syntax checking and left the input snapshots and checkout unchanged. Seven deliberately malformed synthetic inputs (missing, extra, changed, duplicate key, duplicate fragment, reordered, and changed fragment with changed manifest digest) were rejected without emitting an artifact.

This checks byte assembly and manifest rejection, **not** independent source authorship, granular ownership, a portable compiler, a new installed runtime or a supported-platform build. The extracted residual was never tracked and no third full artifact was committed. The old draft compiler's historical MCP fragments are not valid exact slices of this checkpoint; a future implementation must establish a current source layout and source/output ownership rather than re-pin old bytes.

## Proposed first slice and migration gates

1. After #24's independently maintained source/assembly proof, design an explicit **read-only** local runtime compatibility report before any installation or launcher change. Compare a user-selected reviewed source pack with its expected version and whole-pack identity, based on a deterministic manifest of relative file names, sizes and content digests. Equal labels or the legacy skill checksum must not imply equivalent packs. A digest identifies expected bytes, not publisher authenticity; no automatic network lookup, provisioning or migration.
2. Keep the self-contained default and existing setup/init behavior until an explicit, reviewed and reversible conversion is available. Existing external setup backs up and replaces a differing project `context/ctx.mjs`; Doctor verifies presence and declared setup version, not pack identity. A future lightweight mode must deliberately retain that lifecycle and preserve user-owned content, rather than silently refreshing a launcher from a different source.
3. Before any mode is accepted, verify the same selected build through project entrypoints, native hooks, portable checks, MCP requests and bounded federation child calls. Test relocation, missing/stale/changed pack, explicit offline restoration, upgrade/rollback and supported OS/Node versions. Never infer a trusted executable from another repository. Keep existing review and install gates unchanged.
4. Measure actual logical totals for 1, 10 and 100 fictional projects: count runtime/launcher/pin, knowledge and derived files per project, the full shared pack and manifest, any simultaneous trusted install, retained versions/backups and caches separately. Compare against the existing self-contained default with matching fixture bytes. These are required measurements, not predictions of disk, token or cost savings.

This baseline implements no report, launcher, migration, new mode or release; #23 and #24 remain open.

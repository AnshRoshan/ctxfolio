# Design: Ctxfolio open-canvas studio

## Current direction

Git-native project context, compiled for agents. The design uses a pure-black
default canvas, Geist type, and clear cyan / mint / violet materials. The
decorative geometry is deliberately frameless: the original native WebGL
forms sit on the page, not inside a simulated screen or colored card. The
functional workbench remains a readable instrument. The landing page is
shorter; dense technical reading remains available in expandable chapters
with the original fragment IDs and static text.

The [design contract](design-system/CONTRACT.md) records the effective palette,
layout, interaction and content requirements. The site does not claim
measured model quality or token savings. The original synthetic compilation,
legacy CLI and Stop-hook examples, ledger and cost assumptions remain visibly
qualified.

## Original local geometry

`src/lib/studio.ts` builds the three original models from rounded boxes, rings,
beads and linked parts, uploads position/normal buffers and renders them
with a compact procedural WebGL shader. No remote renderer, asset, model or
graphics-engine dependency is introduced. The source/wikilink/session folio,
inspection lens and multi-agent model are conceptual sculptures.

`src/art/scene-{hero,route,team}.webp` are actual transparent renderer-derived
stills. The refined hero was captured from native mesh pixels; the supporting
scenes retain the first successful native mesh views, cropped/reframed to
fit the open canvas. A no-WebGL or reduced-motion browser shows these stills
with the same textual labels. The older original Blender folio and its
scripts are retained for the repository README and historical artwork.

The 3D loop uses intersection and visibility gates, a native pause control
and a pointer-driven angle. It stops and uses the still when reduced motion
or context loss prevents native animation. The user can still operate the
interactive document, cost, ledger and hook controls without 3D.

## Layout and source boundaries

The exact user-reviewed open-canvas preview changes the website document,
styles, typefaces, initial theme selection, three original assets and the
studio mount. The runtime CLI, installation declarations, package versions,
locked dependencies, canonical links and existing deployment workflow are
unchanged. The unused legacy badge-fetch helper is not invoked by this
website; release and evidence links are static and user-directed.

## Verification

The owner-reviewed private open-canvas single-file build used the existing
web lockfile and Vite. Its HTML digest was
`92914d866c5a8d8c64d1222f65c5779680f1a7c2ce8ff72be7d80235adaa1cc9`.
Desktop (1440), mobile (390) and narrow mobile (320) screenshots showed
the artwork on continuous black, without stage borders, backgrounds, box
shadows or decorative grid/header nodes. No page overflow, dead fragments,
browser exception or external HTTP request was observed in that local
check. Workbench phase and CLI switch checks passed.

The preceding local native renderer check showed all three actual WebGL
canvases, changed hero pixels across frames, and identical paused hero
pixels. The refined hero was rendered separately. The open-canvas version
preserves the exact studio source and JavaScript bundle; only layout and
HTML changed in the frameless revision. The two supporting stills use the
first valid native frames, not a fabricated screenshot of a later camera
view. Any further exact-tree evidence is recorded with the review.

## Prior design record

The October 24, 2026 editorial release used Cormorant, warm paper and
vermilion. Its historical local and published verification remains in
[testing](../context/testing.md#verification-evidence). December 27, 2026's
linked-folio update introduced original Blender art and optional CSS depth.
Those are earlier checkpoints, not evidence that the new design is
already published. The new website uses actual native WebGL and retains a
static offline fallback.

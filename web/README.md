# web/ — the Ctxfolio site

The public site for [Ctxfolio](https://github.com/AnshRoshan/ctxfolio) is a
static HTML document with React islands. Vite emits one self-contained
`dist/index.html`.

Live: <https://anshroshan.github.io/ctxfolio/>

## Local commands

```bash
npm ci
npm run dev
npm run build
npm run preview
npx tsc --noEmit
node tests/depth-check.mjs
```

Use Node 22 or 24 and the checked-in lockfile. A browser is not required to
read the single-file HTML offline, although interactive islands require
JavaScript.

## How the site is organized

- The 3D sculptures are original procedural geometry on a continuous black
  canvas, with no surrounding stage frames or decorative cards. The
  conceptual source/wiki/agent illustrations are not measured results.
- The workbench, CLI, cost plot, ledger and Stop-hook examples are real
  browser controls with clearly identified synthetic or historical sample
  data. Their readable static HTML fallbacks are kept.
- The technical guide groups the original deep reading into native
  expandable chapters; its original fragments remain addressable.
- Both light and dark themes remain available, with an explicit system
  option. First visit defaults to dark. `pcs-theme` preserves a choice,
  including an explicit system choice.
- The CLI remains zero-dependency; the site's existing React/Vite
  dependencies are a separate concern. No remote graphics engine or model
  call is needed.

| To change | Edit |
|---|---|
| Product copy, guide chapters and static fallbacks | `index.html` |
| Synthetic interactive content | `src/data/transcripts.ts`, `src/data/page.ts`, `src/islands/` |
| Palette, typography, spacing and frameless layout | `src/index.css` |
| Procedural 3D geometry, lighting, playback and context fallback | `src/lib/studio.ts` |
| Original native-render stills | `src/art/scene-{hero,route,team}.webp` |
| Theme and contrast tokens | `src/lib/theme.ts`, `src/index.css` |
| Pointer-depth preference handling | `src/lib/depth.ts` |
| Interaction mount and fragment chapter handling | `src/App.tsx` |

The original linked-folio Blender poster `src/art/folio.webp` and its
`scripts/render-folio.py` / `scripts/prepare-folio.py` sources remain for
the repository README. The native WebGL scenes have no external asset
dependency; their stills are captured from actual scene pixels and do not
need Blender or a graphics runtime at page load.

## Verification

With a local built preview on port 4173 and a local Chromium CDP listener
on port 9228:

```bash
node tests/browser-check.mjs http://127.0.0.1:4173 9228
node tests/studio-check.mjs http://127.0.0.1:4173 9228
```

Launch the browser in a separate disposable profile, with WebGL available
for native proof. Set `CTX_REQUIRE_WEBGL=1` for the studio test to require
native pixels instead of accepting the still fallback. No external websites
or model services are needed. The [design record](DESIGN.md) distinguishes
native render checks, user-reviewed stills and published deployment evidence.

## Deployment

The existing `.github/workflows/pages.yml` builds the site from the lockfile
on a main push touching `web/**`. It deploys the generated Pages artifact.
A branch, local build or pull request is not a deployment. The Vite
single-file plugin inlines the CSS, JavaScript, local font faces and local
art; verify the actual output before publication. No workflow, hosting
settings or release versions are changed by the design itself.

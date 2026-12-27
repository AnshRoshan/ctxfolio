# web/ — the Ctxfolio site

The public site for
[Ctxfolio](https://github.com/AnshRoshan/ctxfolio).
Vite plus React. The build emits one self-contained `index.html`.

Live: <https://anshroshan.github.io/ctxfolio/>

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/index.html, one file
npm run preview  # serve the built file
```

## Rules this site keeps

1. **It reads with JavaScript disabled.** The original Blender artwork is a locally bundled WebP; every word of copy is static HTML in
   `index.html`. React mounts islands into placeholders that already hold a
   readable fallback. A blank canvas is a bug.
2. **It respects `prefers-reduced-motion`.** All animation stops. The canvas
   runs no animation frame loop at all in that mode.
3. **It pauses off-screen.** The canvas loop is gated by `IntersectionObserver`.
4. **Semantic color.** Vermilion highlights attention in the UI. Cyan, violet, and mint distinguish source, compiled wiki, and next session in the original illustration. The dark page canvas is pure black.
5. **Every number is real.** Release, test count, dependency count, doctor
   checks and lint rules are read from the repository. Documented ranges are
   labelled as ranges, not as measurements.
6. **ASD-STE100 copy.** Short sentences. One word, one meaning. Exact numbers.
   No em dashes. The same rule `references/prompt-craft.md` sets for specs.

## Where to change things

| You want to change | Edit |
|---|---|
| any copy on the page | `index.html` |
| a CLI transcript, the graph, the ledger | `src/data/transcripts.ts` |
| colours, type, spacing, themes | `src/index.css` |
| theme switching or canvas colours | `src/lib/theme.ts` |
| reveal, scroll meter, scroll spy, badges | `src/lib/motion.ts` |
| an interaction | `src/islands/` |

## Themes

Light and dark, plus a system option, in the header control. The choice is
stored under `pcs-theme` in `localStorage`. An inline script in `<head>` sets
`data-theme` before the first paint, so there is no flash.

Terminals stay dark in both themes, because a terminal is dark. The console
tokens (`--c-con*`) are separate from the page tokens for that reason.

## Illustration and verification

The original 3D scene comes from `scripts/render-folio.py` (Blender 4.3+); no third-party art or renderer is loaded by the browser. The optimized WebP lives in `src/art/folio.webp`. For optional artwork regeneration (not website runtime dependencies), run Blender to a PNG and then `python scripts/prepare-folio.py rendered.png src/art/folio.webp` with Pillow and NumPy. Use the optional depth interaction only when the pointer and live motion preference allow it. `node tests/depth-check.mjs` probes the preference lifecycle without dependencies; `node tests/browser-check.mjs` tests a locally built page.

## Deploy

`.github/workflows/pages.yml` at the repo root runs on a push to `main` that
touches `web/**`. It installs, runs `npm run build`, and uploads `web/dist`.

`vite-plugin-singlefile` inlines the CSS and the JS, so no asset URLs are
emitted and no Vite `base` is needed for the `/ctxfolio/`
subpath. If you remove that plugin, set
`base: "/ctxfolio/"` in `vite.config.ts`.

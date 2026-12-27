# Ctxfolio: open-canvas context studio

Audience: developers evaluating a local, Git-native project context CLI.
Product: self-contained developer-tool website and documentation.
Direction: purposeful three-dimensional product sculptures, a continuous black
workspace, crisp developer typography and separately functional instruments.

## Direction and preservation

The hero presents the source-to-wiki-to-session mechanism. The two smaller
sculptures illustrate selective source/evidence reading and shared project
knowledge. They are conceptual illustrations, not captured product states,
benchmarks or screenshots of model behavior. Shapes are original procedural
WebGL meshes, with local renderer-derived WebP stills. Cyan identifies a
source, mint identifies the linked wiki/owner, and violet identifies agent
continuity; the gold inspection lens is an evidence-review metaphor.

**No decorative stage frames:** the three sculptures float directly on the
continuous page with subtle directional light. No surrounding colored panel,
grid, header, footer, border, card shadow or simulated screen is placed around
a sculpture. Labels and pause controls are unboxed. The working compilation
workspace, terminal, chart, forms and navigation are functional instruments
and retain readable surfaces and necessary borders.

The landing page introduces the product, illustrates the method, and offers
the actual synthetic workbench, CLI and installation. Dense original
technical reading is grouped into native expandable chapters. Every previous
fragment remains addressable and a fragment within a chapter opens it.
Do not replace the underlying examples with an illustration.

## Effective design tokens

The final rules in `src/index.css` override older retained instrument
styles. Effective dark/light backgrounds are `#000000` and `#f7faff`.
Dark text is `#f5f8ff`; light text is `#0b1630`. Dark primary
accent is `#6ce8ff`; light primary accent is `#065e9d`.
Console surfaces retain their own dark navy tokens for readability.
Geist Variable handles headings and body, Geist Mono handles code and labels.
The page uses a 1256px maximum content width, 10px action corners and
12px functional instrument corners. All actual loaded fonts are self-hosted.

## Interaction and source integrity

- The original React islands, all static fallback copy, source navigation,
  install commands, canonical URL, and historical/synthetic/illustrative
  qualifiers remain. Dated evidence stays dated.
- Native mesh animation runs only near the viewport and while the document is
  visible. Reduce-motion users receive the same conceptual stills without
  motion. An unavailable or lost WebGL context preserves the still; pause
  and manual demo controls remain native buttons.
- Avoid collecting telemetry or making automatic external calls. Links
  to published versions and verification are user-directed; release numbers
  are static source declarations, not live CI statuses.
- Theme defaults to dark, with explicit light and system options retained.
  Text contrast must be checked in both appearances and at narrow widths.
- Preserve HTML-only use, keyboard access, chart range and pointer operation,
  actual workbench phase controls and the exact installation commands.
  Single-file output is verified from the real locked build.

## Exit

Run the locked build, TypeScript, depth and browser checks. Inspect desktop
and mobile, reduced-motion and ordinary WebGL where the renderer is available.
Record only observed results; keep software-rendering limitations separate
from the no-WebGL still fallback. No remote publication is implied by the
source branch or its local preview.

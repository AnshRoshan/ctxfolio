# Website pull-request verification

The separate `.github/workflows/website-check.yml` is a read-only
`pull_request` check for website changes. It has no Pages or release permissions.
It checks the locked build without dependency install lifecycle scripts,
TypeScript, the depth lifecycle, a hard one-HTML artifact guard and a local
Chrome browser run. It never uploads or deploys the website. The verifier scripts and documentation live outside `web/` so a QA-only change does not trigger the existing website-path Pages deployment.

From `web/`, with an installed trusted Chrome or Chromium:

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run build
python3 ../tests/website/check-built-site.py --self-test
node ../tests/website/ci-browser.mjs
```

The artifact guard rejects extra emitted files, symlinked builds, non-inline
HTML resource references, CSS imports/external URLs, and a file above the
2 MiB ceiling. Canonical metadata and ordinary user-directed navigation
links are allowed. This is a static artifact check, not a sanitizer or a
proof of arbitrary JavaScript's network behavior; browser tests separately
observe actual requests. Their private server binds only to loopback,
serves the built HTML and denies proxy requests to other origins.

The browser runner uses disposable profiles, bounded timeouts and the
installed sandboxed Chrome on Ubuntu 24.04. The full no-WebGL regression
suite is mandatory. The studio check attempts normal safe WebGL and prints
whether native animation was actually exercised or a still fallback was
verified instead; a GPU-less runner's fallback is not evidence of native
rendering. Native pixels are optional on incoming PRs. Chromium explicitly
describes the opt-in software WebGL fallback as lower security and not
intended for untrusted content:
<https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md>.

For a reviewed, trusted local checkout, optionally require the separate
software-native pixel, frame-change and pause proof:

```bash
CTX_ALLOW_SWIFTSHADER=1 CTX_REQUIRE_WEBGL=1 node ../tests/website/ci-browser.mjs --native-only
```

The runner rejects that unsafe opt-in, no-sandbox mode and native-only
selection in pull-request events. On an isolated local executor that
cannot launch the Chrome sandbox, the explicit `CTX_CHROME_NO_SANDBOX=1`
option is available for developer verification only; it is not enabled in
the hosted PR workflow. Neither local mode requires real model/provider
credentials. This workflow confines the test mechanisms and verifies
observed browser behavior; it is not a security sandbox for arbitrary
untrusted PR programs.

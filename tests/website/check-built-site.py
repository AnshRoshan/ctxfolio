#!/usr/bin/env python3
"""Reject split or externally referenced build assets without a parser dependency.

Checks the emitted static document, not arbitrary program behavior; the
local browser checks separately observe actual network requests and fallbacks.
"""
import argparse
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import tempfile

MAX_HTML_BYTES = 2 * 1024 * 1024
CSS_URL = re.compile(r"""(?<![-\w])url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)""", re.I)
CSS_URL_OPEN = re.compile(r"(?<![-\w])url\(", re.I)
CSS_IMPORT = re.compile(r"@import\b", re.I)
COMMENT = re.compile(r"/\*.*?\*/", re.S)
METADATA_RELS = {"canonical", "alternate", "license"}
ASSET_META = re.compile(r"^(?:og:(?:image|video|audio)(?::(?:url|secure_url))?|twitter:image(?::src)?|msapplication-tileimage)$", re.I)


def embedded_data(value):
    return bool(value) and value.lstrip().lower().startswith("data:")


def inline_reference(value):
    """Resources are embedded data or a document-local fragment."""
    return embedded_data(value) or (bool(value) and value.lstrip().startswith("#"))


class ArtifactError(ValueError):
    pass


def check_css(css, where):
    # Comments do not schedule resource loads. Reject all leftover CSS imports.
    css = COMMENT.sub("", css)
    if CSS_IMPORT.search(css):
        raise ArtifactError(f"{where}: CSS import remains after the build")
    matches = list(CSS_URL.finditer(css))
    if len(matches) != len(CSS_URL_OPEN.findall(css)):
        raise ArtifactError(f"{where}: malformed CSS URL")
    for match in matches:
        value = next(part for part in match.groups() if part is not None).strip()
        if not inline_reference(value):
            raise ArtifactError(f"{where}: non-inline CSS resource")


class StaticAssets(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.seen_html = False
        self.seen_body = False
        self.style = None

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        data = dict(attrs)
        if len(data) != len(attrs):
            raise ArtifactError(f"<{tag}> contains duplicate attributes")
        if tag == "html":
            self.seen_html = True
        elif tag == "body":
            self.seen_body = True
        elif tag == "style":
            self.style = []
        if tag in {"base", "iframe", "frame", "object", "embed"}:
            raise ArtifactError(f"<{tag}> is outside the single-document asset contract")
        if tag == "meta":
            if (data.get("http-equiv") or "").strip().lower() == "refresh":
                raise ArtifactError("HTML refresh is not a static artifact")
            key = data.get("property") or data.get("name") or ""
            if ASSET_META.match(key) and data.get("content") and not inline_reference(data["content"]):
                raise ArtifactError("Non-inline social/media metadata resource")
        for attr, value in attrs:
            attr = attr.lower()
            if attr in {"src", "poster", "background", "data"}:
                if not embedded_data(value):
                    raise ArtifactError(f"<{tag} {attr}> is not embedded")
            if attr in {"srcset", "imagesrcset", "ping", "srcdoc"} and value:
                # A set of URLs or active document/notification is deliberately
                # not accepted. Current assets use one explicit embedded src.
                raise ArtifactError(f"<{tag} {attr}> is outside the single-document contract")
            if attr in {"href", "xlink:href"} and tag != "a":
                metadata = tag == "link" and set((data.get("rel") or "").lower().split()) <= METADATA_RELS and bool(data.get("rel"))
                if not metadata and not (embedded_data(value) if tag == "link" else inline_reference(value)):
                    raise ArtifactError(f"<{tag} {attr}> is not embedded")
            if attr == "style" and value:
                check_css(value, f"<{tag} style>")
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag.lower() == "style" and self.style is not None:
            check_css("".join(self.style), "<style>")
            self.style = None

    def handle_data(self, data):
        if self.style is not None:
            self.style.append(data)


def audit_html(text):
    parser = StaticAssets()
    parser.feed(text)
    parser.close()
    if parser.style is not None or not parser.seen_html or not parser.seen_body:
        raise ArtifactError("expected a complete HTML document with closed style sections")


def audit_dist(root):
    root = Path(root)
    if root.is_symlink() or not root.is_dir():
        raise ArtifactError("dist must be a normal directory")
    entries = list(root.iterdir())
    if len(entries) != 1 or entries[0].name != "index.html":
        raise ArtifactError("dist must contain exactly index.html, with no emitted assets")
    html = entries[0]
    if html.is_symlink() or not html.is_file():
        raise ArtifactError("index.html must be a regular file")
    if not 0 < html.stat().st_size <= MAX_HTML_BYTES:
        raise ArtifactError("HTML exceeds the single-artifact size bound (2 MiB)")
    body = html.read_bytes()
    audit_html(body.decode("utf8", errors="strict"))
    return {"bytes": len(body), "sha256": hashlib.sha256(body).hexdigest()}


def self_test():
    doc = lambda fragment: f"<!doctype html><html><head></head><body>{fragment}</body></html>"
    audit_html(doc("""<a href="https://example.invalid/docs">Docs</a>
    <link rel="canonical" href="https://example.invalid/site">
    <link rel="icon" href="data:image/svg+xml,%3Csvg%3E">
    <img src="data:image/webp;base64,ABC"><svg><use href="#icon"/></svg>
    <style>@font-face{src:url(data:font/woff2;base64,ABC)}.a{filter:url('#shadow')}</style>
    <script>const demo = '<img src="https://example.invalid">';</script>"""))
    bad = [
        '<script src="https://assets.invalid/site.js"></script>',
        '<script SRC="assets/app.js"></script>',
        '<link rel="stylesheet" href="style.css">',
        '<link rel="canonical preload" href="https://assets.invalid/x">',
        '<link rel="stylesheet" rel="canonical" href="https://assets.invalid/x">',
        '<link rel="stylesheet" href="#document">',
        '<script src="#document"></script>',
        '<link rel="preconnect" href="//assets.invalid">',
        '<img src="&#x68;ttps://assets.invalid/x.png">',
        '<img srcset="x.webp 1x">',
        '<img style="background:url(../image.png)" src="data:image/png;base64,ABC">',
        '<style>@import "theme.css";</style>',
        '<style>.x{background:url(//assets.invalid/x)}</style>',
        '<svg><image xlink:href="x.svg"/></svg>',
        '<video poster="preview.png"></video>',
        '<iframe src="data:text/html,x"></iframe>',
        '<base href="https://example.invalid/">',
        '<meta http-equiv="refresh" content="0;url=https://example.invalid/">',
        '<meta property="og:image" content="preview.webp">',
        '<a href="#ok" ping="https://example.invalid/ping">Go</a>',
    ]
    for fragment in bad:
        try:
            audit_html(doc(fragment))
        except ArtifactError:
            continue
        raise AssertionError(f"missed static asset regression: {fragment}")
    with tempfile.TemporaryDirectory(prefix="ctx-website-artifact-") as temp:
        root = Path(temp) / "dist"
        root.mkdir()
        index = root / "index.html"
        index.write_text(doc("<h1>Fixture</h1>"), encoding="utf8")
        audit_dist(root)
        extra = root / "extra.js"
        extra.write_text("/* synthetic */", encoding="utf8")
        try:
            audit_dist(root)
        except ArtifactError:
            pass
        else:
            raise AssertionError("missed an extra emitted file")
        extra.unlink()
        index.unlink()
        outside = root.parent / "fixture.html"
        outside.write_text(doc("Fixture"), encoding="utf8")
        index.symlink_to(outside)
        try:
            audit_dist(root)
        except ArtifactError:
            pass
        else:
            raise AssertionError("missed a symlink / split artifact")
    print(f"Single-file guard: {len(bad)} negative asset fixtures, positive document, split artifact and symlink checked.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dist", default="dist")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()
    try:
        if args.self_test:
            self_test()
        result = audit_dist(args.dist)
        print(f"Single-file artifact: {result['bytes']} UTF-8 bytes; SHA256 {result['sha256']}")
    except (OSError, UnicodeError, ArtifactError) as error:
        raise SystemExit(f"Website artifact guard: {error}")

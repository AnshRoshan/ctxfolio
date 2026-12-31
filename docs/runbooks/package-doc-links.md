# Check the entry documents in an npm candidate

Run this from a reviewed Ctxfolio source checkout, against the **unpacked candidate**, not the repository. No registry or network access is required.

```sh
node tests/package-doc-links.mjs /path/to/unpacked/package
```

A nonzero result lists unresolved supported inline file links in README.md and INSTALL.md. A GitHub checkout can resolve links that the npm payload cannot. Do not add context evidence, the website or more directories to the npm file list to silence this check.

**Optional, explicit release preparation:** only after the release owner has explicitly confirmed that the intended **source** tag is already public in AnshRoshan/ctxfolio, is the correct release, and the referenced content is appropriate to make discoverable, check out that exact tag. Run the tool from that checkout. Supply the real tag (not the npm version) and a new empty-location path **outside** the unpacked package and checkout:

```sh
node tests/package-doc-links.mjs /path/to/unpacked/package --public-source-tag "$VERIFIED_SOURCE_TAG" --stage-docs /path/to/new-docs
```

The tag must identify HEAD, its documented CLI/npm version mapping must agree, and both entry documents must match the tagged bytes. Only approved missing source paths may become links to that commit. Local package links stay local. The output is just two reviewable documents: nothing is copied into a package, published, tagged or fetched automatically. For an unpublished candidate without a verified public revision, **stop here rather than inventing a tag**. A local tag alone does not establish public availability.

For an authorized release, review the two documents, replace only their counterparts in a disposable packaging stage, pack that stage using the existing file list and recheck the unpacked final artifact. Recheck file inventory separately. The checker covers current inline Markdown file destinations and quoted HTML links/images, not external URL reachability, fragments, reference-style Markdown, arbitrary site rendering or full package provenance.

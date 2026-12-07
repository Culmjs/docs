# Culm docs

The documentation of [Culm](https://github.com/Culmjs/core), served at [docs.culm.dev](https://docs.culm.dev). The marketing site is in [Culmjs/culm.dev](https://github.com/Culmjs/culm.dev). This site is built with Culm itself.

## Where the content comes from

The pages are generated from the markdown that ships with the core repository (`README.md`, `docs/`, and the package READMEs). `scripts/docs.mjs` lists the files, cuts each at its `##` headings into pages of about 14,000 characters, and writes them as Culm pages. A change to a document in core shows up here after the next build. To fix a page, edit its source in `Culmjs/core`; every page has an "Edit this page on GitHub" link to it.

## Running locally

This site builds against the core repository's main branch, which can be ahead of the npm release, so the packages are built from a checkout. Node.js 22.18 or later. To start your own site from npm, run `npx culmjs init my-site`.

```sh
git clone https://github.com/Culmjs/core ../core
(cd ../core && npm ci && npm run pack:all)
npm install
npm install --no-save ../core/.pack/culmjs-core-*.tgz ../core/.pack/culmjs-tools-*.tgz
CULM_CORE=../core/ npm run dev     # generates the pages, then serves them
CULM_CORE=../core/ npm run build   # generates the pages, then writes the site to dist/
```

`CULM_CORE` is the folder of the core checkout, with a trailing slash. `CULM_SITE_URL` (default `https://culm.dev`) is where the links back to the marketing site go.

| Path | What it holds |
| --- | --- |
| `scripts/docs.mjs` | The list of source files, the split into pages, the markdown to Culm nodes, the sidebar. |
| `scripts/chrome.mjs` | The header and the footer. |
| `scripts/build-site.mjs` | `site.json`: look, fonts, page order. |
| `scripts/lib.mjs` | The helpers that write Culm nodes as data. |
| `pages/`, `site.json` | Generated. |
| `.github/actions/culm` | The action that installs Culm, builds the site and uploads it for GitHub Pages. |

## Deploying

A push to `main`, a manual run, or a `core-updated` repository dispatch from the core repository runs `.github/workflows/deploy.yml`: it checks out this repository and `Culmjs/core`, builds Culm, generates the pages from core's markdown, builds the site and publishes `dist/` to GitHub Pages. In the repository settings, set Pages to deploy from GitHub Actions and set the custom domain to `docs.culm.dev`. If `Culmjs/core` is private, add a `CORE_READ_TOKEN` secret that can read it.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

# Philly Civic Data Commons

Open, versioned civic datasets from Nico Meyering's Philadelphia tools, published as CSV with a Frictionless `datapackage.json`, a data dictionary and automatic checks. Static GitHub Pages site from `main` (https://meyeringn.github.io/philly-civic-data/). Node 22, no dependencies, no build tools.

## Commands
- `npm test`: checks every committed dataset against the catalog and the manifest, the copy rules, and that generated files are current. Must pass before any commit.
- `npm run sync`: fetch every dataset from its source, check it, update `data/` and `data/manifest.json`, then rebuild (needs network). The `sync` workflow runs this daily and commits only when a CSV changed, so pull before you push.
- `npm run build`: rewrite `datapackage.json`, `DATA_DICTIONARY.md` and the dataset lists in `index.html` and `README.md` (between the `datasets:` markers). Never hand-edit those.
- Preview: `python3 -m http.server 8000`, then open http://localhost:8000 at 375px and 1280px.
- `node .github/a11y/axe-check.mjs`: the shared accessibility check (WCAG 2.2 AA, 375px and 1280px); runs on every pull request. Keep `axe-check.mjs` identical to the other repos.

## Rules
- IMPORTANT: Never type, fix or "fill in" a value in `data/`. Every file comes from its source tool through `sync.mjs`. If data is wrong, fix it in the source tool's repo, then sync.
- Add or change a dataset only in `scripts/catalog.mjs`: source URL, license, credit and every column with its type, allowed values and a plain description. Column descriptions summarize the source tool's own docs; link its method page.
- Each dataset keeps its source tool's license. Don't relicense. Update `LICENSE-DATA.md` when a dataset is added.
- Identity-first language ("Disabled residents"); official names stay verbatim. Plain words. No em dashes in copy.
- Accessibility: WCAG 2.2 AA, visible focus, contrast from the computed pairs at the top of `site/styles.css`, never colour alone.
- The CSP meta tag in `index.html` allows only Google Fonts and GoatCounter (page path only). A new host means updating it.

## Workflow
- Small, targeted edits. Branch and pull request; a push to `main` goes live.

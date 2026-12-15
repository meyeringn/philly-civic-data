# Philly Civic Data Commons

[![Tests](https://github.com/meyeringn/philly-civic-data/actions/workflows/tests.yml/badge.svg)](https://github.com/meyeringn/philly-civic-data/actions/workflows/tests.yml) [![Accessibility check](https://github.com/meyeringn/philly-civic-data/actions/workflows/accessibility.yml/badge.svg)](https://github.com/meyeringn/philly-civic-data/actions/workflows/accessibility.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/meyeringn/philly-civic-data/badge)](https://scorecard.dev/viewer/?uri=github.com/meyeringn/philly-civic-data) [![License](https://img.shields.io/github/license/meyeringn/philly-civic-data)](LICENSE)

**Free, open datasets about who gets left out in Philadelphia, and where.** Each one comes from a public tool I built, is checked automatically before it's published, and keeps its full history.

**Browse and download:** https://meyeringn.github.io/philly-civic-data/

[![Share card reading Philly Civic Data Commons: open data about who gets left out, and where, checked before it is published. File labels list meeting access, SEPTA elevator outages, climate burden, disability climate vulnerability and city climate goals.](og-image.png)](https://meyeringn.github.io/philly-civic-data/)

## Datasets

<!-- datasets:start -->
| Dataset | Rows | Last changed | From | License |
|---|---:|---|---|---|
| [Open Door Index: meeting-access findings](data/open-door-index/findings.csv) | 99 | December 11, 2026 | [Open Door Index](https://meyeringn.github.io/open-door-index/) | [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) |
| [SEPTA elevator outages log](data/septa-elevator/outages.csv) | 43 | December 15, 2026 | [Elevator Watch (UpLift)](https://meyeringn.github.io/uplift-transit/elevator-watch/) | [MIT](https://github.com/meyeringn/uplift-transit/blob/main/LICENSE.md) |
| [SEPTA elevator log: daily check-ins](data/septa-elevator/coverage.csv) | 13 | December 15, 2026 | [Elevator Watch (UpLift)](https://meyeringn.github.io/uplift-transit/elevator-watch/) | [MIT](https://github.com/meyeringn/uplift-transit/blob/main/LICENSE.md) |
| [Climate Burden Index: Philadelphia census tracts](data/climate-burden-index/tracts.csv) | 408 | December 11, 2026 | [Climate Burden Index](https://meyeringn.github.io/climate-burden-index/) | [MIT](https://github.com/meyeringn/climate-burden-index/blob/main/LICENSE) |
| [Disability Climate Vulnerability Index: Philadelphia census tracts](data/dcvi/tracts.csv) | 408 | December 11, 2026 | [DCVI](https://meyeringn.github.io/dcvi/) | [MIT](https://github.com/meyeringn/dcvi/blob/main/LICENSE) |
| [Philly 2050 Scoreboard: City climate goals](data/philly-2050-scoreboard/goals.csv) | 14 | December 11, 2026 | [Philly 2050 Scoreboard](https://meyeringn.github.io/philly-2050-scoreboard/) | [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) |
<!-- datasets:end -->

Every column is explained in the **[data dictionary](DATA_DICTIONARY.md)**. **[`datapackage.json`](datapackage.json)** describes the same thing in the [Frictionless Data Package](https://specs.frictionlessdata.io/data-package/) format, so code can read the types and allowed values.

## How it works

- `scripts/catalog.mjs` lists every dataset: where it comes from, its license, and every column with its type and allowed values.
- `scripts/sync.mjs` fetches each dataset from its source tool's published file and checks every row against the catalog: the right columns in the right order, types, ranges and no duplicate rows. A dataset that fails, or loses more than a quarter of its rows at once, keeps its old copy and the run is flagged. The Climate Burden Index is published as JSON, so it's turned into one CSV row per tract. The other files are copied as published.
- `data/manifest.json` records each file's row count, size, SHA-256 fingerprint, source and when it last changed.
- `scripts/build.mjs` writes `datapackage.json`, `DATA_DICTIONARY.md` and the dataset lists on the page and in this README from the catalog and the manifest.
- The `sync` workflow runs every day and commits only when a dataset actually changed. The commit history of [`data/`](https://github.com/meyeringn/philly-civic-data/commits/main/data) is the version history.

## Credit and licenses

Each dataset keeps the license of the tool it comes from (CC BY 4.0 or MIT, listed above and in [LICENSE-DATA.md](LICENSE-DATA.md)). Please credit the source tool as shown in the data dictionary, and say if you changed the data. The sources each tool cites belong to their publishers. The code in this repo is MIT licensed ([LICENSE](LICENSE)).

To cite the collection, use **Cite this repository** on GitHub (from [`CITATION.cff`](CITATION.cff)).

## Run it

Node 22, no dependencies.

```bash
npm test            # check the committed data, the catalog and the generated files
npm run sync        # fetch every dataset, check it, update data/ (needs network)
npm run build       # rewrite datapackage.json, DATA_DICTIONARY.md, index.html and README tables
```

Found a problem in the data? [Open an issue](https://github.com/meyeringn/philly-civic-data/issues).

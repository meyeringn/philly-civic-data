# Data licenses

Each dataset in `data/` keeps the license of the tool that publishes it, except the SEPTA elevator data. This repo copies them; it does not relicense them.

The SEPTA elevator files are recorded from SEPTA's public feed, so [SEPTA's license agreement](https://wwww.septa.org/license-agreement/) applies to that data. UpLift's MIT license covers the code that records it, not the data.

| Dataset | License | Credit |
|---|---|---|
| `data/open-door-index/findings.csv` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Open Door Index by Nico Meyering, https://meyeringn.github.io/open-door-index/ |
| `data/philly-2050-scoreboard/goals.csv` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Philly 2050 Scoreboard, https://meyeringn.github.io/philly-2050-scoreboard/ |
| `data/climate-burden-index/tracts.csv` | [MIT](https://github.com/meyeringn/dcvi/blob/main/LICENSE) | Climate Burden Index by Nico Meyering, https://meyeringn.github.io/dcvi/burden/ |
| `data/dcvi/tracts.csv` | [MIT](https://github.com/meyeringn/dcvi/blob/main/LICENSE) | Disability Climate Vulnerability Index by Nico Meyering, https://github.com/meyeringn/dcvi |
| `data/septa-elevator/outages.csv`, `coverage.csv` | [SEPTA License Agreement](https://wwww.septa.org/license-agreement/) | UpLift by Nico Meyering, https://github.com/meyeringn/uplift-transit, recorded from SEPTA's public elevator outage feed |

The neighborhood names in the two census-tract datasets come from Philadelphia Neighborhoods by Abaca Labs (formerly Azavea), CC BY 4.0, via OpenDataPhilly.

Underlying public data (U.S. Census Bureau, CDC/ATSDR, FEMA, City of Philadelphia, SEPTA) belongs to its publishers. Each tool's README lists its sources.

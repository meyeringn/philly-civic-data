# Data dictionary

Every column of every dataset. Generated from `scripts/catalog.mjs` by `npm run build`; don't edit by hand.
Column descriptions summarize each source tool's own documentation, which is the authority on definitions and method.

## Open Door Index: meeting-access findings

Whether City Council and ten Philadelphia city boards document nine practices that let Disabled residents take part in public meetings. One row per public body per practice, each with the finding and the sources it rests on.

- **File:** [`data/open-door-index/findings.csv`](data/open-door-index/findings.csv) (99 rows, last changed December 11, 2026)
- **From:** [Open Door Index](https://meyeringn.github.io/open-door-index/) · [method](https://github.com/meyeringn/open-door-index#readme) · [source file](https://meyeringn.github.io/open-door-index/data/open-door-index.csv)
- **License:** [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) · **Credit:** Open Door Index by Nico Meyering, https://meyeringn.github.io/open-door-index/ (CC BY 4.0)
- **Updates:** When findings are re-checked; every change is logged in the tool's CORRECTIONS.md.
- **Each row is unique by:** `body_id` + `practice_id`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `body_id` | string | yes |  | Short id for the public body. |
| `body` | string | yes |  | Name of the public body. Official names are kept as published. |
| `practice_id` | string | yes |  | Short id for the practice. |
| `practice` | string | yes |  | The meeting-access practice checked. |
| `status` | string | yes | `Met`, `Partial`, `Not found`, `Not yet audited` | What the body's own published materials show. Only "Met" counts toward a score; "Partial" is shown but not counted. |
| `finding` | string | yes |  | What the check found, in plain words. |
| `sources` | string | yes | see `datapackage.json` | The pages the finding rests on, separated by spaces. |
| `checked` | date | yes |  | Date the finding was last checked. |

## SEPTA elevator outages log

Every elevator outage seen in SEPTA's public elevator outage feed since November 30, 2026, which keeps no history of its own. One row per outage. Times are UTC. Checks run hours apart, not continuously, so the true start and end of an outage fall between the times recorded.

- **File:** [`data/septa-elevator/outages.csv`](data/septa-elevator/outages.csv) (43 rows, last changed December 13, 2026)
- **From:** [Elevator Watch (UpLift)](https://meyeringn.github.io/uplift-transit/elevator-watch/) · [method](https://github.com/meyeringn/uplift-transit#real-septa-outage-data-collecting-since-november-30-2026) · [source file](https://raw.githubusercontent.com/meyeringn/uplift-transit/main/data/septa-elevator/outages.csv)
- **License:** [MIT License](https://github.com/meyeringn/uplift-transit/blob/main/LICENSE.md) · **Credit:** SEPTA elevator outage log from UpLift by Nico Meyering, https://github.com/meyeringn/uplift-transit, recorded from SEPTA's public elevator outage feed
- **Updates:** Whenever the logger sees an outage start, end or change wording, plus once a day.
- **Each row is unique by:** `outage_id` + `first_seen_utc`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `outage_id` | string | yes |  | Line, station and elevator, joined with " \| ". The same elevator can have several outages. |
| `line` | string | yes |  | SEPTA line, as SEPTA names it. |
| `station` | string | yes |  | Station, as SEPTA names it. |
| `elevator` | string | yes |  | Which elevator, as SEPTA describes it. |
| `message` | string |  |  | SEPTA's access message for riders, as published. |
| `alternate_url` | string |  | see `datapackage.json` | SEPTA's page of alternate routes for this line. |
| `first_seen_utc` | datetime | yes |  | First check that saw this outage. For outages already under way when logging began, the real start is earlier. |
| `last_confirmed_out_utc` | datetime | yes |  | Last check that still saw it out. |
| `resolved_seen_utc` | datetime |  |  | First check that saw it back in service. Empty while it is still out. The return happened between last_confirmed_out_utc and this time. |
| `status` | string | yes | `open`, `resolved` | "open" if it was out at the last check, otherwise "resolved". |
| `out_before_logging_began` | string | yes | `yes`, `no` | "yes" if it was already out at the first check on November 30, 2026. |

## SEPTA elevator log: daily check-ins

One row per daily check-in of the SEPTA elevator logger, so gaps in logging are visible. Read with the outages log.

- **File:** [`data/septa-elevator/coverage.csv`](data/septa-elevator/coverage.csv) (12 rows, last changed December 13, 2026)
- **From:** [Elevator Watch (UpLift)](https://meyeringn.github.io/uplift-transit/elevator-watch/) · [method](https://github.com/meyeringn/uplift-transit#real-septa-outage-data-collecting-since-november-30-2026) · [source file](https://raw.githubusercontent.com/meyeringn/uplift-transit/main/data/septa-elevator/coverage.csv)
- **License:** [MIT License](https://github.com/meyeringn/uplift-transit/blob/main/LICENSE.md) · **Credit:** SEPTA elevator outage log from UpLift by Nico Meyering, https://github.com/meyeringn/uplift-transit
- **Updates:** Once a day.
- **Each row is unique by:** `checked_utc`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `checked_utc` | datetime | yes |  | When the logger checked SEPTA's feed (UTC). |
| `elevators_out` | integer | yes | ≥ 0 | Elevators listed as out at that check. |
| `septa_updated` | string |  |  | The feed's own last-updated time, exactly as SEPTA gives it. |

## Climate Burden Index: Philadelphia census tracts

A 0 to 100 climate-burden score for every Philadelphia census tract, built from CDC/ATSDR Environmental Justice Index 2024 and Social Vulnerability Index 2022, ranked against U.S. tracts with residents. Higher means more burden. Tracts with too few residents have no score and say why.

- **File:** [`data/climate-burden-index/tracts.csv`](data/climate-burden-index/tracts.csv) (408 rows, last changed December 11, 2026)
- **From:** [Climate Burden Index](https://meyeringn.github.io/climate-burden-index/) · [method](https://github.com/meyeringn/climate-burden-index#readme) · [source file](https://meyeringn.github.io/climate-burden-index/data/cbi-philadelphia.json)
- **License:** [MIT License](https://github.com/meyeringn/climate-burden-index/blob/main/LICENSE) · **Credit:** Climate Burden Index by Nico Meyering, https://meyeringn.github.io/climate-burden-index/, from CDC/ATSDR EJI 2024 and SVI 2022. Neighborhood names come from Philadelphia Neighborhoods by Abaca Labs (formerly Azavea), CC BY 4.0, via OpenDataPhilly.
- **Updates:** When the tool's data workflow rebuilds the scores from its sources.
- **Each row is unique by:** `geoid`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `geoid` | string | yes | see `datapackage.json` | 11-digit census tract id (2020 boundaries). |
| `tract` | string | yes |  | Census tract name. |
| `neighborhood` | string |  |  | Neighborhood the tract is mostly in. Neighborhood names come from Philadelphia Neighborhoods by Abaca Labs (formerly Azavea), CC BY 4.0, via OpenDataPhilly. |
| `population` | integer | yes | ≥ 0 | Residents counted in the tract. |
| `score` | number |  | ≥ 0, ≤ 100 | Climate burden score, 0 to 100. Higher means more burden. Empty when there is not enough data. |
| `tier` | string |  | `Critical`, `High`, `Elevated`, `Moderate`, `Lower` | Burden tier from the score. |
| `reason` | string |  |  | Why a tract has no score. |
| `primary_driver` | string |  |  | The component ranked highest nationally for this tract. |
| `local_driver` | string |  |  | The component that sets this tract apart within Philadelphia. |
| `social_vulnerability` | number |  | ≥ 0, ≤ 100 | Social vulnerability component (weight 25%), national percentile. |
| `heat_exposure` | number |  | ≥ 0, ≤ 100 | Heat exposure component (weight 22%), national percentile. |
| `flood_risk` | number |  | ≥ 0, ≤ 100 | Flood risk component (weight 20%), national percentile. |
| `air_quality` | number |  | ≥ 0, ≤ 100 | Air quality burden component (weight 18%), national percentile. |
| `housing_instability` | number |  | ≥ 0, ≤ 100 | Housing instability component (weight 15%), national percentile. |
| `percent_disabled` | number |  | ≥ 0, ≤ 100 | Percent of residents with a disability (context, as published by CDC/ATSDR; not part of the score). |
| `percent_minority` | number |  | ≥ 0, ≤ 100 | Percent of residents who are racial or ethnic minorities (context, as published by CDC/ATSDR). |
| `percent_below_200pct_poverty` | number |  | ≥ 0, ≤ 100 | Percent of residents below 200% of the poverty line (context). |
| `extreme_heat_days` | number |  | ≥ 0 | Extreme heat days (context, as published by CDC/ATSDR). |

## Disability Climate Vulnerability Index: Philadelphia census tracts

A 0 to 100 score for every Philadelphia census tract that puts disability first: disability prevalence, climate hazard exposure and adaptive capacity, with the percentile behind each input. Higher means more vulnerable. Tracts with too few residents have no score and say why.

- **File:** [`data/dcvi/tracts.csv`](data/dcvi/tracts.csv) (408 rows, last changed December 11, 2026)
- **From:** [DCVI](https://meyeringn.github.io/dcvi/) · [method](https://github.com/meyeringn/dcvi#readme) · [source file](https://meyeringn.github.io/dcvi/data/dcvi-philadelphia.csv)
- **License:** [MIT License](https://github.com/meyeringn/dcvi/blob/main/LICENSE) · **Credit:** Disability Climate Vulnerability Index by Nico Meyering, https://github.com/meyeringn/dcvi, from ACS 2020-2024, FEMA National Risk Index, CDC/ATSDR SVI 2022 and City of Philadelphia data. Neighborhood names come from Philadelphia Neighborhoods by Abaca Labs (formerly Azavea), CC BY 4.0, via OpenDataPhilly.
- **Updates:** When the tool's data workflow rebuilds the scores from its sources.
- **Each row is unique by:** `geoid`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `geoid` | string | yes | see `datapackage.json` | 11-digit census tract id (2020 boundaries). |
| `tract` | string | yes |  | Census tract name. |
| `neighborhood` | string |  |  | Neighborhood the tract is mostly in. Neighborhood names come from Philadelphia Neighborhoods by Abaca Labs (formerly Azavea), CC BY 4.0, via OpenDataPhilly. |
| `population` | integer | yes | ≥ 0 | Residents counted in the tract. |
| `dcvi` | number |  | ≥ 0, ≤ 100 | DCVI score, 0 to 100. Higher means more vulnerable. Empty when there is not enough data. |
| `tier` | string |  | `Critical`, `High`, `Moderate`, `Low`, `Minimal` | Vulnerability tier from the score. |
| `DPS` | number |  | ≥ 0, ≤ 100 | Disability Prevalence Score, 0 to 100. |
| `CHES` | number |  | ≥ 0, ≤ 100 | Climate Hazard Exposure Score, 0 to 100. |
| `ACS` | number |  | ≥ 0, ≤ 100 | Adaptive Capacity Score, 0 to 100 (higher = less capacity, more vulnerable). Not the American Community Survey. |
| `reason` | string |  |  | Why a tract has no score. |
| `pct_any_disability` | number |  | ≥ 0, ≤ 100 | Percent of residents with any disability (ACS). |
| `pct_ambulatory` | number |  | ≥ 0, ≤ 100 | Percent of residents with ambulatory difficulty (ACS). |
| `pct_self_care` | number |  | ≥ 0, ≤ 100 | Percent of residents with self-care difficulty (ACS). |
| `pct_independent_living` | number |  | ≥ 0, ≤ 100 | Percent of residents with independent living difficulty (ACS). |
| `pct_disability_poverty` | number |  | ≥ 0, ≤ 100 | Percent of Disabled residents below the poverty line (ACS). |
| `cooling_km` | number |  | ≥ 0 | Straight-line distance in km from the tract center to the nearest cooling site or Free Library branch. |
| `er_km` | number |  | ≥ 0 | Straight-line distance in km from the tract center to the nearest emergency room. |
| `pctl_any_disability` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for any disability, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_ambulatory` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for ambulatory difficulty, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_self_care` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for self-care difficulty, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_independent_living` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for independent living difficulty, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_disability_poverty` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for Disabled residents below poverty, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_heat_eal` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for heat wave expected annual loss (FEMA National Risk Index), as used in the DCVI score. Higher means more vulnerable. |
| `pctl_flood_eal` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for flood expected annual loss (FEMA National Risk Index), as used in the DCVI score. Higher means more vulnerable. |
| `pctl_wildfire_risk` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for wildfire risk (FEMA National Risk Index), as used in the DCVI score. Higher means more vulnerable. |
| `pctl_winter_risk` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for winter weather risk (FEMA National Risk Index), as used in the DCVI score. Higher means more vulnerable. |
| `pctl_no_vehicle` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for households with no vehicle, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_cooling_distance` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for distance to the nearest cooling site, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_er_distance` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for distance to the nearest emergency room, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_no_internet` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for households without internet, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_renters` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for renter households, as used in the DCVI score. Higher means more vulnerable. |
| `pctl_uninsured` | integer |  | ≥ 0, ≤ 100 | Percentile (0 to 100) for residents without health insurance, as used in the DCVI score. Higher means more vulnerable. |

## Philly 2050 Scoreboard: City climate goals

Every climate goal in the City of Philadelphia's own plans, with its deadline, the latest published number, an independent check of progress, and the City's own rating where it gives one. One row per goal.

- **File:** [`data/philly-2050-scoreboard/goals.csv`](data/philly-2050-scoreboard/goals.csv) (14 rows, last changed December 11, 2026)
- **From:** [Philly 2050 Scoreboard](https://meyeringn.github.io/philly-2050-scoreboard/) · [method](https://github.com/meyeringn/philly-2050-scoreboard/blob/main/METHODOLOGY.md) · [source file](https://meyeringn.github.io/philly-2050-scoreboard/data/scoreboard.csv)
- **License:** [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) · **Credit:** Philly 2050 Scoreboard, https://meyeringn.github.io/philly-2050-scoreboard/ (CC BY 4.0)
- **Updates:** When a goal is re-checked; changes are logged in the tool's CORRECTIONS.md.
- **Each row is unique by:** `id`

| Column | Type | Required | Allowed values | Description |
|---|---|---|---|---|
| `id` | string | yes |  | Short id for the goal. |
| `category` | string | yes | `citywide`, `city_ops`, `jobs`, `nature`, `resilience`, `transport`, `waste` | Area of the goal. |
| `goal` | string | yes |  | The goal in plain words. |
| `deadline` | integer | yes | ≥ 2020, ≤ 2100 | Year the goal is due. |
| `scoreboard_check` | string | yes | `on_track`, `behind`, `mixed`, `in_progress`, `done`, `not_reported`, `cannot_check` | The scoreboard's own check of progress. |
| `city_says` | string |  | `on_track`, `needs_improvement` | The City's own rating, only where the City gives one. |
| `latest` | string | yes |  | The latest published number, in plain words. |
| `latest_year` | integer |  | ≥ 2000, ≤ 2100 | Year the latest number describes. |
| `needed_pct_of_way` | number |  | ≥ 0 | How far along the goal should be by now if progress were even, as a percent of the way. |
| `actual_pct_of_way` | number |  |  | How far along it actually is, as a percent of the way. |
| `checked` | date | yes |  | Date the goal was last checked. |
| `sources` | string | yes | see `datapackage.json` | The pages the latest number comes from, separated by spaces. |

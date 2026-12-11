# Accessibility

**Target:** WCAG 2.2 AA. The page is plain HTML and works without JavaScript; the only script is the cookie-free GoatCounter visit counter.

## How it's tested
- axe-core on every pull request at 375px and 1280px (`.github/workflows/accessibility.yml`), and every Monday on the [accessibility report card](https://meyeringn.github.io/accessibility/).
- By hand before a change ships: keyboard only, and 200% zoom at 1280px.
- Text colours come only from the computed pairs listed at the top of `site/styles.css` (lowest: 7.1:1 for body text).

## The data itself
CSV is readable by screen readers through any spreadsheet program. Column names are short codes, so every column is explained in plain words in [DATA_DICTIONARY.md](DATA_DICTIONARY.md).

## Known issues
| Issue | Status |
|---|---|
| Column names in the census-tract files are short codes (for example `pctl_er_distance`), kept as published by the source tools so files match. | Explained in the data dictionary. |

## Report a barrier
Open an issue on this repo or email meyeringn@gmail.com.

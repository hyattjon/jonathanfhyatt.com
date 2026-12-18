# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server at http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the dist/ build locally
npm run lint       # lint with oxlint
```

If you hit npm cache permission errors, append `--cache /tmp/npm-cache` to any npm command.

## Architecture

React app (Vite + React 19): a scrollable one-pager for a PhD application website, plus standalone pages (see "Extra pages" below).

**Entry point:** `src/main.jsx` → `src/App.jsx`

`App.jsx` composes three full-page sections in order — `Home`, `CV`, `Projects` — plus a fixed `<Nav>` and `<Footer>`. Each section is a named anchor (`id="home"`, `id="cv"`, `id="projects"`) so links smooth-scroll to them. GitHub is not its own section: the pinned repos (`PINNED_REPOS` in `src/hooks/useGitHubRepos.js`, fetched from the GitHub API) appear as cards in the Projects section's single grid (its heading is "Writing, Models, and Code"; there is no working-papers list), after the site's own pages (`sitePages` in `Projects.jsx`). Every card there is the same `ProjectCard` (`.project-card`), so they share width and height. The grid's wrapper has `id="github"` for the home page's GitHub link.

**Section files:** `src/sections/Home.jsx`, `src/sections/CV.jsx`, `src/sections/Projects.jsx`

Content (bio text, CV entries, project cards) lives as plain JS arrays/objects at the top of each section file — edit those to update the site content.

**Shared chrome:** `src/components/Nav.jsx` and `src/components/Footer.jsx` are used by every page. The nav has no Home tab: the name on the left links to the index page. Its items are CV and the Projects dropdown. `<Nav onHomePage={false} />` (used by non-home pages) turns the section links into `/#section` links back to the one-pager. The nav's "Projects" item is a dropdown, not a section link: it lists the extra pages, then the GitHub profile in a new tab (`PROJECT_LINKS` in `Nav.jsx`); in the mobile hamburger menu those pages are always shown, indented under "Projects".

### Extra pages (multi-page build)

The site is a Vite multi-page app (`appType: 'mpa'`, inputs in `vite.config.js`). Each extra page has its own HTML entry at the repo root, so it deploys to GitHub Pages as `/<name>/` and its code and data only load there.

**`/circular-flow/`** — interactive county circular-flow map. Entry: `circular-flow/index.html` → `src/circular-flow/main.jsx` → `CircularFlowPage.jsx`.
- `model.js` — the flow itself (plain JS, no browser APIs): decodes the county-to-county matrix, then each round sends a small share of spending abroad (a sink), applies income shares, income tax, and re-spending. Everything is per $1; the UI scales by the chosen amount. `runFlow`'s `start` is either a county index (one-hot spending) or a pre-built per-county share array summing to 1 (a distributed "start from a group" injection) — the round-iteration loop and frame shape are identical either way, since the model is linear in the starting vector.
- `data.js` — loads `public/circular-flow/data/` (`meta.json`, `counties.json`, `totals.json`, `groups.json`, `flow.bin.gz`, about 16 MB in total, almost all of it `flow.bin.gz`). `flow.bin.gz` is a raw gzip file; the loader inflates it with `DecompressionStream` unless the server already did.
- `Overview.jsx` — the static second map: every county is given the same amount, and it adds up what each county receives over all rounds (`totals.json`, with a store-county vs household-income toggle). `CountyMap` works without `selected`/`onSelect` for static maps.
- **"Start from a group" (Explorer only):** besides picking one county, the Explorer can start a simulation from a demographic group instead — an income bracket, an education level, or a whole state — via `groups.json` (written by `models/simple_circular_flow/policy_groups.py`, part of the same `export_web_data.py` run as the other data files). Each group is a per-county share vector (sums to 1) built from real ACS 2021 bracket data (household-income and education-attainment brackets, `fetch_acs.py`), not an assumed distribution shape or interpolation within a bracket — every income threshold lands exactly on a Census bracket boundary. `groups.json` also carries `population` (per county), used only for the "state" category: the page builds that group's vector client-side as each county's share of the chosen state's population, rather than shipping 51 mostly-empty precomputed vectors. `CircularFlowPage.jsx`'s `Explorer` picks the resulting vector (`startVector`) and hands it to `runFlow` exactly like a one-hot county vector; clicking a county on the map or in the "top counties" list always switches back to single-county mode.
- `Multiplier.jsx` — static map of each county's income multiplier (total income generated per $1 given to consumers there, `totals.multiplier`); uses a linear color scale because the range is narrow.
- `Centrality.jsx` — static map of each county's centrality (`totals.centrality`): how many *additional* times, on average, a dollar of spending there gets spent again domestically before it's fully taxed or spent abroad. Same layout/pattern as `Multiplier.jsx` (map, linear scale, highest/lowest lists), and both maps' hover tooltips show each other's number so they're easy to compare — the two are highly correlated (both solve the model's `I - M·D` system) but not identical: centrality counts re-spending events, the multiplier counts income generated, so a county that churns money many times without landing in a low-tax place ranks higher on one than the other. Ported from the original Danish DEA replication's centrality measure (`ShareFlow.centrality()` in the model repo).
- `Demographics.jsx` — static section at the bottom of the page: two pre-rendered matplotlib figures, plus `RegressionTable.jsx` (an HTML rendering of the same regression, standard economics format: booktabs-style rules, coefficient over robust SE, significance stars, a "Download the LaTeX source" link). Only demographics statistically significant holding county size fixed are shown (Bonferroni-corrected across the 14 tested). No live data dependency; regenerated from the model repo's `models/simple_circular_flow/demographic_regression.py`, which writes the two PNGs (each in a desktop *and* a `_mobile` variant — single-column panels / stacked slope charts, so text doesn't shrink into illegibility on a phone; `Demographics.jsx` picks between them with `<picture><source media="(max-width: 640px)">`) and `demographics_regression_table.tex`/`.json` (LaTeX and the same numbers as JSON) to that repo's `output/`. Copied over by hand when the underlying data changes: the four PNGs and the `.tex` (for its download link) into `public/circular-flow/regression/`, the `.json` into `src/circular-flow/demographics-table.json` (statically imported, not fetched).
- **Mobile:** the site has no separate mobile layout beyond CSS breakpoints (640px, 900px — see `CircularFlow.css`). Two things needed circular-flow-specific handling beyond ordinary responsive CSS: the two demographics figures above (raster text doesn't reflow, so alternate images are needed, not just smaller ones), and the Gulf-of-Mexico tax/abroad marker labels in `CountyMap.jsx` (`.flow-map__marker-label` sets a larger `font-size` under `max-width: 640px` — the SVG scales as a whole via its `viewBox`, so a fixed SVG-unit font size shrinks with it on a narrow screen unless compensated). The `.reg-table` scrolls horizontally on narrow screens (real content, not a bug) with a `.reg-table__scroll-hint` shown only under 640px so that's discoverable.
- `CountyMap.jsx` (SVG, `d3-geo` albersUsa; county colors are written straight onto the path elements; also draws non-county `markers` — the income-tax and rest-of-world circles in the Gulf of Mexico — from the same color scale), `Legend.jsx`, `colorScale.js` (log and linear scales over the `--heat-*` spectrum), `format.js`.
- Styles: `src/circular-flow/CircularFlow.css` (`.flow-*`), using tokens only. Data colors are the four-stop `--heat-1`…`--heat-4` spectrum (dark blue, light blue, yellow, red, blended in HCL) in `variables.css`, plus `--color-data-none` (gray) for counties with no money landing; the legend and the map both come from them.
- **The data files are generated, not hand-edited.** They come from the model in the `usa-dea-jhyatt` repo: `python models/simple_circular_flow/export_web_data.py` writes them here. Re-run it whenever the shares or tax rates change, then commit the regenerated files.

**`/writing-sample/`** — the writing sample ("Bitcoin Liquidity Around a News Shock"). Entry: `writing-sample/index.html` → `src/writing-sample/main.jsx` → `WritingSamplePage.jsx`.
- The report is `src/writing-sample/report.html`, a standalone HTML file generated from the LaTeX source by `tex_to_html.py` in the `crypto_market_inefficiencies` repo (`writeup/`). It is rendered straight into the page, not in an iframe, so the site's CSS and breakpoints apply: `WritingSamplePage.jsx` imports it as raw text (`?raw`), and `parseReport` takes its `<main>` and adapts it at load time. Figures are loaded from `public/writing-sample/figures/` by file name, whatever folder the file points at, and open full size when tapped. Each table gets a sideways-scrolling wrapper, plus a "scroll sideways" hint that shows only on phones and only when that table is too wide. A display equation built from side-by-side parts (split at top-level `\qquad`) gets a second, stacked copy (`\begin{gathered}`), which CSS shows under 640px. Outside links open in a new tab. MathJax is loaded from its CDN and typesets the page after mount. The report file is never hand-edited, and its class names (`.summary`, `.exhibit-*`, `.equation`, `.footnotes`, ...) are what the styles target.
- To update it: copy `writeup/report.html` to `src/writing-sample/report.html` unchanged; copy the PNGs it references from `analysis/figures/` into `public/writing-sample/figures/`; and copy `writeup/main.pdf` (the LaTeX PDF, offered as the download) to `public/writing-sample/Hyatt_Bitcoin_Liquidity_News_Shock.pdf`.
- Styles: `src/writing-sample/WritingSample.css` (`.writing-page`, `.report`, and the report's own classes under `.report__body`), tokens only.

## Styling system

All design tokens live in `src/variables.css` as CSS custom properties and are imported by `src/index.css`. No component should hard-code a color, size, or font value — every value must reference a `--variable`. Component styles live in `src/App.css` and use BEM-style class names (`.section`, `.cv__entry`, `.project-card`, etc.).

To change the look of the site, edit `src/variables.css` only.

## Content to update

- **Home section** — bio, field tags, external links (GitHub URL is a placeholder)
- **CV section** — education, research experience, awards arrays; `href="/cv.pdf"` expects a PDF at `public/cv.pdf`
- **Projects section** — `sitePages` array in `Projects.jsx` (cards for this site's own pages); GitHub repos to show are `PINNED_REPOS` in `src/hooks/useGitHubRepos.js`

# Korea in Numbers — South Korea, measured

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/AIesse/makefun-national-statistics-20261127/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/AIesse/makefun-national-statistics-20261127/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

[Try it on make.fun](https://make.fun/r/vd1ahw88)

**Korea in Numbers** is a complete national statistics site for South Korea —
9 sections, 26 hand-drawn SVG charts, 150+ sourced figures, 10 sortable
CSV-downloadable tables, a 17-region explorer, and 2 calculators — as plain
static files under `app/`, with no network requests and no build step.

## The headline

> South Korea has the lowest fertility on earth — 0.72 children per woman
> (KOSTAT, 2023). Population 51.72 million (World Bank WDI, 2024). GDP
> $1.88 trillion, $36,239 per capita (World Bank WDI, 2024). Life expectancy
> 83.4 years (World Bank WDI, 2023).

## What's inside

| Section | Contents |
|---|---|
| Overview | 8 KPI cards with sparklines + source/year, GDP + population charts |
| Population | 2024 pyramid, fertility 1980–2024, births vs deaths, dependency |
| Economy | GDP, growth, exports by product, semiconductor donut, GDP per capita |
| Work & jobs | Unemployment, youth unemployment, employment by sector, participation |
| Prices & living | CPI, household debt, Seoul housing index, inflation calculator |
| Health & education | Life expectancy, suicide, PISA 2022, health spending |
| Regions | Tile map + sortable table for all 17 regions, search, compare any 2 |
| Korea & the world | Fertility, GDP per capita and life expectancy vs Japan, US, OECD |
| Methods & sources | 30+ numbered sources, coverage notes, ageing calculator |

**Controls that all work:** a global year picker (2015–2024) that updates
every KPI card and chart; region search / sort / compare-2; an inflation
calculator (₩100 in 2015 → ₩121 in 2024); an ageing calculator (dependency
ratio to 2070); CSV download on every table; an EN/한국어 label toggle.
Charts are hand-drawn inline SVG — no chart library, so the first load
stays small.

## Sources

Statistics Korea (KOSTAT), Bank of Korea, World Bank World Development
Indicators, OECD, Korea Customs Service, BIS, UNDP. Every figure on the
site carries its source and year where it appears; the full numbered list
is on the Methods & sources page.

## Run it

Serve `app/` with any static server, e.g. `npx serve app` or
`python3 -m http.server --directory app`, then open http://localhost:8000.

## Hand-in

`main.ts` (Node stdlib only) copies `app/` and `screenshots/` into the
output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts`.

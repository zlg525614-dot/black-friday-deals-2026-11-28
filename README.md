[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zlg525614-dot/black-friday-deals-2026-11-28/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zlg525614-dot/black-friday-deals-2026-11-28/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealVerdict

**DealVerdict** is a fast, offline-first static Black Friday 2026 deal finder built with plain HTML, CSS, and ES modules under `app/` — no build step, no third-party runtime dependencies, no CDN requests, no external fonts or images.

## What it does

- Lists **35 hand-checked Black Friday 2026 deals** across **Amazon**, **Best Buy**, and **Walmart**.
- Highlights the top dollar saving (`TCL 65-inch QM8L QD-Mini LED TV`, saving `$1,502`) in a featured hero spotlight.
- Provides live title search, combinable **category**, **store**, and **discount-tier** (`30%+`, `40%+`, `50%+`) filters, and four sort orders (`Biggest % off`, `Biggest $ saving`, `Price: low to high`, `Price: high to low`).
- Computes a clear **Verdict** badge on every deal from `round((1 - price / was) * 100)`:
  - **REAL DEAL** (`50%+` off)
  - **STRONG DEAL** (`35–49%` off)
  - **FAIR DEAL** (`20–34%` off)
  - **MODEST CUT** (under `20%` off)
- Renders dedicated hash-routed detail pages (`#/deal/<id>`) with a full price breakdown, verdict meter and explanation, cited verification source, UTC check timestamp, and direct store link.
- Draws crisp custom inline SVG illustrations for every product category and adapts cleanly from desktop (`1280×800`) down to phone (`390×844`).

## How to run it locally

Requires Node.js 22.18 or later.

```bash
node serve.ts
```

Then open [http://localhost:8080](http://localhost:8080) in a browser (pass `--port <n>` to use another port).

## How to build the submission dossier

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` into `out/` and generates `out/dossier.json` via the unmodified `vendor/makefun-frontend.ts`.

## How the deals were checked

Every listing in `app/data.js` was verified on **November 28, 2026 at 01:00 UTC** (`2026-11-28T01:00:00Z`) against live store pages or dated Black Friday 2026 deal reports naming the retailer, sale price, and usual price (including Product Bible, iClarified, ComicBook, Interfiction, 9to5Toys, MamaCheaps, PopSci, and DealNews). Each deal card and detail page displays the check date, and every detail page cites the exact source where the price was read. Prices can change or sell out after the check time.

# MemeScope AI V3

**Solana token research dashboard | Data analytics portfolio project**

[Live demo](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/) · [Research brief](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/#research) · [Paper trading](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/#paper)

MemeScope combines public market and token-safety data, normalizes evidence, highlights data-quality gaps, and provides a multilingual dashboard for research and simulated trades. It is an educational research tool. It does not execute trades, guarantee safe tokens, or predict profit.

## What the dashboard demonstrates

| Feature | Analytics / engineering skill |
| --- | --- |
| Solana token & DEX pair analysis | API integration, input validation, selected-pair metrics, time-windowed price and activity summaries |
| New pool discovery | Data collection, deduplication, age/liquidity filtering, caching, cooldown, missing-data handling |
| Holder & token safety | Distribution analysis, concentration percentages, pool/burn exclusions, source attribution, supply and LP validation |
| Evidence-based risk | Explainable heuristics across six categories; distinct high/caution/unknown flags and coverage |
| Wallet tracker and paper copy | On-demand recent Pump.fun/PumpSwap pool trade samples; conservative FIFO matching; manual separate virtual simulation, no actual wallet-wide profit or trade execution |
| Local pool watchlist | Browser-persisted pool identity and timestamped price/liquidity baseline; revisit to compare fresh same-pool values |
| Research brief | Reproducible, timestamped JSON snapshot; source lineage and missing-evidence labels |
| Scenario calculator & paper trading | Hypothetical P&L and break-even arithmetic with fee/slippage assumptions; local virtual journal, closed-trade performance metrics and CSV export for independent SQL/Python/Power BI analysis |
| English, မြန်မာ, ไทย | Localized interface, accessible language selector, browser-persisted preference |
| GitHub Actions & Cloudflare | Automated regression tests, TypeScript compilation, preview validation and staged deployment |

## Architecture and lineage

```text
DexScreener market data ── existing market API Worker ─┐
RugCheck safety/holders ── /api/rugcheck ─────────────┤
GeckoTerminal pools ────── /api/new-pools ──────────┤
                                                     ▼
React / TypeScript data normalization and validation
                                                     ▼
Market + Holder + Risk dashboards → research JSON export
                                  → virtual trades only
```

The deployable application is in [memescope-web/](memescope-web/), with primary frontend sources in `memescope-web/src/` and the Cloudflare Worker in `memescope-web/worker/index.js`. The root Worker is kept synchronized by a regression test. The existing market API Worker endpoint is defined in `memescope-web/src/api.ts`; the embedded chart is supplied by DexScreener.

- Market refresh: 30 seconds when visible; safety report on scan or manual refresh. Pool scanner starts on demand and normally refreshes every 60 seconds.
- GeckoTerminal also supplies a bounded recent selected-pool sample of transaction senders. Wallet sample ROI excludes unobserved transactions, other pools, transfers and fees; unmatched sales and ambiguous duplicate signatures are excluded from matched results. This is not a wallet leaderboard or a complete wallet P&L. Followed public addresses are local-only, and paper copy is manually confirmed against a fresh quote, separate from ordinary paper trading. GeckoTerminal supplies **new pools, not necessarily new tokens**. Narrower age filters do not imply a faster provider feed; 5/10/15 minutes and longer windows filter reported pool timestamps.
- RugCheck and GeckoTerminal public API limits still apply; the Workers respect cooldown and cache eligible responses. GeckoTerminal's last successful response can be shown briefly with its original timestamp and an explicit stale warning. RugCheck's stale evidence is not substituted as fresh. Missing fields remain unknown.
- Risk categories are checked independently. Coverage is not model accuracy, a calibrated probability of profit, or a machine-learning score. A high-risk finding remains visible even if some sources are missing.

## Reproduce the build

Node.js 22 is used by CI. From the repository root:

```sh
cd memescope-web
npm ci
npm test
npm run build
```

`npm run dev` starts the Vite frontend. For the same-origin safety/pool API routes, use the configured Cloudflare Worker; frontend-only Vite dev does not host those routes. Production uses Cloudflare Workers and built static assets. GitHub Actions builds integration PRs and pushes to `phase3-integration`; the release process validates a Cloudflare preview before merging the tested tree to `main`.

## Methodology and reproducibility

- [Risk methodology](memescope-web/RISK-METHODOLOGY.md)
- [Paper trading assumptions](memescope-web/PAPER-TRADING.md)
- [Research snapshot & scenario formulas](memescope-web/RESEARCH-BRIEF.md)
- [Language design](memescope-web/LANGUAGES.md)
- [Regression tests](memescope-web/tests/)

50 regression tests passed on the RugCheck reliability feature branch, including malformed provider payloads, holder boundaries, selected-pool matching, pending/missing evidence, locale coverage, rate-limit cooldowns, paper ledger accounting and scenario arithmetic. The preview was also manually exercised with live TAPP and Wrapped SOL for evidence handling, pool selection, and virtual-trade scenarios. Synthetic tests validate logic, not the predictive accuracy of the screening thresholds.

## Limitations and responsible use

This is not a trained model or a historical backtest. It does not have a complete holder census, independent developer-wallet graph, wallet ownership proof, trade execution, market-depth-based slippage, or calibrated predictions. Liquidity and LP lock can change; risk flags or a lack of them do not guarantee outcomes. Provider timestamps represent retrieval or published figures, not necessarily the underlying observation time.

No OpenAI API key, paid AI service, or trading wallet is connected. The AI-ready research JSON can be reviewed separately in ChatGPT. A future LLM integration should use authenticated access, server-held secrets, budget controls, and untrusted-input handling before enabling requests. The existing dashboard is accessible via its public URL; personal journals and saved watchlists stay in the current browser. Watchlist comparisons are historical snapshot changes, not alerts, returns, or forecasts.

## Portfolio & interview

This project has been developed through an AI-assisted workflow. The owner defined the personal research and portfolio goals and requested features; AI assisted implementation, review, tests and deployment. Before presenting it, the owner should personally reproduce the demo, understand the data lineage and explain the heuristics, limitations, and simulation formulas. Useful interview topics: input validation, missingness, concentration metrics, rate-limit-aware caching, API provenance, and why a screening rule is not a statistical prediction.

**Not financial advice.**

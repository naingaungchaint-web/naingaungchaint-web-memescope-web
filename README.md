# MemeScope AI V3

**Data analytics portfolio project | Solana market research dashboard**

[Open the live demo](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/) · [Research brief](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/#research) · [Paper trading](https://naingaungchaint-web-memescope-web.naingaungchaintanalyst.workers.dev/#paper)

MemeScope turns fragmented market and token-safety data into a single dashboard for researching Solana tokens. It validates inputs, displays evidence and missing data, and records hypothetical trades for evaluation. It is an educational tool, not a trading service or profit predictor.

## Portfolio case study

- **Problem:** Market data, liquidity, trading activity and token-safety evidence come from different providers and can be incomplete, stale or inconsistent.
- **Approach:** Combine API data for the same token and pool, reject malformed values, distinguish missing evidence from zero, and present explainable risk flags with timestamps and sources.
- **Result:** A deployed, multilingual dashboard with a pool scanner, compact market overview, holder analysis, risk screening, watchlist, research exports and virtual trade journals.
- **My contribution:** I defined the research problem, selected features, guided the AI-assisted development workflow, and tested the user experience. AI assisted implementation, code review, regression tests and deployment. This is a personal learning project, not professional trading experience.

### Explore the dashboard in 60 seconds

1. Open the live demo; the default token provides an example of a selected Solana market.
2. Compare **market cap, liquidity, price change and trading activity**. Expand details if needed.
3. Review **Risk Engine**, **Safety** and **Holders**; check data coverage and timestamps before interpreting a flag.
4. Open **Research Brief** and capture a timestamped evidence snapshot; or explore the **Paper Trading** simulation. No real trade is executed.
5. Download a journal CSV after recording a virtual trade; separate closed simulated results from open positions.

The demo is publicly viewable. Wallet-tracker access may be restricted; no credentials or real trading wallets are needed for the public research demo.

## Data analytics skills demonstrated

| Capability | Example |
| --- | --- |
| Data acquisition | DexScreener market API via the local /api/market Worker, GeckoTerminal pool data, RugCheck token reports, CoinGecko on-chain trade endpoint when configured |
| Data preparation | Base58 input validation, matching token and selected pool, deduplicating transaction signatures, rejecting malformed numbers |
| Exploratory analysis | Holder concentration, liquidity, volume, price change and transaction counts across time windows |
| Risk analysis | Six independent rule-based categories, coverage and explicit unknown/stale evidence |
| Visualization | Responsive data dashboard, compact metrics, charts, EN/MM/TH interface, expandable details |
| Performance measurement | Manual paper trades, estimated costs, realized simulated P&L, win rate, profit factor and wallet attribution |
| Reproducibility | Timestamped JSON evidence, CSV journals, documented formulas, regression tests |

## Data sources and architecture

```text
DexScreener ───── market and selected DEX pair ──────────┐
GeckoTerminal ─── newly created pools ─────────────────┤
RugCheck ──────── token safety and holder reports ─────┤
CoinGecko / GeckoTerminal ── recent pool trade sample ─┤
                                                       ▼
Cloudflare Workers + React/TypeScript validation
                                                       ▼
Research dashboard ── JSON evidence / simulated CSV journal
```

- Market refresh runs approximately every 30 seconds when visible, with a shared market cache and rate-limit backoff. The on-demand pool scanner normally refreshes every 60 seconds. Safety is fetched on scan or manual refresh.
- New-pool age is not necessarily token age. The scanner supports illustrative liquidity flags, not buy signals.
- The trade provider uses CoinGecko's public on-chain demo endpoint when configured, otherwise the keyless GeckoTerminal route. Samples cover recent trades in a selected pool, **not a full wallet transaction history**. Matched sample ROI excludes unobserved trades, transfers, other pools and fees.
- Data quality: explicit stale or missing status, provider timestamps, request cooldowns, numeric validation, and matched same-pool evidence. A screening flag is not a calibrated probability.
- X research links search by exact contract address; automated X news and sentiment are not connected.
- Watchlists and simulated journals stay in the current browser, not a server-side account.

## Run and test

React, TypeScript, Vite and Cloudflare Workers. Node.js 22 is used by the repository CI.

```sh
cd memescope-web
npm ci
npm run build
```

The build runs automated tests, TypeScript checks and Vite compilation. Use `npm run dev` for the frontend; the same-origin API routes need the configured Cloudflare Worker. Source code lives in [memescope-web/src](memescope-web/src/) and [the Worker](memescope-web/worker/index.js).

**Validation:** 88 regression tests passed for the compact-dashboard preview at commit `cafd7dd`. Browser checks confirmed real market data, the compact metric row, pool filters and disclosure controls, and removal of duplicate wallet workflow shortcuts. The preview can be ahead of the live production URL. Synthetic tests validate the logic, not predictive trading accuracy.

### Market observations

The overview separates token controls, concentration, selected-pool liquidity risk, and five-minute volume momentum. The optional pool history records fresh samples locally and reports observed price changes. The optional exit estimate requests an unsigned quote from Jupiter. See [Market observations](memescope-web/MARKET-OBSERVATIONS.md) for formulas, time limits, sampling and privacy.

### Methodology

- [Risk screening methodology](memescope-web/RISK-METHODOLOGY.md)
- [Paper trading assumptions](memescope-web/PAPER-TRADING.md)
- [Research evidence and scenario formulas](memescope-web/RESEARCH-BRIEF.md)
- [Regression tests](memescope-web/tests/)
- [Language design](memescope-web/LANGUAGES.md)

## Limitations

No automated trade execution, trained predictive model, independently verified wallet ownership, complete holder census, market-depth slippage model, or market-wide historical backtest. Risk flags are transparent heuristics; a lack of flags does not guarantee safety. Provider retrieval timestamps do not necessarily equal the underlying observation time. Paper trading is a hypothetical simulation with assumed fees and slippage, not evidence of real returns. No paid LLM service or live X API is connected.

**Not financial advice.**

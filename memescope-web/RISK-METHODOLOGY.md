# MemeScope AI V3 — risk engine methodology

A Solana research dashboard and data analyst portfolio project. The current implementation is a **rule-based screen**, not a trained predictive model and not a financial recommendation.

## Data pipeline and lineage
- GeckoTerminal public new-pools endpoint: latest reported Solana pools. Pool creation is not token creation. Fixed worker route, cached/paced at 60 seconds.
- DexScreener: selected base-token pair pricing, liquidity, volume, and counts. Refresh every 30 seconds. Missing fields are not replaced with zero; stale market data is marked.
- RugCheck: token authority, LP lock, reported holder percentages, creator attribution, risk flags and supply. Fetched on scan or manual refresh; provider data can be cached. It does not prove wallet ownership or absence of risk.
- Cloudflare Worker forwards bounded fixed-source requests; React renders the data. GitHub Actions runs synthetic regression tests and TypeScript/Vite production build.

## Risk methodology
Six categories are evaluated independently. The overall result is the maximum observed flag (high or caution), otherwise insufficient data when gaps exist, otherwise no modeled flags. Evidence coverage counts categories with assessable evidence; it is not a probability or accuracy score. High or caution flags remain visible alongside stale-data notices.

Illustrative screening thresholds are documented in riskEngine.ts. They have not been statistically calibrated or backtested and should not be used alone for trading. LP lock refers to the selected matched pool, not the aggregate because other pools can have different lock status. "No modeled flags" is not "safe." Transaction imbalance is not proof of manipulation.

## Limitations and next steps
No true mint-launch timestamp, full holder census, verified developer wallet graph, independent burn verification, historical return prediction, slippage estimate, AI-generated buy/sell instructions, or executed trading. Use paper trading and held-out historical evaluation before considering signal quality. Avoid claiming revenue or profit outcomes. For interviews: explain the evidence pipeline, missingness and test fixtures, and be transparent about AI-assisted development.

## Verified evidence
- PR #6: holder validation and Top 20; regression-tested and TAPP preview verified.
- PR #7: dashboard UI; desktop preview scanner and pair switching verified.
- PR #8: safety parsing and exact supply; TAPP example and 15 regression tests passed.
- PR #11: scanner; 20 regression tests passed and preview showed 20 recent pools, filtering, pause and analyze worked with live data. Fixed the deployed Worker entrypoint and restored upstream compatibility. 
- Current risk branch must pass its own tests and live preview before approval to integrate.

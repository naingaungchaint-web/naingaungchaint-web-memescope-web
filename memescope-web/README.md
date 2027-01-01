# MemeScope AI V3 — application

React, TypeScript and Vite application, deployed through Cloudflare Workers.

See the [repository README](../README.md) for the live demo, data pipeline, features, reproducible tests and portfolio framing.

- Primary frontend: `src/`.
- Worker routes: `worker/index.js` (root copy must remain synchronized).
- Market API base: `src/api.ts`.

Build settings:
- Install: `npm ci`
- Tests: `npm test`
- Build: `npm run build`
- Deploy command: `npx wrangler deploy`

Use the correct Cloudflare build root and existing service configuration; do not deploy directly to production before preview verification.

### Automated Coin Discovery (research only)

Start Discovery above the existing New Solana pools table. The existing bounded GeckoTerminal snapshot is reused (one request per minute, same backoff), and research candidates are deduplicated by mint: liquidity at least $5,000, positive 5-minute volume, at least 20 trades; ranked by observed pool liquidity, **not expected return**. Up to three candidates get a single RugCheck report and matching DexScreener pair metadata every five minutes, with shared manual-scan provider cooldown. Buy share is suppressed when sample is below 20; unique traders are only shown if reported (buyers + sellers is not a unique trader count). Liquidity change compares two fresh snapshots of the same pool; volume trend compares current 5m to the prior 55m per-5m average. Market cap is not replaced with FDV. See the existing Token Check, Wallet Tracker and user-initiated Jupiter exit quote for deeper research and paper-trading simulation.

A single visible-tab PumpPortal WebSocket subscribes only to free `subscribeNewToken` events, not paid trade channels, wallets or transactions. It validates mint, creator, signature and type. The bounded latest-five view shows received timestamps and reported creator addresses, with links to the exact mint X search and transaction. Observations are processed, not finalized, capped at 100 events / 30 minutes, and do not represent complete Pump.fun history. Pausing or hiding the page disconnects; reconnects back off. No new API key or payment is required for this free feed (provider policy may change).

Social links are claims present in matching DexScreener pool metadata, not endorsements. The feature never assigns trust or expected returns from follower counts, names, token tickers or vanity addresses. No independent verified social announcement, complete creator launch/sale history, or follower/engagement feed exists in this no-key version; those fields stay Unknown. Official announcements (e.g. celebrity meme coin launches) require independent, exact-mint evidence, not merely a token named for a public figure. No continuous monitoring after closing the tab, no automatic trade or real-money recommendation.

Sources: https://pumpportal.fun/data-api/real-time/ ; https://pumpportal.fun/fees/ ; https://docs.dexscreener.com/api/reference ; https://docs.coingecko.com/demo/reference/latest-pools-list ; https://docs.pump.fun/ (optional paid social API, not used).

# Optional free CoinGecko Demo API
The keyless GeckoTerminal endpoint repeatedly returned HTTP 429 in the preview. This alternative uses the authenticated CoinGecko Demo REST API, still limited to recent trades in one pool; it is not a complete wallet P&L or a trading signal.
1. Create a free CoinGecko Demo API key using the official developer dashboard. No paid plan or wallet is required. Do not paste the key into chat, a GitHub file, a public URL or the website UI.
2. In Cloudflare Workers, configure secrets `CG_DEMO_API_KEY` and `WALLET_TRACKER_ACCESS_TOKEN` through the secure secret editor for the relevant deployment. Choose a unique random access code of at least 16 characters; do not use the API key as the access code.
3. In the Wallet tracker page, enter only the access code; it stays in memory until refresh. The route fails closed if the API key is configured without the protection secret. Refreshing or closing the page clears the code. Other public dashboard routes remain unchanged.
4. Test the preview, then configure the production deployment secrets only if the owner chooses to release. The authenticated data route uses no public browser cache, an internal sixty-second data cache and honors provider cooldown. No key is returned to the browser. Free quota and provider availability still apply. Do not enable a paid plan.
5. For the free Demo plan the official API supports recent pool trades; longer history and full wallet P&L may require paid plans.
Official docs: https://docs.coingecko.com/demo/reference/authentication

Paper copy results: reopen the exact pool with Analyze token, then Close virtually to exit a simulated position without waiting for a source wallet sell. Closed-trade metrics include estimated fees and slippage; the CSV identifies wallet, source transactions, and manual versus copied exits. No private access code or API key is exported.

# Market observations

## Data quality

The dashboard requests Solana market data from its own GET /api/market route. The Worker uses the fixed [DexScreener token pairs endpoint](https://docs.dexscreener.com/api/reference). It coalesces overlapping requests for the same mint within one Worker isolate. Edge cache entries are local to a Cloudflare data center. This does not reserve provider capacity.

Market observations are reused for 30 seconds. During an outage a prior observation can be returned for at most ten minutes with its original timestamp and a stale warning. A failed refresh immediately blocks paper entries. The market and discovery routes back off independently and honor longer provider Retry-After values. The SOL header quote is separate from the selected token feed. RugCheck retrieval time is the earlier of the available responses. Provider observations may predate retrieval.

## Calculations

* The token column combines authority, creator and RugCheck flags. The highest warning wins. Unavailable inputs cannot create an all-clear verdict. Concentration has its own column. LP lock matches the selected pool address only. The original six-category risk panel provides full evidence.
* Each buy-share bar requires at least 20 valid transactions for its own window. Counts describe trades. In the wallet panel, unique buyers, unique sellers and dollar flow use only the loaded, validated sample and may omit trades. Net buy volume equals the sum of buy dollars minus sell dollars.
* The volume baseline is (60-minute volume minus 5-minute volume) divided by 11. Momentum equals 100 times (5-minute volume divided by that baseline minus 1). Absent, inconsistent or zero baselines leave momentum unavailable. A change in volume has no inherent price direction.
* The optional exit check uses the selected market price and token decimals to floor an illustrative dollar amount to token units. It requests a [Jupiter quote](https://developers.jup.ag/docs/api-reference/swap/order) directly in the browser with the mint pair and amount only. Output is USDC. Price impact uses the provider's percentage-point field. No wallet address, access code, signature or execution is involved. Routing may span multiple pools. The quote expires after 30 seconds. No guaranteed fill or net return is implied.

## Local collection

Expand Pool history and press Record this pool. Only fresh prices already retrieved for the selected pool are eligible. The tab must remain visible. Switching pools or reloading stops recording. No server-side storage or extra polling is required. IndexedDB keeps observations separate by mint, pool and retrieval time. Cleanup on access retains up to seven days and 12,000 rows in total. Clearing is confirmed and limited to that pool. CSV export uses UTC and leaves missing fields blank. The file excludes credentials, account history and wallet lists.

Holder changes require two distinct safety observations. Use the safety refresh when appropriate. Figures from a later check are never applied to an earlier price.

For each mature observation, the outcome table uses the first same-pool quote at or after the specified horizon within a 60-second tolerance. Matched / eligible exposes missing outcomes. A filter uses only the pool flag available at the start. Positive changes count strictly higher prices. Observations can overlap, omit failed pools and exclude costs. This tool measures changes in observed prices. It cannot validate a trading strategy or estimate a probability of profit.

## Activity and simulation

Rapid moves require a fresh five-minute change of at least 10% in either direction, 20 trades and twice the prior five-minute volume baseline. These thresholds are illustrative. The wallet table ranks the five largest absolute net flows from the loaded sample. Creator sales match only the reported address.

The local backtest applies the pool flag filter and minimum buy share at signal time. Entry uses the next snapshot within 60 seconds. The first price within 60 seconds after the holding period closes the simulated position. Positions never overlap. Missing prices count separately. The arithmetic mean, worst return and positive fraction deduct an illustrative round-trip cost from each percentage return. Results exclude missing trades, assume fills and may be biased by gaps, filtering and short samples.

## Local review and ChatGPT

The overview uses a descriptive momentum index from −3 to +3. Add the direction of the five-minute price change and buy share relative to 50%. Repeat the price direction when volume exceeds its trailing baseline. This is an illustrative rule. Risk bands map existing flags to 0, 1 and 2. Coverage counts assessable categories from current inputs. Missing scores display a dash.

Analyze with ChatGPT prepares a local prompt using public token and pool identifiers, numeric observations, times, rule flags and gaps. It omits private wallet samples, free-text token metadata, access codes and journals. Copy the preview and paste it into ChatGPT to request a separate analysis. No OpenAI key, background transmission or automatic submission is used.

## Dashboard tools

Use the section menu to compare up to five fixed snapshots. Scan a mint, select a pool and add it. Repeat for other tokens. Refresh a snapshot explicitly. Both market and safety times appear in the comparison. The table is local and does not poll providers.

Alerts use the selected pool while the page is visible. Start alerts to evaluate the current snapshot and each fresh update. Price is absolute five-minute change, volume uses the prior 55-minute baseline, liquidity is relative to the starting value. Zero disables a rule. Each signal fires on entry into a condition. Up to ten events remain in the active panel. Optional browser notifications depend on permission and device support. Switching pools and reloading stop monitoring.

History charts use actual observation times. Choose a metric and a trailing period ending at the latest stored observation. Price drawdown uses observed peaks. SMA uses ten quotes. Sample volatility and median use simple returns at spacing of five to six minutes, sampled backwards from the latest point. Pearson correlation pairs those returns with ending five-minute volumes. The latest volume Z-score uses up to twenty earlier non-overlapping volumes and sample standard deviation. Both require five usable samples and nonzero denominators. Unrecorded periods can bias estimates.

Paper performance plots initial cash plus cumulative realized net P&L by closed trade. UTC groups show active periods only. The risk breakdown uses the existing category bands, with unavailable information shown separately. No paid data feeds are required.

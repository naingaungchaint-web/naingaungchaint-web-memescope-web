
import { useState } from 'react';
import { Activity, Chart, MarketStats, PairSelector, PriceHeader } from './components';
import { useToken } from './useToken';
import { SafetyPanel } from './SafetyPanel';
import { useSafety } from './safety';
import { HolderPanel } from './HolderPanel';
import { Icon } from './icons';
import { DashboardSkeleton, Empty } from './states';

const TAPP = '2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump';

export default function App() {
  const [input, setInput] = useState(TAPP);
  const t = useToken(TAPP);
  const pair = t.pairs.find((p) => p.pairAddress === t.selected);
  const [safetyRun, setSafetyRun] = useState(0);
  const recheck = () => setSafetyRun((n) => n + 1);
  const safety = useSafety(t.address, safetyRun);
  const safetyPanel = t.address && (
    <SafetyPanel {...safety} onRetry={recheck} selectedPair={t.selected} />
  );
  const holderPanel = t.address && (
    <HolderPanel {...safety} onRetry={recheck} />
  );

  const status = t.loading
    ? 'Loading DexScreener data through your Worker…'
    : t.updated
      ? `Last successful update: ${t.updated.toLocaleString()}${t.error.startsWith('Refresh failed') ? ' (stale)' : ''}`
      : t.error ? 'No data loaded.' : '';

  return (
    <main>
      <header className="top">
        <div className="brand">
          <span className="logo"><Icon name="logo" /></span>
          <div>
            <h1>MEMESCOPE AI <em>V3</em></h1>
            <p className="mut">Solana meme coin analytics</p>
          </div>
        </div>
        <div className="chips">
          <span className="chip">Solana</span>
          <span className="chip cyan">DexScreener</span>
          <span className="chip">RugCheck</span>
          <span className="chip">Refreshes every 30 s</span>
        </div>
      </header>

      <form className="panel search" onSubmit={(e) => {
        e.preventDefault();
        t.scan(input);
        recheck();
      }}>
        <div className="field">
          <Icon name="search" />
          <input
            aria-label="Solana token contract address"
            placeholder="Paste a Solana token contract address"
            autoComplete="off"
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <button id="scan" disabled={t.loading}>Scan</button>
        <button
          id="refresh"
          className="ghost"
          type="button"
          disabled={t.loading || !t.hasToken}
          onClick={() => {
            void t.refresh();
            recheck();
          }}
        >
          <Icon name="refresh" />Refresh
        </button>
      </form>

      <div className={`status mut ${t.loading ? 'loading' : ''}`} role="status">
        {status}
      </div>

      {t.error && <div className="msg" role="alert">{t.error}</div>}

      {t.diagnostics && (
        <details id="diag" className="panel" open>
          <summary>Connection diagnostics</summary>
          {t.diagnostics.map(([k, v]) => (
            <div key={k}>
              <span className="mut">{k}: </span>{v}
            </div>
          ))}
        </details>
      )}

      {t.loading && t.pairs.length === 0 && <DashboardSkeleton />}

      {!t.loading && t.pairs.length === 0 && t.error && (
        <Empty
          icon="search"
          title="No market data to show"
          text="Check the contract address, then press Scan. It must be a Solana token that trades on a DEX."
        />
      )}

      {t.pairs.length === 0 && safetyPanel}
      {t.pairs.length === 0 && holderPanel}

      {t.pairs.length > 0 && (
        <div id="dash" className="stack">
          {pair && <PriceHeader pair={pair} />}

          <PairSelector
            pairs={t.pairs}
            selected={t.selected}
            excluded={t.excluded}
            onSelect={t.select}
          />

          {pair ? (
            <>
              <MarketStats pair={pair} />
              {safetyPanel}
              {holderPanel}
              <Chart pair={pair} />
              <Activity pair={pair} />
            </>
          ) : (
            <>
              <section className="panel">
                <h2>No primary pair</h2>
                No pair reports USD liquidity. Select a pair above to view it.
              </section>
              {safetyPanel}
              {holderPanel}
            </>
          )}
        </div>
      )}
    </main>
  );
}

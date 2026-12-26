import { useState } from 'react';
import { Activity, Chart, MarketStats, PairSelector, PriceHeader } from './components';
import { useToken } from './useToken';
import { SafetyPanel } from './SafetyPanel';
import { useSafety } from './safety';
import { HolderPanel } from './HolderPanel';

const TAPP = '2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump';

export default function App() {
  const [input, setInput] = useState(TAPP);
  const t = useToken(TAPP);
  const pair = t.pairs.find((p) => p.pairAddress === t.selected);
  const [safetyRun, setSafetyRun] = useState(0); // bumped by Scan, Refresh and "Check again"
  const recheck = () => setSafetyRun((n) => n + 1);
  const safety = useSafety(t.address, safetyRun);
  const safetyPanel = t.address && <SafetyPanel {...safety} onRetry={recheck} selectedPair={t.selected} />;
  const holderPanel = t.address && <HolderPanel {...safety} onRetry={recheck} />;

  const status = t.loading
    ? 'Loading DexScreener data through your Worker…'
    : t.updated
      ? `Last successful update: ${t.updated.toLocaleString()}${t.error.startsWith('Refresh failed') ? ' (stale)' : ''}`
      : t.error ? 'No data loaded.' : '';

  return (
    <main>
      <div className="row between">
        <h1>MEMESCOPE AI V3</h1>
        <span className="mut">Data: DexScreener API via your Cloudflare Worker · refreshes every 30 s, not tick-by-tick</span>
      </div>
      <form className="panel row" onSubmit={(e) => { e.preventDefault(); t.scan(input); recheck(); }}>
        <input
          aria-label="Solana token contract address"
          placeholder="Solana token contract address"
          autoComplete="off"
          spellCheck={false}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button id="scan" disabled={t.loading}>Scan</button>
        <button id="refresh" type="button" disabled={t.loading || !t.hasToken} onClick={() => { void t.refresh(); recheck(); }}>Refresh</button>
      </form>
      <div className={`mut ${t.loading ? 'loading' : ''}`} role="status">{status}</div>
      {t.error && <div className="msg" role="alert">{t.error}</div>}
      {t.diagnostics && (
        <div id="diag" className="panel" style={{ overflowWrap: 'anywhere' }}>
          {t.diagnostics.map(([k, v]) => <div key={k}><span className="mut">{k}: </span>{v}</div>)}
        </div>
      )}
      {t.pairs.length === 0 && safetyPanel}
      {t.pairs.length === 0 && holderPanel}
      {t.pairs.length > 0 && (
        <div id="dash" className="stack">
          {pair && <PriceHeader pair={pair} />}
          <PairSelector pairs={t.pairs} selected={t.selected} excluded={t.excluded} onSelect={t.select} />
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
              <section className="panel"><h2>No primary pair</h2>No pair reports USD liquidity. Select a pair above to view it.</section>
              {safetyPanel}
              {holderPanel}
            </>
          )}
        </div>
      )}
    </main>
  );
}

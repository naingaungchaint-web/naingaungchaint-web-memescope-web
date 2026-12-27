import { useState } from 'react';
import { Activity, Chart, MarketStats, PairSelector, PriceHeader } from './components';
import { useToken } from './useToken';
import { SafetyPanel } from './SafetyPanel';
import { useSafety } from './safety';
import { HolderPanel } from './HolderPanel';
import { Icon } from './icons';
import { DiscoveryPanel } from './DiscoveryPanel';
import { RiskPanel } from './RiskPanel';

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
    <main className="terminal">
      <header className="top">
        <div className="brand">
          <div className="logo"><Icon name="logo" /></div>
          <div>
            <span className="eyebrow">SOLANA RESEARCH TERMINAL</span>
            <h1>MEMESCOPE <em>AI</em> <span className="version">V3</span></h1>
            <p className="mut">Market intelligence · Token safety · Holder analysis</p>
          </div>
        </div>
        <div className="chips">
          <span className="chip cyan">Solana</span>
          <span className="chip"><span className="source-dot" /> DexScreener</span>
          <span className="chip">RugCheck</span>
        </div>
      </header>
      <nav className="section-nav" aria-label="Dashboard sections">
        <a href="#overview">Overview</a>
        <a href="#discover">New pools</a>
        {pair && <a href="#chart">Chart</a>}
        {t.pairs.length > 0 && <a href="#pairs">DEX pairs</a>}
        {t.address && <><a href="#risk-engine">Risk engine</a><a href="#safety">Safety</a><a href="#holders">Holders</a></>}
      </nav>
      <section className="scan-area panel" aria-label="Token scanner">
        <div className="scan-caption">
          <div><p className="eyebrow">TOKEN SCANNER</p><h2>Analyze a Solana token</h2></div>
          <span className="mut scan-hint">Market refreshes every 30s · not tick-by-tick</span>
        </div>
        <form className="scan-form" onSubmit={(e) => { e.preventDefault(); t.scan(input); recheck(); }}>
          <label htmlFor="token-address" className="sr-only">Solana token contract address</label>
          <div className="field"><Icon name="search" />
            <input id="token-address" placeholder="Paste a Solana token mint address" autoComplete="off" spellCheck={false}
              value={input} onChange={(e) => setInput(e.target.value)} />
          </div>
          <button id="scan" disabled={t.loading}><Icon name="search" />Scan token</button>
          <button id="refresh" type="button" className="ghost" disabled={t.loading || !t.hasToken}
            onClick={() => { void t.refresh(); recheck(); }}><Icon name="refresh" />Refresh</button>
        </form>
        <div className={`status mut ${t.loading ? 'loading' : ''}`} role="status">{status}</div>
      </section>
      {t.error && <div className="msg" role="alert">{t.error}</div>}
      {t.diagnostics && (
        <details id="diag" className="panel">
          <summary>Connection diagnostics</summary>
          {t.diagnostics.map(([k, v]) => <div key={k}><span className="mut">{k}: </span>{v}</div>)}
        </details>
      )}
      <DiscoveryPanel onScan={(mint) => { setInput(mint); t.scan(mint); recheck(); }} />
      <section id="overview" className="stack section-anchor" aria-label="Market overview">
        <div className="section-label"><span>01</span> Market overview</div>
        {pair ? (
          <>
            <PriceHeader pair={pair} />
            <MarketStats pair={pair} />
          </>
        ) : (
          <section className="panel empty">
            <Icon name="chart" />
            <h2>{t.loading ? 'Loading market data' : 'No selected market pair'}</h2>
            <p>{t.loading ? 'Fetching available Solana markets…' : 'Scan a mint address or select an available DEX pair below.'}</p>
          </section>
        )}
      </section>
      {t.pairs.length > 0 && (
        <section id="pairs" className="stack section-anchor" aria-label="DEX pair selection">
          <div className="pair-picker panel">
            <label htmlFor="selected-pair"><span className="eyebrow">ACTIVE MARKET</span><span>DEX trading pair</span></label>
            <select id="selected-pair" value={t.selected ?? ''} onChange={(e) => t.select(e.target.value)}>
              {!t.selected && <option value="" disabled>Choose a pair</option>}
              {t.pairs.map(p => <option value={p.pairAddress} key={p.pairAddress}>
                {p.dexId || 'DEX'} · {p.baseToken.symbol || '?'} / {p.quoteToken?.symbol || '?'} · {p.pairAddress.slice(0, 6)}…{p.pairAddress.slice(-4)}
              </option>)}
            </select>
          </div>
          <details className="pair-details panel">
            <summary>Compare all {t.pairs.length} DEX pairs <span className="mut">Liquidity and volume</span></summary>
            <PairSelector pairs={t.pairs} selected={t.selected} excluded={t.excluded} onSelect={t.select} />
          </details>
        </section>
      )}
      {pair && (
        <section id="chart" className="stack section-anchor" aria-label="Market activity">
          <div className="section-label"><span>02</span> Market activity</div>
          <div className="chart-layout">
            <Chart pair={pair} />
            <Activity pair={pair} />
          </div>
        </section>
      )}
      {t.address && (
        <section className="stack" aria-label="Risk and holders">
          <div className="section-label"><span>03</span> Risk &amp; holder intelligence</div>
          <RiskPanel pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.error.startsWith('Refresh failed')} safetyLoading={safety.loading}
            onRefresh={() => { void t.refresh(); recheck(); }} />
          {safetyPanel}
          {holderPanel}
        </section>
      )}
      <footer className="terminal-footer">
        <span>MemeScope AI V3 · Solana research</span>
        <span>Source-backed data, not guaranteed outcomes or financial advice.</span>
      </footer>
    </main>
  );
}

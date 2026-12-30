import {Compare,Alerts} from './Tools';
import {Analysis} from './Analysis';
import { useLocale } from './LocaleContext';
import { useState } from 'react';
import { SectionNavigation } from './SectionNavigation';
import { Activity, Chart, MarketStats, PairSelector, PriceHeader } from './components';
import { useToken } from './useToken';
import { ExitQuote } from './ExitQuote';
import { HistoryPanel } from './HistoryPanel';
import { MarketSummary } from './MarketSummary';
import { SCREEN } from './riskEngine';
import { SolPrice } from './SolPrice';
import { SafetyPanel } from './SafetyPanel';
import { useSafety } from './safety';
import { HolderPanel } from './HolderPanel';
import { Icon } from './icons';
import { DiscoveryPanel } from './DiscoveryPanel';
import { RiskPanel } from './RiskPanel';
import { PaperPanel } from './PaperPanel';
import { WalletCopyPanel } from './WalletCopyPanel';
import { WatchPanel } from './WatchPanel';
import { ResearchPanel } from './ResearchPanel';
import { LANGUAGES,normalizeLocale } from './locale';

const TAPP = '2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump';

export default function App() {
  const {lang,setLang,tr}=useLocale();
  const [input, setInput] = useState(TAPP);
  const t = useToken(TAPP);
  const pair = t.pairs.find((p) => p.pairAddress === t.selected);
  const [safetyRun, setSafetyRun] = useState(0); // bumped by Scan, Refresh and "Check again"
  const recheck = () => setSafetyRun((n) => n + 1);
  const safety = useSafety(t.address, safetyRun);
  const safetyPanel = t.address && <SafetyPanel {...safety} onRetry={recheck} selectedPair={t.selected} />;
  const holderPanel = t.address && <HolderPanel {...safety} onRetry={recheck} />;

  const marketState = t.retrySeconds ? 'Rate limited' : t.stale && t.updated ? 'stale' : t.loading ? 'Updating' : t.updated ? 'Fresh' : 'Unavailable';
  const safetyState = safety.retrySeconds ? 'Rate limited' : safety.loading ? 'Updating' : !safety.data ? 'Unavailable'
    : Date.now()-safety.data.checked.getTime()>SCREEN.safetyFreshMs ? 'stale' : safety.data.problems.length ? 'Partial data' : 'Fresh';
  const status = t.loading
    ? tr('Loading DexScreener data through your Worker…')
    : t.updated
      ? `${tr('Last successful update')}: ${t.updated.toLocaleString()}${t.stale ? ' ('+tr('stale')+')' : ''}`
      : t.error ? tr('No data loaded.') : '';

  return (
    <main className="terminal">
      <header className="top">
        <div className="header-left"><div className="brand">
          <div className="logo"><Icon name="logo" /></div>
          <div>
            <h1>MEMESCOPE <em>AI</em> <span className="version">V3</span></h1>
            <p className="mut">{tr("Solana Market Research & Risk Analysis")}</p>
          </div>
        </div><SolPrice /></div>
        <div className="chips">
          <label className="locale-switch"><select aria-label={tr("Language")} value={lang} onChange={e=>setLang(normalizeLocale(e.target.value))}>{LANGUAGES.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
        </div>
      </header>
      <SectionNavigation hasPair={!!pair} hasPairs={t.pairs.length>0} hasToken={!!t.address} />
      <section id="scanner" className="scan-area panel section-anchor" aria-label={tr("Token scanner")}>
        <div className="scan-caption">
          <h2>{tr("Token scanner")}</h2>
          <span className="mut scan-hint">{tr("Market refreshes every 30s · not tick-by-tick")}</span>
        </div>
        <form className="scan-form" onSubmit={(e) => { e.preventDefault(); t.scan(input); recheck(); }}>
          <label htmlFor="token-address" className="sr-only">{tr("Solana token contract address")}</label>
          <div className="field"><Icon name="search" />
            <input id="token-address" placeholder={tr("Paste a Solana token mint address")} autoComplete="off" spellCheck={false}
              value={input} onChange={(e) => setInput(e.target.value)} />
          </div>
          <button id="scan" disabled={t.loading || (t.retrySeconds > 0 && input.trim()===t.address)}><Icon name="search" />{tr("Scan token")}</button>
          <button id="refresh" type="button" className="ghost" disabled={t.loading || !t.hasToken || t.retrySeconds>0}
            onClick={() => { void t.refresh(); recheck(); }}><Icon name="refresh" />{tr("Refresh")}</button>
        </form>
        <div className={`status mut ${t.loading ? 'loading' : ''}`} role="status">{status}</div>
        <div className="feed-strip">
          {([['DexScreener',marketState],['RugCheck',safetyState]] as const).map(([source,state])=>
            <span key={source} className={state==='Fresh'?'feed-fresh':state==='Updating'?'mut':'feed-warning'}>{source} · {tr(state)}</span>)}
          {t.retrySeconds>0 && <span className="mut">{tr('Next request in {seconds}s',{seconds:t.retrySeconds})}</span>}
        </div>
      </section>
      {(t.error || t.stale) && <div className="msg" role="alert">
        {tr(t.error || 'Market data refresh failed')}
        {t.stale && t.pairs.length>0 && ' '+tr('Showing last successful results; figures may be stale.')}
      </div>}
      {t.diagnostics && (
        <details id="diag" className="panel">
          <summary>{tr("Connection diagnostics")}</summary>
          {t.diagnostics.map(([k, v]) => <div key={k}><span className="mut">{k}: </span>{v}</div>)}
        </details>
      )}
      <DiscoveryPanel onScan={(mint,pool) => { setInput(mint); t.scan(mint,pool); recheck(); document.getElementById("overview")?.scrollIntoView({behavior:"smooth",block:"start"}); }} />
      <section id="overview" className="stack section-anchor" aria-label={tr("Market overview")}>
        <div className="section-label">{tr('Market overview')}</div>
        {pair ? (
          <>
            <PriceHeader pair={pair} />
            <MarketStats pair={pair} />
            <MarketSummary pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.stale} safetyLoading={safety.loading} />
            <Analysis key={pair.baseToken.address+":"+pair.pairAddress+":"+lang} pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.stale} safetyLoading={safety.loading} />
            {/* Both panels belong to the selected pool. Discard them together on a switch. */}
            <div className="study-tools" key={pair.baseToken.address+':'+pair.pairAddress}>
              <ExitQuote pair={pair} decimals={safety.data?.decimals ?? null} stale={t.stale} />
              {t.updated && <HistoryPanel pair={pair} updated={t.updated} stale={t.stale} safety={safety.data} />}
            </div>
          </>
        ) : (
          <section className="panel empty">
            <Icon name="chart" />
            <h2>{tr(t.loading ? 'Loading market data' : 'No selected market pair')}</h2>
            <p>{tr(t.loading ? 'Fetching available Solana markets…' : 'Scan a mint address or select an available DEX pair below.')}</p>
          </section>
        )}
      </section>
      <section id="tools" className="stack section-anchor">
        <div className="section-label">{tr('Compare & alerts')}</div>
        <Compare pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.stale} safetyLoading={safety.loading}
          scan={(mint,pool)=>{setInput(mint);t.scan(mint,pool);recheck();document.getElementById('overview')?.scrollIntoView();}} />
        <Alerts key={pair?.pairAddress} pair={pair} safety={null} marketUpdated={t.updated} marketStale={t.stale} safetyLoading={false}/>
      </section>
      {t.pairs.length > 0 && (
        <section id="pairs" className="stack section-anchor" aria-label={tr("DEX pair selection")}>
          <div className="pair-picker panel">
            <label htmlFor="selected-pair"><span>{tr("DEX trading pair")}</span></label>
            <select id="selected-pair" value={t.selected ?? ''} onChange={(e) => t.select(e.target.value)}>
              {!t.selected && <option value="" disabled>{tr("Choose a pair")}</option>}
              {t.pairs.map(p => <option value={p.pairAddress} key={p.pairAddress}>
                {p.dexId || 'DEX'} · {p.baseToken.symbol || '?'} / {p.quoteToken?.symbol || '?'} · {p.pairAddress.slice(0, 6)}…{p.pairAddress.slice(-4)}
              </option>)}
            </select>
          </div>
          <details className="pair-details panel">
            <summary>{tr('Compare all {count} DEX pairs',{count:t.pairs.length})}</summary>
            <PairSelector pairs={t.pairs} selected={t.selected} excluded={t.excluded} onSelect={t.select} />
          </details>
        </section>
      )}
      {pair && (
        <section id="chart" className="stack section-anchor" aria-label={tr("Market activity")}>
          <div className="section-label">{tr('Market activity')}</div>
          <div className="chart-layout">
            <Chart pair={pair} />
            <Activity pair={pair} stale={t.stale} />
          </div>
        </section>
      )}
      {t.address && (
        <section className="stack" aria-label={tr("Risk and holders")}>
          <div className="section-label">{tr('Risk & holder intelligence')}</div>
          <RiskPanel pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.stale} safetyLoading={safety.loading}
            onRefresh={() => { void t.refresh(); recheck(); }} />
          {safetyPanel}
          {holderPanel}
        </section>
      )}
      <WalletCopyPanel creator={safety.data?.holders?.creator.address ?? null} pair={pair} updated={t.updated} stale={t.stale} loading={t.loading} onScan={(mint,pool)=>{setInput(mint);t.scan(mint,pool);recheck();}} />
      <WatchPanel pair={pair} marketUpdated={t.updated} marketStale={t.stale} marketLoading={t.loading} onScan={(mint,pool)=>{setInput(mint);t.scan(mint,pool);recheck();}} />
      <ResearchPanel pair={pair} safety={safety.data} marketUpdated={t.updated} marketStale={t.stale} marketLoading={t.loading} safetyLoading={safety.loading} />
      <PaperPanel pair={pair} marketUpdated={t.updated} marketStale={t.stale} marketLoading={t.loading} onScan={(mint,pool)=>{setInput(mint);t.scan(mint,pool);recheck();}} />
      <footer className="terminal-footer">
        <span>DexScreener · RugCheck · GeckoTerminal · CoinGecko</span>
        <span>{tr("Source-backed data, not guaranteed outcomes or financial advice.")}</span>
      </footer>
    </main>
  );
}

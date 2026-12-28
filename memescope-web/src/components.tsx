import { useLocale } from './LocaleContext';
import type { ReactNode } from 'react';
import { num, type Pair } from './api';
import { tradeSample, SCREEN } from './riskEngine';
import { NA, count, pct, price, tone, usd } from './format';
import { Icon, type IconName } from './icons';
import { xMintSearch } from './poolResearch';

const FRAMES = [['m5', '5m'], ['h1', '1h'], ['h6', '6h'], ['h24', '24h']] as const;
const wrap = { overflowWrap: 'anywhere' } as const;

function Panel({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  const {tr}=useLocale();
  return (
    <section className="panel">
      <h2><Icon name={icon} />{tr(title)}</h2>
      {children}
    </section>
  );
}

const Stat = ({ title, value, icon }: { title: string; value: string; icon: IconName }) => {
  const {tr}=useLocale(); return (
  <section className="panel stat">
    <h2><Icon name={icon} />{tr(title)}</h2>
    <div className="val cyan">{tr(value)}</div>
  </section>
);};

export function PriceHeader({ pair: p }: { pair: Pair }) {
  const {tr}=useLocale();
  return (
    <section className="panel hero">
      <div className="row between">
        <div>
          <div className="name">
            <strong>{p.baseToken.name || NA}</strong>
            <span className="chip">{p.baseToken.symbol || NA}</span>
            <span className="chip">{p.dexId || NA}</span>
          </div>
          <div className="row">
            <div className="price" id="price">{tr(price(p.priceUsd))}</div>
            <span className={`delta ${tone(p.priceChange?.h24)}`}>{tr(pct(p.priceChange?.h24))} <small>24h</small></span>
          </div>
        </div>
        <div className="market-links"><a className="link" href={`https://dexscreener.com/solana/${encodeURIComponent(p.pairAddress)}`} target="_blank" rel="noopener">
          {tr('Open on DexScreener ↗')}
        </a><a className="link" href={xMintSearch(p.baseToken.address)} target="_blank" rel="noopener noreferrer">{tr('Search X ↗')}</a><small className="mut market-link-note">{tr('X search only; live news not connected.')}</small></div>
      </div>
      <details className="compact-details"><summary>{tr("Token and pair addresses")}</summary><dl className="addresses">
        <div><dt>{tr("Pair")}</dt><dd>{p.pairAddress}</dd></div>
        <div><dt>{tr("Token")}</dt><dd>{p.baseToken.address}</dd></div>
      </dl></details>
    </section>
  );
}

export function PairSelector({ pairs, selected, excluded, onSelect }: {
  pairs: Pair[]; selected: string | null; excluded: number; onSelect: (address: string) => void;
}) {
  const {tr}=useLocale();
  return (
    <Panel icon="swap" title={tr('DEX pairs from DexScreener ({count}) · select a row to switch',{count:pairs.length})}>
      <div className="scroll">
        <table className="pairs">
          <thead>
            <tr>{['DEX / pair', 'Address', 'Price', 'Liquidity', '24h volume'].map((h) => <th key={h}>{tr(h)}</th>)}</tr>
          </thead>
          <tbody className="pick">
            {pairs.map((x, i) => (
              <tr
                key={x.pairAddress}
                tabIndex={0}
                data-pair={x.pairAddress}
                aria-selected={x.pairAddress === selected}
                onClick={() => onSelect(x.pairAddress)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(x.pairAddress);
                  }
                }}
              >
                <td>
                  {x.dexId || NA} {x.labels?.join(' ')} · {x.baseToken.symbol || NA}/{x.quoteToken?.symbol || NA}
                  {i === 0 && num(x.liquidity?.usd) !== null ? <span className="chip cyan">{tr("★ primary")}</span> : null}
                </td>
                <td>{x.pairAddress.slice(0, 6)}…{x.pairAddress.slice(-4)}</td>
                <td>{tr(price(x.priceUsd))}</td>
                <td className="cyan">{tr(usd(x.liquidity?.usd))}</td>
                <td className="cyan">{tr(usd(x.volume?.h24))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {excluded > 0 && <p className="mut">{tr('{count} pair(s) excluded because this token is not the base token.',{count:excluded})}</p>}
    </Panel>
  );
}

export function MarketStats({ pair: p }: { pair: Pair }) {
  const {tr}=useLocale();
  return (
    <>
      <dl className="panel market-strip" aria-label={tr("Market overview")}>
        <div><dt>{tr("Market cap")}</dt><dd className="cyan">{tr(usd(p.marketCap))}</dd></div>
        <div><dt>{tr("Liquidity (USD)")}</dt><dd className="cyan">{tr(usd(p.liquidity?.usd))}</dd></div>
        {FRAMES.slice(0,2).map(([k, label]) => <div key={k}>
          <dt>{label} {tr('price change')}</dt><dd className={tone(p.priceChange?.[k])}>{tr(pct(p.priceChange?.[k]))}</dd>
        </div>)}
      </dl>
      <div className="metric-disclosures"><details className="compact-details explanation"><summary>{tr("Metric guide")}</summary><ul className="explanation-list">
        <li>{tr("Market cap: estimated circulating token value (price × circulating supply), when the provider reports it.")}</li>
        <li>{tr("Liquidity: reported value of assets in the selected trading pool. It is not a guarantee that a trade can execute at the displayed price.")}</li>
        <li>{tr("Price change: percentage movement over the indicated period. Green means up; red means down, not a buy or sell signal.")}</li>
      </ul></details>
      <details className="compact-details panel"><summary>{tr("More market metrics")}</summary><div className="grid"><Stat icon="layers" title={tr("FDV")} value={usd(p.fdv)} /><Stat icon="bars" title={tr("24h volume")} value={usd(p.volume?.h24)} />{FRAMES.slice(2).map(([k,label])=><section className={`panel change ${tone(p.priceChange?.[k])}`} key={k}><h2>{label} {tr('price change')}</h2><div className="val">{tr(pct(p.priceChange?.[k]))}</div></section>)}</div></details></div>
    </>
  );
}

export function Chart({ pair }: { pair: Pair }) {
  const {tr}=useLocale();
  return (
    <Panel icon="chart" title={tr("Price chart · embedded from DexScreener for the selected pair")}>
      <div className="frame">
        <span className="mut">{tr("Loading chart from DexScreener…")}</span>
        <iframe
          key={pair.pairAddress}
          title={tr("DexScreener price chart")}
          src={`https://dexscreener.com/solana/${encodeURIComponent(pair.pairAddress)}?embed=1&theme=dark&info=0&trades=0`}
        />
      </div>
    </Panel>
  );
}

export function Activity({ pair: p, stale }: { pair: Pair; stale: boolean }) {
  const {tr}=useLocale();
  return (
    <Panel icon="bars" title={tr("Volume and buy/sell transactions")}>
      {stale && <p className="warn">{tr("Showing last successful results; figures may be stale.")}</p>}
      <div className="scroll">
        <table>
          <thead>
            <tr>{['Window', 'Volume', 'Buys', 'Sells', 'Buy share'].map((h) => <th key={h}>{tr(h)}</th>)}</tr>
          </thead>
          <tbody>
            {FRAMES.map(([k, label]) => {
              const {buys:b, sells:s, share, total} = tradeSample(p.txns?.[k]);
              return (
                <tr key={k}>
                  <td>{label}</td>
                  <td className="cyan">{tr(usd(p.volume?.[k]))}</td>
                  <td className="up">{tr(count(b))}</td>
                  <td className="down">{tr(count(s))}</td>
                  <td>
                    {stale ? tr('stale') : total !== null && total > 0 && total < SCREEN.minimumTrades
                      ? <span className="sample-note" title={tr('At least {n} trades are needed for a buy share.',{n:SCREEN.minimumTrades})}>{tr('Low sample · {n}',{n:total})}</span>
                      : share === null ? tr(NA) : (
                      <div className="share">
                        <div className="bar" title={`${share.toFixed(1)}% buys`}><i style={{ width: `${share}%` }} /></div>
                        <span>{share.toFixed(0)}%</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <details className="compact-details explanation"><summary>{tr("Volume and transactions guide")}</summary><p>{tr('At least {n} trades are needed for a buy share.',{n:SCREEN.minimumTrades})}</p><p>{tr("Volume is reported trading value. Buys and sells are transaction counts, not unique wallets; buy share is the fraction of transactions classified as buys.")}</p></details>
    </Panel>
  );
}

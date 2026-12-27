import type { ReactNode } from 'react';
import { num, type Pair } from './api';
import { NA, count, pct, price, tone, usd } from './format';
import { Icon, type IconName } from './icons';

const FRAMES = [['m5', '5m'], ['h1', '1h'], ['h6', '6h'], ['h24', '24h']] as const;
const wrap = { overflowWrap: 'anywhere' } as const;

function Panel({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return (
    <section className="panel">
      <h2><Icon name={icon} />{title}</h2>
      {children}
    </section>
  );
}

const Stat = ({ title, value, icon }: { title: string; value: string; icon: IconName }) => (
  <section className="panel stat">
    <h2><Icon name={icon} />{title}</h2>
    <div className="val cyan">{value}</div>
  </section>
);

export function PriceHeader({ pair: p }: { pair: Pair }) {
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
            <div className="price" id="price">{price(p.priceUsd)}</div>
            <span className={`delta ${tone(p.priceChange?.h24)}`}>{pct(p.priceChange?.h24)} <small>24h</small></span>
          </div>
        </div>
        <a className="link" href={`https://dexscreener.com/solana/${encodeURIComponent(p.pairAddress)}`} target="_blank" rel="noopener">
          Open on DexScreener ↗
        </a>
      </div>
      <dl className="addresses">
        <div><dt>Pair</dt><dd>{p.pairAddress}</dd></div>
        <div><dt>Token</dt><dd>{p.baseToken.address}</dd></div>
      </dl>
    </section>
  );
}

export function PairSelector({ pairs, selected, excluded, onSelect }: {
  pairs: Pair[]; selected: string | null; excluded: number; onSelect: (address: string) => void;
}) {
  return (
    <Panel icon="swap" title={`DEX pairs from DexScreener (${pairs.length}) · select a row to switch`}>
      <div className="scroll">
        <table className="pairs">
          <thead>
            <tr>{['DEX / pair', 'Address', 'Price', 'Liquidity', '24h volume'].map((h) => <th key={h}>{h}</th>)}</tr>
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
                  {i === 0 && num(x.liquidity?.usd) !== null ? <span className="chip cyan">★ primary</span> : null}
                </td>
                <td>{x.pairAddress.slice(0, 6)}…{x.pairAddress.slice(-4)}</td>
                <td>{price(x.priceUsd)}</td>
                <td className="cyan">{usd(x.liquidity?.usd)}</td>
                <td className="cyan">{usd(x.volume?.h24)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {excluded > 0 && <p className="mut">{excluded} pair(s) excluded because this token is not the base token.</p>}
    </Panel>
  );
}

export function MarketStats({ pair: p }: { pair: Pair }) {
  return (
    <>
      <div className="grid">
        <Stat icon="cap" title="Market cap" value={usd(p.marketCap)} />
        <Stat icon="layers" title="FDV" value={usd(p.fdv)} />
        <Stat icon="drop" title="Liquidity (USD)" value={usd(p.liquidity?.usd)} />
        <Stat icon="bars" title="24h volume" value={usd(p.volume?.h24)} />
      </div>
      <div className="grid">
        {FRAMES.map(([k, label]) => {
          const change = p.priceChange?.[k];
          return (
            <section className={`panel change ${tone(change)}`} key={k}>
              <h2>{label} price change</h2>
              <div className="val">{pct(change)}</div>
            </section>
          );
        })}
      </div>
    </>
  );
}

export function Chart({ pair }: { pair: Pair }) {
  return (
    <Panel icon="chart" title="Price chart · embedded from DexScreener for the selected pair">
      <div className="frame">
        <span className="mut">Loading chart from DexScreener…</span>
        <iframe
          key={pair.pairAddress}
          title="DexScreener price chart"
          src={`https://dexscreener.com/solana/${encodeURIComponent(pair.pairAddress)}?embed=1&theme=dark&info=0&trades=0`}
        />
      </div>
    </Panel>
  );
}

export function Activity({ pair: p }: { pair: Pair }) {
  return (
    <Panel icon="bars" title="Volume and buy/sell transactions">
      <div className="scroll">
        <table>
          <thead>
            <tr>{['Window', 'Volume', 'Buys', 'Sells', 'Buy share'].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {FRAMES.map(([k, label]) => {
              const b = num(p.txns?.[k]?.buys);
              const s = num(p.txns?.[k]?.sells);
              const share = b !== null && s !== null && b + s > 0 ? (b / (b + s)) * 100 : null;
              return (
                <tr key={k}>
                  <td>{label}</td>
                  <td className="cyan">{usd(p.volume?.[k])}</td>
                  <td className="up">{count(b)}</td>
                  <td className="down">{count(s)}</td>
                  <td>
                    {share === null ? NA : (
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
    </Panel>
  );
}

import type { ReactNode } from 'react';
import { num, type Pair } from './api';
import { NA, count, pct, price, tone, usd } from './format';

const FRAMES = [['m5', '5m'], ['h1', '1h'], ['h6', '6h'], ['h24', '24h']] as const;
const wrap = { overflowWrap: 'anywhere' } as const;

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

const Stat = ({ title, value, className = '' }: { title: string; value: string; className?: string }) => (
  <Panel title={title}>
    <div className={`val ${className}`}>{value}</div>
  </Panel>
);

export function PriceHeader({ pair: p }: { pair: Pair }) {
  return (
    <section className="panel">
      <div className="row between">
        <div>
          <h2>{p.baseToken.name || NA} ({p.baseToken.symbol || NA}) · {p.dexId || NA}</h2>
          <div className="price" id="price">{price(p.priceUsd)}</div>
        </div>
        <a href={`https://dexscreener.com/solana/${encodeURIComponent(p.pairAddress)}`} target="_blank" rel="noopener">
          Open on DexScreener ↗
        </a>
      </div>
      <div className="mut" style={wrap}>Pair {p.pairAddress}</div>
      <div className="mut" style={wrap}>Token {p.baseToken.address}</div>
    </section>
  );
}

export function PairSelector({ pairs, selected, excluded, onSelect }: {
  pairs: Pair[]; selected: string | null; excluded: number; onSelect: (address: string) => void;
}) {
  return (
    <Panel title={`DEX pairs from DexScreener (${pairs.length}) · select a row to switch`}>
      <div className="scroll">
        <table>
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
                  {i === 0 && num(x.liquidity?.usd) !== null ? ' ★ primary' : ''}
                </td>
                <td>{x.pairAddress.slice(0, 6)}…{x.pairAddress.slice(-4)}</td>
                <td>{price(x.priceUsd)}</td>
                <td>{usd(x.liquidity?.usd)}</td>
                <td>{usd(x.volume?.h24)}</td>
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
        <Stat title="Market cap" value={usd(p.marketCap)} />
        <Stat title="FDV" value={usd(p.fdv)} />
        <Stat title="Liquidity (USD)" value={usd(p.liquidity?.usd)} />
        <Stat title="24h volume" value={usd(p.volume?.h24)} />
      </div>
      <div className="grid">
        {FRAMES.map(([k, label]) => (
          <Stat key={k} title={`${label} price change`} value={pct(p.priceChange?.[k])} className={tone(p.priceChange?.[k])} />
        ))}
      </div>
    </>
  );
}

export function Chart({ pair }: { pair: Pair }) {
  return (
    <Panel title="Price chart · embedded from DexScreener for the selected pair">
      <iframe
        key={pair.pairAddress}
        title="DexScreener price chart"
        src={`https://dexscreener.com/solana/${encodeURIComponent(pair.pairAddress)}?embed=1&theme=dark&info=0&trades=0`}
      />
    </Panel>
  );
}

export function Activity({ pair: p }: { pair: Pair }) {
  return (
    <Panel title="Volume and buy/sell transactions">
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
                  <td>{usd(p.volume?.[k])}</td>
                  <td className="up">{count(b)}</td>
                  <td className="down">{count(s)}</td>
                  <td>
                    {share === null ? NA : (
                      <div className="bar" title={`${share.toFixed(1)}% buys`}><i style={{ width: `${share}%` }} /></div>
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

import { THRESHOLDS as T, type Holding } from './holders';
import { NA, count } from './format';
import type { Safety } from './safety';
import { Icon } from './icons';
import { Tiles } from './states';

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
function percent(v: number | null) {
  if (v === null) return NA;
  if (v > 0 && v < 0.01) return '<0.01%';
  if (v > 99.99 && v < 100) return '>99.99%';
  return `${v.toFixed(2)}%`;
}

function Wallet({ address }: { address: string }) {
  return (
    <a href={`https://solscan.io/account/${encodeURIComponent(address)}`} target="_blank" rel="noopener" title={address}>
      {short(address)} ↗
    </a>
  );
}

function Item({ label, value, className = '', address }: {
  label: string; value: string; className?: string; address?: string | null;
}) {
  return (
    <div className="tile">
      <h2>{label}</h2>
      <div className={`val ${className}`}>{value}</div>
      {address && <Wallet address={address} />}
    </div>
  );
}

function Special({ title, holding }: { title: string; holding: Holding }) {
  return (
    <div className="tile">
      <h2>{title}</h2>
      <div className="val">{percent(holding.pct)}</div>
      {holding.address && <div><Wallet address={holding.address} /></div>}
      <div className="mut">{holding.note}</div>
    </div>
  );
}

export function HolderPanel({ loading, data, error, onRetry }: {
  loading: boolean; data: Safety | null; error: string; onRetry: () => void;
}) {
  const h = data?.holders ?? null;
  const tone = h?.dominance === 'High' ? 'down' : h?.dominance === 'Moderate' ? 'warn' : '';
  return (
    <section className="panel" id="holders" aria-busy={loading}>
      <div className="row between">
        <h2><Icon name="users" />Holder analysis · RugCheck sample</h2>
        <button type="button" className="ghost" onClick={onRetry} disabled={loading}>Reload holders</button>
      </div>
      {loading && <div className="mut loading">Loading holder data…</div>}
      {loading && !data && <Tiles n={8} />}
      {!loading && (error || (data && !h)) && (
        <div className="msg" role="alert">Holder data unavailable. {error || data?.problems.find((p) => p.startsWith('Full report')) || 'The full RugCheck report did not load.'}</div>
      )}
      {data && h && (
        <div className="stack">
          <div className="grid">
            <Item label="Top 10 · filtered" value={percent(h.excludingPools)} className="cyan" />
            <Item label="Top 20 · filtered" value={percent(h.top20ExcludingPools)} className="cyan" />
            <Item label="Largest · filtered" value={percent(h.largestWallet)} address={h.largestAddress} />
            <Item label="Whale dominance" value={h.dominance ?? NA} className={h.dominance ? `badge ${tone || 'mut'}` : ''} />
            <Item label="Top 10 · all" value={percent(h.includingPools)} />
            <Item label="Top 20 · all" value={percent(h.top20IncludingPools)} />
            <Item label="Supply in sample" value={percent(h.coverage)} />
            <Item label="Holder accounts · total" value={count(h.total)} />
          </div>
          <div className="note" role="status">
            {h.top && h.top.length > 0 && (
              <div><strong>{count(h.accountCount)} accounts · {count(h.ownerCount)} owners · {count(h.eligibleCount)} eligible</strong></div>
            )}
            <div>{h.basis === 'raw' ? 'Shares use raw balances divided by total mint supply.' :
              h.basis === 'reported' ? 'Shares are provider percentages. Raw balances are unavailable.' : 'Shares unavailable.'}</div>
            Filtered results exclude identified pools, bonding curves, burn addresses,
            lockers and the system program. Unidentified accounts may remain.
            {h.dataIssues.map(note => <div key={note} className="warn">{note}</div>)}
          </div>
          <div className="grid three">
            <Special title="Reported creator" holding={h.creator} />
            <Special title="Pump.fun bonding curve" holding={h.curve} />
            <div className="tile">
              <h2>Linked accounts · estimate</h2>
              <div className="val">{count(h.insiderCount)}</div>
              <div className="mut">RugCheck groups · {count(h.networks?.count)}</div>
              <div className="mut">Active in largest group · {count(h.networks?.largestActive)}</div>
            </div>
          </div>
          {!!h.top?.length && (
            <details>
              <summary>View {h.top.length} listed owners and exclusions</summary>
              <div className="scroll">
                <table aria-label="Reported owners by share of total supply">
                  <thead><tr>{['#', 'Owner', 'All', 'Filtered', 'Classification'].map(c => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {h.top.map((x, i) => (
                      <tr key={x.wallet}>
                        <td>{i + 1}</td>
                        <td><Wallet address={x.wallet} /></td>
                        <td>{percent(x.pct)}</td>
                        <td>{x.eligiblePct === 0 ? 'Excluded' : percent(x.eligiblePct)}</td>
                        <td>
                          {x.excluded.length ? x.excluded.join(' / ') : x.label || 'Unclassified'}
                          {x.excluded.includes('Pool') && x.label && x.label !== 'Pool' && ` · ${x.label}`}
                          {x.excluded.length > 0 && x.eligiblePct !== null && x.eligiblePct > 0 && ' · partial'}
                          {x.insider && ' · linked by RugCheck'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
          <details className="note">
            <summary>How to read these figures</summary>
            <p>Ranks cover the reported token accounts grouped by owner. Each filtered ranking is calculated
              again after exclusions. A shorter list counts only if the sample accounts for all supply.
              Shares can miss unlisted accounts. An excluded address does not prove a token burn.</p>
            <p>Whale dominance uses filtered shares. High means the top 10 reach {T.highTop10}% or a single
              owner reaches {T.highSingle}%. Moderate starts at {T.moderateTop10}% or {T.moderateSingle}% respectively.
              Lower means both are below those thresholds. These estimates cannot establish safety.</p>
            <p>RugCheck groups can overlap. Links do not establish common ownership or wrongdoing.</p>
          </details>
          <div className="mut">
            Fetched {data.checked.toLocaleString()}. RugCheck may cache reports. Holder measurement time is unknown.
          </div>
        </div>
      )}
    </section>
  );
}

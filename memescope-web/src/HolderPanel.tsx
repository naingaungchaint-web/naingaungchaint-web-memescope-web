import { THRESHOLDS as T, type Holding } from './holders';
import { NA, count } from './format';
import type { Safety } from './safety';
import { Icon } from './icons';
import { Tiles } from './states';

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
const percent = (v: number | null) => (v === null ? NA : `${v.toFixed(2)}%`);

function Wallet({ address }: { address: string }) {
  return (
    <a href={`https://solscan.io/account/${encodeURIComponent(address)}`} target="_blank" rel="noopener" title={address}>
      {short(address)} ↗
    </a>
  );
}

function Item({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="tile">
      <h2>{label}</h2>
      <div className={`val ${className}`}>{value}</div>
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
        <h2><Icon name="users" />Holder analysis · RugCheck</h2>
        <button type="button" className="ghost" onClick={onRetry} disabled={loading}>Reload holders</button>
      </div>
      {loading && <div className="mut loading">Loading holder data…</div>}
      {loading && !data && <Tiles n={4} />}
      {!loading && (error || (data && !h)) && (
        <div className="msg" role="alert">Holder data unavailable. {error || data?.problems.find((p) => p.startsWith('Full report')) || 'The full RugCheck report did not load.'}</div>
      )}
      {data && h && (
        <div className="stack">
          <div className="grid">
            <Item label="Total holders" value={count(h.total)} />
            <Item label="Top 10, including pools" value={percent(h.includingPools)} />
            <Item label="Top 10, excluding known pools/burn" value={percent(h.excludingPools)} />
            <Item label="Top 20, including pools" value={percent(h.top20IncludingPools)} />
            <Item label="Top 20, excluding known pools/burn" value={percent(h.top20ExcludingPools)} />
            <Item label="Largest reported non-pool wallet" value={percent(h.largestWallet)} />
            <Item label="Whale dominance" value={h.dominance ?? NA} className={h.dominance ? `badge ${tone || 'mut'}` : ''} />
          </div>
          <div className="note">
            Whale dominance ignores identified pool, bonding curve and burn accounts. <b>High:</b> top 10 wallets hold {T.highTop10}% or more, or one
            wallet holds {T.highSingle}% or more. <b>Moderate:</b> top 10 hold {T.moderateTop10}% or more, or one holds{' '}
            {T.moderateSingle}% or more. <b>Lower:</b> below both. This is this app's rule of thumb, not an official rating,
            and "Lower" does not mean safe.
          </div>
          <div className="grid three">
            <Special title="Creator holdings" holding={h.creator} />
            <Special title="Bonding curve holdings" holding={h.curve} />
            <div className="tile">
              <h2>Linked insiders (estimate)</h2>
              <div className="val">{count(h.insiderCount)}</div>
              <div className="mut">RugCheck's estimated linked insider count. It is not confirmed wrongdoing.</div>
            </div>
          </div>
          <div>
            <h2>Top 20 reported holders, pools included</h2>
            {h.top === null && <div className="mut">{NA}. RugCheck did not return a usable holder list.</div>}
            {h.top?.length === 0 && <div className="mut">RugCheck returned no holders.</div>}
            {!!h.top?.length && (
              <div className="scroll">
                <table>
                  <thead><tr>{['#', 'Wallet', 'Share', 'Type'].map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {h.top.map((x, i) => (
                      <tr key={x.wallet}>
                        <td>{i + 1}</td>
                        <td><Wallet address={x.wallet} /></td>
                        <td>{percent(x.pct)}</td>
                        <td>{x.isPool ? x.label || 'Pool' : x.label || 'Wallet'}{x.insider ? ' · insider (RugCheck)' : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {h.dataIssues.length > 0 && <div className="msg" role="status">
            <b>Data quality:</b> {h.dataIssues.join(' ')}
          </div>}
          <div className="mut">
            Fetched {data.checked.toLocaleString()}. RugCheck does not say when the holder figures were measured. Based on its
            largest token accounts, grouped by wallet. Shares use RugCheck's reported supply percentages, not a complete on-chain holder census. Insufficient or conflicting data is shown as unavailable. Excluding known pools takes the next reported non-pool/non-burn wallets.
          </div>
        </div>
      )}
    </section>
  );
}

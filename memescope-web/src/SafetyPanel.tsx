import { NA, usd } from './format';
import { Icon } from './icons';
import { Tiles } from './states';
import type { Authority, Safety } from './safety';

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
const percent = (v: number | null) => (v === null ? 'Unknown' : `${v.toFixed(2)}%`);
const authorityText = (a: Authority) =>
  a.state === 'revoked' ? 'Revoked' : a.state === 'enabled' ? `Enabled (${short(a.address!)})` : 'Unknown';
const authorityClass = (a: Authority) => (a.state === 'enabled' ? 'down' : a.state === 'unknown' ? 'mut' : '');

function Item({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="tile">
      <h2>{label}</h2>
      <div className={`val ${className}`}>{value}</div>
    </div>
  );
}

export function SafetyPanel({ loading, data, error, onRetry, selectedPair }: {
  loading: boolean; data: Safety | null; error: string; onRetry: () => void; selectedPair: string | null;
}) {
  const tone = { bad: 'down', warn: 'warn', neutral: 'mut' } as const;
  const badge = data ? `badge ${tone[data.level.tone]}` : '';
  return (
    <section className="panel" id="safety" aria-busy={loading}>
      <div className="row between">
        <h2><Icon name="shield" />Token safety · RugCheck</h2>
        <button type="button" className="ghost" onClick={onRetry} disabled={loading}>Check again</button>
      </div>
      {loading && <div className="mut loading">Loading RugCheck report…</div>}
      {loading && !data && <Tiles n={8} />}
      {error && <div className="msg" role="alert">Safety data unavailable: {error} This says nothing about whether the token is safe.</div>}
      {data && (
        <div className="stack">
          {data.problems.map((p) => <div key={p} className="msg">{p}</div>)}
          <div className="grid">
            <Item label="Risk level" value={data.level.label} className={badge} />
            <Item label="Risk score (higher is riskier)" value={data.score === null ? 'Unknown' : `${data.score} / 100`} />
            <Item label="Mint authority" value={authorityText(data.mint)} className={authorityClass(data.mint)} />
            <Item label="Freeze authority" value={authorityText(data.freeze)} className={authorityClass(data.freeze)} />
            <Item label="LP locked (RugCheck summary)" value={percent(data.lockedPct)} />
            <Item label="Market liquidity (RugCheck)" value={data.totalLiquidityUsd === null ? NA : usd(data.totalLiquidityUsd)} />
            <Item label="Verification" value={data.verification} />
            <Item label="Token supply (RugCheck)" value={data.supply ?? 'Unknown'} />
            <Item label="LP burned separately" value="Not reported" />
            <Item label="Rugged flag" value={data.rugged === null ? 'Unknown' : data.rugged ? 'Yes' : 'Not flagged'} className={data.rugged ? 'down' : ''} />
          </div>

          {data.metadata && <div className="note">RugCheck metadata: {data.metadata.name || 'Unknown name'} {data.metadata.symbol ? `(${data.metadata.symbol})` : ''}</div>}
          <div>
            <h2 className="warn"><Icon name="alert" />Warnings</h2>
            {data.risks === null && <div className="mut">Unknown. RugCheck did not return a usable risk list.</div>}
            {data.risks?.length === 0 && <div className="mut">RugCheck listed no risk items. That does not prove the token is safe.</div>}
            <ul className="risks">
              {data.risks?.map((r, i) => (
                <li key={i}>
                  <strong className={r.level === 'danger' || r.level === 'critical' ? 'down' : 'warn'}>{(r.level || 'risk').toUpperCase()}</strong>{' '}
                  {r.name}{r.value && ` (${r.value})`}
                  {r.description && <div className="mut">{r.description}</div>}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Liquidity pools</h2>
            {!data.markets?.length ? (
              <div className="mut">{data.markets ? 'RugCheck listed no pools.' : 'Pool data unavailable.'}</div>
            ) : (
              <div className="scroll">
                <table>
                  <thead><tr>{['Pool', 'Address', 'Liquidity', 'LP locked', 'Locked value'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {data.markets.slice(0, 10).map((m, i) => (
                      <tr key={i} aria-selected={m.address === selectedPair}>
                        <td>{m.type || NA}{m.address === selectedPair ? ' (selected)' : ''}</td>
                        <td title={m.address}>{m.address ? short(m.address) : NA}</td>
                        <td>{usd(m.liquidityUsd)}</td>
                        <td>{percent(m.lockedPct)}</td>
                        <td>{usd(m.lockedUsd)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="mut">
            Checked {data.checked.toLocaleString()}. RugCheck's figures may be cached. It reports LP as locked and does not list burned LP
            separately here. This is not financial advice.
          </div>
        </div>
      )}
    </section>
  );
}

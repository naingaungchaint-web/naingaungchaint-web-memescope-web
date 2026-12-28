import { useLocale } from './LocaleContext';
import { NA, usd } from './format';
import { Icon } from './icons';
import { Tiles } from './states';
import { rugCooldownMessage, RUG_LIMIT_MESSAGE } from './safetyData';
import type { Authority, Safety } from './safety';

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
const percent = (v: number | null) => (v === null ? 'Unknown' : `${v.toFixed(2)}%`);
const authorityText = (a: Authority) =>
  a.state === 'revoked' ? 'Revoked' : a.state === 'enabled' ? `Enabled (${short(a.address!)})` : 'Unknown';
const authorityClass = (a: Authority) => (a.state === 'enabled' ? 'down' : a.state === 'unknown' ? 'mut' : '');

function Item({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  const {tr}=useLocale();
  return (
    <div className="tile">
      <h2>{tr(label)}</h2>
      <div className={`val ${className}`}>{value.startsWith('Enabled (')?tr('Enabled')+value.slice('Enabled'.length):tr(value)}</div>
    </div>
  );
}

export function SafetyPanel({ loading, data, error, onRetry, selectedPair, retrySeconds = 0 }: {
  loading: boolean; data: Safety | null; error: string; onRetry: () => void; selectedPair: string | null; retrySeconds?:number;
}) {
  const {tr,lang}=useLocale();
  const level = data?.level.label ?? 'Unknown';
  const badgeTone = data?.level.tone === 'bad' ? 'down' : data?.level.tone === 'warn' ? 'warn' : level === 'No flags reported' ? 'safety-no-flags' : 'mut';
  return (
    <section className="panel" id="safety" aria-busy={loading}>
      <div className="row between">
        <div className="safety-heading"><h2><Icon name="shield" />{tr("Token safety · RugCheck")}</h2>
          <span className={`safety-badge ${badgeTone}`} aria-label={`${tr("Risk level")}: ${tr(level)}`}><span className="safety-dot" aria-hidden="true" />{tr(level)}</span>
        </div>
        <button type="button" className="ghost" onClick={onRetry} disabled={loading||retrySeconds>0}>{tr("Check again")}</button>
      </div>
      {(retrySeconds>0||error===RUG_LIMIT_MESSAGE)&&<div className="msg" role="status" aria-live="off">{rugCooldownMessage(lang,retrySeconds)}</div>}
      {loading && <div className="mut loading">{tr("Loading RugCheck report…")}</div>}
      {loading && !data && <Tiles n={8} />}
      {error && error!==RUG_LIMIT_MESSAGE && <div className="msg" role="alert">{tr('Safety data unavailable:')} {tr(error)} {tr('This says nothing about whether the token is safe.')}</div>}
      {data && (
        <div className="stack">
          {data.problems.map((p) => <div key={p} className="msg">{tr('Provider details (original language)')}: {p.includes(RUG_LIMIT_MESSAGE) ? p.replace(RUG_LIMIT_MESSAGE,rugCooldownMessage(lang,retrySeconds)) : p}</div>)}
          <div className="grid">
            <Item label={tr("Risk score (higher is riskier)")} value={data.score === null ? 'Unknown' : `${data.score} / 100`} />
            <Item label={tr("Mint authority")} value={authorityText(data.mint)} className={authorityClass(data.mint)} />
            <Item label={tr("Freeze authority")} value={authorityText(data.freeze)} className={authorityClass(data.freeze)} />
            <Item label={tr("LP locked (RugCheck summary)")} value={percent(data.lockedPct)} />
            <Item label={tr("Market liquidity (RugCheck)")} value={data.totalLiquidityUsd === null ? NA : usd(data.totalLiquidityUsd)} />
            <Item label={tr("Verification")} value={data.verification} />
            <Item label={tr("Token supply (RugCheck)")} value={data.supply ?? 'Unknown'} />
            <Item label={tr("LP burned separately")} value={tr("Not reported")} />
            <Item label={tr("Rugged flag")} value={data.rugged === null ? 'Unknown' : data.rugged ? 'Yes' : 'Not flagged'} className={data.rugged ? 'down' : ''} />
          </div>

          {data.metadata && <div className="note">{tr('RugCheck metadata:')} {data.metadata.name || tr('Unknown name')} {data.metadata.symbol ? `(${data.metadata.symbol})` : ''}</div>}
          <div>
            <h2 className="warn"><Icon name="alert" />{tr("Warnings")}</h2>
            {data.risks === null && <div className="mut">{tr("Unknown. RugCheck did not return a usable risk list.")}</div>}
            {data.risks?.length === 0 && <div className="mut">{tr("RugCheck listed no risk items. That does not prove the token is safe.")}</div>}
            {Boolean(data.risks?.length)&&<div className="mut">{tr('Provider details (original language)')}</div>}
            <ul className="risks">
              {data.risks?.map((r, i) => (
                <li key={i}>
                  <strong className={r.level === 'danger' || r.level === 'critical' ? 'down' : 'warn'}>{(r.level || 'risk').toUpperCase()}</strong>{' '}
                  {r.name}{r.value && ` (${r.value})`}
                  {r.description && ((r.level === 'danger' || r.level === 'critical') ? <div className="mut">{r.description}</div> : <details className="explanation inline-explanation"><summary>{tr("Warning details")}</summary><p>{r.description}</p></details>)}
                </li>
              ))}
            </ul>
          </div>

          <details className="compact-details">
            <summary>{tr("Liquidity pools")}</summary>
            {!data.markets?.length ? (
              <div className="mut">{tr(data.markets ? 'RugCheck listed no pools.' : 'Pool data unavailable.')}</div>
            ) : (
              <div className="scroll">
                <table>
                  <thead><tr>{['Pool', 'Address', 'Liquidity', 'LP locked', 'Locked value'].map((h) => <th key={h}>{tr(h)}</th>)}</tr></thead>
                  <tbody>
                    {data.markets.slice(0, 10).map((m, i) => (
                      <tr key={i} aria-selected={m.address === selectedPair}>
                        <td>{m.type || NA}{m.address === selectedPair ? ' ('+tr('selected')+')' : ''}</td>
                        <td title={m.address}>{m.address ? short(m.address) : NA}</td>
                        <td>{tr(usd(m.liquidityUsd))}</td>
                        <td>{tr(percent(m.lockedPct))}</td>
                        <td>{tr(usd(m.lockedUsd))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>
          <div className="mut">{tr("Provider fetched")} {data.checked.toLocaleString()}</div>
          <details className="compact-details"><summary>{tr("Data source & limits")}</summary><div className="mut">
            {tr("Checked {date}. RugCheck's figures may be cached. It reports LP as locked and does not list burned LP separately here. This is not financial advice.",{date:data.checked.toLocaleString()})}
          </div></details>
        </div>
      )}
    </section>
  );
}

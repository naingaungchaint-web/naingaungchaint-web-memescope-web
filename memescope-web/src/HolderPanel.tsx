import { useLocale } from './LocaleContext';
import { THRESHOLDS as T, holderShareBand, type Holding } from './holders';
import { NA, count } from './format';
import type { Safety } from './safety';
import { Icon } from './icons';
import { Tiles } from './states';
import { rugCooldownMessage, RUG_LIMIT_MESSAGE } from './safetyData';

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
const percent = (v: number | null) => (v === null ? NA : `${v.toFixed(2)}%`);

function Wallet({ address }: { address: string }) {
  return (
    <a href={`https://solscan.io/account/${encodeURIComponent(address)}`} target="_blank" rel="noopener" title={address}>
      {short(address)} ↗
    </a>
  );
}

function Item({ label, value, band }: { label: string; value: string; band?: ReturnType<typeof holderShareBand> }) {
  const {tr}=useLocale();
  return (
    <div className="tile">
      <h2>{tr(label)}</h2>
      <div className={`val ${band === 'High' ? 'down' : band === 'Moderate' ? 'warn' : band === 'Unknown' || value === NA ? 'mut' : ''}`} title={band ? tr(band) : undefined}>{tr(value)}{band && <span className="sr-only"> · {tr(band)}</span>}</div>
    </div>
  );
}

function Special({ title, holding }: { title: string; holding: Holding }) {
  const {tr}=useLocale();
  return (
    <div className="tile">
      <h2>{tr(title)}</h2>
      <div className="val">{tr(percent(holding.pct))}</div>
      {holding.address && <div><Wallet address={holding.address} /></div>}
      <div className="mut">{tr(holding.note)}</div>
    </div>
  );
}

export function HolderPanel({ loading, data, error, onRetry, retrySeconds = 0 }: {
  loading: boolean; data: Safety | null; error: string; onRetry: () => void; retrySeconds?:number;
}) {
  const {tr,lang}=useLocale();
  const h = data?.holders ?? null;
  const dominance = h?.dominance ?? 'Unknown';
  const tone = dominance === 'High' ? 'down' : dominance === 'Moderate' ? 'warn' : dominance === 'Lower' ? 'safety-no-flags' : 'mut';
  return (
    <section className="panel" id="holders" aria-busy={loading}>
      <div className="row between">
        <div className="safety-heading"><h2><Icon name="users" />{tr("Holder analysis · RugCheck")}</h2>
          <span className={`safety-badge ${tone}`}><span className="safety-dot" aria-hidden="true" />{tr("Whale dominance")}: {tr(dominance)}</span>
        </div>
        <button type="button" className="ghost" onClick={onRetry} disabled={loading||retrySeconds>0}>{tr("Reload holders")}</button>
      </div>
      {(retrySeconds>0||error===RUG_LIMIT_MESSAGE)&&<div className="msg" role="status" aria-live="off">{rugCooldownMessage(lang,retrySeconds)}</div>}
      {loading && <div className="mut loading">{tr("Loading holder data…")}</div>}
      {loading && !data && <Tiles n={4} />}
      {!loading && ((error && error!==RUG_LIMIT_MESSAGE) || (data && !h)) && (
        <div className="msg" role="alert">{tr('Holder data unavailable.')} {tr(error) || data?.problems.find((p) => p.startsWith('Full report'))?.replace(RUG_LIMIT_MESSAGE,rugCooldownMessage(lang,retrySeconds)) || tr('The full RugCheck report did not load.')}</div>
      )}
      {data && h && (
        <div className="stack">
          <div className="grid">
            <Item label={tr("Total holders")} value={count(h.total)} />
            <Item label={tr("Top 10, including pools")} value={percent(h.includingPools)} />
            <Item label={tr("Top 10, excluding known pools/burn")} value={percent(h.excludingPools)} band={holderShareBand(h.excludingPools, 'top10')} />
            <Item label={tr("Top 20, including pools")} value={percent(h.top20IncludingPools)} />
            <Item label={tr("Top 20, excluding known pools/burn")} value={percent(h.top20ExcludingPools)} />
            <Item label={tr("Largest reported non-pool wallet")} value={percent(h.largestWallet)} band={holderShareBand(h.largestWallet, 'single')} />
          </div>
          <details className="compact-details explanation"><summary>{tr("Whale dominance is a screening heuristic, not a safety rating.")}</summary><p><strong>{tr("Whale dominance methodology")}</strong></p><p>{tr("Whale dominance ignores identified pool, bonding curve and burn accounts. High: top 10 wallets hold {highTop}% or more, or one wallet holds {highSingle}% or more. Moderate: top 10 hold {modTop}% or more, or one holds {modSingle}% or more. Lower: below both. This is this app's rule of thumb, not an official rating, and \"Lower\" does not mean safe.",{highTop:T.highTop10,highSingle:T.highSingle,modTop:T.moderateTop10,modSingle:T.moderateSingle})}</p>
          </details>
          <div className="grid three">
            <Special title={tr("Creator holdings")} holding={h.creator} />
            <Special title={tr("Bonding curve holdings")} holding={h.curve} />
            <div className="tile">
              <h2>{tr("Linked insiders (estimate)")}</h2>
              <div className="val">{tr(count(h.insiderCount))}</div>
              <details className="explanation inline-explanation"><summary>{tr("Estimate details")}</summary><p>{tr("RugCheck's estimated linked insider count. It is not confirmed wrongdoing.")}</p></details>
            </div>
          </div>
          <details className="compact-details">
            <summary>{tr("Top 20 reported holders, pools included")}</summary>
            {h.top === null && <div className="mut">{tr(NA)}. {tr('RugCheck did not return a usable holder list.')}</div>}
            {h.top?.length === 0 && <div className="mut">{tr("RugCheck returned no holders.")}</div>}
            {!!h.top?.length && (
              <div className="scroll">
                <table>
                  <thead><tr>{['#', 'Wallet', 'Share', 'Type'].map((c) => <th key={c}>{tr(c)}</th>)}</tr></thead>
                  <tbody>
                    {h.top.map((x, i) => (
                      <tr key={x.wallet}>
                        <td>{i + 1}</td>
                        <td><Wallet address={x.wallet} /></td>
                        <td>{tr(percent(x.pct))}</td>
                        <td>{tr(x.isPool ? x.label || 'Pool' : x.label || 'Wallet')}{x.insider ? ' · '+tr('insider (RugCheck)') : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>
          {h.dataIssues.length > 0 && <div className="msg" role="status">
            <b>{tr("Data quality:")}</b> {tr('Provider details (original language)')}: {h.dataIssues.join(' ')}
          </div>}
          <div className="mut">{tr("Provider fetched")} {data.checked.toLocaleString()}</div>
          <details className="compact-details"><summary>{tr("Data source & limits")}</summary><div className="mut">
            {tr("Fetched {date}. RugCheck does not say when the holder figures were measured. Based on its largest token accounts, grouped by wallet. Shares use RugCheck's reported supply percentages, not a complete on-chain holder census. Insufficient or conflicting data is shown as unavailable. Excluding known pools takes the next reported non-pool/non-burn wallets.",{date:data.checked.toLocaleString()})}
          </div></details>
        </div>
      )}
    </section>
  );
}

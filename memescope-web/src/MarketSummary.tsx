import { useLocale } from './LocaleContext';
import { type Pair } from './api';
import { pct, usd } from './format';
import {unusualMove} from './observation';
import { assessRisk, tradeSample, riskSummary, SCREEN, volumePulse, type Flag, type RiskInput } from './riskEngine';

const labels:Record<Flag,string> = {high:'High flag',caution:'Caution',none:'No modeled flag',unknown:'Unknown'};
const style:Record<Flag,string> = {high:'down',caution:'warn',none:'',unknown:'mut'};

export function MarketSummary(input:RiskInput & {pair:Pair}) {
  const {tr}=useLocale();
  const report=assessRisk(input);
  const {token,holders}=riskSummary(report);
  const {pair,safety}=input;
  const marketOld=input.marketStale || report.marketAge===null || report.marketAge>SCREEN.marketFreshMs;
  const safetyOld=input.safetyLoading || report.safetyAge===null || report.safetyAge>SCREEN.safetyFreshMs;
  const pool=safetyOld ? riskSummary(assessRisk({...input,safety:null})).pool : riskSummary(report).pool;
  const poolLock=safety?.markets?.find(m=>m.address===pair.pairAddress)?.lockedPct;
  const pulse=volumePulse(pair);
  const move=unusualMove(pair.priceChange?.m5,pulse.change,tradeSample(pair.txns?.m5).total,marketOld);
  const lock=poolLock==null || safetyOld ? tr('Unknown') : poolLock.toFixed(2)+'%';
  const show=(flag:Flag,old:boolean) => old ? <span className="mut">{tr('Insufficient data')}</span>
    : <span className={style[flag]}>{tr(labels[flag])}</span>;
  const top=safety?.holders?.excludingPools;
  return <section className="panel overview-signals" aria-label={tr('Market summary')}>
    <dl>
      <div><dt>{tr('Token checks')}</dt><dd>{show(token,safetyOld)}</dd>
        <small>{tr('Authorities, creator and RugCheck')}</small></div>
      <div><dt>{tr('Holder concentration')}</dt><dd>{show(holders,safetyOld)}</dd>
        <small>{tr('Top 10 excluding pools')} · {top==null || safetyOld ? '—' : top.toFixed(2)+'%'}</small></div>
      <div><dt>{tr('Selected pool')} · {pair.dexId} · {pair.pairAddress.slice(0,4)}…{pair.pairAddress.slice(-4)}</dt>
        <dd>{show(pool,marketOld)}</dd>
        <small>{tr('Pool LP locked')} · {lock}</small></div>
      <div><dt>{tr('5m volume momentum')}</dt>
        <dd className={marketOld || pulse.change===null ? 'mut':''}>{marketOld ? tr('stale') : tr(pct(pulse.change))}</dd>
        <small>{tr('Previous 55m average per 5m')} · {marketOld ? '—' : tr(usd(pulse.average))}</small></div>
    </dl>
    {move && <div className="summary-foot warn" role="status"><strong>{tr(move==='up'?'Rapid rise':'Rapid fall')} · {pct(pair.priceChange?.m5)}</strong>
      <span>{tr('5m price move ≥10% with at least twice the usual volume and 20+ trades. Cause unknown.')}</span></div>}
    <div className="summary-foot">
      <span>{(safetyOld || marketOld) && <strong className="warn">{tr('Data check required')} · </strong>}{tr('Evidence coverage')} · {report.findings.filter(f=>f.flag!=='unknown').length}/{report.findings.length}</span>
      <a href="#risk-engine">{tr('All risk evidence')} ↓</a>
    </div>
  </section>;
}

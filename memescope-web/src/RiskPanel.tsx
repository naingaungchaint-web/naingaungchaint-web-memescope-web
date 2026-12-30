import { useLocale } from './LocaleContext';
import { useEffect, useState } from 'react';
import type { Pair } from './api';
import type { Safety } from './safetyData';
import { assessRisk, SCREEN, type Flag } from './riskEngine';
import { Icon } from './icons';
import { translateEvidence } from './locale';

const labels:Record<Flag,string>={high:'High flag',caution:'Caution',none:'No modeled flag',unknown:'Unknown'};
const tones:Record<Flag,string>={high:'down',caution:'warn',none:'mut',unknown:'mut'};

export function RiskPanel({pair,safety,marketUpdated,marketStale,safetyLoading,onRefresh}:{
 pair?:Pair;safety:Safety|null;marketUpdated:Date|null;marketStale:boolean;safetyLoading:boolean;onRefresh:()=>void;
}){
 const {lang,tr}=useLocale();
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer);},[]);
 const report=assessRisk({pair,safety,marketUpdated,marketStale,safetyLoading,now:Math.max(now,Date.now())});
 const safetyCurrent=report.safetyAge!==null&&report.safetyAge<=SCREEN.safetyFreshMs&&!safetyLoading;
 const marketCurrent=report.marketAge!==null&&report.marketAge<=SCREEN.marketFreshMs&&!marketStale;
 const fresh=assessRisk({pair:marketCurrent?pair:undefined,safety:safetyCurrent?safety:null,marketUpdated,marketStale,safetyLoading,now:Math.max(now,Date.now())});
 const scores=fresh.findings.map(f=>f.category==='Liquidity and pool lock'&&!marketCurrent?{...f,flag:'unknown' as const}:f);
 const seconds=(v:number|null)=>v===null?tr('Not fetched'):v<60000?tr('{n}s ago',{n:Math.floor(v/1000)}):tr('{n}m ago',{n:Math.floor(v/60000)});
 const assessed=report.findings.filter(f=>f.flag!=='unknown').length;
 const severity=report.overall==='High-risk flags'?'down':report.overall==='Caution flags'?'warn':'mut';
 return <section id="risk-engine" className="panel evidence-panel section-anchor" aria-label={tr("Evidence-based risk engine")}>
   <div className="row between"><h2><Icon name="shield"/>{tr("Evidence-based risk engine")}</h2>
     <button type="button" className="ghost" onClick={onRefresh} disabled={safetyLoading}><Icon name="refresh"/>{tr("Refresh risk inputs")}</button></div>
   <div className="risk-hero">
     <div><span className="eyebrow">{tr("RESEARCH SUMMARY · NOT A PROBABILITY")}</span><h3 className={severity}>{tr(report.overall)}</h3>
       <p className="mut">{tr("No modeled flag does not mean safe.")}</p></div>
     <div className="risk-coverage"><span className="eyebrow">{tr("EVIDENCE COVERAGE")}</span><strong>{tr('{n} of {total} categories assessable',{n:assessed,total:report.findings.length})}</strong><div className="mut">{tr('Market fetched')} {seconds(report.marketAge)} · {tr('Safety fetched')} {seconds(report.safetyAge)}</div></div>
   </div>
   {!!report.gaps.length&&<div className="risk-gap" role="status"><strong>{tr("Data gaps – review before decisions")}</strong><ul>{report.gaps.map(g=><li key={g}>{tr(g)}</li>)}</ul></div>}
   <section className="ms-box stack">
    <strong>{tr('Current risk breakdown')}</strong>
    <div className="ms-risks">{scores.map(f=>{
     const n=({high:2,caution:1,none:0,unknown:null})[f.flag];
     return <details key={f.category} className={'ms-grade '+f.flag}><summary>
       <span>{tr(f.category)}</span><b className={tones[f.flag]}>{n===null?'—':n+' / 2'} · {tr(labels[f.flag])}</b>
       <span aria-hidden="true" className="ms-band"><i/><i/></span></summary>
       <p>{translateEvidence(lang,f.evidence)}</p><small>{tr(f.source)}</small>
     </details>;
    })}</div>
    <small className="mut">{tr('Fresh evidence only. Expand a category for details. Missing inputs are unscored.')}</small>
   </section>
   <div className="risk-quick-flags">{report.findings.filter(f=>f.flag==="high"||f.flag==="caution").map(f=><span key={f.category} className={'badge '+tones[f.flag]}>{tr(f.category)} · {tr(labels[f.flag])}</span>)}</div>
   <details className="compact-details"><summary>{tr("All risk evidence")}</summary><div className="risk-categories">{report.findings.map(f=>
     <article key={f.category} className="tile risk-category"><div className="row between"><h3>{tr(f.category)}</h3><span className={`badge ${tones[f.flag]}`}>{tr(labels[f.flag])}</span></div>
       <p>{translateEvidence(lang,f.evidence)}</p><span className="chip">{tr(f.source)}</span></article>)}</div></details>
   <details className="risk-method explanation"><summary>{tr("Screening methodology and limits")}</summary><p>{tr("Rule-based analysis. No modeled flag does not mean safe, and no buy or sell recommendation is implied.")}</p>
     <div className="risk-limit-list">{report.findings.map(f=><div key={f.category}><strong>{tr(f.category)}</strong><p className="mut">{tr(f.limitation)}</p></div>)}</div>
     <p>{tr("Overall flag = highest observed category flag, not a weighted score. Missing and stale inputs are reported separately. Holder concentration uses the existing RugCheck-based documented thresholds.")}</p>
     <p>{tr("Illustrative screening thresholds (not validated predictions): pair liquidity below {high} high, below {caution} caution; selected pool LP lock below {lock}% caution; creator share at least {creatorHigh}% high or {creatorCaution}% caution; 1h absolute change at least {volatility}% or one side at least {side}% across at least {trades} 5m transactions caution. Market data age above 90s or safety fetch age above 5 minutes is stale. No historical validation, slippage estimate, ownership proof or probability of profit.",{high:'$'+SCREEN.highLiquidityBelow.toLocaleString(),caution:'$'+SCREEN.cautionLiquidityBelow.toLocaleString(),lock:SCREEN.cautionLockBelow,creatorHigh:SCREEN.highCreatorAt,creatorCaution:SCREEN.cautionCreatorAt,volatility:SCREEN.volatility1h,side:SCREEN.extremeSide*100,trades:SCREEN.minimumTrades})}</p>
   </details>
 </section>;
}

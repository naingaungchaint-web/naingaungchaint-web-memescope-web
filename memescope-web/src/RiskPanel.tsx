import { useEffect, useState } from 'react';
import type { Pair } from './api';
import type { Safety } from './safetyData';
import { assessRisk, SCREEN, type Flag } from './riskEngine';
import { Icon } from './icons';

const labels:Record<Flag,string>={high:'High flag',caution:'Caution',none:'No modeled flag',unknown:'Unknown'};
const tones:Record<Flag,string>={high:'down',caution:'warn',none:'mut',unknown:'mut'};
const seconds=(v:number|null)=>v===null?'Not fetched':v<60000?Math.floor(v/1000)+'s ago':Math.floor(v/60000)+'m ago';
export function RiskPanel({pair,safety,marketUpdated,marketStale,safetyLoading,onRefresh}:{
 pair?:Pair;safety:Safety|null;marketUpdated:Date|null;marketStale:boolean;safetyLoading:boolean;onRefresh:()=>void;
}){
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer);},[]);
 const report=assessRisk({pair,safety,marketUpdated,marketStale,safetyLoading,now:Math.max(now,Date.now())});
 const severity=report.overall==='High-risk flags'?'down':report.overall==='Caution flags'?'warn':'mut';
 return <section id="risk-engine" className="panel evidence-panel section-anchor" aria-label="Evidence-based risk engine">
   <div className="row between"><h2><Icon name="shield"/>Evidence-based risk engine</h2>
     <button type="button" className="ghost" onClick={onRefresh} disabled={safetyLoading}><Icon name="refresh"/>Refresh risk inputs</button></div>
   <div className="risk-hero">
     <div><span className="eyebrow">RESEARCH SUMMARY · NOT A PROBABILITY</span><h3 className={severity}>{report.overall}</h3>
       <p className="mut">Rule-based analysis. No modeled flag does not mean safe, and no buy or sell recommendation is implied.</p></div>
     <div className="risk-coverage"><span className="eyebrow">EVIDENCE COVERAGE</span><strong>{report.completeness}</strong><div className="mut">Market fetched {seconds(report.marketAge)} · Safety fetched {seconds(report.safetyAge)}</div></div>
   </div>
   {!!report.gaps.length&&<div className="risk-gap" role="status"><strong>Data gaps – review before decisions</strong><ul>{report.gaps.map(g=><li key={g}>{g}</li>)}</ul></div>}
   <div className="risk-categories">{report.findings.map(f=>
     <article key={f.category} className="tile risk-category"><div className="row between"><h3>{f.category}</h3><span className={`badge ${tones[f.flag]}`}>{labels[f.flag]}</span></div>
       <p>{f.evidence}</p><p className="mut">{f.limitation}</p><span className="chip">{f.source}</span></article>)}</div>
   <details className="risk-method"><summary>Screening methodology and limits</summary>
     <p>Overall flag = highest observed category flag, not a weighted score. Missing and stale inputs are reported separately. Holder concentration uses the existing RugCheck-based documented thresholds.</p>
     <p>Illustrative screening thresholds (not validated predictions): pair liquidity below ${SCREEN.highLiquidityBelow.toLocaleString()} high, below ${SCREEN.cautionLiquidityBelow.toLocaleString()} caution; selected pool LP lock below {SCREEN.cautionLockBelow}% caution; creator share at least {SCREEN.highCreatorAt}% high or {SCREEN.cautionCreatorAt}% caution; 1h absolute change at least {SCREEN.volatility1h}% or one side at least {SCREEN.extremeSide*100}% across at least {SCREEN.minimumTrades} 5m transactions caution. Market data age above 90s or safety fetch age above 5 minutes is stale. No historical validation, slippage estimate, ownership proof or probability of profit.</p>
   </details>
 </section>;
}

import { useState } from 'react';
import { useLocale } from './LocaleContext';
import { Icon } from './icons';
import { price } from './format';
import { assessRisk } from './riskEngine';
import type { Pair } from './api';
import type { Safety } from './safetyData';
import { buildBrief,scenario,type Brief } from './researchBrief';
import { translateEvidence } from './locale';
const money=(x:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(x);
export function ResearchPanel({pair,safety,marketUpdated,marketStale,safetyLoading,marketLoading}:{pair?:Pair;safety:Safety|null;marketUpdated:Date|null;marketStale:boolean;safetyLoading:boolean;marketLoading:boolean}){
 const {lang,tr}=useLocale();const [brief,setBrief]=useState<Brief|null>(null);
 const [amount,setAmount]=useState('25'),[up,setUp]=useState(''),[down,setDown]=useState(''),[fee,setFee]=useState('0.3'),[slip,setSlip]=useState('1');
 const active=brief&&pair?.pairAddress===brief.pairAddress&&pair?.baseToken.address===brief.tokenMint?brief:null;
 const current=pair?.priceUsd!=null?Number(pair.priceUsd):NaN;
 const fresh=!!marketUpdated&&!marketStale&&!marketLoading&&Date.now()>=marketUpdated.getTime()&&Date.now()-marketUpdated.getTime()<=90000;
 const result=fresh&&[amount,up,down,fee,slip].every(x=>x.trim())?scenario(current,Number(amount),Number(up),Number(down),Number(fee),Number(slip)):null;
 const capture=()=>{if(!pair)return;const now=Date.now();setBrief(buildBrief(pair,assessRisk({pair,safety,marketUpdated,marketStale:marketStale||marketLoading,safetyLoading,now}),now,marketUpdated,safety?.checked??null));};
 const download=()=>{if(!active)return;const url=URL.createObjectURL(new Blob([JSON.stringify(active,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='memescope-research-'+active.tokenMint.slice(0,8)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 return <section id="research" className="panel section-anchor research-panel" aria-label={tr('Research brief')}>
 <div className="row between"><h2><Icon name="search"/>{tr('Research brief')}</h2><button type="button" className="ghost" disabled={!pair||marketLoading} onClick={capture}>{tr('Capture research snapshot')}</button></div>
 <details className="compact-details"><summary>{tr("Rule-based research (not AI-generated)")}</summary><p className="note">{tr('Rule-based research, not AI-generated. Capture the current pair evidence for review or export it to an analyst. The snapshot is not continuously updated.')}</p></details>
 {!active&&<p className="mut">{tr('Select a market and capture a snapshot to review risk and missing evidence.')}</p>}
 {active&&<div className="stack"><div className="row between"><div><h3>{tr(active.status)}</h3><span className="mut">{active.tokenSymbol} · {active.dex} · {new Date(active.capturedAt).toLocaleString()}</span></div><button type="button" className="ghost" onClick={download}>{tr('Download evidence JSON')}</button></div><div className="note">{tr(active.overall)} · {active.findings.filter(x=>x.flag!=='unknown').length} / {active.findings.length}</div>
 {!!active.gaps.length&&<div className="risk-gap"><strong>{tr('Data gaps – review before decisions')}</strong><ul>{active.gaps.map(g=><li key={g}>{tr(g)}</li>)}</ul></div>}
 <div className="risk-categories">{active.findings.filter(x=>x.flag!=='none').map(f=><div key={f.category} className="tile"><h3>{tr(f.category)}</h3><span className={'badge '+(f.flag==='high'?'down':f.flag==='caution'?'warn':'mut')}>{tr(f.flag==='high'?'High flag':f.flag==='caution'?'Caution':'Unknown')}</span><p>{translateEvidence(lang,f.evidence)}</p><details className="compact-details"><summary>{tr("Data source & limits")}</summary><div className="mut">{tr(f.limitation)}</div></details><span className="chip">{tr(f.source)}</span></div>)}</div>
 <details className="compact-details explanation"><summary>{tr("Research details")}</summary><p>{tr('No AI service is connected. Export contains only this token snapshot; no wallet data or personal trading journal.')}</p></details></div>}
 <details className="compact-details"><summary>{tr('Hypothetical entry / exit calculator')}</summary><div className="stack">
 <details className="compact-details"><summary>{tr("Hypothetical scenarios only; no predictions.")}</summary><p className="note">{tr('Choose your own price-change scenarios; the calculator does not predict targets, stop execution, or market timing. Includes the estimated impact of your fee and slippage assumptions.')}</p></details>
 <div className="mut">{tr('Selected pool quote')}: {fresh&&Number.isFinite(current)&&current>0?price(current):tr('N/A')}</div>
 <div className="row paper-inputs">
 <label>{tr('Simulated amount (USD)')}<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
 <label>{tr('Hypothetical rise (%)')}<input type="number" min="0.1" placeholder="%" value={up} onChange={e=>setUp(e.target.value)}/></label>
 <label>{tr('Hypothetical fall (%)')}<input type="number" min="0.1" max="99.9" placeholder="%" value={down} onChange={e=>setDown(e.target.value)}/></label>
 <label>{tr('Fee per side (%)')}<input type="number" min="0" max="20" value={fee} onChange={e=>setFee(e.target.value)}/></label>
 <label>{tr('Slippage per side (%)')}<input type="number" min="0" max="20" value={slip} onChange={e=>setSlip(e.target.value)}/></label></div>
 {!result?<div className="mut">{tr('Enter both price-change scenarios and a valid amount. A fresh quote is required.')}</div>:<div className="grid three"><div className="tile"><h2>{tr('Hypothetical upside')}</h2><div>{price(result.target)}</div><strong className={result.targetPnl>=0?'up':'down'}>{money(result.targetPnl)}</strong></div><div className="tile"><h2>{tr('Hypothetical downside')}</h2><div>{price(result.stop)}</div><strong className="down">{money(result.stopPnl)}</strong></div><div className="tile"><h2>{tr('Break-even market price')}</h2><div>{price(result.breakEven)}</div><p className="mut">{tr('After modeled entry and exit costs.')}</p></div></div>}
 </div></details>
 </section>;
}

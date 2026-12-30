import {Trends} from './Series';
import {Replay} from './Replay';
import {useEffect,useMemo,useState} from 'react';
import type {Pair} from './api';
import type {Safety} from './safetyData';
import {assessRisk,riskSummary,type Flag} from './riskEngine';
import {historyFor} from './historyStore';
import {horizons,observationCSV,observe,outcomes,type Observation} from './observation';
import {useLocale} from './LocaleContext';
import {pct,price,usd} from './format';

const horizonsText=['5m','15m','1h','6h','24h'];
const groupNames={all:'All observations',high:'High flag',caution:'Caution',none:'No modeled flag',unknown:'Unknown'};
type Filter=Flag|'all';

export function HistoryPanel({pair,updated,stale,safety}:{pair:Pair;updated:Date;stale:boolean;safety:Safety|null}){
  const {tr}=useLocale();
  const [recording,setRecording]=useState(false);
  const [clear,setClear]=useState(false);
  const [rows,setRows]=useState<Observation[]>([]);
  const [failed,setFailed]=useState(false);
  const [filter,setFilter]=useState<Filter>('all');
  const mint=pair.baseToken.address,pool=pair.pairAddress;
  const at=updated.getTime();
  const source=recording ? pair : null;
  const currentSafety=recording ? safety : null;
  const sampleTime=recording ? at : 0;
  const staleSample=recording && stale;
  useEffect(()=>{
    let live=true;
    const prior=currentSafety && currentSafety.checked.getTime()<=sampleTime && sampleTime-currentSafety.checked.getTime()<=300_000 ? currentSafety:null;
    const risk=assessRisk({pair:source??undefined,marketUpdated:new Date(sampleTime),marketStale:staleSample,safety:prior,safetyLoading:false,now:sampleTime});
    const point=source && !document.hidden ? observe(source,sampleTime,staleSample,prior,riskSummary(risk).pool) : null;
    void historyFor(mint,pool,point).then(data=>{if(live){setRows(data);setFailed(false);}})
      .catch(()=>{if(live){setFailed(true);setRecording(false);}});
    return ()=>{live=false;};
  },[mint,pool,source,sampleTime,staleSample,currentSafety]);
  const stats=useMemo(()=>horizons.map(minutes=>outcomes(rows,minutes,filter)),[rows,filter]);
  const download=()=>{
    const url=URL.createObjectURL(new Blob([observationCSV(rows)],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='memescope-'+pool.slice(0,10)+'-history.csv';
    a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  };
  const erase=async()=>{
    try{await historyFor(mint,pool,null,true);setRows([]);setClear(false);}catch{setFailed(true);}
  };
  const latest=rows.at(-1);
  const withSafety=useMemo(()=>rows.filter(x=>x.safetyAt!==null),[rows]);
  const first=withSafety[0], last=withSafety.at(-1);
  return <details id="trends" className="compact-details panel history-panel observations section-anchor">
    <summary>{tr('Pool history')} · {rows.length}{recording && ' · '+tr(stale?'Paused':'Recording')}</summary>
    <div className="stack">
      <p className="mut">{tr('Record fresh quotes for this pool in this browser while this tab is visible. Switching pools or reloading stops recording. Up to 7 days or 12,000 observations across pools.')}</p>
      <div className="row">
        <button type="button" disabled={failed} aria-pressed={recording} onClick={()=>{setClear(false);setRecording(v=>!v);}}>{tr(recording?'Stop recording':'Record this pool')}</button>
        <button type="button" className="ghost" disabled={!rows.length} onClick={download}>{tr('Export history CSV')}</button>
        {!recording && !!rows.length && <button type="button" className="ghost" onClick={()=>setClear(!clear)}>{tr(clear?'Cancel':'Clear this pool')}</button>}
        {clear && <button type="button" className="ghost" onClick={()=>void erase()}>{tr('Confirm clear history')}</button>}
      </div>
      {failed&&<p className="warn" role="alert">{tr('History storage unavailable in this browser.')}</p>}
      <Trends rows={rows}/>
      {latest && <>
        <div className="mut">{new Date(rows[0].at).toLocaleString()} → {new Date(latest.at).toLocaleString()} · {price(latest.price)} · {tr('Liquidity')} {tr(usd(latest.liquidity))}</div>
        {first && last && first.safetyAt!==last.safetyAt && <div className="scroll">
          <table><thead><tr><th>{tr('Holder changes')}</th><th>{new Date(first.safetyAt!).toLocaleString()}</th><th>{new Date(last.safetyAt!).toLocaleString()}</th></tr></thead>
          <tbody>{([['Holders','holders'],['Top 10 excluding pools','top10'],['Creator holdings','creator']] as const).map(([label,key])=>
            <tr key={key}><td>{tr(label)}</td>{[first,last].map(r=><td key={r.at}>{r[key]===null?'—':key==='holders'?r[key]?.toLocaleString():r[key]?.toFixed(2)+'%'}</td>)}</tr>)}</tbody></table>
        </div>}
        <label className="row">{tr('Pool flag at observation')} <select value={filter} onChange={e=>setFilter(e.target.value as Filter)}>
          {(Object.keys(groupNames) as Filter[]).map(k=><option key={k} value={k}>{tr(groupNames[k])}</option>)}
        </select></label>
        <Replay rows={rows} filter={filter} />
        <div className="scroll"><table><thead><tr>{['Window','Matched / eligible','Mean price change','Positive changes'].map(k=><th key={k}>{tr(k)}</th>)}</tr></thead>
          <tbody>{stats.map((r,i)=><tr key={i}><td>{horizonsText[i]}</td><td>{r.matched} / {r.eligible}</td><td>{r.mean==null?'—':pct(r.mean)}</td>
            <td>{r.positivePct==null?'—':r.positivePct.toFixed(1)+'%'}</td></tr>)}</tbody></table></div>
        <p className="note">{tr('Compares the first quote within 60 seconds after each horizon. Windows overlap. Missing exits are excluded. Price changes omit costs and do not measure trading profit.')}</p>
      </>}
    </div>
  </details>;
}

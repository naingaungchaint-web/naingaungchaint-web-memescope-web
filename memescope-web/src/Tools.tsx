import {useEffect,useRef,useState} from 'react';
import {useLocale} from './LocaleContext';
import {isSolanaAddress,num} from './api';
import {usd,price,pct} from './format';
import {assessRisk,SCREEN,volumePulse,tradeSample,type RiskInput,type Flag} from './riskEngine';
import {alertHits,type Limits} from './metrics';

const key='memescope.compare.v1';
const labels:Record<Flag,string>={high:'High flag',caution:'Caution',none:'No modeled flag',unknown:'Unknown'};
const short=(v:string)=>v.slice(0,6)+'…'+v.slice(-5);
function snapshot(input:RiskInput){
 const {pair,marketUpdated}=input;
 const now=Date.now();
 if(!pair||!marketUpdated||input.marketStale||now<+marketUpdated||now-+marketUpdated>SCREEN.marketFreshMs)return null;
 const safety=input.safety&&!input.safetyLoading&&now>=+input.safety.checked&&now-+input.safety.checked<=SCREEN.safetyFreshMs?input.safety:null;
 const report=assessRisk({...input,safety,now});
 const lock=safety?.markets?.find(x=>x.address===pair.pairAddress)?.lockedPct;
 const flag:Flag=report.overall==='High-risk flags'?'high':report.overall==='Caution flags'?'caution':report.overall==='Insufficient data'?'unknown':'none';
 const values=[num(pair.priceUsd),num(pair.marketCap),num(pair.liquidity?.usd),num(pair.priceChange?.m5),num(pair.priceChange?.h1),volumePulse(pair).change,tradeSample(pair.txns?.m5).share,safety?.holders?.excludingPools??null,safety?.holders?.creator.pct??null,lock??null];
 return {mint:pair.baseToken.address,pool:pair.pairAddress,name:(pair.baseToken.symbol||'Token').slice(0,32),at:+marketUpdated,checked:safety?+safety.checked:null,values,flag};
}
type Snapshot=NonNullable<ReturnType<typeof snapshot>>;
const validTime=(n:number)=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000;
function read(){
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(rows)||rows.length>5||!rows.every(r=>r&&typeof r.mint==='string'&&typeof r.pool==='string'&&isSolanaAddress(r.mint)&&isSolanaAddress(r.pool)&&typeof r.name==='string'&&validTime(r.at)&&(r.checked===null||validTime(r.checked))&&typeof r.flag==='string'&&Object.hasOwn(labels,r.flag)&&Array.isArray(r.values)&&r.values.length===10&&r.values.every((v:unknown)=>v===null||Number.isFinite(v))))throw Error();
  return {rows:rows as Snapshot[],failed:false};
 }catch{return {rows:[] as Snapshot[],failed:true};}
}
export function Compare(input:RiskInput & {scan:(mint:string,pool:string)=>void}){
 const {tr}=useLocale(),[state,set]=useState(read);
 const current=snapshot(input),list=state.rows;
 const saved=list.some(r=>r.pool===current?.pool&&r.mint===current.mint);
 const save=(rows:Snapshot[])=>{
  let failed=state.failed;
  if(!failed)try{localStorage.setItem(key,JSON.stringify(rows));}catch{failed=true;}
  set({rows,failed});
 };
 const add=()=>{const next=snapshot(input);if(next&&(saved||list.length<5))save([next,...list.filter(r=>r.pool!==next.pool||r.mint!==next.mint)]);};
 const fields=['Price','Market cap','Liquidity','5m price change','1h price change','5m volume momentum','Buy share','Top 10 excluding pools','Creator holdings','Pool LP locked'];
 return <section className="ms-box stack">
 <div className="row between"><strong>{tr('Compare tokens')} · {list.length}/5</strong>
 <button type="button" disabled={!current||(!saved&&list.length>=5)} onClick={add}>{tr(saved?'Update snapshot':'Add to comparison')}</button></div>
 <p className="mut">{tr('Scan each token and add its pool. Snapshots have different times and stay fixed until updated.')}</p>
 {state.failed&&<p className="warn">{tr('Comparison storage unavailable')}</p>}
 {!!list.length&&<div className="scroll ms-compare"><table><thead><tr><th>{tr('Metric')}</th>{list.map(r=><th key={r.pool}>{r.name}<div title={r.mint}>{short(r.mint)}</div></th>)}</tr></thead>
 <tbody>
 {['Pool','Market fetched','Safety fetched'].map((name,i)=><tr key={name}><th>{tr(name)}</th>{list.map(r=><td key={r.pool} title={r.pool}>{i===0?short(r.pool):i===1?new Date(r.at).toLocaleString():r.checked?new Date(r.checked).toLocaleString():'—'}</td>)}</tr>)}
 {fields.map((name,i)=><tr key={name}><th>{tr(name)}</th>{list.map(r=>{
 const v=r.values[i];return <td key={r.pool}>{v===null?'—':i===0?price(v):i<3?usd(v):i<6?pct(v):v.toFixed(2)+'%'}</td>;
 })}</tr>)}
 <tr><th>{tr('Risk engine')}</th>{list.map(r=><td key={r.pool} className={r.flag==='high'?'down':r.flag==='caution'?'warn':'mut'}>{tr(labels[r.flag])}</td>)}</tr>
 <tr><th>{tr('Research')}</th>{list.map(r=><td key={r.pool}><button className="ghost" onClick={()=>input.scan(r.mint,r.pool)}>{tr('Analyze token')}</button> <button className="ghost" onClick={()=>save(list.filter(x=>x!==r))}>{tr('Remove')}</button></td>)}</tr>
 </tbody></table></div>}
 </section>;
}
const rules={price:'5m price change',volume:'5m volume momentum',liquidity:'Liquidity drop'};
export function Alerts(input:RiskInput){
 const {tr}=useLocale();
 const [limits,setLimits]=useState<Limits>({price:10,volume:100,liquidity:20});
 const [armed,setArmed]=useState<{base:number|null}|null>(null);
 const [desktop,setDesktop]=useState(false),[failed,setFailed]=useState(false);
 const [events,setEvents]=useState<{at:number;hits:string[]}[]>([]);
 const previous=useRef<string[]>([]);
 const current=snapshot(input);
 const at=current?.at,change=current?.values[3]??null,volume=current?.values[5]??null,liquidity=current?.values[2]??null;
 const valid=Object.values(limits).some(x=>x>0)&&Object.values(limits).every(x=>Number.isFinite(x)&&x>=0)&&limits.liquidity<=100;
 const request=async()=>{
   try{if(typeof Notification!=='undefined'&&await Notification.requestPermission()==='granted'){setDesktop(true);setFailed(false);return;}}catch{}
   setFailed(true);
 };
 useEffect(()=>{
  if(!armed||!at||document.hidden)return;
  const hits=alertHits(limits,change,volume,liquidity,armed.base);
  const next=hits.filter(x=>!previous.current.includes(x));
  previous.current=hits;
  if(!next.length)return;
  setEvents(old=>[{at,hits:next},...old].slice(0,10));
  if(desktop)try{new Notification('MemeScope · '+short(input.pair!.pairAddress),{body:next.map(x=>tr(x)).join(' · ')});}catch{setFailed(true);setDesktop(false);}
 },[at,armed,limits,change,volume,liquidity,desktop,input.pair,tr]);
 return <section className="ms-box stack">
 <div className="row between"><strong>{tr('Browser alerts')} · {input.pair?short(input.pair.pairAddress):'—'}</strong>
 <button type="button" disabled={!armed&&(!current||!valid||!!(limits.liquidity&&(!liquidity||liquidity<=0)))} onClick={()=>{
 if(armed){setArmed(null);return;}
 const s=snapshot(input);if(!s)return;
 previous.current=[];setEvents([]);setArmed({base:s.values[2]});
 }}>{tr(armed?'Stop alerts':'Start alerts')}</button></div>
 <div className="ms-rules">{(Object.keys(rules) as (keyof Limits)[]).map(k=><label key={k}>{tr(rules[k])} (%)
 <input type="number" min={0} max={k==='liquidity'?100:undefined} step="any" disabled={!!armed} value={Number.isNaN(limits[k])?'':limits[k]} onChange={e=>setLimits({...limits,[k]:e.currentTarget.valueAsNumber})}/></label>)}</div>
 <p className="note">{tr('Zero disables a rule. Price in either direction, volume increase, liquidity drop since start. Fresh updates only while visible. Switching pools or reloading stops alerts.')}</p>
 {limits.liquidity>0&&!liquidity&&<span className="warn">{tr('Liquidity unavailable')}</span>}
 {armed&&<div className="row"><span className="chip">{tr(current?'Monitoring':'Paused')}</span><span>{tr('Starting liquidity')} · {armed.base===null?'—':usd(armed.base)}</span></div>}
 <div className="row"><button className="ghost" type="button" onClick={()=>desktop?setDesktop(false):void request()}>{tr(desktop?'Disable notifications':'Enable notifications')}</button>
 {failed&&<span className="warn">{tr('In-page alerts only')}</span>}</div>
 <div aria-live="polite">{events.map((x,i)=><div key={i} className="warn">{new Date(x.at).toLocaleTimeString()} · {x.hits.map(k=>tr(k)).join(' · ')}</div>)}</div>
 </section>;
}

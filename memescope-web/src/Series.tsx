import {useMemo,useState} from 'react';
import {useLocale} from './LocaleContext';
import {usd,price,pct} from './format';
import {performanceSeries,seriesStats,type Bucket} from './metrics';
import type {Observation} from './observation';
import {START_CASH,type Closed} from './paperEngine';

type Point={at:number;value:number|null};
function Plot({data,label,format,indexed=false}:{data:Point[];label:string;format:(n:number)=>string;indexed?:boolean}){
 const {tr}=useLocale();
 const [focus,setFocus]=useState<number|null>(null);
 const valid=data.filter(p=>p.value!==null&&Number.isFinite(p.value));
 if(valid.length<2)return <p className="mut">{tr('Two observations needed')}</p>;
 const values=valid.map(p=>p.value!),lo=Math.min(...values),hi=Math.max(...values);
 const from=data[0].at,to=data.at(-1)!.at;
 const x=(i:number)=>indexed?i/(data.length-1)*800:(data[i].at-from)/Math.max(1,to-from)*800;
 const y=(v:number)=>hi===lo?80:146-132*(v-lo)/(hi-lo);
 const idx=Math.min(focus??data.length-1,data.length-1),point=data[idx];
 const path=data.map((p,i)=>p.value===null?'':(!i||data[i-1].value===null||(!indexed&&p.at-data[i-1].at>90000)?'M':'L')+x(i).toFixed(2)+' '+y(p.value).toFixed(2)).join(' ');
 return <figure className="ms-plot">
   <figcaption><strong>{label} · {point.value===null?'—':format(point.value)}</strong><time>{new Date(point.at).toLocaleString()}</time></figcaption>
   <svg role="img" aria-label={label} viewBox="-5 0 810 160" preserveAspectRatio="none">
    {[14,47,80,113,146].map(k=><path key={k} d={'M0 '+k+'H800'} stroke="var(--line)"/>)}
    <path d={path} stroke="var(--cyan)" vectorEffect="non-scaling-stroke" strokeWidth="2" fill="none" strokeLinecap="round"/>
    {data.map((p,i)=>p.value!==null&&!indexed&&(!i||data[i-1].value===null||p.at-data[i-1].at>90000)?<circle key={i} cx={x(i)} cy={y(p.value)} r="3" fill="var(--cyan)"/>:null)}
    <path d={'M'+x(idx)+' 0V160'} stroke="var(--mut)" strokeDasharray="4 3"/>
    {point.value!==null&&<circle cx={x(idx)} cy={y(point.value)} r="5" fill="var(--fg)"/>}
   </svg>
   <input type="range" aria-label={tr('Inspect point')} min="0" max={data.length-1} value={idx} onChange={e=>setFocus(+e.target.value===data.length-1?null:+e.target.value)}/>
   <figcaption><span>{new Date(from).toLocaleString()}</span><span>{new Date(to).toLocaleString()}</span></figcaption>
   <small>{tr('Range')} · {format(lo)} – {format(hi)}</small>
 </figure>;
}
const decimal=(x:number|null)=>x===null?'—':x.toFixed(2);
export function Trends({rows}:{rows:Observation[]}){
 const {tr}=useLocale();
 const [hours,setHours]=useState(24),[metric,setMetric]=useState<'price'|'liquidity'|'volume5m'|'cap'>('price');
 const labels={price:'Price',liquidity:'Liquidity',volume5m:'5m volume',cap:'Market cap'};
 const series=useMemo(()=>rows.filter(r=>r.at>=rows[rows.length-1].at-hours*3600000),[hours,rows]);
 const s=useMemo(()=>seriesStats(series),[series]);
 return <section className="ms-box stack">
  <div className="row between"><strong>{tr('History & statistics')} · {series.length}</strong>
  <div className="row"><select aria-label={tr('Metric')} value={metric} onChange={e=>setMetric(e.target.value as typeof metric)}>
  {Object.entries(labels).map(([k,v])=><option key={k} value={k}>{tr(v)}</option>)}</select>
  <select aria-label={tr('Window')} value={hours} onChange={e=>setHours(+e.target.value)}>{[1,6,24,168].map(v=><option key={v} value={v}>{v===168?'7d':v+'h'}</option>)}</select></div></div>
  <Plot key={metric+hours} data={series.map(r=>({at:r.at,value:r[metric]}))} label={tr(labels[metric])} format={metric==='price'?price:usd}/>
  <p className="mut">{tr('Window ends at last sample. Chart gaps exceed 90s. Statistics use prices and volume.')}</p>
  <dl className="flow-metrics">{[['SMA · 10',s.sma===null?'—':price(s.sma)],['Max drawdown',pct(s.dd)],['Median return · 5m',pct(s.median)],['Std. deviation · 5m',pct(s.sd)],['Volume Z',decimal(s.z)],['Return / volume r',decimal(s.correlation)],['Return samples',s.n],['Matched volumes',s.pairs]].map(([k,v])=><div key={k}><dt>{tr(String(k))}</dt><dd>{v}</dd></div>)}</dl>
  <p className="note">{tr('SMA uses 10 quotes. Returns use separate 5–6m intervals. Pearson r needs 5 pairs. Volume Z needs 5–20 prior samples. Gaps may hide losses.')}</p>
 </section>;
}
export function Performance({closed}:{closed:Closed[]}){
 const {tr}=useLocale(),[bucket,setBucket]=useState<Bucket>('day');
 const s=useMemo(()=>performanceSeries(closed,bucket,START_CASH),[closed,bucket]);
 return <section id="performance" className="ms-box stack section-anchor">
 <div className="row between"><strong>{tr('Realized equity')} · {usd(s.equity)}</strong>
 <select aria-label={tr('Group by')} value={bucket} onChange={e=>setBucket(e.target.value as Bucket)}>{(['day','week','month'] as const).map(v=><option key={v} value={v}>{tr(v)}</option>)}</select></div>
 {!closed.length?<p className="mut">{tr('No closed virtual positions.')}</p>:<>
 <Plot indexed data={s.points} label={tr('Realized equity')} format={usd}/>
 <p>{tr('Max drawdown')} · {pct(s.dd)}</p>
 <p className="note">{tr('Starting balance plus closed P&L by trade order. Open trades excluded. UTC weeks start Monday.')}</p>
 <div className="scroll ms-ledger"><table><thead><tr>{['UTC','Trades','Win rate','P&L'].map(x=><th key={x}>{tr(x)}</th>)}</tr></thead>
 <tbody>{s.groups.map(([k,v])=><tr key={k}><td>{k}</td><td>{v.count}</td><td>{(100*v.wins/v.count).toFixed(1)}%</td><td className={v.pnl<0?'down':'up'}>{usd(v.pnl)}</td></tr>)}</tbody></table></div></>}
 </section>;
}

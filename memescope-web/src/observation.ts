import type { Pair } from './api';
import type { Safety } from './safetyData';
import type { Flag } from './riskEngine';
import type { Trade } from './walletResearch';

export interface Observation {
  mint:string; pool:string; at:number; price:number; liquidity:number|null; cap:number|null;
  volume5m:number|null; buys:number|null; sells:number|null; poolFlag:Flag;
  safetyAt:number|null; holders:number|null; top10:number|null; creator:number|null;
}
export const horizons = [5,15,60,360,1440] as const;
const minute = 60_000;
const valid=(n:unknown):number|null=>typeof n==='number' && Number.isFinite(n) && n>=0 ? n : null;
const count=(v:unknown)=>Number.isSafeInteger(v)?valid(v):null;
const validShare=(n:unknown)=>{const v=valid(n);return v!==null && v<=100?v:null;};
export function observe(pair:Pair, at:number, stale:boolean, safety:Safety|null, flag:Flag, now=Date.now()):Observation|null {
  if (stale || !Number.isSafeInteger(at) || at<=0 || now<at || now-at>90_000) return null;
  const price=typeof pair.priceUsd==='string' && /^\d*\.?\d+(e[-+]?\d+)?$/i.test(pair.priceUsd) ? Number(pair.priceUsd) : valid(pair.priceUsd);
  if (!price || !Number.isFinite(price) || price<=0) return null;
  // Never attach safety information obtained after the observation time.
  const checked=safety?.checked.getTime();
  const safetyAt=checked && checked<=at && at-checked<=300_000 ? checked : null;
  const h=safetyAt ? safety?.holders : null;
  return {mint:pair.baseToken.address,pool:pair.pairAddress,at,price,
    liquidity:valid(pair.liquidity?.usd),cap:valid(pair.marketCap),volume5m:valid(pair.volume?.m5),
    buys:count(pair.txns?.m5?.buys),sells:count(pair.txns?.m5?.sells),poolFlag:flag,
    safetyAt,holders:count(h?.total),top10:validShare(h?.excludingPools),creator:validShare(h?.creator.pct)};
}

// Forward observations, without filling gaps or assuming an executable trade.
// Count only the first subsequent quote in the window. Samples can overlap.
export function outcomes(rows:Observation[], minutes:number, filter:Flag|'all'='all') {
  let j=0,eligible=0,matched=0,positive=0,sum=0;
  for (const row of rows) {
    if(filter!=='all' && row.poolFlag!==filter) continue;
    const target=row.at+minutes*minute;
    if (target>rows[rows.length-1].at) break;
    eligible++;
    while (j<rows.length && rows[j].at<target) j++;
    const end=rows[j];
    if (!end || end.at>target+minute || end.pool!==row.pool || end.mint!==row.mint) continue;
    const change=(end.price/row.price-1)*100;
    if (!(row.price>0) || !(end.price>0) || !Number.isFinite(change)) continue;
    sum+=change;
    matched++;
    if(change>0) positive++;
  }
  return {eligible,matched,mean:matched?sum/matched:null,positivePct:matched?positive/matched*100:null};
}

export function sampleFlows(trades:Trade[]) {
  if (!trades.length) return null;
  const buyers=new Set<string>(), sellers=new Set<string>();
  let buy=0,sell=0;
  for(const t of trades){
    if(t.side==='buy'){buyers.add(t.wallet);buy+=t.usd;}
    else {sellers.add(t.wallet);sell+=t.usd;}
  }
  return {buyers:buyers.size,sellers:sellers.size,buy,sell,net:buy-sell,average:(buy+sell)/trades.length};
}

const columns:(keyof Observation)[]=['mint','pool','at','price','cap','liquidity','volume5m','buys','sells','poolFlag','safetyAt','holders','top10','creator'];
export function observationCSV(rows:Observation[]) {
  return ['mint,pool,market_fetched_utc,price_usd,market_cap_usd,liquidity_usd,volume_5m_usd,buys_5m,sells_5m,pool_flag,safety_fetched_utc,holders,top10_pct,creator_pct',
    ...rows.map(r=>columns.map(key=>{
      const value=r[key];
      if (value===null) return '';
      if (key==='at'||key==='safetyAt') return new Date(Number(value)).toISOString();
      return typeof value==='number'||/^[a-z0-9]+$/i.test(value) ? String(value) : '';
    }).join(','))].join('\r\n')+'\r\n';
}

// A signal uses only the current snapshot. Entry is the next distinct quote.
export function replay(rows:Observation[],minutes:number,cost:number,filter:Flag|'all',threshold:number){
  if(![5,15,60,360,1440].includes(minutes)||![0,0.5,1,2,5].includes(cost)||![50,60,70,80].includes(threshold)) throw Error('Invalid simulation');
  let completed=0,missing=0,wins=0,total=0,worst=Infinity,pending=false;
  const start=rows[0];
  if(rows.some((r,i)=>r.pool!==start.pool||r.mint!==start.mint||!Number.isSafeInteger(r.at)||(i>0&&r.at<=rows[i-1].at)||!Number.isFinite(r.price)||r.price<=0))throw Error('Invalid series');
  for(let i=0;i<rows.length;i++){
    const s=rows[i],b=count(s.buys),a=count(s.sells);
    if((filter!=='all'&&s.poolFlag!==filter)||b===null||a===null||b+a<20||100*b<threshold*(b+a))continue;
    const entry=rows[i+1];
    if(!entry){pending=true;break;}
    if(entry.at-s.at>minute){missing++;continue;}
    const target=entry.at+minutes*minute;
    let j=i+2;
    while(j<rows.length&&rows[j].at<target)j++;
    if(j===rows.length){pending=true;break;}
    const ret=(rows[j].price/entry.price-1)*100-cost;
    if(rows[j].at-target>minute||!Number.isFinite(ret)){missing++;i=j-1;continue;}
    completed++;total+=ret;worst=Math.min(worst,ret);if(ret>0)wins++;
    i=j-1;
  }
  return {completed,missing,pending,mean:completed?total/completed:null,worst:completed?worst:null,win:completed?wins*100/completed:null};
}

export function walletFlow(trades:Trade[],creator:string|null){
  const net=new Map<string,number>();
  let sales=0,amount=0;
  for(const t of trades){
    net.set(t.wallet,(net.get(t.wallet)??0)+(t.side==='buy'?t.usd:-t.usd));
    if(creator&&creator===t.wallet&&t.side==='sell'){sales++;amount+=t.usd;}
  }
  return {sales,amount,leaders:[...net].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,5)};
}

export function unusualMove(change:unknown,pulse:number|null,total:number|null,stale:boolean){
  if(stale||typeof change!=='number'||!Number.isFinite(change)||change< -100||pulse===null||!Number.isFinite(pulse)||total===null||total<20)return null;
  return pulse>=100 && Math.abs(change)>=10 ? (change>0?'up':'down'):null;
}

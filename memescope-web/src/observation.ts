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

import {isSolanaAddress} from './api';
export type DiscoveryPool = {poolAddress:string;mint:string;quote:string;name:string;dex:string;createdAt:number|null;price:number|null;liquidity:number|null;fdv:number|null;marketCap:number|null;change5m:number|null;volume5m:number|null;volume1h:number|null;buys5m:number|null;sells5m:number|null;buyers5m:number|null;sellers5m:number|null;uniqueTraders5m:number|null};
export type Launch = {mint:string;creator:string;name:string;symbol:string;signature:string;observedAt:number};
export const LIMIT=3, FRESH=90_000, LAUNCH_LIMIT=100, LAUNCH_TTL=30*60_000;
const number=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
export function trades(p:DiscoveryPool):number|null {
  return number(p.buys5m)&&number(p.sells5m)&&Number.isSafeInteger(p.buys5m)&&Number.isSafeInteger(p.sells5m)?p.buys5m+p.sells5m:null;
}
export function buyShare(p:DiscoveryPool):number|null {
  const n=trades(p);return n!==null&&n>=20?p.buys5m!/n*100:null;
}
export function liquidityChange(p:DiscoveryPool,prior:DiscoveryPool|undefined):number|null {
  return prior&&prior.poolAddress===p.poolAddress&&number(prior.liquidity)&&prior.liquidity>0&&number(p.liquidity)?(p.liquidity/prior.liquidity-1)*100:null;
}
export function volumeTrend(p:DiscoveryPool):number|null {
  return number(p.volume1h)&&number(p.volume5m)&&p.volume1h>p.volume5m?p.volume5m/((p.volume1h-p.volume5m)/11):null;
}
export function fresh(fetchedAt:string|null,stale:boolean,now=Date.now()):boolean {
  const time=fetchedAt?Date.parse(fetchedAt):NaN;
  return !stale&&Number.isFinite(time)&&time<=now&&now-time<=FRESH;
}
// Research prioritization only: enough liquidity and trading observations to assess. Not predictive.
export function shortlist(pools:DiscoveryPool[],fetchedAt:string|null,stale:boolean,now=Date.now()):DiscoveryPool[] {
  if(!fresh(fetchedAt,stale,now))return [];
  const ranked=pools.filter(p=>number(p.liquidity)&&p.liquidity>=5000&&number(p.volume5m)&&p.volume5m>0&&(trades(p)??0)>=20)
    .sort((a,b)=>b.liquidity!-a.liquidity!||trades(b)!-trades(a)!||a.poolAddress.localeCompare(b.poolAddress));
  const unique=new Map<string,DiscoveryPool>();
  for(const p of ranked)if(!unique.has(p.mint))unique.set(p.mint,p);
  return [...unique.values()].slice(0,LIMIT);
}
// PumpPortal create events are processed-commitment provider reports, not verified identity or finalized creation.
export function parseLaunch(raw:unknown,now=Date.now()):Launch|null {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const p=raw as Record<string,unknown>;
  if(p.txType!=='create'||p.pool!=='pump'||typeof p.mint!=='string'||!isSolanaAddress(p.mint)||typeof p.traderPublicKey!=='string'||!isSolanaAddress(p.traderPublicKey)||typeof p.signature!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(p.signature))return null;
  return {mint:p.mint,creator:p.traderPublicKey,signature:p.signature,name:typeof p.name==='string'?p.name.slice(0,80):'Unnamed',symbol:typeof p.symbol==='string'?p.symbol.slice(0,20):'',observedAt:now};
}
export function addLaunch(rows:Launch[],event:Launch,now=Date.now()):Launch[] {
  const valid=rows.filter(r=>now-r.observedAt<=LAUNCH_TTL&&now>=r.observedAt);
  if(valid.some(r=>r.mint===event.mint||r.signature===event.signature))return valid;
  return [event,...valid].slice(0,LAUNCH_LIMIT);
}
export function observedCreatorLaunches(launches:Launch[],creator:string):number {
  return new Set(launches.filter(l=>l.creator===creator).map(l=>l.mint)).size;
}
export function socialLink(raw:unknown):string|null {
  if(typeof raw!=='string')return null;
  try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||!['x.com','twitter.com','www.x.com','www.twitter.com'].includes(u.hostname))return null;
    const m=/^\/([A-Za-z0-9_]{1,15})\/?$/.exec(u.pathname);
    return m&&!['home','search','explore','intent','share','i'].includes(m[1].toLowerCase())?'https://x.com/'+m[1]:null;
  }catch{return null;}
}

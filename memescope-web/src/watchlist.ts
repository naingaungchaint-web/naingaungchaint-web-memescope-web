export const WATCH_STORAGE='memescope.watchlist.v1';
export const WATCH_LIMIT=50;
export type WatchEntry={mint:string;pair:string;symbol:string;dex:string;savedAt:number;price:number|null;liquidity:number|null;fetchedAt:number|null};
const address=(x:unknown):x is string=>{
 if(typeof x!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x))return false;
 const chars='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=0n;
 for(const c of x)n=n*58n+BigInt(chars.indexOf(c));
 let bytes=x.match(/^1*/)?.[0].length??0;while(n>0n){n>>=8n;bytes++}return bytes===32;
};
const stamp=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0&&x<=8640000000000000;
const quantity=(x:unknown):x is number|null=>x===null||(typeof x==='number'&&Number.isFinite(x)&&x>=0);
const label=(x:unknown):x is string=>typeof x==='string'&&x.length>0&&x.length<=80;
export const watchKey=(x:Pick<WatchEntry,'mint'|'pair'>)=>x.mint+':'+x.pair;
export function validEntry(x:unknown):x is WatchEntry{
 if(!x||typeof x!=='object')return false;
 const e=x as WatchEntry;
 return address(e.mint)&&address(e.pair)&&label(e.symbol)&&label(e.dex)&&stamp(e.savedAt)&&quantity(e.price)&&quantity(e.liquidity)&&(e.fetchedAt===null||stamp(e.fetchedAt))&&(e.fetchedAt!==null||e.price===null&&e.liquidity===null)&&(e.fetchedAt===null||e.fetchedAt<=e.savedAt);
}
export function readWatch(raw:string|null):WatchEntry[]|null{
 if(raw===null)return [];
 try{const data:unknown=JSON.parse(raw);if(!Array.isArray(data)||data.length>WATCH_LIMIT||!data.every(validEntry)||new Set(data.map(watchKey)).size!==data.length)return null;return data;}catch{return null;}
}
export function addWatch(list:WatchEntry[],entry:WatchEntry):WatchEntry[]{
 if(!validEntry(entry))throw new Error('Invalid watchlist entry.');
 if(list.some(x=>watchKey(x)===watchKey(entry)))return list;
 if(list.length>=WATCH_LIMIT)throw new Error('Watchlist limit reached. Remove a saved pool first.');
 return [entry,...list];
}
export function changeSince(saved:number|null,current:number|null):number|null{
 if(saved===null||current===null||saved<=0||!quantity(saved)||!quantity(current))return null;
 const result=(current/saved-1)*100;return Number.isFinite(result)?result:null;
}

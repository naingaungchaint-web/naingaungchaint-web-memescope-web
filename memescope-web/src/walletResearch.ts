
export type Trade={sig:string;wallet:string;side:'buy'|'sell';qty:number;usd:number;time:number};
export type TradeBatch={source:'GeckoTerminal';pool:string;mint:string;fetchedAt:string;received:number;excluded:number;trades:Trade[]};
export type WalletSample={wallet:string;buys:number;sells:number;matchedSells:number;unmatchedSells:number;matchedCost:number;matchedProceeds:number;pnl:number|null;roi:number|null;last:Trade};
const positive=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>0;
const address=(s:unknown)=>typeof s==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
export function validTrade(x:unknown):x is Trade{
 if(!x||typeof x!=='object')return false;const t=x as Trade;
 return typeof t.sig==='string'&&/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(t.sig)&&address(t.wallet)&&(t.side==='buy'||t.side==='sell')&&positive(t.qty)&&positive(t.usd)&&positive(t.usd/t.qty)&&positive(t.time)&&t.time<8640000000000000;
}
export function parseBatch(x:unknown,pool:string,mint:string,now=Date.now()):TradeBatch|null{
 if(!x||typeof x!=='object')return null;const b=x as TradeBatch;
 if(b.source!=='GeckoTerminal'||b.pool!==pool||b.mint!==mint||typeof b.fetchedAt!=='string'||!Number.isFinite(Date.parse(b.fetchedAt))||Date.parse(b.fetchedAt)>now+60000||!Number.isInteger(b.received)||b.received<0||b.received>300||!Number.isInteger(b.excluded)||b.excluded<0||!Array.isArray(b.trades)||b.trades.length+b.excluded!==b.received||!b.trades.every(validTrade)||new Set(b.trades.map(t=>t.sig)).size!==b.trades.length)return null;
 if(b.trades.some(t=>t.time>Date.parse(b.fetchedAt)+60000||t.time<Date.parse(b.fetchedAt)-86460000))return null;
 return b;
}
/** Within this one pool sample only. Earlier observed buy lots match later observed sells FIFO.
 * Missing inventory, transfers, earlier/later trades and fees cannot be inferred.
 * A buy and sell at the same timestamp are not matched because their order is unknown.
 */
export function walletSamples(trades:Trade[]):WalletSample[]{
 const by=new Map<string,Trade[]>();
 for(const t of trades){if(!validTrade(t))continue;const list=by.get(t.wallet)??[];list.push(t);by.set(t.wallet,list);}
 return [...by].map(([wallet,raw])=>{
  const list=[...raw].sort((a,b)=>a.time-b.time);
  const lots:{time:number;qty:number;unit:number}[]=[];
  let buys=0,sells=0,matchedSells=0,unmatchedSells=0,matchedCost=0,matchedProceeds=0;
  for(const t of list){
   if(t.side==='buy'){buys++;lots.push({time:t.time,qty:t.qty,unit:t.usd/t.qty});continue;}
   sells++;let remaining=t.qty,cost=0,matched=0;
   for(const lot of lots){if(remaining<=t.qty*1e-12)break;if(lot.time>=t.time||lot.qty<=0)continue;const q=Math.min(lot.qty,remaining);cost+=q*lot.unit;lot.qty-=q;remaining-=q;matched+=q;}
   if(matched>0){matchedSells++;matchedCost+=cost;matchedProceeds+=t.usd*(matched/t.qty);}
   if(remaining>t.qty*1e-9)unmatchedSells++;
  }
  const pnl=matchedCost>0&&Number.isFinite(matchedCost)&&Number.isFinite(matchedProceeds)?matchedProceeds-matchedCost:null;
  const ratio=pnl===null?null:pnl/matchedCost*100;
  return {wallet,buys,sells,matchedSells,unmatchedSells,matchedCost,matchedProceeds,pnl,roi:ratio!==null&&Number.isFinite(ratio)?ratio:null,last:list[list.length-1]};
 }).sort((a,b)=>(b.matchedSells-a.matchedSells)||(b.buys+b.sells-a.buys-a.sells)||b.last.time-a.last.time);
}

export function withinPaperLookback(time:number,now:number,minutes:number):boolean{return [5,15,30,60].includes(minutes)&&Number.isFinite(time)&&Number.isFinite(now)&&time<=now&&now-time<=minutes*60000;}
export function freshTradeSample(fetchedAt:string,now:number):boolean{const age=now-Date.parse(fetchedAt);return Number.isFinite(age)&&age>=0&&age<=300000;}

export const PAPER_STORAGE='memescope.paper.v1';
export const START_CASH=1000;
export interface Quote {mint:string;pair:string;symbol:string;price:number;liquidity:number;fetchedAt:number}
export interface Position {id:string;mint:string;pair:string;symbol:string;openedAt:number;quoteAt:number;entryQuote:number;entryFill:number;qty:number;cost:number;fee:number;slip:number}
export interface Closed extends Position {closedAt:number;exitQuoteAt:number;exitFill:number;exitQuote:number;proceeds:number;pnl:number}
export interface Ledger {version:1;cash:number;open:Position[];closed:Closed[]}
const finite=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const positive=(x:unknown):x is number=>finite(x)&&x>0;
const round=(x:number)=>Math.round((x+Number.EPSILON)*100)/100;
const addr=(x:unknown):x is string=>typeof x==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x);
const short=(x:unknown):x is string=>typeof x==='string'&&x.length>0&&x.length<=80;
const pct=(x:unknown):x is number=>finite(x)&&x>=0&&x<=20;
export const newLedger=():Ledger=>({version:1,cash:START_CASH,open:[],closed:[]});
export function strictPrice(x:unknown):number|null {
 if(typeof x!=='number'&&(typeof x!=='string'||! /^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim())))return null;
 const n=Number(x);return positive(n)?n:null;
}
export function validQuote(q:Quote|null,now:number):q is Quote {
 return !!q&&addr(q.mint)&&addr(q.pair)&&short(q.symbol)&&positive(q.price)&&positive(q.liquidity)&&finite(q.fetchedAt)&&finite(now)&&q.fetchedAt<=now&&now-q.fetchedAt<=90000;
}
export function entry(l:Ledger,q:Quote|null,amount:number,fee:number,slip:number,now:number,id:string):Ledger {
 if(!validQuote(q,now))throw Error('A fresh market quote with reported liquidity is required.');
 if(!positive(amount)||round(amount)!==amount||amount<1||amount>l.cash)throw Error('Enter a simulated USD amount within your virtual cash.');
 if(!pct(fee)||!pct(slip))throw Error('Fee and slippage must be between 0 and 20%.');
 if(amount>q.liquidity*.01)throw Error('Simulated amount exceeds 1% of reported pool liquidity.');
 if(l.open.length>=100||l.closed.length>=500)throw Error('Journal limit reached.');
 if(!short(id)||[...l.open,...l.closed].some(x=>x.id===id))throw Error('Invalid position ID.');
 const fill=q.price*(1+slip/100),qty=amount*(1-fee/100)/fill;
 if(!positive(fill)||!positive(qty))throw Error('A fresh market quote with reported liquidity is required.');
 return {...l,cash:round(l.cash-amount),open:[{id,mint:q.mint,pair:q.pair,symbol:q.symbol,openedAt:now,quoteAt:q.fetchedAt,entryQuote:q.price,entryFill:fill,qty,cost:amount,fee,slip},...l.open]};
}
export function exitEstimate(p:Position,q:Quote|null,now:number) {
 if(!validQuote(q,now)||q.mint!==p.mint||q.pair!==p.pair||q.fetchedAt<p.quoteAt)return null;
 const exitFill=q.price*(1-p.slip/100),gross=p.qty*exitFill;
 if(!positive(gross)||gross>q.liquidity*.01)return null;
 const proceeds=round(gross*(1-p.fee/100));
 if(!finite(proceeds)||proceeds<0)return null;
 return {exitFill,exitQuote:q.price,exitQuoteAt:q.fetchedAt,proceeds,pnl:round(proceeds-p.cost)};
}
export function close(l:Ledger,id:string,q:Quote|null,now:number):Ledger {
 const p=l.open.find(x=>x.id===id);if(!p)throw Error('Position not found.');
 const e=exitEstimate(p,q,now);if(!e)throw Error('Select the same pool with a fresh quote and sufficient liquidity.');
 if(l.closed.length>=500)throw Error('Journal limit reached.');
 return {...l,cash:round(l.cash+e.proceeds),open:l.open.filter(x=>x.id!==id),closed:[{...p,...e,closedAt:now},...l.closed]};
}
export const realized=(l:Ledger)=>round(l.closed.reduce((sum,p)=>sum+p.pnl,0));
const validPosition=(p:any):p is Position=>p&&short(p.id)&&addr(p.mint)&&addr(p.pair)&&short(p.symbol)&&finite(p.openedAt)&&finite(p.quoteAt)&&p.quoteAt<=p.openedAt&&positive(p.entryQuote)&&positive(p.entryFill)&&positive(p.qty)&&positive(p.cost)&&round(p.cost)===p.cost&&pct(p.fee)&&pct(p.slip)&&Math.abs(p.entryFill/p.entryQuote-(1+p.slip/100))<1e-8&&Math.abs((p.qty*p.entryFill)/(p.cost*(1-p.fee/100))-1)<1e-8;
const validClosed=(p:any):p is Closed=>{const x=p as Closed;return validPosition(p)&&finite(x.closedAt)&&x.closedAt>=x.openedAt&&finite(x.exitQuoteAt)&&x.exitQuoteAt>=x.quoteAt&&x.exitQuoteAt<=x.closedAt&&positive(x.exitQuote)&&positive(x.exitFill)&&Math.abs(x.exitFill/x.exitQuote-(1-x.slip/100))<1e-8&&finite(x.proceeds)&&x.proceeds>=0&&round(x.qty*x.exitFill*(1-x.fee/100))===x.proceeds&&x.pnl===round(x.proceeds-x.cost);};
export function readLedger(raw:string|null):Ledger|null {
 if(raw===null)return newLedger();
 try{const d=JSON.parse(raw);if(d?.version!==1||!finite(d.cash)||d.cash<0||round(d.cash)!==d.cash||!Array.isArray(d.open)||!Array.isArray(d.closed)||d.open.length>100||d.closed.length>500||!d.open.every(validPosition)||!d.closed.every(validClosed))return null;
 const ids=[...d.open,...d.closed].map((p:Position)=>p.id);if(new Set(ids).size!==ids.length)return null;
 const expected=round(START_CASH-d.open.reduce((n:number,p:Position)=>n+p.cost,0)+d.closed.reduce((n:number,p:Closed)=>n+p.pnl,0));
 return finite(expected)&&Math.abs(expected-d.cash)<.011?d as Ledger:null;
 }catch{return null;}
}

/** Closed trades only. Profit factor is undefined when no realized loss exists. */
export function paperPerformance(l:Ledger){
 const closed=l.closed.length,wins=l.closed.filter(x=>x.pnl>0).length,losses=l.closed.filter(x=>x.pnl<0).length;
 const grossWin=round(l.closed.reduce((sum,x)=>sum+Math.max(x.pnl,0),0)),grossLoss=round(l.closed.reduce((sum,x)=>sum+Math.max(-x.pnl,0),0));
 return {closed,wins,losses,flat:closed-wins-losses,winRate:closed?wins/closed*100:null,grossWin,grossLoss,average:closed?round(realized(l)/closed):null,profitFactor:grossLoss>0?grossWin/grossLoss:null};
}
// Neutralize spreadsheet formulas in text from providers, even after leading whitespace.
const csvText=(v:string)=>'"'+(/^[\s\u0000-\u001f]*[=+\-@]/.test(v)||/^[\t\r\n]/.test(v)?"'"+v:v).replace(/"/g,'""')+'"';
const csvDate=(n:number)=>Number.isFinite(n)&&Math.abs(n)<=8640000000000000?new Date(n).toISOString():'';
export interface CopyJournalRecord {id:string;wallet:string;sig:string;side:'buy'|'sell';time:number}

/** Group personal virtual outcomes by the wallet that supplied each opening trade.
 * Closing may be manual or copied; no source-wallet profit is inferred.
 * Closed-cost weighted return is net P&L divided by the simulated cost of closed positions.
 */
export function copyWalletPerformance(l:Ledger,records:readonly CopyJournalRecord[]){
 const byId=new Map<string,string>(),ambiguous=new Set<string>(),sells=new Set<string>();
 for(const r of records){
  if(r.side==='buy'){if(byId.has(r.id))ambiguous.add(r.id);else byId.set(r.id,r.wallet);}
  else if(r.side==='sell')sells.add(r.id);
 }
 const groups=new Map<string,{open:number;closed:Closed[]}>();
 const group=(id:string)=>{if(ambiguous.has(id))return null;const w=byId.get(id);if(!w)return null;
  let g=groups.get(w);if(!g){g={open:0,closed:[]};groups.set(w,g);}return g;};
 for(const p of l.open){const g=group(p.id);if(g)g.open++;}
 for(const p of l.closed){const g=group(p.id);if(g)g.closed.push(p);}
 return [...groups].map(([wallet,g])=>{
  const closed=g.closed.length,wins=g.closed.filter(p=>p.pnl>0).length;
  const cost=round(g.closed.reduce((n,p)=>n+p.cost,0));
  const pnl=closed?round(g.closed.reduce((n,p)=>n+p.pnl,0)):null;
  return {wallet,open:g.open,closed,wins,manualExits:g.closed.filter(p=>!sells.has(p.id)).length,
   netPnl:pnl,netRoi:pnl!==null&&cost>0?pnl/cost*100:null,winRate:closed?wins/closed*100:null};
 }).sort((a,b)=>b.closed-a.closed||b.open-a.open||a.wallet.localeCompare(b.wallet));
}

export function paperCsv(l:Ledger,copyRecords?:readonly CopyJournalRecord[]):string {
 const header='status,position_id,token_symbol,token_mint,pool_address,opened_utc,entry_quote_fetched_utc,entry_quote_usd,entry_fill_usd,quantity,cost_usd,fee_per_side_pct,slippage_per_side_pct,closed_utc,exit_quote_fetched_utc,exit_quote_usd,exit_fill_usd,proceeds_usd,realized_pnl_usd'+(copyRecords?',source_wallet,source_buy_signature,source_buy_utc,exit_method,source_sell_signature,source_sell_utc':'');
 const row=(x:Position,status:'OPEN'|'CLOSED',c?:Closed)=>{
 const buy=copyRecords?.find(r=>r.id===x.id&&r.side==='buy'),sell=copyRecords?.find(r=>r.id===x.id&&r.side==='sell');
 return [
 status,csvText(x.id),csvText(x.symbol),csvText(x.mint),csvText(x.pair),csvDate(x.openedAt),csvDate(x.quoteAt),x.entryQuote,x.entryFill,x.qty,x.cost,x.fee,x.slip,
 c?csvDate(c.closedAt):'',c?csvDate(c.exitQuoteAt):'',c?.exitQuote??'',c?.exitFill??'',c?.proceeds??'',c?.pnl??'',
 ...(copyRecords?[csvText(buy?.wallet??''),csvText(buy?.sig??''),buy?csvDate(buy.time):'',status==='CLOSED'?(sell?'COPIED_SELL':'MANUAL_EXIT'):'',csvText(sell?.sig??''),sell?csvDate(sell.time):'']:[])
 ].join(',');};
 return [header,...l.open.map(x=>row(x,'OPEN')),...l.closed.map(x=>row(x,'CLOSED',x))].join('\r\n')+'\r\n';
}

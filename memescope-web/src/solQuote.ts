// Fixed native wrapped SOL / official Solana USDC markets, no credentials needed.
export const SOL_MINT='So11111111111111111111111111111111111111112';
export const USDC_MINT='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const SOL_QUOTE_URL='https://api.dexscreener.com/token-pairs/v1/solana/'+SOL_MINT;
export type SolQuote={price:number;change24h:number|null;fetchedAt:string;source:'DexScreener';pair:'SOL/USDC';dex:string};
type Obj=Record<string,unknown>;
const record=(v:unknown):Obj=>v&&typeof v==='object'&&!Array.isArray(v)?v as Obj:{};
const amount=(v:unknown,signed=false):number|null=>{if(typeof v!=='number'&&(typeof v!=='string'||!/^[-+]?\d*\.?\d+(?:e[-+]?\d+)?$/i.test(v.trim())))return null;const n=Number(v);return Number.isFinite(n)&&(signed||n>=0)?n:null;};
export function parseSolMarketQuote(raw:unknown,now=Date.now()):SolQuote|null{
  if(!Array.isArray(raw))return null;
  const eligible=raw.map(record).filter(p=>p.chainId==='solana'&&record(p.baseToken).address===SOL_MINT&&record(p.quoteToken).address===USDC_MINT&&typeof p.pairAddress==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(p.pairAddress)&&(amount(p.priceUsd)??0)>0&&(amount(record(p.liquidity).usd)??0)>=100_000&&(amount(record(p.volume).h24)??0)>0);
  eligible.sort((a,b)=>(amount(record(b.liquidity).usd)??0)-(amount(record(a.liquidity).usd)??0));
  const p=eligible[0];if(!p)return null;
  return {source:'DexScreener',pair:'SOL/USDC',dex:typeof p.dexId==='string'?p.dexId.slice(0,60):'Unknown',price:amount(p.priceUsd)!,change24h:amount(record(p.priceChange).h24,true),fetchedAt:new Date(now).toISOString()};
}
export function freshSolQuote(q:SolQuote|null,now=Date.now()):SolQuote|null{
 const t=Date.parse(q?.fetchedAt??'');return q&&Number.isFinite(q.price)&&q.price>0&&Number.isFinite(t)&&t<=now+5000&&now-t<=120_000?q:null;
}
export function solRetryDelay(header:string|null,failures:number,now=Date.now()):number{
 const base=Math.min(900,60*2**Math.min(4,Math.max(0,failures-1)));const h=header?.trim()??'';const seconds=/^\d+$/.test(h)?Number(h):Math.ceil((Date.parse(h)-now)/1000);return Math.max(base,Number.isSafeInteger(seconds)&&seconds>=0&&seconds<Number.MAX_SAFE_INTEGER/1000?seconds:0)*1000;
}

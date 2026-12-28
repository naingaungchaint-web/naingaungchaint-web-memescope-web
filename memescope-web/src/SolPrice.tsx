import { useEffect, useState } from 'react';
import { useLocale } from './LocaleContext';

type Quote = { price:number;change24h:number|null;fetchedAt:string;source:'DexScreener';pair:'SOL/USDC';dex:string };
const POLL_MS=60_000;
export function parseSolPrice(raw:unknown, now=Date.now()):Quote|null {
  if(!raw||typeof raw!=='object')return null;
  const q=raw as Partial<Quote>,t=Date.parse(q.fetchedAt??'');
  if(q.source!=='DexScreener'||q.pair!=='SOL/USDC'||typeof q.price!=='number'||!Number.isFinite(q.price)||q.price<=0||!Number.isFinite(t)||t>now+5000||now-t>120_000)return null;
  return {source:'DexScreener',pair:'SOL/USDC',dex:typeof q.dex==='string'?q.dex:'Unknown',price:q.price,change24h:typeof q.change24h==='number'&&Number.isFinite(q.change24h)?q.change24h:null,fetchedAt:q.fetchedAt!};
}
export function SolPrice(){
  const {tr}=useLocale();const [quote,setQuote]=useState<Quote|null>(null);
  useEffect(()=>{
    let live=true,controller:AbortController|null=null,lastRequest=0,retryAt=0;
    const load=async()=>{
      const now=Date.now();if(document.hidden||controller||now<retryAt||(lastRequest&&now-lastRequest<POLL_MS))return;
      lastRequest=now;controller=new AbortController();const timer=window.setTimeout(()=>controller?.abort(),10000);
      try{
        const r=await fetch('/api/sol-price',{signal:controller.signal,cache:'no-store'});const raw=await r.json();
        if(!r.ok){if(typeof raw?.retryAt==='number'&&Number.isFinite(raw.retryAt))retryAt=Math.max(retryAt,raw.retryAt);throw Error('Unavailable');}
        if(live)setQuote(parseSolPrice(raw));
      }catch{if(live)setQuote(null);}finally{window.clearTimeout(timer);controller=null;}
    };
    const visible=()=>{if(!document.hidden){setQuote(q=>q?parseSolPrice(q):null);void load();}};
    void load();const id=window.setInterval(()=>void load(),POLL_MS);document.addEventListener('visibilitychange',visible);
    return()=>{live=false;controller?.abort();window.clearInterval(id);document.removeEventListener('visibilitychange',visible);};
  },[]);
  const current=quote?parseSolPrice(quote):null;
  const text=current?'$'+current.price.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
  const change=current?.change24h??null;
  const tone=change===null?'mut':change>0?'up':change<0?'down':'';
  const title=current?`DexScreener SOL/USDC (${current.dex}) · USD · 24h ${change===null?tr('Unknown'):(change>0?'+':'')+change.toFixed(2)+'%'} · ${tr('Provider fetched')} ${new Date(current.fetchedAt).toLocaleTimeString()}`:`DexScreener SOL/USDC · ${tr('No data loaded.')}`;
  return <span className="sol-quote" title={title}><span className="chip cyan">Solana</span><strong className={tone} aria-label={`SOL USD ${text} · ${title}`}>{text}</strong></span>;
}

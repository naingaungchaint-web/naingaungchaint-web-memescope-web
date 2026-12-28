import { useEffect, useState } from 'react';
import { useLocale } from './LocaleContext';
import { SOL_QUOTE_URL,parseSolMarketQuote,freshSolQuote,solRetryDelay,type SolQuote } from './solQuote';
const POLL_MS=60_000;
export function SolPrice(){
  const {tr}=useLocale();const [quote,setQuote]=useState<SolQuote|null>(null);
  useEffect(()=>{
    let live=true,controller:AbortController|null=null,lastRequest=0,retryAt=0,failures=0;
    const load=async()=>{
      const now=Date.now();if(document.hidden||controller||now<retryAt||(lastRequest&&now-lastRequest<POLL_MS))return;
      lastRequest=now;controller=new AbortController();const timer=window.setTimeout(()=>controller?.abort(),10000);
      try{
        const r=await fetch(SOL_QUOTE_URL,{signal:controller.signal,credentials:'omit',cache:'default'});
        if(!r.ok){retryAt=Date.now()+solRetryDelay(r.headers.get('Retry-After'),++failures);if(live)setQuote(null);return;}
        const current=parseSolMarketQuote(await r.json());if(!current)throw Error('Unavailable');
        failures=0;retryAt=0;if(live)setQuote(current);
      }catch{retryAt=Date.now()+solRetryDelay(null,++failures);if(live)setQuote(null);}finally{window.clearTimeout(timer);controller=null;}
    };
    const visible=()=>{if(!document.hidden){setQuote(q=>freshSolQuote(q));void load();}};
    void load();const id=window.setInterval(()=>{setQuote(q=>freshSolQuote(q));void load();},POLL_MS);document.addEventListener('visibilitychange',visible);
    return()=>{live=false;controller?.abort();window.clearInterval(id);document.removeEventListener('visibilitychange',visible);};
  },[]);
  const current=freshSolQuote(quote);
  const text=current?'$'+current.price.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
  const change=current?.change24h??null;
  const tone=change===null?'mut':change>0?'up':change<0?'down':'';
  const title=current?`DexScreener SOL/USDC (${current.dex}) · USD · 24h ${change===null?tr('Unknown'):(change>0?'+':'')+change.toFixed(2)+'%'} · ${tr('Provider fetched')} ${new Date(current.fetchedAt).toLocaleTimeString()}`:`DexScreener SOL/USDC · ${tr('No data loaded.')}`;
  return <span className="sol-quote" title={title}><span className="chip cyan">Solana</span><strong className={tone} aria-label={`SOL USD ${text} · ${title}`}>{text}</strong></span>;
}

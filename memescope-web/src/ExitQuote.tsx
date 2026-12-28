import {useEffect,useRef,useState} from 'react';
import {retryDeadline,type Pair} from './api';
import {useLocale} from './LocaleContext';
import {exitUnits,parseExitQuote,sizes,USDC,type ExitEstimate} from './quoteMath';

// Read-only, explicit, user-initiated quotes. No wallet, taker, signing or execution.
let nextQuote=0;
export function ExitQuote({pair,decimals,stale}:{pair:Pair;decimals:number|null;stale:boolean}){
  const {tr}=useLocale();
  const [size,setSize]=useState(100);
  const [quote,setQuote]=useState<ExitEstimate|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [now,setNow]=useState(Date.now);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  const mint=pair.baseToken.address;
  const units=stale||mint===USDC?null:exitUnits(size,pair.priceUsd,decimals);
  const current=Math.max(now,Date.now());
  const remaining=Math.max(0,Math.ceil((nextQuote-current)/1000));
  useEffect(()=>{
    if (!remaining && !quote) return;
    const id=window.setInterval(()=>{const t=Date.now();setNow(t);setQuote(q=>q && t-q.fetchedAt<30_000?q:null);},1000);
    return ()=>window.clearInterval(id);
  },[!!remaining,!!quote]);
  const load=async()=>{
    if(!units || active.current) return;
    if(Date.now()<nextQuote){setNow(Date.now());return;}
    const controller=new AbortController();
    active.current=controller;
    setBusy(true);setError('');setQuote(null);
    nextQuote=Date.now()+3000;
    try{
      const query=new URLSearchParams({inputMint:mint,outputMint:USDC,amount:units});
      const response=await fetch('https://api.jup.ag/swap/v2/order?'+query,{
        credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])
      });
      if(response.status===429){
        nextQuote=retryDeadline(response,null);
        if(!controller.signal.aborted)setError('Rate limited');
        return;
      }
      const result=response.ok?parseExitQuote(await response.json(),mint,units):null;
      if(!result)throw Error();
      if(!controller.signal.aborted)setQuote(result);
    }catch{
      if(!controller.signal.aborted)setError('No verified Jupiter quote available.');
    }finally{
      if(!controller.signal.aborted){active.current=null;setBusy(false);setNow(Date.now());}
    }
  };
  const valid=quote && quote.units===units && current>=quote.fetchedAt && current-quote.fetchedAt<30_000;
  return <details className="compact-details panel history-panel">
    <summary>{tr('Exit estimate')} · Jupiter</summary>
    <p className="mut">{tr('Requests a hypothetical token-to-USDC quote from Jupiter. Routes may use other pools. No wallet or trade. Estimates expire after 30 seconds and exclude network costs.')}</p>
    <div className="row">
      <label>{tr('Simulated amount (USD)')} <select disabled={busy} value={size} onChange={e=>{setSize(Number(e.target.value));setQuote(null);setError('');}}>
        {sizes.map(n=><option key={n} value={n}>${n}</option>)}
      </select></label>
      <button type="button" className="ghost" disabled={!units || busy || remaining>0} onClick={()=>void load()}>{tr(busy?'Updating':'Check exit quote')}</button>
      {remaining>0 && <small className="mut">{tr('Next request in {seconds}s',{seconds:remaining})}</small>}
    </div>
    {!units && <p className="mut">{tr('Requires a fresh market price and token decimals from RugCheck. USDC cannot be quoted against itself.')}</p>}
    {error && <p role="status" className="warn">{tr(error)}</p>}
    {quote && valid && <p role="status">{tr('Estimated output')} <strong>{quote.usdc.toLocaleString('en-US',{maximumFractionDigits:6})} USDC</strong>
      {' · '}{tr('Price impact')} <strong>{quote.impact===null?'—':quote.impact.toFixed(2)+'%'}</strong> · {new Date(quote.fetchedAt).toLocaleTimeString()}</p>}
  </details>;
}

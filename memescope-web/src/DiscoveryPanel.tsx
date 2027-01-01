import { useLocale } from './LocaleContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isSolanaAddress, retryDeadline } from './api';
import { count, pct, price, tone, usd } from './format';
import { Icon } from './icons';
import { POOL_AGE_WINDOWS, matchesPoolAge } from './poolAge';
import { poolFlag, xMintSearch } from './poolResearch';
import { AutoDiscovery } from './AutoDiscovery';
import type { DiscoveryPool } from './autoDiscovery';

type Pool = DiscoveryPool;
type Results = { pools:Pool[]; fetchedAt:string; stale:boolean; retryAt:number|null };
const cooldown=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>Date.now()?v:null;
const age = (timestamp:number|null) => {
  if (timestamp === null) return 'Unknown';
  const minutes = Math.max(0,Math.floor((Date.now()-timestamp)/60000));
  return minutes < 1 ? '<1m' : minutes < 60 ? minutes+'m' : Math.floor(minutes/60)+'h '+minutes%60+'m';
};
const numeric = (v:unknown,signed=false) => typeof v==='number' && Number.isFinite(v) && (signed || v>=0) ? v : null;
function parse(data:unknown):Results {
  if (!data || typeof data!=='object') throw new Error('Unexpected pool data.');
  const result=data as Record<string,unknown>;
  if (typeof result.fetchedAt!=='string' || !Number.isFinite(Date.parse(result.fetchedAt)) || !Array.isArray(result.pools)) throw new Error('Unexpected pool data.');
  const pools:Pool[]=result.pools.flatMap((v:unknown)=>{
    if (!v || typeof v!=='object') return [];
    const x=v as Record<string,unknown>;
    if (typeof x.poolAddress!=='string' || !isSolanaAddress(x.poolAddress)||typeof x.mint!=='string'||!isSolanaAddress(x.mint)||typeof x.quote!=='string'||!isSolanaAddress(x.quote)) return [];
    return [{
      poolAddress:x.poolAddress,mint:x.mint,quote:x.quote,name:typeof x.name==='string'?x.name:'Unnamed pool',dex:typeof x.dex==='string'?x.dex:'Unknown',
      createdAt:numeric(x.createdAt),price:numeric(x.price),liquidity:numeric(x.liquidity),fdv:numeric(x.fdv),marketCap:numeric(x.marketCap),
      change5m:numeric(x.change5m,true),volume5m:numeric(x.volume5m),buys5m:numeric(x.buys5m),sells5m:numeric(x.sells5m), buyers5m:numeric(x.buyers5m),sellers5m:numeric(x.sellers5m),uniqueTraders5m:numeric(x.uniqueTraders5m),volume1h:numeric(x.volume1h)
    }];
  });
  if (result.pools.length && !pools.length) throw new Error('No valid Solana pools in the response.');
  return {pools,fetchedAt:result.fetchedAt,stale:result.stale===true,retryAt:cooldown(result.retryAt)};
}

export function DiscoveryPanel({onScan}:{onScan:(mint:string,pool?:string)=>void}) {
  const {tr}=useLocale();
  const [active,setActive]=useState(false);
  const [showMetrics,setShowMetrics]=useState(false);
  const [result,setResult]=useState<Results|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [minLiquidity,setMinLiquidity]=useState('0');
  const [windowM,setWindowM]=useState('0');
  const request=useRef<AbortController|null>(null);
  const retryRef=useRef(0);
  const scheduled=useRef(0);
  const [retryAt,setRetryAt]=useState(0);
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{if(retryAt<=Date.now())return;const id=window.setInterval(()=>{const n=Date.now();setClock(n);if(n>=retryAt)clearInterval(id);},1000);return()=>clearInterval(id);},[retryAt]);
  const remaining=Math.max(0,Math.ceil((retryAt-Math.max(clock,Date.now()))/1000));
  const load=useCallback(async()=>{
    if (request.current||Date.now()<retryRef.current) return;
    const controller=new AbortController();
    request.current=controller;
    scheduled.current=Date.now()+60000;
    setLoading(true);setError('');
    const timer=setTimeout(()=>controller.abort(new DOMException('Pool request timed out.','TimeoutError')),15000);
    try {
      const res=await fetch('/api/new-pools',{signal:controller.signal});
      const body:unknown=await res.json().catch(()=>null);
      if (!res.ok) {
        const err=body && typeof body==='object' ? body as Record<string,unknown> : {};
        if(res.status===429){const next=retryDeadline(res,err.retryAt); if(request.current===controller){retryRef.current=next;setRetryAt(next);setClock(Date.now());}}
        const msg=typeof err.error==='string'?err.error:'New pool data unavailable.';
        const upstream=typeof err.upstreamStatus==='number'?` · upstream ${err.upstreamStatus}`:'';
        throw new Error(`${msg} (HTTP ${res.status}${upstream})`);
      }
      const parsed=parse(body);
      if (request.current===controller) {
        setResult(parsed);
        const next=parsed.stale?retryDeadline(res,parsed.retryAt):0;
        retryRef.current=next;setRetryAt(next);setClock(Date.now());
        if(parsed.stale)setError('GeckoTerminal rate limit reached.');
      }
    } catch(e){
      if (request.current===controller) {
        if(retryRef.current<=Date.now()){retryRef.current=0;setRetryAt(0);}
        setError(e instanceof Error?e.message:'New pool data is unavailable.');
      }
    } finally {
      clearTimeout(timer);
      if(request.current===controller){request.current=null;setLoading(false);}
    }
  },[]);
  useEffect(()=>{
    if(!active)return;
    const tick=()=>{
      if(!document.hidden && Date.now()>=(retryRef.current || scheduled.current)) void load();
    };
    if(!document.hidden)void load();
    const id=window.setInterval(tick,1000);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick);const prior=request.current;request.current=null;prior?.abort();setLoading(false);};
  },[active,load]);
  const shown=result?.pools.filter(p=>(minLiquidity==='0'||(p.liquidity!==null&&p.liquidity>=Number(minLiquidity)))&&
    matchesPoolAge(p.createdAt,windowM,Date.now()))??[];
  return <><AutoDiscovery active={active} onToggle={()=>setActive(v=>!v)} pools={result?.pools??[]} fetchedAt={result?.fetchedAt??null} stale={!active||!!error||!!result?.stale} onScan={onScan}/><section className="panel discovery section-anchor" id="discover" aria-label={tr("New Solana pool scanner")} aria-busy={loading}>
    <div className="row between"><div><h2 className="discovery-title"><Icon name="search"/>{tr("New Solana pools")}</h2>
      <small className="mut">GeckoTerminal</small></div>
      <button type="button" className={active?'ghost':''} onClick={()=>setActive(v=>!v)}>{tr(active?'Pause scanner':'Start scanner')}</button></div>
    <details className="compact-details"><summary>{tr("New pool age is not token age.")}</summary><div className="note">{tr("New pool age is not token launch age. A pool may contain an older token, and the feed does not establish whether a token is a meme coin or safe. No buy signal is implied.")}</div></details>
    {(active||result)&&<div className="stack">
      <div className="row discovery-filters">
        <label>{tr("Pool age")} <select value={windowM} onChange={e=>setWindowM(e.target.value)}>{POOL_AGE_WINDOWS.map(({value,label})=><option key={value} value={value}>{tr(label)}</option>)}</select></label>
        <label>{tr("Minimum liquidity")} <select value={minLiquidity} onChange={e=>setMinLiquidity(e.target.value)}><option value="0">{tr("Any / unknown")}</option><option value="1000">$1,000</option><option value="5000">$5,000</option><option value="10000">$10,000</option></select></label>
        <button type="button" className="ghost" disabled={!active||loading||remaining>0} onClick={()=>void load()}><Icon name="refresh"/>{tr("Refresh pools")}</button>
      </div>
      <div className="mut status" role="status">{loading?tr('Loading pools…'):result?`${tr('Provider fetched')} ${new Date(result.fetchedAt).toLocaleString()} · ${shown.length} / ${result.pools.length} ${tr('shown')}`:''}{(result||loading)&&' · '}{tr(active?'Refresh every 60s':'Paused')}{active&&remaining>0&&' · '+tr('Next request in {seconds}s',{seconds:remaining})}</div>
      {error&&<div className="msg" role="alert">{error.startsWith('GeckoTerminal rate limit reached.')?tr('GeckoTerminal rate limit reached.')+error.slice('GeckoTerminal rate limit reached.'.length):tr(error)}{result?' '+tr('Showing last successful results; figures may be stale.'):''}</div>}
      {!loading&&result&&!shown.length&&<div className="mut">{tr("No pools match the filters.")}</div>}
      {result?.stale&&<div className="note">{tr('Cached pool data is not current; check the provider timestamp before using it.')}</div>}
      {!!shown.length&&<div className="stack"><div className="row between"><span className="mut">{tr("Liquidity screen only; safety and X posts not checked.")}</span><button className="ghost" type="button" aria-pressed={showMetrics} onClick={()=>setShowMetrics(x=>!x)}>{tr(showMetrics?'Fewer pool metrics':'All pool metrics')}</button></div><details className="compact-details explanation"><summary>{tr("Liquidity")} · {tr("Metric guide")}</summary><div className="row liquidity-legend"><span className="down">&lt; $5,000 · {tr("High liquidity risk")}</span><span className="warn">$5,000 – &lt; $20,000 · {tr("Liquidity caution")}</span><span>≥ $20,000 · {tr("Market data only")}</span></div></details><div className="scroll"><table>
        <thead><tr>{['Pool / DEX','Pool age','Liquidity','5m change','5m buys / sells',...(showMetrics?['Price','FDV','5m volume']:[]),'Research'].map(h=><th key={h}>{tr(h)}</th>)}</tr></thead>
        <tbody>{shown.map(p=>{const flag=poolFlag(p.liquidity,result!.fetchedAt,!active||result!.stale||!!error);return <tr key={p.poolAddress}>
          <td><strong>{p.name}</strong><div className="mut">{p.dex}</div><div className="mut" title={p.mint}>{p.mint.slice(0,6)}…{p.mint.slice(-4)}</div></td>
          <td>{tr(age(p.createdAt))}</td><td><span className={flag==="High liquidity risk"?"down":flag==="Liquidity caution"?"warn":flag==="Market data only"?"":"mut"} title={tr(flag)}>{tr(usd(p.liquidity))}<span className="sr-only"> · {tr(flag)}</span></span>{(flag==="Stale or paused data"||flag==="Insufficient data")&&<div className="mut">{tr(flag)}</div>}</td>
          <td className={tone(p.change5m)}>{tr(pct(p.change5m))}</td><td>{tr(count(p.buys5m))} / {tr(count(p.sells5m))}</td>{showMetrics&&<><td>{tr(price(p.price))}</td><td>{tr(usd(p.fdv))}</td><td>{tr(usd(p.volume5m))}</td></>}
          <td><div className="pool-actions"><button type="button" className="ghost" onClick={()=>onScan(p.mint,p.poolAddress)}>{tr("Analyze token")}</button><a href={xMintSearch(p.mint)} target="_blank" rel="noopener noreferrer">{tr("Search X ↗")}</a></div></td>
        </tr>})}</tbody>
      </table></div></div>}
    </div>}
  </section></>;
}

import {useEffect,useRef,useState} from 'react';
import {useLocale} from './LocaleContext';
import {Icon} from './icons';
import {usd,pct,count} from './format';
import {getPairs, isSolanaAddress} from './api';
import {discoverSafety} from './safety';
import type {Safety} from './safetyData';
import {xMintSearch} from './poolResearch';
import {addLaunch, buyShare, fresh, LAUNCH_TTL, liquidityChange, observedCreatorLaunches,parseLaunch,shortlist,socialLink,trades,volumeTrend,type DiscoveryPool,type Launch} from './autoDiscovery';

type Evidence={safety:Safety|null;social:string|null;checkedAt:number};
const REPORT_INTERVAL=300_000;
const EVIDENCE_TTL=300_000;
const SOCKET='wss://pumpportal.fun/api/data';
function useLaunches(active:boolean) {
  const [rows,setRows]=useState<Launch[]>([]);
  const [state,setState]=useState('Paused');
  useEffect(()=>{
    if(!active){setState('Paused');return;}
    let cancelled=false, socket:WebSocket|null=null, timer:ReturnType<typeof setTimeout>|undefined, failures=0;
    // One connection per visible active tab; no trade subscriptions or wallet.
    const close=()=>{clearTimeout(timer);if(socket){const old=socket;socket=null;old.onclose=null;old.onerror=null;old.onmessage=null;old.onopen=null;old.close();}};
    const connect=()=>{
      if(cancelled||document.hidden||socket)return;
      setState('Connecting launch feed');
      try{socket=new WebSocket(SOCKET);}catch{setState('Launch feed unavailable');return;}
      const ws=socket;
      ws.onopen=()=>{if(cancelled||socket!==ws)return;ws.send(JSON.stringify({method:'subscribeNewToken'}));};
      ws.onmessage=e=>{
        if(cancelled||socket!==ws||typeof e.data!=='string'||e.data.length>20000)return;
        try{const raw=JSON.parse(e.data);if(raw.message==='Successfully subscribed to token creation events.'){setState('Launch feed connected');failures=0;}
          const event=parseLaunch(raw);if(event){setState('Launch feed connected');failures=0;setRows(prev=>addLaunch(prev,event));}}catch{/* ignore malformed events */}
      };
      ws.onerror=()=>{if(socket===ws){setState('Launch feed unavailable');ws.close();}};
      ws.onclose=()=>{if(socket!==ws||cancelled)return;socket=null;setState('Launch feed disconnected');if(!document.hidden)timer=setTimeout(connect,Math.min(120000,15000*2**Math.min(failures++,3)));};
    };
    const visibility=()=>{if(document.hidden){close();setState('Paused');}else connect();};
    document.addEventListener('visibilitychange',visibility);connect();
    return()=>{cancelled=true;close();document.removeEventListener('visibilitychange',visibility);};
  },[active]);
  return {rows,state};
}

export function AutoDiscovery({active,onToggle,pools,fetchedAt,stale,onScan}:{active:boolean;onToggle:()=>void;pools:DiscoveryPool[];fetchedAt:string|null;stale:boolean;onScan:(mint:string,pool?:string)=>void}) {
  const {tr}=useLocale();
  const launch=useLaunches(active);
  const [clock,setClock]=useState(Date.now);
  const [evidence,setEvidence]=useState<Record<string,Evidence>>({});
  const next=useRef(0);
  const prev=useRef<{at:string|null;rows:DiscoveryPool[];older:DiscoveryPool[];olderAt:string|null}>({at:null,rows:[],older:[],olderAt:null});
  const snapshot=prev.current;
  // Advance only for distinct, fresh observations; never compare mismatched pools or cached data.
  if(fetchedAt!==snapshot.at&&fresh(fetchedAt,stale)){
    prev.current={at:fetchedAt,rows:pools,older:snapshot.rows,olderAt:snapshot.at};
  }
  const now=Math.max(clock,Date.now());
  const selected=shortlist(pools,fetchedAt,stale,now);
  const selection=useRef(selected);selection.current=selected;
  useEffect(()=>{
    if(!active)return;const id=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(id);
  },[active]);
  useEffect(()=>{
    if(!active)return;
    const controller=new AbortController();
    let busy=false;
    const run=async()=>{
      if(busy||controller.signal.aborted||document.hidden||Date.now()<next.current||!selection.current.length)return;
      busy=true;next.current=Date.now()+REPORT_INTERVAL;
      const batch=selection.current;
      for(const p of batch){
        if(controller.signal.aborted||document.hidden)break;
        let safety:Safety|null=null,social:string|null=null;
        // Bounded sequential enrichment, uses existing provider cooldown/cache.
        try{safety=await discoverSafety(p.mint,controller.signal);}catch{/* unknown */}
        if(controller.signal.aborted)break;
        try{const data=await getPairs(p.mint,controller.signal);
          if(!data.stale){const pair=data.pairs.find(x=>x.pairAddress===p.poolAddress);
            const links=pair?.info?.socials;
            if(Array.isArray(links))social=links.flatMap(x=>socialLink(x?.url)||[])[0]??null;}}
        catch{/* no claimed social link */}
        if(!controller.signal.aborted){
          const result={safety,social,checkedAt:Date.now()};
          setEvidence(prev=>Object.fromEntries([...Object.entries(prev).filter(([key,value])=>key!==p.mint+':'+p.poolAddress&&Date.now()-value.checkedAt<EVIDENCE_TTL),[p.mint+':'+p.poolAddress,result]]));
        }
      }
      busy=false;
    };
    void run();const id=setInterval(()=>void run(),1000);
    return()=>{controller.abort();clearInterval(id);};
  },[active]);
  const events=launch.rows.filter(r=>now-r.observedAt<=LAUNCH_TTL&&now>=r.observedAt);
  const {older,olderAt}=prev.current;
  const compare=olderAt&&fetchedAt&&Date.parse(fetchedAt)-Date.parse(olderAt)<=180_000?older:[];
  const unknown=tr('Unknown');
  const val=(n:number|null)=>n===null?unknown:n.toFixed(2)+'%';
  const money=(n:number|null)=>n===null?unknown:usd(n);
  const ncount=(n:number|null)=>n===null?unknown:count(n);
  return <section className="panel auto-discovery section-anchor" id="auto-discovery">
    <div className="row between"><div><h2 className="discovery-title"><Icon name="search"/>{tr('Automated Coin Discovery')}</h2><small className="mut">GeckoTerminal · PumpPortal · RugCheck · DexScreener</small></div>
      <button type="button" className={active?'ghost':''} onClick={onToggle}>{tr(active?'Pause discovery':'Start discovery')}</button></div>
    <details className="compact-details"><summary>{tr('Research method & coverage')}</summary><p className="mut">{tr('Research ranking prioritizes higher liquidity among pools with at least $5,000 liquidity, positive 5m volume and 20 trades. One pool per mint; not a prediction or buy signal. Pool snapshots refresh every 60s, up to three token reports every five minutes. Launch events are unconfirmed provider reports, not verified endorsements. Only runs while this page is visible and active.')}</p></details>
    {active&&<><p className="mut" role="status">{tr(launch.state)} · {tr('Market snapshot')} {fetchedAt?new Date(fetchedAt).toLocaleTimeString():unknown}</p>
      <h3>{tr('Research shortlist')}</h3>
      {!selected.length&&<p className="mut">{tr('No fresh pools meet the research screen.')}</p>}
      <div className="auto-grid">{selected.map((p,i)=>{
        const e=evidence[p.mint+':'+p.poolAddress];
        const current=e&&now-e.checkedAt<EVIDENCE_TTL?e:null;
        const s=current?.safety&&now-current.safety.checked.getTime()<=EVIDENCE_TTL?current.safety:null;
        const c=s?.holders?.creator;
        const detected=events.find(x=>x.mint===p.mint);
        const creator=c?.address&&isSolanaAddress(c.address)?c.address:detected?.creator??null;
        const concentration=s?.holders?.excludingPools??null;
        const high=s?.level.tone==='bad'||s?.rugged===true||s?.mint.state==='enabled'||s?.freeze.state==='enabled'||(concentration!==null&&concentration>=30);
        const incomplete=!s||s.problems.length>0||s.risks===null||s.mint.state==='unknown'||s.freeze.state==='unknown'||concentration===null;
        const tag=high?'Danger':incomplete?'Insufficient data':s?.level.tone==='warn'||(concentration!==null&&concentration>=15)||p.liquidity!<20000?'Caution':'Research only';
        const change=liquidityChange(p,compare.find(x=>x.poolAddress===p.poolAddress));
        const trend=volumeTrend(p);
        return <article key={p.poolAddress} className="auto-card">
          <div className="row between"><strong>#{i+1} {p.name}</strong><span className={high?'down':'warn'}>{tr(tag)}</span></div>
          <small className="mut">{p.dex} · {p.mint.slice(0,6)}…{p.mint.slice(-4)}</small>
          <dl className="auto-metrics">
            <div><dt>{tr('Liquidity')}</dt><dd>{money(p.liquidity)}</dd></div>
            <div><dt>{tr('Market cap')}</dt><dd>{money(p.marketCap)}</dd></div>
            <div><dt>{tr('5m volume')}</dt><dd>{money(p.volume5m)}</dd></div>
            <div><dt>{tr('5m transactions')}</dt><dd>{ncount(trades(p))}</dd></div>
            <div><dt>{tr('Buy share')}</dt><dd>{val(buyShare(p))}</dd></div>
            <div><dt>{tr('Pool age')}</dt><dd>{p.createdAt!==null&&p.createdAt<=now?Math.floor((now-p.createdAt)/60000)+'m':unknown}</dd></div>
          </dl>
          <details className="compact-details"><summary>{tr('Creator & risk evidence')}</summary>
            <dl className="auto-metrics">
              <div><dt>{tr('Liquidity change since prior snapshot')}</dt><dd>{change===null?unknown:pct(change)}</dd></div>
              <div><dt>{tr('5m volume vs prior 55m average')}</dt><dd>{trend===null?unknown:trend.toFixed(2)+'×'}</dd></div>
              <div><dt>{tr('Unique traders (5m)')}</dt><dd>{ncount(p.uniqueTraders5m)}</dd></div>
              <div><dt>{tr('Unique buyers / sellers')}</dt><dd>{ncount(p.buyers5m)} / {ncount(p.sellers5m)}</dd></div>
              <div><dt>{tr('Top 10 excluding pools')}</dt><dd>{val(concentration)}</dd></div>
              <div><dt>{tr('Mint authority')}</dt><dd>{tr(s?.mint.state??'unknown')}</dd></div>
              <div><dt>{tr('Freeze authority')}</dt><dd>{tr(s?.freeze.state??'unknown')}</dd></div>
              <div><dt>RugCheck</dt><dd>{tr(s?.level.label??'Unknown')}</dd></div>
              <div><dt>{tr('Creator wallet (reported)')}</dt><dd>{creator?<a title={creator} href={'https://solscan.io/account/'+creator} target="_blank" rel="noopener noreferrer">{creator.slice(0,6)}…{creator.slice(-4)} ↗</a>:unknown}</dd></div>
              <div><dt>{tr('Creator launches observed in this session')}</dt><dd>{creator&&events.some(x=>x.creator===creator)?observedCreatorLaunches(events,creator):unknown}</dd></div>
              <div><dt>{tr('Claimed X profile')}</dt><dd>{current?.social?<a href={current.social} target="_blank" rel="noopener noreferrer">{current.social.split('/').pop()} ↗</a>:unknown}</dd></div>
              <div><dt>{tr('Followers / engagement / verified official announcement')}</dt><dd>{unknown}</dd></div>
              <div><dt>{tr('Creator past-token outcomes / sales')}</dt><dd>{unknown}</dd></div>
              <div><dt>{tr('Price impact')}</dt><dd>{tr('Check exit quote')}</dd></div>
            </dl>
            <small className="mut">{tr('Token identity, social account ownership and historical reputation are not verified.')} {s?new Date(s.checked).toLocaleTimeString():tr('Safety report not available.')}</small>
            {s?.risks?.length?<ul className="auto-flags">{s.risks.slice(0,5).map((r,j)=><li key={j}>{r.name} · {r.level}</li>)}</ul>:null}
          </details>
          <div className="pool-actions"><button className="ghost" onClick={()=>onScan(p.mint,p.poolAddress)}>{tr('Analyze token')}</button><a href={xMintSearch(p.mint)} target="_blank" rel="noopener noreferrer">{tr('Search X ↗')}</a></div>
        </article>;
      })}</div>
      <details className="compact-details" open><summary>{tr('Pump.fun launch alerts')} · {events.length}</summary>
        <p className="mut">{tr('Live creation observations from PumpPortal (processed, not finalized). Latest five of up to 100 observed within 30 minutes; not complete history. Creator identity and official posts not verified.')}</p>
        {!events.length&&<p className="mut">{tr('Waiting for observed launch events.')}</p>}
        <ul className="launch-list">{events.slice(0,5).map(l=><li key={l.mint}>
          <div><strong>{l.symbol||l.name}</strong><small className="mut"> · {new Date(l.observedAt).toLocaleTimeString()} · {l.mint.slice(0,6)}…{l.mint.slice(-4)}</small><div className="mut">{tr('Creator wallet (reported)')} <a title={l.creator} href={'https://solscan.io/account/'+l.creator} target="_blank" rel="noopener noreferrer">{l.creator.slice(0,6)}…{l.creator.slice(-4)} ↗</a> · {tr('Creator launches observed in this session')} {observedCreatorLaunches(events,l.creator)}</div></div>
          <div className="pool-actions"><button className="ghost" onClick={()=>onScan(l.mint)}>{tr('Analyze token')}</button><a href={'https://solscan.io/tx/'+l.signature} target="_blank" rel="noopener noreferrer">{tr('Transaction ↗')}</a><a href={xMintSearch(l.mint)} target="_blank" rel="noopener noreferrer">{tr('Search X ↗')}</a></div>
        </li>)}</ul>
      </details></>}
  </section>;
}

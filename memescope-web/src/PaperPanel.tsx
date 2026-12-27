import { useEffect,useState } from 'react';
import { useLocale } from './LocaleContext';
import { Icon } from './icons';
import { price,usd } from './format';
import type { Pair } from './api';
import { close,entry,exitEstimate,newLedger,PAPER_STORAGE,readLedger,realized,strictPrice,validQuote,type Ledger,type Quote } from './paperEngine';
const money=(x:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(x);
const init=()=>{try{const x=readLedger(localStorage.getItem(PAPER_STORAGE));return {ledger:x??newLedger(),invalid:x===null,writeError:false};}catch{return {ledger:newLedger(),invalid:false,writeError:true};}};
export function PaperPanel({pair,marketUpdated,marketStale,marketLoading,onScan}:{pair?:Pair;marketUpdated:Date|null;marketStale:boolean;marketLoading:boolean;onScan:(mint:string,pool:string)=>void}){
 const {tr}=useLocale();const [state,setState]=useState(init);
 const [amount,setAmount]=useState('25'),[fee,setFee]=useState('0.3'),[slippage,setSlippage]=useState('1');
 const [error,setError]=useState(''),[message,setMessage]=useState(''),[reset,setReset]=useState(false),[now,setNow]=useState(Date.now);
 useEffect(()=>{const t=window.setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(t);},[]);
 const l=state.ledger,p=strictPrice(pair?.priceUsd),liq=strictPrice(pair?.liquidity?.usd);
 const q:Quote|null=pair&&p!==null&&liq!==null&&marketUpdated&&!marketStale&&!marketLoading?{mint:pair.baseToken.address,pair:pair.pairAddress,symbol:(pair.baseToken.symbol||'Token').slice(0,80),price:p,liquidity:liq,fetchedAt:marketUpdated.getTime()}:null;
 const usable=validQuote(q,Math.max(now,Date.now()));
 const save=(next:Ledger)=>{let writeError=false;try{localStorage.setItem(PAPER_STORAGE,JSON.stringify(next));}catch{writeError=true;}setState({ledger:next,invalid:false,writeError});};
 const act=(fn:()=>Ledger,msg:string)=>{setError('');setMessage('');try{if(state.invalid)throw Error('Stored journal is invalid. Reset explicitly before continuing.');save(fn());setMessage(msg);}catch(e){setError(e instanceof Error?e.message:'Paper trading error.');}};
 return <section id="paper" className="panel section-anchor paper-panel" aria-label={tr('Paper trading')}>
 <div className="row between"><h2><Icon name="bars"/>{tr('Paper trading')}</h2><span className="chip cyan">{tr('Simulation only')}</span></div>
 <p className="note">{tr('Practice with $1,000 virtual cash. No wallet, real funds, or real orders. Simplified simulation, not backtesting or a guaranteed fill.')}</p>
 <div className="grid three"><div className="tile"><h2>{tr('Virtual cash')}</h2><div className="val cyan">{money(l.cash)}</div></div><div className="tile"><h2>{tr('Realized simulated P&L')}</h2><div className={'val '+(realized(l)<0?'down':'up')}>{money(realized(l))}</div></div><div className="tile"><h2>{tr('Open / closed positions')}</h2><div className="val">{l.open.length} / {l.closed.length}</div></div></div>
 {state.invalid&&<div className="msg" role="alert">{tr('Stored journal is invalid. Reset explicitly before continuing.')}</div>}{state.writeError&&<div className="msg" role="alert">{tr('Browser storage is unavailable. Journal may be lost on reload.')}</div>}
 <div className="stack paper-form"><strong>{tr('Selected pool quote')}: {pair?.baseToken.symbol??tr('Unknown')} · {pair?.dexId??tr('Unknown')} · {p===null?tr('N/A'):price(p)}</strong>
 {pair&&<span className="mut" title={pair.pairAddress}>{pair.pairAddress.slice(0,8)}…{pair.pairAddress.slice(-6)} · {tr('Liquidity')}: {liq===null?tr('N/A'):usd(liq)}</span>}
 {marketUpdated&&<span className="mut">{tr('Provider fetched')} {marketUpdated.toLocaleString()}</span>}
 {!usable&&<div className="msg" role="status">{tr('A fresh market quote with reported liquidity is required.')}</div>}
 <div className="row paper-inputs"><label>{tr('Simulated amount (USD)')}<input type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>{tr('Fee per side (%)')}<input type="number" min="0" max="20" step="0.1" value={fee} onChange={e=>setFee(e.target.value)}/></label><label>{tr('Slippage per side (%)')}<input type="number" min="0" max="20" step="0.1" value={slippage} onChange={e=>setSlippage(e.target.value)}/></label>
 <button type="button" disabled={!usable||state.invalid||!amount.trim()||!fee.trim()||!slippage.trim()} onClick={()=>act(()=>entry(l,q,Number(amount),Number(fee),Number(slippage),Date.now(),crypto.randomUUID()),'Virtual position opened.')}>{tr('Open virtual position')}</button></div>
 <div className="mut">{tr('Fees and slippage are adjustable assumptions. Amount limited to 1% of reported liquidity; actual execution may be impossible. Positions retain their initial assumptions.')}</div>
 {error&&<div className="msg" role="alert">{tr(error)}</div>}{message&&<div className="note" role="status">{tr(message)}</div>}</div>
 <h2>{tr('Open virtual positions')}</h2>{!l.open.length&&<p className="mut">{tr('No open virtual positions.')}</p>}
 {!!l.open.length&&<div className="scroll"><table><thead><tr>{['Token','Pool','Entry fill','Quantity','Virtual cost','Estimated exit P&L','Research'].map(k=><th key={k}>{tr(k)}</th>)}</tr></thead><tbody>{l.open.map(x=>{const e=exitEstimate(x,q,Math.max(now,Date.now()));return <tr key={x.id}><td>{x.symbol}<div className="mut" title={x.mint}>{x.mint.slice(0,6)}…{x.mint.slice(-4)}</div></td><td title={x.pair}>{x.pair.slice(0,6)}…{x.pair.slice(-4)}</td><td>{price(x.entryFill)}<div className="mut">{new Date(x.openedAt).toLocaleString()}</div></td><td>{x.qty.toLocaleString('en-US',{maximumSignificantDigits:8})}</td><td>{money(x.cost)}</td><td className={e?(e.pnl<0?'down':'up'):'mut'}>{e?money(e.pnl):tr('Select same pool')}</td><td><div className="row"><button type="button" className="ghost" onClick={()=>onScan(x.mint,x.pair)}>{tr('Analyze token')}</button><button type="button" className="ghost" disabled={!e||state.invalid} onClick={()=>act(()=>close(l,x.id,q,Date.now()),'Virtual position closed.')}>{tr('Close virtually')}</button></div></td></tr>})}</tbody></table></div>}
 <h2>{tr('Closed virtual journal')}</h2>{!l.closed.length&&<p className="mut">{tr('No closed virtual positions.')}</p>}
 {!!l.closed.length&&<div className="scroll"><table><thead><tr>{['Token','Opened','Closed','Virtual cost','Virtual proceeds','Realized simulated P&L'].map(k=><th key={k}>{tr(k)}</th>)}</tr></thead><tbody>{l.closed.map(x=><tr key={x.id}><td title={x.mint}>{x.symbol}</td><td>{new Date(x.openedAt).toLocaleString()}</td><td>{new Date(x.closedAt).toLocaleString()}</td><td>{money(x.cost)}</td><td>{money(x.proceeds)}</td><td className={x.pnl<0?'down':'up'}>{money(x.pnl)}</td></tr>)}</tbody></table></div>}
 <div className="row between"><span className="mut">{tr('Journal stored only in this browser, not synced across devices.')}</span>{reset?<div className="row"><span>{tr('Clear virtual journal and reset cash?')}</span><button type="button" className="ghost" onClick={()=>{save(newLedger());setReset(false);setMessage('');setError('');}}>{tr('Confirm reset')}</button><button type="button" className="ghost" onClick={()=>setReset(false)}>{tr('Cancel')}</button></div>:<button type="button" className="ghost" onClick={()=>setReset(true)}>{tr('Reset virtual account')}</button>}</div>
 </section>;
}

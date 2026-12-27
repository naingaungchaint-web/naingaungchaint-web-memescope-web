import {useState} from 'react';
import {useLocale} from './LocaleContext';
import {Icon} from './icons';
import {price,usd} from './format';
import type {Pair} from './api';
import {strictPrice} from './paperEngine';
import {addWatch,changeSince,readWatch,watchKey,WATCH_LIMIT,WATCH_STORAGE,type WatchEntry} from './watchlist';

const init=()=>{try{const list=readWatch(localStorage.getItem(WATCH_STORAGE));return {list:list??[],invalid:list===null,storageError:false};}catch{return {list:[],invalid:false,storageError:true};}};
const short=(x:string)=>x.slice(0,6)+'…'+x.slice(-4);
const liquidity=(x:unknown)=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;
const signed=(x:number|null)=>x===null?'—':(x>0?'+':'')+x.toFixed(2)+'%';
export function WatchPanel({pair,marketUpdated,marketStale,marketLoading,onScan}:{pair?:Pair;marketUpdated:Date|null;marketStale:boolean;marketLoading:boolean;onScan:(mint:string,pool:string)=>void}){
 const {tr}=useLocale();const [state,setState]=useState(init),[error,setError]=useState(''),[reset,setReset]=useState(false);
 const fresh=!!pair&&!!marketUpdated&&!marketStale&&!marketLoading&&Date.now()-marketUpdated.getTime()>=0&&Date.now()-marketUpdated.getTime()<=90000;
 const selected=pair?{mint:pair.baseToken.address,pair:pair.pairAddress}:null;
 const saved=selected&&state.list.some(x=>watchKey(x)===watchKey(selected));
 const save=(next:WatchEntry[])=>{let storageError=false;try{localStorage.setItem(WATCH_STORAGE,JSON.stringify(next));}catch{storageError=true;}setState({list:next,invalid:false,storageError});setError('');};
 const add=()=>{if(!pair||!selected||state.invalid)return;try{save(addWatch(state.list,{...selected,symbol:(pair.baseToken.symbol||'Token').slice(0,80),dex:(pair.dexId||'DEX').slice(0,80),savedAt:Date.now(),price:fresh?strictPrice(pair.priceUsd):null,liquidity:fresh?liquidity(pair.liquidity?.usd):null,fetchedAt:fresh?marketUpdated!.getTime():null}));}catch(e){setError(e instanceof Error?e.message:'Invalid watchlist entry.');}};
 return <section id="watchlist" className="panel section-anchor stack" aria-label={tr('Watchlist')}>
 <div className="row between"><h2><Icon name="bars"/>{tr('Watchlist')}</h2><span className="chip">{state.list.length}/{WATCH_LIMIT}</span></div>
 <details className="compact-details"><summary>{tr("Saved snapshots, not live alerts.")}</summary><p className="note">{tr('Save a pool for later research. Saved values are historical snapshots; revisit a pool to see fresh data. No background alerts or extra polling.')}</p><p className="mut">{tr('Watchlist stored only in this browser. Changes are shown only for the selected pool with fresh data.')}</p></details>
 <div className="row between"><span>{pair?(pair.baseToken.symbol||'Token')+' · '+(pair.dexId||'DEX')+' · '+short(pair.pairAddress):tr('No selected market pair')}</span><button type="button" disabled={!pair||!!saved||state.invalid||state.list.length>=WATCH_LIMIT} onClick={add}>{tr(saved?'Already saved':'Save selected pool')}</button></div>
 {state.storageError&&<div className="msg" role="alert">{tr('Browser storage is unavailable. Watchlist may be lost on reload.')}</div>}
 {state.invalid&&<div className="msg" role="alert">{tr('Stored watchlist is invalid. Clear it explicitly to continue.')}<div className="row">{reset?<><button type="button" className="ghost" onClick={()=>{save([]);setReset(false);}}>{tr('Confirm reset')}</button><button type="button" className="ghost" onClick={()=>setReset(false)}>{tr('Cancel')}</button></>:<button type="button" className="ghost" onClick={()=>setReset(true)}>{tr('Reset watchlist')}</button>}</div></div>}
 {error&&<div role="alert" className="msg">{tr(error)}</div>}
 {!state.list.length&&<p className="mut">{tr('No saved pools yet.')}</p>}
 {!!state.list.length&&<div className="scroll"><table><thead><tr>{['Token','Pool','Saved at','Saved price','Saved liquidity','Price change since save','Liquidity change since save','Research'].map(k=><th key={k}>{tr(k)}</th>)}</tr></thead><tbody>{state.list.map(x=>{
 const same=!!selected&&watchKey(x)===watchKey(selected)&&fresh;
 return <tr key={watchKey(x)}><td>{x.symbol}<div className="mut" title={x.mint}>{short(x.mint)}</div></td><td title={x.pair}>{x.dex} · {short(x.pair)}</td><td>{new Date(x.savedAt).toLocaleString()}<div className="mut">{x.fetchedAt?tr('Provider fetched')+' '+new Date(x.fetchedAt).toLocaleString():tr('No fresh snapshot')}</div></td><td>{x.price===null?'—':price(x.price)}</td><td>{x.liquidity===null?'—':usd(x.liquidity)}</td><td>{same?signed(changeSince(x.price,strictPrice(pair?.priceUsd))):'—'}</td><td>{same?signed(changeSince(x.liquidity,liquidity(pair?.liquidity?.usd))):'—'}</td><td><div className="row"><button type="button" className="ghost" onClick={()=>onScan(x.mint,x.pair)}>{tr('Analyze token')}</button><button type="button" className="ghost" onClick={()=>save(state.list.filter(y=>watchKey(x)!==watchKey(y)))}>{tr('Remove')}</button></div></td></tr>;
 })}</tbody></table></div>}
 </section>;
}

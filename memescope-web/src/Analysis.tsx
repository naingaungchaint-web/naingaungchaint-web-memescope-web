import {useState,useRef} from 'react';
import {useLocale} from './LocaleContext';
import {buildReview,type RiskInput} from './riskEngine';
import type {Pair} from './api';

export function Analysis(props:RiskInput & {pair:Pair}){
  const {tr,lang}=useLocale();
  const {grades:g,market,prompt,flags,partial}=buildReview(props,lang);
  const [preview,setPreview]=useState('');
  const [status,setStatus]=useState('');
  const field=useRef<HTMLTextAreaElement>(null);
  const changed=preview!==prompt;
  const show=()=>{setPreview(prompt);setStatus('');};
  async function copy(){
    try{await navigator.clipboard.writeText(preview);setStatus('Copied. Open ChatGPT and paste.');}
    catch{field.current?.focus();field.current?.select();setStatus('Select and copy the text manually.');}
  }
  const lines=[
    g.momentum===null?'Momentum needs more fresh data.':g.momentum>0?'Upward momentum.':g.momentum<0?'Downward momentum.':'Mixed or flat momentum.',
    g.whale===null?'Holder risk unknown.':g.whale>0?'Check large holder concentration.':'',
    g.liquidity===null?'Pool evidence incomplete.':g.liquidity>0?'Check liquidity and LP lock.':'',
    flags.token==='high'||flags.token==='caution'?'Review token warnings below.':'',
    partial?'Partial data':''
  ];
  return <section className="panel local-review">
    <div className="row"><h3>{tr('Rule-based analysis')}</h3>
      <button type="button" className="ghost" onClick={()=>preview?setPreview(''):show()} aria-expanded={!!preview}>{tr('Analyze with ChatGPT')}</button>
    </div>
    <p>{lines.filter(Boolean).map(x=>tr(x)).join(' ')}</p>
    <dl className="flow-metrics">
      {([['5m momentum',g.momentum,3],['Whale risk',g.whale,2],['Pool risk',g.liquidity,2],['Fresh coverage',g.coverage,6]] as const).map(([label,value,max])=>
        <div key={label}><dt>{tr(label)}</dt><dd>{value===null?'—':(label==='5m momentum'&&value>0?'+':'')+value+' / '+max}</dd></div>)}
    </dl>
    <details className="compact-details"><summary>{tr('How scores work')}</summary>
      <p>{tr('Momentum adds the signs of price change and buy share minus 50%, repeating the price sign when volume rises. Range −3 to +3. Requires 20 trades.')}</p>
      <p>{tr('Risk bands use 0 for no modeled flag, 1 for caution and 2 for high. Coverage counts assessable categories. No score guarantees safety.')}</p>
    </details>
    {preview && <div className="stack">
      <p>{tr('Review the public snapshot. Copy and paste it into ChatGPT yourself. Nothing is sent automatically.')}</p>
      {(!market||changed)&&<p role="status" className="warn">{tr(changed?'Snapshot changed. Update before copying.':'Market data unavailable.')}</p>}
      <textarea aria-label={tr('Prompt preview')} ref={field} readOnly rows={8} value={preview}/>
      <div className="row">
        {changed&&<button type="button" onClick={show}>{tr('Update preview')}</button>}
        <button type="button" className="ghost" disabled={changed||!market} onClick={copy}>{tr('Copy prompt')}</button>
        <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">{tr('Open ChatGPT')} ↗</a>
      </div>
      {status&&!changed&&<span role="status">{tr(status)}</span>}
    </div>}
  </section>;
}

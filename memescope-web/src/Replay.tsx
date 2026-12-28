import {useMemo,useState} from 'react';
import {useLocale} from './LocaleContext';
import {replay,horizons,type Observation} from './observation';
import {pct} from './format';

export function Replay({rows,filter}:{rows:Observation[];filter:Observation['poolFlag']|'all'}){
  const {tr}=useLocale();
  const [time,setTime]=useState(15),[cost,setCost]=useState(1),[share,setShare]=useState(60);
  const result=useMemo(()=>{try{return replay(rows,time,cost,filter,share);}catch{return null;}},[rows,time,cost,filter,share]);
  return <details className="compact-details panel">
    <summary>{tr('Backtest on saved prices')}</summary>
    <p className="mut">{tr('Uses the pool filter above and at least 20 trades in 5m. Entry at the next quote within 60s. One position at a time. Exit within 60s after the holding period.')}</p>
    <div className="row">
      <label>{tr('Minimum buy share')} <select value={share} onChange={e=>setShare(Number(e.target.value))}>{[50,60,70,80].map(x=><option value={x} key={x}>{x}%</option>)}</select></label>
      <label>{tr('Hold time')} <select value={time} onChange={e=>setTime(Number(e.target.value))}>{horizons.map(x=><option key={x} value={x}>{x<60?x+'m':x/60+'h'}</option>)}</select></label>
      <label>{tr('Total cost per trade')} <select value={cost} onChange={e=>setCost(Number(e.target.value))}>{[0,0.5,1,2,5].map(x=><option key={x} value={x}>{x}%</option>)}</select></label>
    </div>
    {result ? <div aria-live="polite">
      <p>{tr('Completed / missing / pending')} · {result.completed} / {result.missing} / {Number(result.pending)}</p>
      {result.completed>0 && <dl className="flow-metrics">
        <div><dt>{tr('Mean after cost')}</dt><dd>{pct(result.mean)}</dd></div>
        <div><dt>{tr('Worst after cost')}</dt><dd>{pct(result.worst)}</dd></div>
        <div><dt>{tr('Positive after cost')}</dt><dd>{result.win?.toFixed(1)}%</dd></div>
      </dl>}
      {result.completed<20 && <p className="warn">{tr('Too few completed trades for a reliable comparison.')}</p>}
    </div>:<p>{tr('Unavailable')}</p>}
    <p className="note">{tr('Simulated price changes less the selected cost as a percentage of entry value. Missing trades are excluded and can bias results. Execution is not guaranteed.')}</p>
  </details>;
}

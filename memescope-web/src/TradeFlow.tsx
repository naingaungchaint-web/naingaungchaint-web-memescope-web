import {useLocale} from './LocaleContext';
import {sampleFlows} from './observation';
import type {Trade} from './walletResearch';
import {usd} from './format';

export function TradeFlow({trades}:{trades:Trade[]}) {
  const {tr}=useLocale();
  const flow=sampleFlows(trades);
  if(!flow)return null;
  return <section className="panel">
    <h3>{tr('Sample trade flow')} · {trades.length}</h3>
    <dl className="flow-metrics">
      <div><dt>{tr('Buy USD / unique buyers')}</dt><dd>{usd(flow.buy)} / {flow.buyers}</dd></div>
      <div><dt>{tr('Sell USD / unique sellers')}</dt><dd>{usd(flow.sell)} / {flow.sellers}</dd></div>
      <div><dt>{tr('Net buy volume')}</dt><dd>{flow.net<0?'-':''}{usd(Math.abs(flow.net))}</dd></div>
      <div><dt>{tr('Average trade')}</dt><dd>{usd(flow.average)}</dd></div>
    </dl>
    <small className="mut">{tr('Only validated sample trades are counted. One wallet can appear on both sides.')}</small>
  </section>;
}

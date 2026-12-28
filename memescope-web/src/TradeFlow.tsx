import {useLocale} from './LocaleContext';
import {sampleFlows,walletFlow} from './observation';
import type {Trade} from './walletResearch';
import {usd} from './format';

export function TradeFlow({trades,creator}:{trades:Trade[];creator:string|null}) {
  const {tr}=useLocale();
  const flow=sampleFlows(trades);
  if(!flow)return null;
  const wallets=walletFlow(trades,creator);
  return <section className="panel">
    <h3>{tr('Sample trade flow')} · {trades.length}</h3>
    <dl className="flow-metrics">
      <div><dt>{tr('Buy USD / unique buyers')}</dt><dd>{usd(flow.buy)} / {flow.buyers}</dd></div>
      <div><dt>{tr('Sell USD / unique sellers')}</dt><dd>{usd(flow.sell)} / {flow.sellers}</dd></div>
      <div><dt>{tr('Net buy volume')}</dt><dd>{flow.net<0?'-':''}{usd(Math.abs(flow.net))}</dd></div>
      <div><dt>{tr('Average trade')}</dt><dd>{usd(flow.average)}</dd></div>
    </dl>
    <p className={wallets.sales?'warn':'mut'} role="status">{tr('Reported creator sells in sample')} · {creator ? wallets.sales+' / '+usd(wallets.amount):tr('Unknown')}</p>
    <details className="compact-details">
      <summary>{tr('Top wallets by absolute net flow')}</summary>
      <div className="scroll"><table><tbody>{wallets.leaders.map(([address,net])=>
        <tr key={address}><td><a href={'https://solscan.io/account/'+address} target="_blank" rel="noopener noreferrer" title={address}>{address.slice(0,6)}…{address.slice(-6)} ↗</a></td>
        <td className={net>0?'up':net<0?'down':'mut'}>{net>0?'+':''}{usd(net)}</td></tr>)}</tbody></table></div>
      <p className="mut">{tr('Buy USD less sell USD in this sample. Wallet ownership and profitability are unverified.')}</p>
    </details>
    <small className="mut">{tr('Only validated sample trades are counted. One wallet can appear on both sides.')}</small>
  </section>;
}

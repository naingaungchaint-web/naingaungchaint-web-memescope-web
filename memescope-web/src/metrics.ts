import type {Observation} from './observation';
import type {Closed} from './paperEngine';

const mean=(a:number[])=>a.reduce((n,x)=>n+x,0)/a.length;
function deviation(a:number[]){
 if(a.length<2)return null;
 const m=mean(a);
 return Math.sqrt(a.reduce((n,x)=>n+(x-m)**2,0)/(a.length-1));
}
export function drawdown(values:number[]){
 let peak=0,worst=0;
 for(const v of values){peak=Math.max(peak,v);if(peak>0)worst=Math.min(worst,100*(v/peak-1));}
 return values.length>1?worst:null;
}
export function seriesStats(rows:Observation[]){
 const returns:number[]=[],volumes:number[]=[],moves:number[]=[];
 const sampled:Observation[]=[];
 // Anchor at the newest observation and skip overlapping five-minute bars.
 for(let i=rows.length-1;i>=0;i--){
   const r=rows[i],later=sampled.at(-1);
   if(later&&later.at-r.at<300000)continue;
   sampled.push(r);
   if(!later||later.at-r.at>360000||r.price<=0||later.price<=0)continue;
   const change=(later.price/r.price-1)*100;
   if(!Number.isFinite(change))continue;
   returns.push(change);
   if(later.volume5m!==null&&Number.isFinite(later.volume5m)){
     volumes.push(later.volume5m);moves.push(change);
   }
 }
 const prior=sampled.slice(1,21).flatMap(x=>x.volume5m===null?[]:[x.volume5m]);
 const last=sampled[0]?.volume5m,sd=deviation(prior);
 const z=prior.length>=5&&sd&&last!=null?(last-mean(prior))/sd:null;
 const dx=deviation(moves),dy=deviation(volumes);
 let correlation=null;
 if(moves.length>=5&&dx&&dy){
   const x=mean(moves),y=mean(volumes);
   correlation=moves.reduce((n,v,i)=>n+(v-x)*(volumes[i]-y),0)/((moves.length-1)*dx*dy);
 }
 const sorted=returns.sort((a,b)=>a-b),n=sorted.length;
 const prices=rows.map(r=>r.price);
 return {n,median:n?(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2:null,
   sd:deviation(returns),z,correlation,pairs:moves.length,prior:prior.length,
   sma:prices.length>=10?mean(prices.slice(-10)):null,dd:drawdown(prices)};
}
export type Bucket='day'|'week'|'month';
export function performanceSeries(closed:Closed[],bucket:Bucket,start:number){
 const groups=new Map<string,{pnl:number;count:number;wins:number}>();
 let equity=start;
 const ordered=closed.slice().reverse().sort((a,b)=>a.closedAt-b.closedAt);
 const points=[{at:(ordered[0]?.closedAt??1)-1,value:start}];
 for(const c of ordered){
   const date=new Date(c.closedAt);
   if(bucket==='week')date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
   const label=date.toISOString().slice(0,bucket==='month'?7:10);
   const x=groups.get(label)??{pnl:0,count:0,wins:0};
   x.count++;x.pnl+=c.pnl;if(c.pnl>0)x.wins++;
   groups.set(label,x);
   equity=Math.round((equity+c.pnl)*100)/100;
   points.push({at:c.closedAt,value:equity});
 }
 return {groups:[...groups].reverse(),points,equity,dd:drawdown(points.map(p=>p.value))};
}
export type Limits={price:number;volume:number;liquidity:number};
export function alertHits(limits:Limits,change:number|null,pulse:number|null,liquidity:number|null,base:number|null){
 if(!Object.values(limits).every(v=>Number.isFinite(v)&&v>=0))return [];
 const hit:string[]=[];
 if(limits.price&&change!==null&&Number.isFinite(change)&&Math.abs(change)>=limits.price)hit.push('5m price change');
 if(limits.volume&&pulse!==null&&Number.isFinite(pulse)&&pulse>=limits.volume)hit.push('5m volume momentum');
 if(limits.liquidity&&base!==null&&base>0&&liquidity!==null&&liquidity>=0&&liquidity<=base*(1-limits.liquidity/100))hit.push('Liquidity drop');
 return hit;
}

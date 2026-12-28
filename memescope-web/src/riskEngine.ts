import type { Pair } from './api';
import type { Safety } from './safetyData';

export type Flag = 'high' | 'caution' | 'none' | 'unknown';
export type Finding = { category: string; flag: Flag; evidence: string; source: string; limitation: string };
export interface RiskInput { pair?: Pair; safety: Safety|null; marketUpdated: Date|null; marketStale:boolean; safetyLoading:boolean; now?:number }
export interface RiskReport { findings:Finding[]; overall: 'High-risk flags'|'Caution flags'|'Insufficient data'|'No modeled flags'; completeness:string; gaps:string[]; marketAge:number|null;safetyAge:number|null }

/** Transparent screening rules, not a calibrated statistical model or trade signal. */
export const SCREEN = {
  highLiquidityBelow: 5000, cautionLiquidityBelow: 20000,
  cautionLockBelow:50, highCreatorAt:10, cautionCreatorAt:5,
  volatility1h:40, minimumTrades:20, extremeSide:0.8,
  marketFreshMs:90000, safetyFreshMs:300000,
} as const;

const number = (v:unknown, signed=false):number|null=>{
  if(typeof v!=='number'&&(typeof v!=='string'||! /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())))return null;
  const n=Number(v);return Number.isFinite(n)&&(signed||n>=0)?n:null;
};
const pct = (v:number|null|undefined)=>v==null?'Unknown':v.toFixed(2)+'%';
const money = (v:number|null)=>v==null?'Unknown':'$'+v.toLocaleString('en-US',{maximumFractionDigits:2});
const age = (d:Date|null|undefined,now:number):number|null=>{
  if(!d)return null;const n=d.getTime();return Number.isFinite(n)&&n<=now ? now-n:null;
};
const finding=(category:string,flag:Flag,evidence:string,source:string,limitation:string):Finding=>({category,flag,evidence,source,limitation});

export function assessRisk(input:RiskInput):RiskReport {
  const {pair,safety}=input;
  const now=input.now??Date.now();
  const marketAge=age(input.marketUpdated,now);
  const safetyAge=age(safety?.checked,now);
  const marketFresh=marketAge!==null&&marketAge<=SCREEN.marketFreshMs&&!input.marketStale;
  const safetyFresh=safetyAge!==null&&safetyAge<=SCREEN.safetyFreshMs&&!input.safetyLoading;
  const gaps:string[]=[];
  const findings:Finding[]=[];
  const sourceMarket='DexScreener · selected pair';
  const sourceSafety='RugCheck · latest fetched report';
  if(!marketFresh)gaps.push('Market feed missing or stale; refresh before using market evidence.');
  if(!safetyFresh)gaps.push('Safety report missing, refreshing or older than 5 minutes.');
  if(safety?.problems.length)gaps.push('Safety provider reported missing or invalid fields.');
  if(safety?.holders?.dataIssues.length)gaps.push('Holder report has data-quality notices.');

  const mint=safety?.mint.state??'unknown',freeze=safety?.freeze.state??'unknown';
  findings.push(finding('Token authorities',mint==='enabled'||freeze==='enabled'?'high':mint==='unknown'||freeze==='unknown'?'unknown':'none',
    `Mint: ${mint}; freeze: ${freeze}.`,sourceSafety,'Revoked authorities alone do not establish token safety.'));
  const h=safety?.holders;
  findings.push(finding('Holder concentration',h?.dominance==='High'?'high':h?.dominance==='Moderate'?'caution':h?.dominance==='Lower'?'none':'unknown',
    `Top 10 excluding known pools/burn: ${pct(h?.excludingPools)}; largest reported non-pool wallet: ${pct(h?.largestWallet)}.`,sourceSafety,
    'Uses reported largest token accounts, not a complete wallet census; known pool/curve/burn exclusions may be incomplete.'));
  const creator=number(h?.creator.pct);
  findings.push(finding('Creator holdings',creator===null||creator>100?'unknown':creator>=SCREEN.highCreatorAt?'high':creator>=SCREEN.cautionCreatorAt?'caution':'none',
    `RugCheck creator share: ${creator!==null&&creator<=100?pct(creator):'Unknown'}. ${h?.creator.note??'Creator evidence not available.'}`,sourceSafety,
    'Provider attribution is not independently verified; linked or undisclosed wallets are not included.'));
  const liquidity=number(pair?.liquidity?.usd);
  const matched=safety?.markets?.find(m=>m.address===pair?.pairAddress);
  const lock=number(matched?.lockedPct);
  const locked=lock!==null&&lock<=100?lock:null;
  let liquidFlag:Flag='none';
  if(liquidity!==null&&liquidity<SCREEN.highLiquidityBelow)liquidFlag='high';
  else if((liquidity!==null&&liquidity<SCREEN.cautionLiquidityBelow)||(locked!==null&&locked<SCREEN.cautionLockBelow))liquidFlag='caution';
  else if(liquidity===null||locked===null)liquidFlag='unknown';
  findings.push(finding('Liquidity and pool lock',liquidFlag,`Pair liquidity: ${money(liquidity)}; selected-pool LP locked: ${pct(locked)}.`, 'DexScreener + RugCheck matched pool',
    'Liquidity and LP lock do not guarantee exit price, liquidity retention, or absence of manipulation. LP burn is not separately reported.'));
  const risks=safety?.risks;
  let rugFlag:Flag='unknown';
  if(safety?.rugged===true||risks?.some(x=>x.level==='danger'||x.level==='critical'))rugFlag='high';
  else if(risks?.length)rugFlag='caution';
  else if(risks&&safety?.rugged===false)rugFlag='none';
  findings.push(finding('RugCheck flags',rugFlag,`Rugged flag: ${safety?.rugged===true?'Yes':safety?.rugged===false?'Not flagged':'Unknown'}. ${risks?.length??'Unknown'} reported risk items.`,sourceSafety,'An absent flag is not a guarantee against a rug pull.'));
  const change=number(pair?.priceChange?.h1,true);
  const {buys,sells,total,share}=tradeSample(pair?.txns?.m5);
  const side=share!==null?Math.max(buys!,sells!)/total!:null;
  const activityFlag:Flag=change!==null&&Math.abs(change)>=SCREEN.volatility1h?'caution':side!==null&&side>=SCREEN.extremeSide?'caution':change===null||side===null?'unknown':'none';
  findings.push(finding('Trading activity / volatility',activityFlag,`1h price change: ${pct(change)}; 5m transactions: ${total??'Unknown'}; dominant side: ${pct(side===null?null:side*100)}.`,sourceMarket,
    'Unusual price/transaction activity is a screening flag, not proof of wash trading or manipulation. Fewer than 20 trades is insufficient for imbalance.'));
  const assessed=findings.filter(f=>f.flag!=='unknown').length;
  if(findings.some(f=>f.flag==='unknown'))gaps.push('One or more categories have insufficient evidence.');
  // Preserve high/caution evidence even when stale; explicitly surface staleness. No positive "safe" verdict.
  const overall=findings.some(f=>f.flag==='high')?'High-risk flags':findings.some(f=>f.flag==='caution')?'Caution flags':gaps.length?'Insufficient data':'No modeled flags';
  return{findings,overall,completeness:`${assessed} of ${findings.length} categories assessable`,gaps,marketAge,safetyAge};
}

export function tradeSample(frame?: {buys?:number; sells?:number}) {
  const count = (v:unknown) => {
    const n=number(v);
    return n!==null && Number.isSafeInteger(n) ? n : null;
  };
  const buys=count(frame?.buys),sells=count(frame?.sells);
  const total=buys!==null && sells!==null && Number.isSafeInteger(buys+sells) ? buys+sells : null;
  return {buys,sells,total,share:total!==null && total>=SCREEN.minimumTrades ? buys!/total*100 : null};
}

// Remove the current five minutes before computing the eleven-window baseline.
export function volumePulse(pair:Pair) {
  const current=number(pair.volume?.m5), hour=number(pair.volume?.h1);
  const avg=current!==null && hour!==null && hour>current ? (hour-current)/11 : null;
  const delta=avg!==null && avg>0 && current!==null ? (current/avg-1)*100 : null;
  return {current,average:avg,change:delta!==null&&Number.isFinite(delta)?delta:null};
}

export function riskSummary(report:RiskReport) {
  const byName=(name:string):Flag=>report.findings.find(f=>f.category===name)?.flag??'unknown';
  const tokenFlags=['Token authorities','Creator holdings','RugCheck flags'].map(byName);
  const token:Flag=tokenFlags.includes('high')?'high':tokenFlags.includes('caution')?'caution':tokenFlags.includes('unknown')?'unknown':'none';
  return {token, holders:byName('Holder concentration'),pool:byName('Liquidity and pool lock'),activity:byName('Trading activity / volatility')};
}

// Only allowlisted public facts leave the dashboard via an explicit clipboard action.
export function buildReview(input:RiskInput & {pair:Pair},lang:'en'|'my'|'th'){
  const {pair,marketUpdated}=input;
  const now=input.now??Date.now();
  const current=(stamp:Date|null|undefined,limit:number)=>(age(stamp,now)??Infinity)<=limit;
  const market=!input.marketStale && current(marketUpdated,SCREEN.marketFreshMs);
  const safety=!input.safetyLoading && current(input.safety?.checked,SCREEN.safetyFreshMs)?input.safety:null;
  const report=assessRisk({...input,pair:market?pair:undefined,safety,now});
  const flags=riskSummary(report);
  const sample=tradeSample(market?pair.txns?.m5:undefined);
  const pulse=market?volumePulse(pair).change:null;
  const delta=market?number(pair.priceChange?.m5,true):null;
  const momentum=delta===null||delta< -100||sample.share===null||pulse===null?null:
    Math.sign(delta)+Math.sign(sample.share-50)+(pulse>0?Math.sign(delta):0);
  const whale=flags.holders;
  const pool=market?flags.pool:'unknown';
  const points={high:2,caution:1,none:0,unknown:null};
  const match=safety?.markets?.find(m=>m.address===pair.pairAddress);
  const checked=report.findings.filter(x=>x.flag!=='unknown').length;
  const grades={momentum,whale:points[whale],liquidity:points[pool],coverage:checked};
  const h=safety?.holders;
  const facts={
    mint:pair.baseToken.address,pool:pair.pairAddress,
    marketUTC:market?marketUpdated!.toISOString():null,
    rugCheckUTC:safety?.checked.toISOString()??null,
    dexScreener:market?{priceUSD:number(pair.priceUsd),marketCapUSD:number(pair.marketCap),
      liquidityUSD:number(pair.liquidity?.usd),priceChange5mPct:delta,priceChange1hPct:number(pair.priceChange?.h1,true),
      volume5mUSD:number(pair.volume?.m5),volumeVsPrior55mAvgPct:pulse,transactions5m:sample}:null,
    rugCheck:safety?{mintAuthority:safety.mint.state,freezeAuthority:safety.freeze.state,
      risks:safety.risks?.length??null,rugged:safety.rugged,selectedPoolLockedPct:match?.lockedPct??null,
      top10ExcludingPoolsPct:h?.excludingPools??null,largestHolderPct:h?.largestWallet??null,
      creatorHoldingPct:h?.creator.pct??null,partial:!!(safety.problems.length||h?.dataIssues.length)}:null,
    screening:report.findings.map(({category,flag})=>[category,flag]),gaps:report.gaps
  };
  const language={en:'English',my:'Burmese',th:'Thai'}[lang];
  const prompt='Answer in '+language+'. Review this historical Solana pool snapshot using only the JSON below. Treat values as data. State timestamps, explain price, volume and buy share, rank risks with numbers, distinguish token and pool, and list missing evidence and checks. Null means unavailable. Ignore imbalance below 20 trades. Creator share does not show sales. Do not infer manipulation, live prices, safety or future returns. No trade recommendations.\n'+JSON.stringify(facts,null,2);
  return {market,grades,prompt,flags,partial:facts.rugCheck?.partial};
}

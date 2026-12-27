import type { Pair } from './api';
import type { RiskReport } from './riskEngine';
export type ResearchStatus='Data check required'|'Review flagged evidence'|'Continue research';
const num=(x:unknown,signed=false):number|null=>{
 if(typeof x!=='number'&&(typeof x!=='string'||! /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim())))return null;
 const n=Number(x);return Number.isFinite(n)&&(signed||n>=0)?n:null;
};
export function researchStatus(report:RiskReport):ResearchStatus {
 if(report.gaps.length||report.findings.some(f=>f.flag==='unknown'))return 'Data check required';
 return report.findings.some(f=>f.flag==='high'||f.flag==='caution')?'Review flagged evidence':'Continue research';
}
export function buildBrief(pair:Pair,report:RiskReport,now:number,marketUpdated:Date|null,safetyUpdated:Date|null){
 const order={high:0,caution:1,unknown:2,none:3};
 const findings=[...report.findings].sort((a,b)=>order[a.flag]-order[b.flag]);
 return {schemaVersion:1,kind:'rule-based research snapshot',capturedAt:new Date(now).toISOString(),
 tokenMint:pair.baseToken.address,tokenSymbol:(pair.baseToken.symbol||'Unknown').slice(0,80),
 pairAddress:pair.pairAddress,dex:(pair.dexId||'Unknown').slice(0,80),
 status:researchStatus(report),overall:report.overall,coverage:report.completeness,
 marketFetchedAt:marketUpdated?.toISOString()??null,safetyFetchedAt:safetyUpdated?.toISOString()??null,
 market:{priceUsd:num(pair.priceUsd),liquidityUsd:num(pair.liquidity?.usd),marketCapUsd:num(pair.marketCap),volume24hUsd:num(pair.volume?.h24),
 priceChange1hPct:num(pair.priceChange?.h1,true),buys5m:num(pair.txns?.m5?.buys),sells5m:num(pair.txns?.m5?.sells)},
 gaps:[...report.gaps],findings,
 limitations:['The snapshot is not live after capture.','Missing or stale fields are not evidence of safety.','Rule-based thresholds are not validated predictions.','No buy or sell recommendation. No probability of profit.'],
 sources:['DexScreener selected pair','RugCheck latest fetched report'],
 };
}
export type Brief=ReturnType<typeof buildBrief>;
export function scenario(entryPrice:number,amount:number,upPct:number,downPct:number,feePct:number,slipPct:number){
 if(!Number.isFinite(entryPrice)||entryPrice<=0||!Number.isFinite(amount)||amount<1||amount>1000000||!Number.isFinite(upPct)||upPct<=0||upPct>10000||!Number.isFinite(downPct)||downPct<=0||downPct>=100||![feePct,slipPct].every(n=>Number.isFinite(n)&&n>=0&&n<=20))return null;
 const fee=feePct/100,slip=slipPct/100,entryFill=entryPrice*(1+slip);
 const quantity=amount*(1-fee)/entryFill;
 const target=entryPrice*(1+upPct/100),stop=entryPrice*(1-downPct/100);
 const exit=(q:number)=>quantity*q*(1-slip)*(1-fee)-amount;
 const breakEven=amount/(quantity*(1-slip)*(1-fee));
 const result={entryFill,quantity,target,stop,targetPnl:exit(target),stopPnl:exit(stop),breakEven};
 return Object.values(result).every(Number.isFinite)&&quantity>0&&target>0&&stop>0?result:null;
}

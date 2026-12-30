import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const load=async name=>{
 const src=await readFile(new URL('../src/'+name+'.ts',import.meta.url),'utf8');
 const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
};
const {tradeSample,volumePulse,riskSummary}=await load('riskEngine');
const {observe,outcomes,observationCSV,sampleFlows}=await load('observation');
test('1 buy and 0 sells never displays 100%, including larger windows',()=>{
 assert.deepEqual(tradeSample({buys:1,sells:0}),{buys:1,sells:0,total:1,share:null});
 assert.equal(tradeSample({buys:19,sells:0}).share,null);
 assert.equal(tradeSample({buys:19,sells:1}).share,95);
 assert.equal(tradeSample({buys:0,sells:20}).share,0);
 for(const buys of [null,-1,0.1,true,'',2**53]) assert.equal(tradeSample({buys,sells:25}).share,null);
});
test('TAPP volume comparison excludes the current 5m, not the entire 1h as baseline',()=>{
 const p=volumePulse({volume:{m5:302.50,h1:25581.92}});
 assert.equal(p.average.toFixed(2),'2298.13');assert.equal(p.change.toFixed(1),'-86.8');
 assert.equal(volumePulse({volume:{m5:0,h1:250}}).change,-100);
 for(const volume of [{m5:0,h1:0},{m5:100,h1:99},{h1:2},{m5:1,h1:1},{m5:true,h1:1}])assert.equal(volumePulse({volume}).change,null);
});
test('token, pool and concentration findings remain separate',()=>{
 const findings=['Token authorities','Creator holdings','RugCheck flags','Liquidity and pool lock','Holder concentration'].map((category,i)=>({category,flag:i===3?'high':i===4?'caution':'none'}));
 assert.deepEqual(riskSummary({findings}),{token:'none',pool:'high',holders:'caution',activity:'unknown'});
 assert.equal(riskSummary({findings:findings.slice(1)}).token,'unknown');
});
const mint='Mint',pool='Pool',t=2_000_000;
const pair={baseToken:{address:mint},pairAddress:pool,priceUsd:'2.50',txns:{m5:{buys:5,sells:2}}};
const point=(minutes,p,flag='none')=>({...observe(pair,t,false,null,flag,t),at:t+minutes*60_000,price:p});
test('never record stale quotes or forward-fill later holder evidence into earlier observations',()=>{
 assert.equal(observe(pair,t,true,null,'none',t),null);
 assert.equal(observe(pair,t,false,null,'none',t+90001),null);
 assert.equal(observe({...pair,priceUsd:'0'},t,false,null,'none',t),null);
 const h={checked:new Date(t+1),holders:{total:23,excludingPools:11,creator:{pct:0}}};
 assert.equal(observe(pair,t,false,h,'none',t).holders,null);h.checked=new Date(t-1000);
 const good=observe(pair,t,false,h,'none',t);assert.equal(good.holders,23);assert.equal(good.creator,0);
 assert.equal(observe(pair,t,false,{...h,checked:new Date(t-300001)},'none',t).safetyAt,null);
});
test('forward returns count missing horizons, never interpolate, match flags at entry only',()=>{
 const rows=[point(0,100,'caution'),point(2,50),point(5,110,'high'),point(10.5,55)];
 const stats=outcomes(rows,5);
 assert.equal(stats.eligible,3);assert.equal(stats.matched,2);assert.equal(stats.positivePct,50);
 assert.equal(stats.mean.toFixed(1),'-20.0');
 assert.equal(outcomes(rows,5,'high').mean,-50);
 assert.equal(outcomes(rows,5,'caution').mean.toFixed(1),'10.0');
 assert.equal(outcomes(rows,60).mean,null);assert.equal(outcomes([rows[0],{...rows[2],pool:'Other'}],5).matched,0);
});
test('CSV keeps null fields empty and never includes wallet data or arbitrary formula text',()=>{
 const csv=observationCSV([{...point(0,5),pool:'=1+1',wallet:'sensitive'}]);assert.doesNotMatch(csv,/sensitive|=1\+1/);
 assert.match(csv,/market_fetched_utc/);assert.match(csv,/,5,,,,5,2,none,/);
});
test('wallet sample calculates dollars independently of transaction counts and repeated addresses',()=>{
 const orders=[['Alice','buy',25],['Alice','buy',15],['Bob','sell',80],['Alice','sell',20]];
 const stats=sampleFlows(orders.map(([wallet,side,usd])=>({wallet,side,usd})));
 assert.deepEqual(stats,{buyers:1,sellers:2,buy:40,sell:100,net:-60,average:35});assert.equal(sampleFlows([]),null);
});
const {exitUnits,parseExitQuote,USDC}=await load('quoteMath');
test('exit estimates floor token units without floating point rounding or unverified decimals',()=>{
 assert.equal(exitUnits(100,'0.0002',6),'500000000000');
 assert.equal(exitUnits(10,'3',6),'3333333');
 assert.equal(exitUnits(10,'3e-5',6),'333333333333');
 assert.equal(exitUnits(10,'10',null),null);
 assert.equal(exitUnits(100,'1e-40',9),null);
 assert.equal(exitUnits(100,'0.00002',-1),null);
 assert.equal(exitUnits(100,'0',9),null);
 assert.equal(exitUnits(101,'1',9),null);
});
test('only exact, quote-only output in USDC is accepted and price impact stays in percentage points',()=>{
 const base={inputMint:mint,outputMint:USDC,inAmount:'123',outAmount:'99123456',priceImpact:-0.4,priceImpactPct:'0.001'};
 assert.deepEqual(parseExitQuote(base,mint,'123',t),{usdc:99.123456,impact:-0.4,units:'123',fetchedAt:t});
 for (const bad of [{transaction:'tx'},{taker:'wallet'},{inputMint:'other'},{outputMint:'other'},{inAmount:'12'},{outAmount:'0'},{outAmount:'bad'},{errorCode:1}])
   assert.equal(parseExitQuote({...base,...bad},mint,'123'),null);
});

const {walletFlow,replay,unusualMove}=await load('observation');
const event=(seconds,price,more={})=>({mint,pool,at:t+seconds*1000,price,buys:12,sells:8,poolFlag:'none',...more});
test('backtest enters on next observation, ignores overlapping signals and subtracts round trip cost',()=>{
 const r=replay([event(0,50),event(30,100),event(60,60),event(330,110,{buys:0})],5,1,'all',60);
 assert.equal(r.completed,1);assert.equal(r.mean.toFixed(2),'9.00');assert.equal(r.win,100);assert.equal(r.pending,false);
});
test('simulation rejects missing and cross-pool data',()=>{
 const r=replay([event(0,50),event(30,100),event(391,120)],5,1,'all',60);
 assert.equal(r.missing,1);assert.equal(r.mean,null);assert.equal(r.pending,true);
 assert.throws(()=>replay([event(0,1),event(1,2,{pool:'other'})],5,1,'all',60));
});
test('simulation honors sample threshold and flag filter',()=>{
 for(const options of [{buys:1,sells:0},{buys:11,sells:9},{poolFlag:'high'}]){
 const r=replay([event(0,1,options),event(10,1),event(310,2)],5,1,'none',60);
 assert.equal(r.completed,0);}
});
test('creator sell matching and wallet ranking use only the loaded sample',()=>{
 const trades=[{wallet:'a',side:'buy',usd:20},{wallet:'b',side:'sell',usd:80},{wallet:'a',side:'sell',usd:3}];
 assert.deepEqual(walletFlow(trades,'a'),{sales:1,amount:3,leaders:[['b',-80],['a',17]]});
 assert.equal(walletFlow(trades,null).sales,0);
});
test('unusual activity requires fresh volume and a sufficient trade sample',()=>{
 assert.equal(unusualMove(-10,100,20,false),'down');assert.equal(unusualMove(10,100,20,false),'up');
 for(const input of [[10,99,20,false],[10,100,19,false],[10,100,20,true],[null,100,20,false]])assert.equal(unusualMove(...input),null);
});

const {buildReview}=await load('riskEngine');
const reviewInput={now:t,marketUpdated:new Date(t),marketStale:false,safetyLoading:false,safety:null,
 pair:{baseToken:{address:mint,name:'UNTRUSTED'},pairAddress:pool,priceChange:{m5:10,h1:12},txns:{m5:{buys:16,sells:4}},volume:{m5:500,h1:1600},liquidity:{usd:4000},accessCode:'PRIVATE'}};
test('local review uses validated numeric inputs and public identifiers only',()=>{
 const r=buildReview(reviewInput,'my');
 assert.equal(r.grades.momentum,3);assert.equal(r.grades.whale,null);assert.equal(r.grades.liquidity,2);
 assert.match(r.prompt,/Burmese/);assert.doesNotMatch(r.prompt,/UNTRUSTED|PRIVATE/);
 assert.equal(JSON.parse(r.prompt.split('\n').slice(1).join('\n')).dexScreener.transactions5m.share,80);
});
test('stale or thin observations cannot yield a momentum score',()=>{
 for(const change of [{marketStale:true},{now:t+90001},{pair:{...reviewInput.pair,txns:{m5:{buys:1,sells:0}}}}]){
  assert.equal(buildReview({...reviewInput,...change},'th').grades.momentum,null);
 }
 assert.equal(buildReview({...reviewInput,marketStale:true},'en').grades.coverage,0);
});
test('pool lock is scoped and expired safety is removed',()=>{
 const safety={checked:new Date(t),mint:{state:'revoked'},freeze:{state:'revoked'},problems:[],markets:[{address:'Other',lockedPct:99}],risks:[],rugged:false};
 const read=opts=>JSON.parse(buildReview({...reviewInput,safety,...opts},'en').prompt.split('\n').slice(1).join('\n'));
 assert.equal(read({}).rugCheck.selectedPoolLockedPct,null);
 assert.equal(read({safetyLoading:true}).rugCheck,null);
 assert.equal(read({now:t+300001}).rugCheck,null);
});

const {seriesStats,performanceSeries,alertHits,drawdown}=await load('metrics');
test('sample statistics exclude overlapping observations and long gaps',()=>{
 const s=seriesStats([event(0,1),event(270,1),event(300,2),event(600,1),event(1500,1)]);
 assert.equal(s.n,2);assert.equal(s.median,25);assert.equal(s.dd,-50);
 assert.equal(s.z,null);assert.equal(s.correlation,null);assert.equal(s.sma,null);
});
test('returns, sample deviation, volume z-score and rolling average',()=>{
 const seq=Array.from({length:10},(_,i)=>event(i*300,100+i,{volume5m:i+1}));
 const s=seriesStats(seq);
 assert.equal(s.sma,104.5);assert.equal(s.prior,9);assert.equal(s.pairs,9);
 assert.ok(s.sd>0&&s.z>1&&s.correlation< -0.99);
 assert.equal(seriesStats(seq.map(r=>({...r,volume5m:0}))).z,null);
 assert.equal(drawdown([]),null);assert.equal(drawdown([100,200,50,90]),-75);
});
test('simulated equity and Monday UTC buckets use only closed positions',()=>{
 const closed=[{closedAt:Date.parse('2026-12-28T00:01Z'),pnl:-110},{closedAt:Date.parse('2026-12-27T23:59Z'),pnl:100}];
 const stats=performanceSeries(closed,'week',1000);
 assert.equal(stats.equity,990);assert.deepEqual(stats.groups.map(x=>x[0]),['2026-12-28','2026-12-21']);
 assert.equal(stats.dd.toFixed(2),'-10.00');
 assert.equal(performanceSeries(closed,'month',1000).groups[0][1].pnl,-10);
 assert.equal(performanceSeries([],'day',1000).dd,null);
});
test('alerts support both price directions, zero disables and missing liquidity is unknown',()=>{
 const limits={price:10,volume:100,liquidity:20};
 assert.equal(alertHits(limits,-10,100,80,100).length,3);
 assert.equal(alertHits(limits,10,null,null,null).length,1);
 assert.deepEqual(alertHits({price:0,volume:0,liquidity:0},50,400,1,200),[]);
});

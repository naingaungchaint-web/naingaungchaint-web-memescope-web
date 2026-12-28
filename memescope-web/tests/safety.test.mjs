import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const transpile = (s) => ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const asModule = (s) => 'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const holders = asModule(transpile(await readFile(new URL('../src/holders.ts',import.meta.url),'utf8')));
const parser = transpile(await readFile(new URL('../src/safetyData.ts',import.meta.url),'utf8')).replace(/from ['"]\.\/holders['"]/, 'from '+JSON.stringify(holders));
const {parseSafety,validAddress,rugCooldownSeconds,rugCooldownMessage} = await import(asModule(parser));
const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump';
test('invalid or missing values remain unknown',()=>{
 const d=parseSafety({score_normalised:true,lpLockedPct:101},{score_normalised:-1,risks:[null],totalMarketLiquidity:-20,token:{mintAuthority:'wrong',freezeAuthority:null}},[]);
 assert.equal(d.score,null);assert.equal(d.lockedPct,null);assert.equal(d.totalLiquidityUsd,null);assert.equal(d.mint.state,'unknown');assert.equal(d.freeze.state,'revoked');assert.equal(d.level.label,'Unknown');assert.ok(d.problems.length);
});
test('valid zero values and exact supply are preserved',()=>{
 const d=parseSafety({score_normalised:0,lpLockedPct:0},{risks:[],token:{supply:'100000001',decimals:6,mintAuthority:null,freezeAuthority:mint}},[]);
 assert.equal(d.score,0);assert.equal(d.lockedPct,0);assert.equal(d.supply,'100.000001');assert.equal(d.freeze.state,'enabled');assert.equal(d.level.label,'No flags reported');
});
test('summary danger not silently dropped by empty full report',()=>{
 const d=parseSafety({risks:[{name:'test flag',level:'danger'}]},{risks:[]},[]);
 assert.equal(d.level.label,'Danger');assert.equal(d.risks.length,1);
});
test('unknown risk severity is a warning, not safe',()=>{
 const d=parseSafety(null,{risks:[{name:'unknown risk'}]},[]);
 assert.equal(d.level.label,'Warnings');assert.equal(d.risks[0].level,'unknown');
});
test('unsafe numeric supply and malformed pool excluded',()=>{
 const d=parseSafety(null,{token:{supply:1e20,decimals:6},markets:[{pubkey:'bad'},{pubkey:mint,lp:{baseUSD:1,quoteUSD:2,lpLockedPct:500}}]},[]);
 assert.equal(d.supply,null);assert.equal(d.markets.length,1);assert.equal(d.markets[0].liquidityUsd,3);assert.equal(d.markets[0].lockedPct,null);
});
test('valid Solana pubkey exact bytes',()=>{assert.equal(validAddress(mint),true);assert.equal(validAddress('z'.repeat(44)),false);assert.equal(validAddress('11111111111111111111111111111111'),true);});

test('RugCheck countdown rounds up, reaches zero, and uses friendly localized copy',()=>{
 assert.equal(rugCooldownSeconds(61000,1000),60);assert.equal(rugCooldownSeconds(61000,2001),59);assert.equal(rugCooldownSeconds(61000,60999),1);assert.equal(rugCooldownSeconds(61000,61000),0);assert.equal(rugCooldownSeconds(null,1),0);
 assert.match(rugCooldownMessage('en',59),/Try again in 59s/);assert.match(rugCooldownMessage('my',59),/59 စက္ကန့်/);assert.match(rugCooldownMessage('th',59),/59 วินาที/);assert.match(rugCooldownMessage('en',0),/retried now/);
});

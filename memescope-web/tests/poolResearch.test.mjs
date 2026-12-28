import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/poolResearch.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {poolFlag,xMintSearch}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const time='2026-12-28T14:00:00Z', now=Date.parse(time);
test('pool liquidity screen never makes a positive trading signal and preserves gaps',()=>{
 assert.equal(poolFlag(0,time,false,now),'High liquidity risk');
 assert.equal(poolFlag(4999,time,false,now),'High liquidity risk');
 assert.equal(poolFlag(5000,time,false,now),'Liquidity caution');
 assert.equal(poolFlag(20000,time,false,now),'Market data only');
 assert.equal(poolFlag(null,time,false,now),'Insufficient data');
 assert.equal(poolFlag(Infinity,time,false,now),'Insufficient data');
 assert.equal(poolFlag(50000,time,true,now),'Stale or paused data');
 assert.equal(poolFlag(50000,time,false,now+91000),'Stale or paused data');
});
test('X link uses exact address, latest results, and no API request',()=>{
 const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump';
 const url=new URL(xMintSearch(mint));
 assert.equal(url.origin,'https://x.com');
 assert.equal(url.searchParams.get('q'),'"'+mint+'"');
 assert.equal(url.searchParams.get('f'),'live');
});

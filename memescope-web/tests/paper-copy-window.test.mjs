import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/walletResearch.ts',import.meta.url),'utf8');
const code=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {withinPaperLookback,freshTradeSample}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('paper signal lookback choices allow older practice only within each bounded window',()=>{const now=Date.now();for(const n of [5,15,30,60]){assert.ok(withinPaperLookback(now-n*60000,now,n));assert.equal(withinPaperLookback(now-n*60000-1,now,n),false);}assert.equal(withinPaperLookback(now+1,now,30),false);assert.equal(withinPaperLookback(now,now,120),false);});
test('trade sample must be refreshed after five minutes and cannot be future-dated',()=>{const now=Date.now();assert.ok(freshTradeSample(new Date(now-300000).toISOString(),now));assert.equal(freshTradeSample(new Date(now-300001).toISOString(),now),false);assert.equal(freshTradeSample(new Date(now+1).toISOString(),now),false);assert.equal(freshTradeSample('invalid',now),false);});

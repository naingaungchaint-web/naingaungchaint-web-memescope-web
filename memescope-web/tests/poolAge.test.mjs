import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/poolAge.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {matchesPoolAge,POOL_AGE_WINDOWS}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const now=1_000_000;
test('short pool windows include correct boundary and exclude older pools',()=>{
  assert.deepEqual(POOL_AGE_WINDOWS.map(w=>w.value),['0','5','10','15','60','360']);
  assert.equal(matchesPoolAge(now-300000,'5',now),true);
  assert.equal(matchesPoolAge(now-300001,'5',now),false);
  assert.equal(matchesPoolAge(now-300001,'10',now),true);
  assert.equal(matchesPoolAge(now-600000,'10',now),true);
  assert.equal(matchesPoolAge(now-600001,'10',now),false);
});
test('unknown or future pool times never look new',()=>{
  assert.equal(matchesPoolAge(null,'5',now),false);
  assert.equal(matchesPoolAge(now+1,'10',now),false);
  assert.equal(matchesPoolAge(null,'0',now),true);
  assert.equal(matchesPoolAge(now,'invalid',now),false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/locale.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {LANGUAGES,MESSAGES,normalizeLocale,translate,translateEvidence}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const placeholders=s=>[...new Set([...s.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(m=>m[1]))].sort();
test('all translations preserve placeholder identity and have both languages',()=>{
 assert.deepEqual(LANGUAGES.map(x=>x.value),['en','my','th']);
 for(const [key,value] of Object.entries(MESSAGES)){
   assert.ok(value.my.trim()&&value.th.trim(),key);
   assert.deepEqual(placeholders(value.my),placeholders(key),key+' my');
   assert.deepEqual(placeholders(value.th),placeholders(key),key+' th');
 }
});
test('locale preference validates values and defaults safely',()=>{
 assert.equal(normalizeLocale('my'),'my');assert.equal(normalizeLocale('th'),'th');
 assert.equal(normalizeLocale('en'),'en');assert.equal(normalizeLocale('invalid'),'en');assert.equal(normalizeLocale(null),'en');
});
test('English and untranslated original-provider content remain intact',()=>{
 assert.equal(translate('en','Market cap'),'Market cap');
 assert.equal(translate('my','unrecognized provider warning 123'),'unrecognized provider warning 123');
 assert.equal(translate('th','unrecognized provider warning 123'),'unrecognized provider warning 123');
});
test('language changes display text, not numeric risk evidence',()=>{
 const evidence='Pair liquidity: $41,031.1; selected-pool LP locked: 100.00%.';
 assert.equal(translateEvidence('en',evidence),evidence);
 for(const lang of ['my','th']){
   const msg=translateEvidence(lang,evidence);
   assert.notEqual(msg,evidence);assert.ok(msg.includes('$41,031.1')&&msg.includes('100.00%'));
 }
 assert.equal(translate('en','{n} of {total} categories assessable',{n:5,total:6}),'5 of 6 categories assessable');
 assert.match(translate('th','{n} of {total} categories assessable',{n:5,total:6}),/5.*6/);
});
test('static UI translation calls have both locale entries',async()=>{
 for(const file of ['App.tsx','Series.tsx','Tools.tsx','SectionNavigation.tsx','Analysis.tsx','MarketSummary.tsx','HistoryPanel.tsx','TradeFlow.tsx','ExitQuote.tsx','WatchPanel.tsx','DiscoveryPanel.tsx','AutoDiscovery.tsx','RiskPanel.tsx','SafetyPanel.tsx','HolderPanel.tsx','components.tsx']){
   const text=await readFile(new URL('../src/'+file,import.meta.url),'utf8');
   for(const m of text.matchAll(/\btr\(("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*[,)]/g)){
     const raw=m[1];const key=raw[0]==='"'?JSON.parse(raw):raw.slice(1,-1).replace(/\\'/g,"'");
     assert.ok(MESSAGES[key],file+': '+key);
   }
 }
});

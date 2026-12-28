import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/holders.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } });
const { parseHolders, holderShareBand } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
const rows = (n) => Array.from({length: n}, (_, i) => ({owner: 'wallet'+i, address: 'account'+i, pct: 2}));
const report = (topHolders, totalHolders = 100) => ({topHolders, totalHolders, knownAccounts: {}, markets: []});

test('reports top 10 and 20 with sufficient data', () => {
  const h = parseHolders(report(rows(25)), null);
  assert.equal(h.includingPools, 20);
  assert.equal(h.top20IncludingPools, 40);
  assert.equal(h.largestWallet, 2);
  assert.equal(h.top.length, 20);
});
test('short list does not imply full distribution', () => {
  const h = parseHolders(report(rows(12)), null);
  assert.equal(h.includingPools, 20);
  assert.equal(h.top20IncludingPools, null);
});
test('identical token account duplicates are deduplicated, distinct accounts grouped', () => {
  const r = rows(22); r.push({...r[0]}, {...r[0], address:'another', pct: 3});
  const h = parseHolders(report(r), null);
  assert.equal(h.largestWallet, 5);
  assert.equal(h.includingPools, 23);
  assert.ok(h.dataIssues.some(s => s.includes('Repeated')));
});
test('conflicting duplicate or malformed percent suppresses concentration', () => {
  const r = rows(22);
  for (const issue of [{...r[0], pct: 7}, {owner: 'bad', address:'bad', pct: true}, {owner:'bad', address:'bad', pct: -1}, {owner:'bad', address:'bad', pct: 101}]) {
    const h = parseHolders(report([...r, issue]), null);
    assert.equal(h.includingPools, null);
    assert.equal(h.dominance, null);
  }
});
test('exclusion removes known pool, curve and burn owner without changing supply denominator', () => {
  const r = rows(25);
  r[0].pct = 12; r[1].owner = 'curve'; r[1].pct = 10;
  r[2].owner = '1nc1nerator11111111111111111111111111111111'; r[2].pct = 8;
  const h = parseHolders({...report(r), knownAccounts:{wallet0:{type:'AMM'}}}, 'curve');
  assert.equal(h.includingPools,44);
  assert.equal(h.excludingPools,20);
  assert.equal(h.top20ExcludingPools,40);
  assert.equal(h.largestWallet,2);
});
test('impossible concentration is unavailable', () => {
  const h = parseHolders(report(rows(60)), null);
  assert.equal(h.top20IncludingPools,null);
  assert.ok(h.dataIssues.some(s => s.includes('exceed')));
});
test('creator share conflict remains unknown', () => {
  const h = parseHolders({...report(rows(25)), creator:'wallet0', knownAccounts:{wallet0:{type:'CREATOR'}}, token:{supply:1000}, creatorBalance:100}, null);
  assert.equal(h.creator.pct,null);
  assert.equal(h.creator.note,'RugCheck data conflicts');
});

test('holder share colors match non-pool concentration thresholds and preserve unknown', () => {
  for (const [v, band] of [[null,'Unknown'],[NaN,'Unknown'],[101,'Unknown'],[-1,'Unknown'],[0,'Lower'],[14.99,'Lower'],[15,'Moderate'],[29.99,'Moderate'],[30,'High']]) assert.equal(holderShareBand(v,'top10'),band);
  for (const [v, band] of [[4.99,'Lower'],[5,'Moderate'],[9.99,'Moderate'],[10,'High']]) assert.equal(holderShareBand(v,'single'),band);
});

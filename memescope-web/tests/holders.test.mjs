import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Selected holder fields from https://api.rugcheck.xyz/v1/tokens/{mint}/report,
// retrieved 2026-12-27 18:45 UTC. Never imported by the app. Mutations below
// exercise input validation only and are not observations about the token.
const fixture = JSON.parse(readFileSync(new URL('./tapp-holders.json', import.meta.url), 'utf8'));
const sampleRows = fixture.topHolders;
const supply = fixture.token.supply;
// Cross-checked separately with PublicKey.findProgramAddressSync in @solana/web3.js.
const curve = '6fV7D9a9QQ8H7JjmWjqhjjtsuD3BSx8zkCkiuzgCHUWd';

// Load exactly the app's TypeScript/JSX with the existing Vite configuration.
// The browser-only diagnostic listener in api.ts is unused during server rendering.
globalThis.document = { addEventListener() {} };
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
});
after(async () => { await server.close(); delete globalThis.document; });

const { parseHolders, bondingCurveAddress } = await server.ssrLoadModule('/src/holders.ts');
const { parseSafety } = await server.ssrLoadModule('/src/safety.ts');
const { HolderPanel } = await server.ssrLoadModule('/src/HolderPanel.tsx');
const parse = (patch = {}) => parseHolders({ ...fixture, ...patch }, curve);
const change = (patch) => parse({ topHolders: [{ ...sampleRows[0], ...patch }, ...sampleRows.slice(1)] });
const render = (props) => renderToStaticMarkup(createElement(HolderPanel, {
  loading: false, data: null, error: '', onRetry() {}, ...props,
}));
const near = (actual, expected) => {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs(actual - expected) < 1e-10, String(actual) + ' versus ' + expected);
};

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

test('Pump.fun address agrees with SDK and malformed mints are rejected', async () => {
  assert.equal(await bondingCurveAddress(fixture.mint), curve);
  assert.equal(await bondingCurveAddress(''), null);
});

test('raw shares, ranks, eligible owners and partial top 20', () => {
  const h = parse();
  assert.equal(h.total, fixture.totalHolders);
  assert.equal(h.top.length, 20);
  assert.equal(h.eligibleCount, 18);
  near(h.includingPools, 100 * 290095397659918 / supply);
  near(h.top20IncludingPools, 100 * 395084830630916 / supply);
  near(h.excludingPools, 100 * 203567061380746 / supply);
  assert.equal(h.top20ExcludingPools, null);
  assert.equal(h.largestAddress, sampleRows[1].owner);
  near(h.largestWallet, sampleRows[1].pct);
  assert.equal(h.dominance, 'Moderate');
  assert.equal(h.basis, 'raw');
  assert.equal(h.curve.address, curve);
  assert.equal(h.curve.pct, null);
  near(h.creator.pct, 100 * fixture.creatorBalance / supply);
  assert.deepEqual(h.networks, { count: 10, largestActive: 330 });
});

test('sorting is independent of report order and supplied percentages', () => {
  const reordered = parse({ topHolders: sampleRows.toReversed().map(({ pct, ...rest }) => rest) });
  assert.deepEqual(reordered, parse());
  const h = change({ pct: false });
  assert.equal(h.includingPools, parse().includingPools);
  assert.ok(h.dataIssues.some(n => n.includes('percentages')));
});

test('deduplicate by token account before grouping distinct balances by owner', () => {
  const repeat = parse({ topHolders: [...sampleRows, sampleRows[1]] });
  assert.equal(repeat.accountCount, sampleRows.length);
  assert.equal(repeat.coverage, parse().coverage);
  const changed = sampleRows.map((r, i) => i === 2 ? { ...r, owner: sampleRows[1].owner } : r);
  const grouped = parse({ topHolders: changed });
  assert.equal(grouped.ownerCount, 19);
  near(grouped.largestWallet, sampleRows[1].pct + sampleRows[2].pct);
  assert.equal(grouped.top20IncludingPools, null);
});

test('conflicting duplicates cannot generate rankings', () => {
  for (const patch of [{ amount: sampleRows[1].amount }, { owner: sampleRows[1].owner }]) {
    const h = parse({ topHolders: [...sampleRows, { ...sampleRows[0], ...patch }] });
    assert.equal(h.top, null);
    assert.equal(h.dominance, null);
  }
});

test('pool vaults, curve, incinerator and system addresses stay out of filtered results', () => {
  for (const [owner, role] of [[curve, 'Bonding curve'], ['1nc1nerator11111111111111111111111111111111', 'Burn address'],
    ['11111111111111111111111111111111', 'System program']]) {
    const h = change({ owner });
    assert.deepEqual(h.top[0].excluded, [role]);
    assert.equal(h.top[0].eligiblePct, 0);
    assert.equal(h.excludingPools, parse().excludingPools);
    if (owner === curve) near(h.curve.pct, sampleRows[0].pct);
  }
  const mixed = change({ owner: sampleRows[1].owner });
  near(mixed.top[0].eligiblePct, sampleRows[1].pct);
  near(mixed.top[0].pct, sampleRows[0].pct + sampleRows[1].pct);
  assert.equal(parse({ knownAccounts: undefined }).excludingPools, parse().excludingPools);
  assert.equal(parse({ markets: undefined }).excludingPools, parse().excludingPools);
});

test('missing exclusions and absent curve derivation block filtered conclusions', () => {
  for (const h of [parse({ markets: [], knownAccounts: {} }), parseHolders(fixture, null)]) {
    assert.equal(h.excludingPools, null);
    assert.equal(h.largestWallet, null);
    assert.equal(h.dominance, null);
    assert.equal(h.includingPools, parse().includingPools);
  }
});

test('partial lists still expose the largest observed owner without inventing totals', () => {
  const h = parse({ topHolders: sampleRows.slice(0, 3) });
  assert.equal(h.largestAddress, sampleRows[1].owner);
  assert.equal(h.includingPools, null);
  assert.equal(h.excludingPools, null);
  assert.equal(h.dominance, null);
  assert.equal(parse({ topHolders: sampleRows.slice(0, 3), totalHolders: 3 }).includingPools, null);
});

test('absent, invalid or inconsistent accounts withhold rankings', () => {
  for (const topHolders of [null, {}, [], [null], [0], [true], [sampleRows[0], {}]]) {
    assert.equal(parse({ topHolders }).coverage, null);
  }
  for (const patch of [{ owner: ' ' }, { address: null }, { amount: true }, { decimals: null },
    { mint: sampleRows[1].owner }, { amount: -1 }, { amount: undefined }, { amount: supply }]) {
    assert.equal(change(patch).includingPools, null);
  }
});

test('raw units reject unsafe numbers and non-integers, accept exact u64 strings', () => {
  for (const value of [undefined, 0, ' ', 0.5, -1, false, [], {}, '1e9', 2 ** 54, String(2n ** 64n)]) {
    assert.equal(parse({ token: { supply: value } }).coverage, null);
  }
  assert.equal(parse({ token: { supply: String(supply) } }).coverage, parse().coverage);
  const max = String(2n ** 64n - 1n);
  assert.ok(parse({ token: { supply: max } }).coverage > 0);
  assert.equal(parse({ token: { supply: Number(max) } }).coverage, null);
});

test('creator and network fields cannot imply ownership from unsupported data', () => {
  assert.equal(parse({ creator: sampleRows[1].owner }).creator.pct, null);
  assert.equal(change({ owner: fixture.creator }).creator.pct, null);
  assert.equal(parse({ creatorBalance: supply }).creator.pct, null);
  assert.equal(parse({ graphInsidersDetected: -1 }).insiderCount, null);
  assert.equal(parse({ totalHolders: false }).total, null);
  assert.equal(parse({ insiderNetworks: null }).networks, null);
  assert.equal(parse({ insiderNetworks: Array(2).fill(fixture.insiderNetworks[0]) }).networks, null);
});

test('React displays holder scope, exclusions, loading, retry and summary-only fallback', () => {
  const data = parseSafety(null, fixture, [], curve);
  const html = render({ data });
  assert.match(html, /Top 20 · filtered/);
  assert.match(html, /18 eligible/);
  assert.match(html, /Excluded/);
  assert.match(html, /N\/A/);
  assert.ok(html.includes('solscan.io/account/' + sampleRows[1].owner));
  assert.match(render({ loading: true }), /Loading holder data/);
  assert.match(render({ error: 'offline' }), /Holder data unavailable. offline/);
  assert.match(render({ data: parseSafety({}, null, ['Full report unavailable']) }), /Full report unavailable/);
});

test('a funded account count cannot be deduced from the number of owners', () => {
  const changed = sampleRows.map((row, i) => i === 2 ? { ...row, owner: sampleRows[1].owner } : row);
  const h = parse({ totalHolders: sampleRows.length - 1, topHolders: changed });
  assert.equal(h.total, null);
  assert.equal(h.top20IncludingPools, null);
});

test('twenty eligible owners, exact supply coverage and incomplete short lists', () => {
  // Remove the pool matches to exercise the rank boundary with the same amounts.
  const unrelated = { [curve]: fixture.knownAccounts[curve] };
  const fullTwenty = parse({ markets: [], knownAccounts: unrelated });
  assert.equal(fullTwenty.top20ExcludingPools, fullTwenty.top20IncludingPools);
  assert.equal(fullTwenty.dominance, 'High');
  const few = sampleRows.slice(0, 3);
  const sum = few.reduce((s, r) => s + r.amount, 0);
  const complete = parse({ topHolders: few, token: { supply: sum }, totalHolders: few.length });
  assert.equal(complete.top20IncludingPools, 100);
  near(complete.top20ExcludingPools, (sum - sampleRows[0].amount) * 100 / sum);
  assert.equal(parse({ topHolders: few, token: { supply: sum + 1 }, totalHolders: few.length }).includingPools, null);
});

test('known lockers and burn markers are excluded by type, never by name alone', () => {
  const withType = type => parse({ knownAccounts: {
    ...fixture.knownAccounts, [sampleRows[1].owner]: { type, name: 'Burn' },
  } });
  assert.equal(withType('LOCKER').largestAddress, sampleRows[2].owner);
  assert.equal(withType('BURN').largestAddress, sampleRows[2].owner);
  assert.equal(withType('BURN_ADDRESS').largestAddress, sampleRows[2].owner);
  assert.equal(withType(undefined).largestAddress, sampleRows[1].owner);
});

test('percentage-only reports disclose their basis and cannot produce a whale rating', () => {
  const topHolders = sampleRows.map(({ amount, ...rest }) => rest);
  const h = parse({ topHolders });
  near(h.includingPools, parse().includingPools);
  assert.equal(h.basis, 'reported');
  assert.equal(h.dominance, null);
  assert.equal(parse({ topHolders: [sampleRows[0], ...topHolders.slice(1)] }).basis, null);
  assert.equal(parse({ topHolders, markets: [], knownAccounts: {} }).largestAddress, null);
});

test('raw data needs a valid report mint and lossless balances', () => {
  assert.equal(parse({ mint: undefined }).coverage, null);
  assert.equal(parse({ mint: 'bad' }).coverage, null);
  assert.equal(change({ amount: Number.MAX_SAFE_INTEGER + 1 }).dominance, null);
  assert.equal(change({ amount: String(sampleRows[0].amount) }).coverage, parse().coverage);
});

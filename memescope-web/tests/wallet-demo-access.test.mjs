import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump',pool='11111111111111111111111111111111';
const url='https://example.com/api/pool-trades?pool='+pool+'&mint='+mint;
const demo={CG_DEMO_API_KEY:'test-only-key',WALLET_TRACKER_ACCESS_TOKEN:'test-access-token-not-real'};
test('demo binding fails closed before provider calls',async()=>{let r=await worker.fetch(new Request(url),{CG_DEMO_API_KEY:'test-only-key'});assert.equal(r.status,503);r=await worker.fetch(new Request(url),demo);assert.equal(r.status,401);r=await worker.fetch(new Request(url,{headers:{'X-MemeScope-Access':'wrong'}}),demo);assert.equal(r.status,401);});
test('authenticated demo uses header-only API key and returns private data',async()=>{const original=globalThis.fetch;try{globalThis.fetch=async (target,opts)=>{assert.equal(target,'https://api.coingecko.com/api/v3/onchain/networks/solana/pools/'+pool+'/trades');assert.equal(opts.headers['x-cg-demo-api-key'],'test-only-key');assert.equal(opts.headers['X-MemeScope-Access'],undefined);assert.equal(opts.redirect,'error');return new Response(JSON.stringify({data:[]}),{status:200});};const r=await worker.fetch(new Request(url,{headers:{'X-MemeScope-Access':demo.WALLET_TRACKER_ACCESS_TOKEN}}),demo);assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/no-store/);const b=await r.text();assert.ok(!b.includes(demo.CG_DEMO_API_KEY)&&!b.includes(demo.WALLET_TRACKER_ACCESS_TOKEN));}finally{globalThis.fetch=original;}});

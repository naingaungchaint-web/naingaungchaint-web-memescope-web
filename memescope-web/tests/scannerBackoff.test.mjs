import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const src=await readFile(new URL('../worker/index.js',import.meta.url),'utf8');
let serial=0;
const fresh=()=>import('data:text/javascript;base64,'+Buffer.from(src+'\n// fixture '+(++serial)).toString('base64'));
const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump',pool='HQoce93WzqivuD65QCUzKJwTAoW1D1HeRWSSwqU4gBfN',quote='So11111111111111111111111111111111111111112';
const req=()=>new Request('https://example.test/api/new-pools');
const ms=Date.parse('2026-12-27T19:00:00Z');
const fixture={data:[{attributes:{address:pool,name:'TAPP / SOL',pool_created_at:'2026-12-27T18:59:00Z',reserve_in_usd:'1200'},relationships:{base_token:{data:{id:'solana_'+mint}},quote_token:{data:{id:'solana_'+quote}},dex:{data:{id:'pumpswap'}}}}]};
const ok=()=>new Response(JSON.stringify(fixture),{headers:{'Content-Type':'application/json'}});
const limited=()=>new Response('{}',{status:429,headers:{'Retry-After':'180'}});
test('retry-after honors seconds/date and never shortens provider cooldown',async()=>{
 const {retryDelaySeconds}=await fresh();
 assert.equal(retryDelaySeconds(null,ms,1),60);
 assert.equal(retryDelaySeconds('180',ms,1),180);
 assert.equal(retryDelaySeconds(new Date(ms+300000).toUTCString(),ms,2),300);
 assert.equal(retryDelaySeconds('bad',ms,5),900);
 assert.equal(retryDelaySeconds('1200',ms,5),1200);
});
test('429 without cached data includes retry time and blocks repeated provider fetches',async()=>{
 const {default:worker}=await fresh();const saved=globalThis.fetch,clock=Date.now;let calls=0;Date.now=()=>ms;globalThis.fetch=async()=>{calls++;return limited();};
 try{
 const first=await worker.fetch(req());assert.equal(first.status,429);assert.equal(first.headers.get('Retry-After'),'180');assert.equal((await first.json()).retryAt,ms+180000);
 const next=await worker.fetch(req());assert.equal(next.status,429);assert.equal(calls,1);
 }finally{globalThis.fetch=saved;Date.now=clock;}
});
test('after success a rate limit returns explicitly stale bounded results with original timestamp',async()=>{
 const {default:worker}=await fresh();const saved=globalThis.fetch,clock=Date.now;let now=ms,calls=0;Date.now=()=>now;globalThis.fetch=async()=>++calls===1?ok():limited();
 try{
 const first=await worker.fetch(req());const good=await first.json();assert.equal(first.status,200);assert.equal(good.stale,false);
 now+=60001;const second=await worker.fetch(req());const stale=await second.json();assert.equal(second.status,200);assert.equal(stale.stale,true);assert.equal(stale.fetchedAt,good.fetchedAt);assert.deepEqual(stale.pools,good.pools);assert.equal(stale.retryAt,now+180000);
 const third=await worker.fetch(req());assert.equal((await third.json()).stale,true);assert.equal(calls,2);
 now=ms+600001;const expired=await worker.fetch(req());assert.equal(expired.status,429);assert.equal((await expired.json()).pools,undefined);
 }finally{globalThis.fetch=saved;Date.now=clock;}
});

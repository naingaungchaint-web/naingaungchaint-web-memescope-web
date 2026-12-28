import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const raw=await readFile(new URL('../worker/index.js',import.meta.url),'utf8');
const api=await readFile(new URL('../src/api.ts',import.meta.url),'utf8');
const moduleFrom=s=>import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
const {getPairs,selectPairs,num,retryDeadline}=await moduleFrom(ts.transpileModule(api,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump', pool='HQoce93WzqivuD65QCUzKJwTAoW1D1HeRWSSwqU4gBfN';
const sol='So11111111111111111111111111111111111111112';
const pair={chainId:'solana',pairAddress:pool,baseToken:{address:mint},quoteToken:{address:sol},priceUsd:'0.001',liquidity:{usd:3000}};
const url='https://example.test/api/market?address=';
const ms=Date.parse('2026-12-28T13:13:13Z');
const reply=(data=[pair])=>Response.json(data);
const limit=()=>new Response(null,{status:429,headers:{'retry-after':'180'}});
let counter=0;
const make=async()=> (await moduleFrom(raw+'\n// '+ ++counter)).default;
async function scenario(run){
  const real=globalThis.fetch, clock=Date.now, original=globalThis.caches;
  const env={now:ms,calls:0,provider:()=>reply()};
  const cache=new Map(), pending=[];
  globalThis.caches={default:{
    put:async(k,v)=>cache.set(k.url,await v.text()),
    match:async k=>cache.has(k.url)?new Response(cache.get(k.url)):undefined
  }};
  Date.now=()=>env.now;
  globalThis.fetch=async(u,options)=>{env.calls++;env.url=u;return env.provider(u,options);};
  const w=await make();
  env.get=async(address=mint,worker=w)=>{
    const r=await worker.fetch(new Request(url+address),{}, {waitUntil:p=>pending.push(p)});
    await Promise.all(pending);
    return {code:r.status,body:await r.json(),retry:r.headers.get('retry-after')};
  };
  try{await run(env);}finally{globalThis.fetch=real;Date.now=clock;globalThis.caches=original;}
}
test('market only accepts a single valid mint on GET',()=>scenario(async env=>{
  for(const v of ['bad',mint+'&extra=1',mint+'&address='+mint]) assert.equal((await env.get(v)).code,400);
  const w=await make();
  assert.equal((await w.fetch(new Request(url+mint,{method:'POST'}))).status,405);
  assert.equal(env.calls,0);
}));
test('market coalesces simultaneous lookups and shares the original timestamp between workers',()=>scenario(async env=>{
  const all=await Promise.all([env.get(),env.get(),env.get()]);
  assert.equal(env.calls,1);assert.equal(env.url,'https://api.dexscreener.com/token-pairs/v1/solana/'+mint);
  assert.ok(all.every(x=>x.code===200 && x.body.fetchedAt===ms));
  env.now+=29999;
  assert.equal((await env.get(mint,await make())).body.fetchedAt,ms);
  assert.equal(env.calls,1);
  env.now++;assert.equal((await env.get()).body.fetchedAt,ms+30000);assert.equal(env.calls,2);
}));
test('cold market 429 preserves Retry-After across mints and across workers, then recovers',()=>scenario(async env=>{
  env.provider=limit;
  const r=await env.get();
  assert.equal(r.code,429);assert.equal(r.retry,'180');assert.equal(r.body.retryAt,ms+180000);
  env.now+=125000;env.provider=()=>reply();
  const held=await env.get(pool,await make()); assert.equal(held.code,429);assert.equal(held.retry,'55');
  assert.equal(held.body.pairs,undefined);assert.equal(env.calls,1);
  env.now+=55000;assert.equal((await env.get()).code,200);assert.equal(env.calls,2);
}));
test('stale market keeps its time and mint, expires at ten minutes and cannot cross mints',()=>scenario(async env=>{
  await env.get();env.now+=30001;env.provider=limit;
  const r=await env.get();assert.equal(r.code,200);assert.equal(r.body.stale,true);assert.equal(r.body.fetchedAt,ms);
  assert.equal(r.retry,'180');assert.deepEqual(r.body.pairs,[pair]);
  assert.equal((await env.get(pool)).body.pairs,undefined);
  env.now+=1000;assert.equal((await env.get(mint,await make())).body.fetchedAt,ms);assert.equal(env.calls,2);
  env.now=ms+600001;
  const expired=await env.get();assert.equal(expired.code,429);assert.equal(expired.body.pairs,undefined);
}));
test('malformed and wrong-chain data cannot become a fresh market',()=>scenario(async env=>{
  env.provider=()=>reply({oops:true});assert.equal((await env.get()).code,502);
  env.provider=()=>reply([{...pair,chainId:'eth'}]);assert.equal((await env.get()).code,502);
  env.provider=()=>reply([{...pair,baseToken:{address:pool}}]);assert.equal((await env.get()).code,502);
  env.provider=()=>reply([]);assert.equal((await env.get()).body.pairs.length,0);
}));
test('browser rejects mismatched mint, future times and falls back to Retry-After seconds or HTTP date',async()=>{
  const prior=globalThis.fetch,clock=Date.now;Date.now=()=>ms;
  const signal=new AbortController().signal;
  try{
    assert.equal(retryDeadline(limit(),null,ms),ms+180000);
    assert.equal(retryDeadline(new Response(null,{headers:{'retry-after':new Date(ms+220000).toUTCString()}}),ms+40000,ms),ms+220000);
    globalThis.fetch=async()=>limit();
    await assert.rejects(()=>getPairs(mint,signal),e=>e.status===429 && e.retryAt===ms+180000);
    for(const body of [{mint:sol,pairs:[pair],fetchedAt:ms},{mint,pairs:[pair],fetchedAt:ms+99999}]) {
      globalThis.fetch=async()=>reply(body);await assert.rejects(()=>getPairs(mint,signal));
    }
    globalThis.fetch=async()=>reply({mint,pairs:[pair],fetchedAt:ms-120000});
    const retained=await getPairs(mint,signal);assert.equal(retained.stale,true);assert.equal(retained.updated.getTime(),ms-120000);
  }finally{globalThis.fetch=prior;Date.now=clock;}
});
test('pair selection deduplicates valid Solana pools and rejects malformed display fields',()=>{
  const r=selectPairs([pair,pair,{...pair,pairAddress:'bad'},{...pair,pairAddress:sol,dexId:true}],mint);
  assert.deepEqual(r.pairs,[pair]);assert.equal(num(false),null);assert.equal(num(' '),null);
});

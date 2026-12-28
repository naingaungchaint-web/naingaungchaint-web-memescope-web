import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../worker/index.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('rejects oversized base58 address and unsupported method/type before any upstream call',async()=>{
 const base='https://example.test/api/rugcheck';
 assert.equal((await worker.fetch(new Request(base+'?type=report&address='+'z'.repeat(44)))).status,400);
 assert.equal((await worker.fetch(new Request(base,{method:'POST'}))).status,405);
 assert.equal((await worker.fetch(new Request(base+'?type=etc&address=11111111111111111111111111111111'))).status,400);
});
test('worker rejects non-JSON upstream',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>new Response('<html></html>',{headers:{'content-type':'text/html'}});
 const res=await worker.fetch(new Request('https://example.test/api/rugcheck?type=report&address=11111111111111111111111111111111'));
 assert.equal(res.status,502);
 }finally{globalThis.fetch=original;}
});

test('root and deployed worker entrypoints are synchronized',async()=>{const root=await readFile(new URL('../../worker/index.js',import.meta.url),'utf8');assert.equal(root,source);});

test('SOL quote uses native SOL/USD exchange stats with honest missing change',async()=>{
 const {parseSolQuote}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const q=parseSolQuote({last:'60.00',open:'57.00'},10000);assert.equal(q.source,'Coinbase');assert.equal(q.pair,'SOL/USD');assert.equal(q.price,60);assert.ok(Math.abs(q.change24h-5.2631578947)<1e-6);assert.equal(q.fetchedAt,'1970-01-01T00:00:10.000Z');
 assert.equal(parseSolQuote({last:'60',open:0}).change24h,null);for(const last of [null,0,-1,Infinity,true,'invalid'])assert.throws(()=>parseSolQuote({last,open:1}));
});
test('SOL endpoint rejects POST, coalesces/cache requests and respects provider retry',async()=>{
 const {default:solWorker}=await import('data:text/javascript;base64,'+Buffer.from(source+'\n// sol-price-test').toString('base64'));
 const f=globalThis.fetch,clock=Date.now;let calls=0,now=1000000;Date.now=()=>now;
 try{globalThis.fetch=async(url,opts)=>{calls++;assert.equal(url,'https://api.exchange.coinbase.com/products/SOL-USD/stats');assert.equal(opts.redirect,'error');assert.equal(opts.headers['x-cg-demo-api-key'],undefined);return calls===1?new Response(JSON.stringify({last:'59.06',open:'61.07'})):new Response('{}',{status:429,headers:{'Retry-After':'180'}});};
 const req=(q='')=>new Request('https://example.test/api/sol-price'+q);assert.equal((await solWorker.fetch(new Request(req(),{method:'POST'}))).status,405);assert.equal(calls,0);
 const [a,b]=await Promise.all([solWorker.fetch(req()),solWorker.fetch(req('?ignored=evil'))]);assert.equal(a.status,200);assert.equal(b.status,200);assert.equal((await a.json()).price,59.06);assert.equal(calls,1);
 now+=61000;const limited=await solWorker.fetch(req());assert.equal(limited.status,503);assert.equal((await limited.json()).retryAt,now+180000);assert.equal((await solWorker.fetch(req())).status,503);assert.equal(calls,2);
 }finally{globalThis.fetch=f;Date.now=clock;}
});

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

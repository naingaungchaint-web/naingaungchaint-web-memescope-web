import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const data=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const api=data(compile(await readFile(new URL('../src/api.ts',import.meta.url),'utf8')));
const m=await import(data(compile(await readFile(new URL('../src/autoDiscovery.ts',import.meta.url),'utf8')).replace(/from ['"]\.\/api['"]/, 'from '+JSON.stringify(api))));
const mint='2DJHA6raumg7j1t5GFxzyYLij3sGoEBBsvs1wSs3pump',pool='HQoce93WzqivuD65QCUZQIUP4gBfN'; // synthetic pool keys for rank tests
const creator='Apw1ntcUTh1XFj7FtM9ZrC4yf4xh2Gi5Nn2PwnZxsCg3';
const other='EfR35uji1Y5KeH2ih2uuauYWqh9pmA2B8NVcW55qpump';
const sig='399x6xnLKvrqcwPPSSg34tJhfj9C7rRtU2X9mk2xpWSDDpVyukxJxSXKUetB2zxqNxsvkZddhbu325DrBcDUm3ud';
const now=Date.parse('2027-01-02T00:00:00Z'), stamp=new Date(now).toISOString();
const p=(extra={})=>({mint,poolAddress:pool,liquidity:25000,volume5m:1000,volume1h:6500,buys5m:14,sells5m:6,...extra});
test('rejects stale/paused/future/bad timestamps and low trade sample',()=>{
  for(const [at,stale] of [[stamp,true],[new Date(now-91000).toISOString(),false],[new Date(now+1).toISOString(),false],[null,false]])assert.deepEqual(m.shortlist([p()],at,stale,now),[]);
  assert.deepEqual(m.shortlist([p({buys5m:13}),p({liquidity:null}),p({volume5m:0})],stamp,false,now),[]);
});
test('ranks using liquidity, never price movement or unsupported follower claims; one pool per mint',()=>{
  const a=p({poolAddress:'A',liquidity:5500,change5m:50000,followers:1e9});
  const b=p({poolAddress:'B',liquidity:30000});
  const c=p({mint:other,poolAddress:'C',liquidity:20000});
  assert.deepEqual(m.shortlist([a,c,b],stamp,false,now).map(x=>x.poolAddress),['B','C']);
});
test('buy share suppressed below 20 trades; unavailable counts remain null',()=>{
  assert.equal(m.buyShare(p({buys5m:19,sells5m:0})),null);
  assert.equal(m.buyShare(p({buys5m:20,sells5m:0})),100);
  assert.equal(m.buyShare(p({sells5m:null})),null);
  assert.equal(m.trades(p({buys5m:1.5})),null);
});
test('volume trend compares previous 55m; liquidity changes compare only same pool',()=>{
  assert.equal(m.volumeTrend(p()),2);
  assert.equal(m.volumeTrend(p({volume1h:999})),null);
  assert.equal(m.liquidityChange(p(),p({liquidity:20000})),25);
  assert.equal(m.liquidityChange(p(),p({poolAddress:'B'})),null);
});
test('PumpPortal only accepts valid creation events, rejects fake or non-Pump claims',()=>{
  const raw={mint,traderPublicKey:creator,txType:'create',pool:'pump',signature:sig,name:'sample'};
  const event=m.parseLaunch(raw,now);
  assert.equal(event.creator,creator);assert.equal(event.observedAt,now);
  for(const change of [{mint:'x'},{traderPublicKey:'xyz'},{signature:'fake'},{txType:'buy'},{pool:'other'}])assert.equal(m.parseLaunch({...raw,...change},now),null);
  const list=m.addLaunch([],event,now);
  assert.equal(m.addLaunch(list,event,now).length,1);
  const next={...event,mint:other,signature:'a'.repeat(88),observedAt:now+1000};
  assert.equal(m.observedCreatorLaunches(m.addLaunch(list,next,now+1000),creator),2);
  assert.equal(m.addLaunch(list,next,now+31*60000).length,1);
});
test('only actual X profile URLs are linkable, never untrusted domains, credential URLs or posts',()=>{
  assert.equal(m.socialLink('https://twitter.com/test_creator'),'https://x.com/test_creator');
  for(const u of ['javascript:alert(1)','https://x.com.evil.test/user','https://x.com@evil.test/user','https://evil.test/user','http://x.com/user','https://x.com/user/status/123','https://x.com/search'])assert.equal(m.socialLink(u),null);
});

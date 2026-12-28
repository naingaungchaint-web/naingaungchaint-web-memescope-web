import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/paperEngine.ts',import.meta.url),'utf8');
const code=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {newLedger,entry,close,paperPerformance,paperCsv,copyWalletPerformance}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const quote={mint:'So11111111111111111111111111111111111111112',pair:'11111111111111111111111111111111',symbol:'TEST',price:1,liquidity:100000,fetchedAt:1000};
const open=(l,id,symbol='TEST')=>entry(l,{...quote,symbol},100,0,0,1000,id);
const closed=(l,id,price)=>close(open(l,id),id,{...quote,price,fetchedAt:2000},2000);
test('empty history reports unavailable rates',()=>assert.deepEqual(paperPerformance(newLedger()),{closed:0,wins:0,losses:0,flat:0,winRate:null,grossWin:0,grossLoss:0,average:null,profitFactor:null}));
test('realized wins losses flats and average do not include open positions',()=>{const l=open(closed(closed(closed(newLedger(),'w',1.2),'l',0.9),'f',1),'open');const p=paperPerformance(l);assert.equal(p.wins,1);assert.equal(p.losses,1);assert.equal(p.flat,1);assert.ok(Math.abs(p.winRate-100/3)<1e-9);assert.equal(p.grossWin,20);assert.equal(p.grossLoss,10);assert.equal(p.average,3.33);assert.equal(p.profitFactor,2)});
test('all wins has undefined profit factor; all losses has zero',()=>{assert.equal(paperPerformance(closed(newLedger(),'w',2)).profitFactor,null);assert.equal(paperPerformance(closed(newLedger(),'l',0.5)).profitFactor,0);});
test('CSV records open and closed positions, UTC timestamps and signed numeric P&L',()=>{const l=open(closed(newLedger(),'lost',0.9),'open');const csv=paperCsv(l);assert.match(csv,/^status,position_id,token_symbol/);assert.match(csv,/OPEN,"open","TEST"/);assert.match(csv,/CLOSED,"lost","TEST"/);assert.match(csv,/1970-01-01T00:00:01.000Z/);assert.ok(csv.split('\r\n')[2].endsWith(',90,-10'));assert.ok(csv.split('\r\n')[1].endsWith('0,0,,,,,,'));});
test('CSV neutralizes formula prefixes and escapes comma quotes and newlines',()=>{for(const symbol of ['=1+1',' +SUM(1)','-1','@foo','\tfoo','\rfoo'])assert.ok(paperCsv(open(newLedger(),'x',symbol)).includes('"\''+symbol+'"'));assert.ok(paperCsv(open(newLedger(),'x','A,"B"\nC')).includes('"A,""B""\nC"'));});

test('copy journal attributes opens, copied sells and manual exits without changing ordinary CSV',()=>{const l=open(closed(closed(newLedger(),'manual',0.9),'copied',1.2),'open');const records=[{id:'manual',wallet:'walletA',sig:'buyA',side:'buy',time:1000},{id:'copied',wallet:'walletB',sig:'buyB',side:'buy',time:1000},{id:'copied',wallet:'walletB',sig:'sellB',side:'sell',time:2000},{id:'open',wallet:'walletC',sig:'buyC',side:'buy',time:1000}];const lines=paperCsv(l,records).split('\r\n');assert.match(lines[0],/source_wallet,source_buy_signature,source_buy_utc,exit_method,source_sell_signature,source_sell_utc$/);assert.match(lines[1],/"walletC","buyC",1970-01-01T00:00:01.000Z,,"",$/);assert.match(lines[2],/"walletB","buyB",1970-01-01T00:00:01.000Z,COPIED_SELL,"sellB",1970-01-01T00:00:02.000Z$/);assert.match(lines[3],/"walletA","buyA",1970-01-01T00:00:01.000Z,MANUAL_EXIT,"",$/);assert.ok(!paperCsv(l).includes('source_wallet'));});

test('copy wallet performance groups by source buy, includes manual exits and weights by closed cost',()=>{
 const rec=(id,wallet,side='buy')=>({id,wallet,sig:id+side,side,time:1000});
 let l=closed(newLedger(),'win',1.2);
 l=close(entry(l,quote,200,0,0,1000,'loss'),'loss',{...quote,price:.9,fetchedAt:2000},2000);
 l=open(l,'openA');l=open(l,'openB');
 const rows=copyWalletPerformance(l,[rec('win','A'),rec('win','A','sell'),rec('loss','A'),rec('openA','A'),rec('openB','B')]);
 assert.equal(rows.length,2);
 assert.deepEqual(rows[0],{wallet:'A',open:1,closed:2,wins:1,manualExits:1,netPnl:0,netRoi:0,winRate:50});
 assert.deepEqual(rows[1],{wallet:'B',open:1,closed:0,wins:0,manualExits:0,netPnl:null,netRoi:null,winRate:null});
});
test('wallet attribution avoids double counting or guessing missing buys',()=>{
 const l=closed(closed(newLedger(),'missing',1.2),'ambiguous',.9);
 const buy=(wallet)=>({id:'ambiguous',wallet,sig:wallet,side:'buy',time:1000});
 assert.deepEqual(copyWalletPerformance(l,[buy('A'),buy('B')]),[]);
});
test('copy wallet returns include entry/exit fee and slippage deductions',()=>{
 const l=close(entry(newLedger(),quote,100,1,2,1000,'costs'),'costs',{...quote,fetchedAt:2000},2000);
 const [r]=copyWalletPerformance(l,[{id:'costs',wallet:'A',sig:'buy',side:'buy',time:1000}]);
 assert.equal(r.netPnl,l.closed[0].pnl); assert.ok(r.netRoi<0); assert.equal(r.winRate,0);
});

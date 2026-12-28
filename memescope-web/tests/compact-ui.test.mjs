import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=n=>readFile(new URL('../src/'+n+'.tsx',import.meta.url),'utf8');
test('holder and liquidity tables use native disclosure controls',async()=>{assert.match(await read('HolderPanel'),/<details className="compact-details">\s*<summary>\{tr\("Top 20 reported holders, pools included"\)\}/);assert.match(await read('SafetyPanel'),/<details className="compact-details">\s*<summary>\{tr\("Liquidity pools"\)\}/);});
test('risk data gaps and actual safety warnings remain directly visible',async()=>{assert.match(await read('RiskPanel'),/<div className="risk-gap" role="status">/);assert.match(await read('SafetyPanel'),/<h2 className="warn">.*Warnings/);assert.match(await read('WalletCopyPanel'),/Matched sample ROI is not actual wallet profit or a buy signal/);});
test('market overview renders one metric strip and keeps all detailed metrics',async()=>{
 const source=await read('components');
 assert.match(source,/<dl className="panel market-strip"/);
 assert.match(source,/FRAMES\.slice\(0,2\)/);
 assert.match(source,/More market metrics/);
 const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.market-strip\{[^}]*grid-template-columns:repeat\(4/);
 assert.match(css,/\.market-strip\{[^}]*overflow-x:auto/);
});
test('wallet copy preserves every workflow stage while removing redundant top shortcuts',async()=>{
 const source=await read('WalletCopyPanel');
 assert.doesNotMatch(source,/className="copy-workflow"/);
 for(const id of ['wallet-connect','wallet-list','wallet-trades','wallet-confirm','wallet-results'])assert.ok(source.includes('id="'+id+'"'),id);
 assert.match(source,/Confirm virtual copy buy/);
 assert.match(source,/Confirm virtual copy sell/);
});
test('flat header removes redundant decoration but preserves language and source attribution',async()=>{
 const source=await read('App');
 assert.doesNotMatch(source,/SOLANA RESEARCH TERMINAL|Market intelligence · Token safety · Holder analysis|<span>0[123]<\/span>/);
 assert.match(source,/className="locale-switch"/);
 assert.match(source,/DexScreener · RugCheck · GeckoTerminal · CoinGecko/);
 assert.match(source,/Market refreshes every 30s/);
 assert.match(source,/Source-backed data, not guaranteed outcomes or financial advice/);
});
test('market definitions are optional, and primary data stays outside their disclosure',async()=>{
 const source=await read('components');
 const guide=source.indexOf('<summary>{tr("Metric guide")}</summary>');
 assert.ok(guide>source.indexOf('</dl>',source.indexOf('className="panel market-strip"')));
 assert.match(source,/<details className="compact-details explanation"><summary>\{tr\("Metric guide"\)\}/);
 assert.match(source,/<details className="compact-details explanation"><summary>\{tr\("Volume and transactions guide"\)\}/);
 assert.match(source,/not a buy or sell signal/);
});
test('critical warning descriptions are visible; supplemental explanations use closed native disclosures',async()=>{
 const safety=await read('SafetyPanel');
 assert.match(safety,/r\.level === 'danger' \|\| r\.level === 'critical'\) \? <div className="mut">\{r\.description\}<\/div>/);
 assert.match(safety,/<details className="explanation inline-explanation"><summary>\{tr\("Warning details"\)\}/);
 const holder=await read('HolderPanel');
 assert.match(holder,/<details className="explanation inline-explanation"><summary>\{tr\("Estimate details"\)\}/);
 assert.match(holder,/Whale dominance is a screening heuristic, not a safety rating/);
});
test('header explains the project purpose with a concise subtitle',async()=>{
 const source=await read('App');
 assert.match(source,/<h1>MEMESCOPE .*?<\/h1>\s*<p className="mut">\{tr\("Solana Market Research & Risk Analysis"\)\}<\/p>/);
});

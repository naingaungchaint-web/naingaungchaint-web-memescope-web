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

test('RugCheck status is compact, labelled, and white for no flags rather than green',async()=>{
 const source=await read('SafetyPanel');
 assert.match(source,/data\?\.level\.tone === 'bad' \? 'down' : data\?\.level\.tone === 'warn' \? 'warn' : level === 'No flags reported' \? 'safety-no-flags' : 'mut'/);
 assert.match(source,/aria-label=\{`\$\{tr\("Risk level"\)\}: \$\{tr\(level\)\}`\}/);
 assert.match(source,/RugCheck listed no risk items. That does not prove the token is safe./);
 const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.safety-badge\.safety-no-flags\{color:var\(--fg\)/);
});

test('Holder heading distinguishes high, moderate, lower and unknown dominance',async()=>{
 const source=await read('HolderPanel');
 assert.match(source,/dominance === 'High' \? 'down' : dominance === 'Moderate' \? 'warn' : dominance === 'Lower' \? 'safety-no-flags' : 'mut'/);
 assert.match(source,/\{tr\("Whale dominance"\)\}: \{tr\(dominance\)\}/);
 assert.match(source,/Whale dominance is a screening heuristic, not a safety rating/);
});

test('wallet access warning is in the input and remains accessible while typing',async()=>{
 const source=await read('WalletCopyPanel');
 assert.match(source,/type="password"[^>]*aria-describedby="wallet-code-hint"[^>]*placeholder=\{tr\('Access code only. Never enter your API key.'\)\}/);
 assert.match(source,/id="wallet-code-hint"/);
 const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.wallet-code-label\.has-code \ .wallet-code-hint|\.wallet-code-label\.has-code \.wallet-code-hint/);
});

test('pool liquidity colors the value and keeps stale or insufficient warnings visible',async()=>{
 const source=await read('DiscoveryPanel');
 assert.match(source,/flag==="High liquidity risk"\?"down":flag==="Liquidity caution"\?"warn"/);
 assert.match(source,/title=\{tr\(flag\)\}>\{tr\(usd\(p.liquidity\)\)\}<span className="sr-only"/);
 assert.match(source,/flag==="Stale or paused data"\|\|flag==="Insufficient data"/);
 assert.match(source,/className="row liquidity-legend"/);
});

test('holder numbers only apply risk color to non-pool top ten and largest wallet',async()=>{
 const source=await read('HolderPanel');
 assert.match(source,/value=\{percent\(h.excludingPools\)\} band=\{holderShareBand\(h.excludingPools, 'top10'\)\}/);
 assert.match(source,/value=\{percent\(h.largestWallet\)\} band=\{holderShareBand\(h.largestWallet, 'single'\)\}/);
 assert.match(source,/value=\{percent\(h.includingPools\)\} \/>/);
 assert.match(source,/value=\{percent\(h.top20IncludingPools\)\} \/>/);
 assert.match(source,/value=\{percent\(h.top20ExcludingPools\)\} \/>/);
});

test('RugCheck panels share the countdown and enable manual retry at zero',async()=>{
 for(const name of ['SafetyPanel','HolderPanel']){const source=await read(name);assert.match(source,/disabled=\{loading\|\|retrySeconds>0\}/);assert.match(source,/rugCooldownMessage\(lang,retrySeconds\)/);assert.doesNotMatch(source,/new Date\(retryAt\)/);}
 const source=await readFile(new URL('../src/safety.ts',import.meta.url),'utf8');assert.match(source,/window.setInterval/);assert.match(source,/rugCooldownSeconds\(retryAt\)/);
});
test('header puts Solana before the accessible language selector without redundant label',async()=>{
 const source=await read('App');assert.match(source,/<SolPrice \/><\/div>\s*<div className="chips">\s*<label className="locale-switch"><select aria-label=\{tr\("Language"\)\}/);assert.doesNotMatch(source,/<span>\{tr\("Language"\)\}<\/span>/);
});

test('SOL quote is left-aligned with branding; language stays right and fetch is cached',async()=>{
 const source=await read('App');assert.match(source,/<div className="header-left"><div className="brand">/);assert.match(source,/<SolPrice \/><\/div>\s*<div className="chips">/);
 const sol=await read('SolPrice');assert.match(sol,/const POLL_MS=60_000/);assert.match(sol,/fetch\('\/api\/sol-price'/);assert.match(sol,/document.hidden/);assert.match(sol,/change>0\?'up':change<0\?'down'/);assert.match(sol,/now-t>120_000/);
 const css=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');assert.match(css,/\.top\{display:grid;grid-template-columns:minmax\(0,1fr\) auto/);assert.match(css,/\.top>\.chips\{justify-self:end\}/);
});

// Public market, safety and discovery data, plus the existing gated trade route.
const RUGCHECK = 'https://api.rugcheck.xyz/v1/tokens/';
const validAddress = (address) => {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n = 0n;
  for (const c of address) n = n * 58n + BigInt(alphabet.indexOf(c));
  let bytes = address.match(/^1*/)[0].length;
  while (n > 0n) { n >>= 8n; bytes++; }
  return bytes === 32;
};
const PATHS = { summary: '/report/summary', report: '/report' };

const json = (body, status) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });


const NEW_POOLS = 'https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1';
const record = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const amount = (v, signed = false) => {
  if (typeof v !== 'number' && (typeof v !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()))) return null;
  const n = Number(v);
  return Number.isFinite(n) && (signed || n >= 0) ? n : null;
};
const count = (v) => { const n = amount(v); return n !== null && Number.isSafeInteger(n) ? n : null; };
const relation = (r, key) => record(record(r[key]).data).id;
const solanaId = (id) => typeof id === 'string' && id.startsWith('solana_') && validAddress(id.slice(7)) ? id.slice(7) : null;

export function parseNewPools(raw, now = Date.now()) {
  if (!raw || !Array.isArray(raw.data)) throw new Error('Unexpected pool data.');
  const found = new Map();
  for (const item of raw.data.slice(0, 100)) {
    const a = record(record(item).attributes);
    const r = record(record(item).relationships);
    const poolAddress = typeof a.address === 'string' && validAddress(a.address) ? a.address : null;
    const mint = solanaId(relation(r, 'base_token'));
    const quote = solanaId(relation(r, 'quote_token'));
    if (!poolAddress || !mint || !quote || mint === quote || found.has(poolAddress)) continue;
    const parsed = typeof a.pool_created_at === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(a.pool_created_at) ? Date.parse(a.pool_created_at) : NaN;
    const createdAt = Number.isFinite(parsed) && parsed <= now + 60000 ? parsed : null;
    const m5 = record(record(a.transactions).m5);
    found.set(poolAddress, {
      poolAddress, mint, quote, createdAt,
      name: typeof a.name === 'string' ? a.name.slice(0,120) : 'Unnamed pool',
      dex: typeof relation(r,'dex') === 'string' ? relation(r,'dex').slice(0,80) : 'Unknown',
      price: amount(a.base_token_price_usd),
      liquidity: amount(a.reserve_in_usd),
      fdv: amount(a.fdv_usd),
      marketCap: amount(a.market_cap_usd),
      change5m: amount(record(a.price_change_percentage).m5,true),
      volume5m: amount(record(a.volume_usd).m5),
      buys5m: count(m5.buys), sells5m: count(m5.sells),
      buyers5m: count(m5.buyers), sellers5m: count(m5.sellers), uniqueTraders5m: count(m5.unique_traders),
      volume1h: amount(record(a.volume_usd).h1),
    });
  }
  if (raw.data.length && found.size === 0) throw new Error('No valid Solana pool records.');
  return [...found.values()].sort((a,b) => (b.createdAt ?? -1)-(a.createdAt ?? -1)).slice(0,20);
}

const FRESH_MS=60_000, STALE_MS=600_000;
let discoveryMemo;
let discoveryInFlight;
let lastDiscoverySuccess;
let failureCount=0;

// Minimum one minute; exponential backoff up to 15 minutes, but never shorten a valid provider Retry-After.
export function retryDelaySeconds(header, now=Date.now(), failures=1) {
  const base=Math.min(900,60*2**Math.min(4,Math.max(0,failures-1)));
  const raw=typeof header==='string'?header.trim():'';
  let requested=0;
  if (/^\d+$/.test(raw)) { const n=Number(raw); if(Number.isSafeInteger(n)&&n<Number.MAX_SAFE_INTEGER/1000)requested=n; }
  else if(raw) {const date=Date.parse(raw);if(Number.isFinite(date))requested=Math.max(0,Math.ceil((date-now)/1000));}
  return Math.max(base,requested);
}

async function loadDiscovery() {
  const now = Date.now();
  if (discoveryMemo && discoveryMemo.until > now) return discoveryMemo;
  if (discoveryInFlight) return discoveryInFlight;
  discoveryInFlight = (async () => {
    let result;
    try {
      const upstream = await fetch(NEW_POOLS, {
        headers: { Accept:'application/json' },
        signal:AbortSignal.timeout(12000),
      });
      if (!upstream.ok) {
        if(upstream.status===429){
          failureCount++;
          const seconds=retryDelaySeconds(upstream.headers.get('Retry-After'),Date.now(),failureCount);
          const retryAt=Date.now()+seconds*1000;
          result={status:429,body:{error:'GeckoTerminal rate limit reached.',upstreamStatus:429,retryAt}};
        } else result={status:502,body:{error:'GeckoTerminal request failed.',upstreamStatus:upstream.status}};
      } else {
        let payload;
        try { payload = await upstream.json(); } catch { result={status:502,body:{error:'GeckoTerminal returned non-JSON data.'}}; }
        if (!result) {
          try {const pools=parseNewPools(payload);result={status:200,body:{source:'GeckoTerminal',fetchedAt:new Date(Date.now()).toISOString(),pools,stale:false}};}
          catch {result={status:502,body:{error:'GeckoTerminal returned no usable Solana pool records.'}};}
        }
      }
    } catch (err) {
      result = {status:err?.name==='TimeoutError'?504:502,body:{error:err?.name==='TimeoutError'?'GeckoTerminal timed out.':'Could not reach GeckoTerminal.'}};
    }
    if(result.status===200){failureCount=0;lastDiscoverySuccess=result.body;}
    discoveryMemo = {...result,until:result.status===429?result.body.retryAt:Date.now()+FRESH_MS};
    return discoveryMemo;
  })().finally(()=>{discoveryInFlight=undefined;});
  return discoveryInFlight;
}
const cacheResponse=(body,seconds)=>new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public,max-age='+Math.max(1,Math.floor(seconds))}});
const usableLast=(body,now)=>body&&body.source==='GeckoTerminal'&&Array.isArray(body.pools)&&Number.isFinite(Date.parse(body.fetchedAt))&&Date.parse(body.fetchedAt)<=now&&now-Date.parse(body.fetchedAt)<=STALE_MS;
async function discovery(request,ctx) {
  const url = new URL(request.url);
  if (url.search) return json({error:'Unexpected query parameters.'},400);
  const key = new Request(url.origin+'/api/new-pools');
  const lastKey=new Request(url.origin+'/api/new-pools?internal=last');
  const cooldownKey=new Request(url.origin+'/api/new-pools?internal=cooldown');
  const cache = globalThis.caches?.default;
  const stored = await cache?.match(key).catch(()=>undefined);
  if (stored) return stored;
  const now=Date.now();
  let shared;
  try{shared=await (await cache?.match(cooldownKey))?.json();}catch{/* cache unavailable */}
  const result=shared?.status===429&&Number.isFinite(shared.body?.retryAt)&&shared.body.retryAt>now?shared:await loadDiscovery();
  if(result.status!==200){
    if(result.status===429&&cache&&ctx&&result!==shared)ctx.waitUntil(cache.put(cooldownKey,cacheResponse({status:429,body:result.body},Math.ceil((result.body.retryAt-Date.now())/1000))).catch(()=>{}));
    let last=lastDiscoverySuccess;
    if(!usableLast(last,now)){try{last=await (await cache?.match(lastKey))?.json();}catch{/* no cached data */}}
    if(result.status===429&&usableLast(last,now)){
      // Keep the provider timestamp intact. Returning stale data is explicit and bounded.
      return json({...last,stale:true,upstreamStatus:429,retryAt:result.body.retryAt,warning:'GeckoTerminal rate limit reached.'},200);
    }
    if(result.status===429){
      return new Response(JSON.stringify(result.body),{status:429,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Retry-After':String(Math.max(1,Math.ceil((result.body.retryAt-Date.now())/1000)))}});
    }
    return json(result.body,result.status);
  }
  const response=cacheResponse(result.body,60);
  if(cache&&ctx){
    ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
    ctx.waitUntil(cache.put(lastKey,cacheResponse(result.body,STALE_MS/1000)).catch(()=>{}));
  }
  return response;
}


const POOL_TRADES='https://api.geckoterminal.com/api/v2/networks/solana/pools/';
const DEMO_POOL_TRADES='https://api.coingecko.com/api/v3/onchain/networks/solana/pools/';
let tradeRetryAt=0,demoTradeRetryAt=0;
const equalSecret=async(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length>256||b.length>256)return false;const enc=new TextEncoder();const [x,y]=await Promise.all([a,b].map(s=>crypto.subtle.digest('SHA-256',enc.encode(s))));const aa=new Uint8Array(x),bb=new Uint8Array(y);let diff=0;for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];return diff===0;};
const privateTradeResponse=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'}});
export function parsePoolTrades(raw,mint,now=Date.now(),scoped=false){
 if(!raw||!Array.isArray(raw.data))throw Error('Unexpected trade data.');
 const rows=[],bad=new Set(),counts=new Map(),diagnostic={signature:0,sender:0,direction:0,amount:0,timestamp:0,anomaly:0,duplicate:0};
 for(const item of raw.data.slice(0,300)){
  const a=record(record(item).attributes);
  const sig=a.tx_hash;
  if(typeof sig!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(sig)){diagnostic.signature++;continue;}
  counts.set(sig,(counts.get(sig)||0)+1);
  const wallet=a.tx_from_address;
  const from=a.from_token_address,to=a.to_token_address;
  const completeAddresses=typeof from==='string'&&typeof to==='string'&&validAddress(from)&&validAddress(to);
  const missingAddresses=(from===undefined||from===null)&&(to===undefined||to===null);
  const side=completeAddresses?(to===mint&&from!==mint?'buy':from===mint&&to!==mint?'sell':null):scoped&&missingAddresses&&(a.kind==='buy'||a.kind==='sell')?a.kind:null;
  const qty=side==='buy'?amount(a.to_token_amount):amount(a.from_token_amount);
  const usd=amount(a.volume_in_usd??a.volume_usd);
  const time=typeof a.block_timestamp==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(a.block_timestamp)?Date.parse(a.block_timestamp):NaN;
  const reason=typeof wallet!=='string'||!validAddress(wallet)?'sender':!side?'direction':a.is_anomalous===true?'anomaly':!(qty>0)||!(usd>0)||!Number.isFinite(usd/qty)||!(usd/qty>0)?'amount':!Number.isFinite(time)||time>now+60000||time<now-86400000-60000?'timestamp':null;
  if(reason){diagnostic[reason]++;bad.add(sig);continue;}
  rows.push({sig,wallet,side,qty,usd,time});
 }
 const trades=rows.filter(t=>!bad.has(t.sig)&&counts.get(t.sig)===1).sort((a,b)=>a.time-b.time);
 diagnostic.duplicate=rows.length-trades.length;
 if(raw.data.length&&!trades.length){const e=Error('No usable trade records with sender and direction.');e.diagnostic=diagnostic;e.received=Math.min(raw.data.length,300);throw e;}
 return {trades,received:Math.min(raw.data.length,300),excluded:Math.min(raw.data.length,300)-trades.length};
}
async function poolTrades(request,url,env,ctx){
 const demo=typeof env?.CG_DEMO_API_KEY==='string'&&env.CG_DEMO_API_KEY.length>0;
 if(demo){
  if(typeof env?.WALLET_TRACKER_ACCESS_TOKEN!=='string'||env.WALLET_TRACKER_ACCESS_TOKEN.length<16||env.WALLET_TRACKER_ACCESS_TOKEN.length>256)return privateTradeResponse({error:'Wallet data access is not configured.'},503);
  if(!await equalSecret(request.headers.get('X-MemeScope-Access'),env.WALLET_TRACKER_ACCESS_TOKEN))return privateTradeResponse({error:'Wallet access code required.'},401);
 }
 const pool=url.searchParams.get('pool')||'',mint=url.searchParams.get('mint')||'';
 if(!validAddress(pool)||!validAddress(mint)||[...url.searchParams.keys()].length!==2)return json({error:'Invalid pool or mint.'},400);
 const cache=globalThis.caches?.default;
 const key=new Request(url.origin+'/api/pool-trades?pool='+pool+'&mint='+mint+'&internal='+ (demo?'demo':'keyless'));
 const cooldownKey=new Request(url.origin+(demo?'/api/pool-trades?internal=demo-cooldown':'/api/new-pools?internal=cooldown'));
 const stored=await cache?.match(key).catch(()=>undefined);if(stored){try{return demo?privateTradeResponse(await stored.json()):stored;}catch{/* Ignore malformed cache entry */}}
 let retryAt=demo?demoTradeRetryAt:tradeRetryAt;
 try{const marker=await(await cache?.match(cooldownKey))?.json();if(marker?.status===429&&Number.isFinite(marker.body?.retryAt))retryAt=Math.max(retryAt,marker.body.retryAt);}catch{}
 if(retryAt>Date.now())return json({error:'GeckoTerminal rate limit reached.',retryAt},429);
 let u;
 const headers={Accept:'application/json',...(demo?{'x-cg-demo-api-key':env.CG_DEMO_API_KEY.trim()}:{})};
 try{
  u=await fetch((demo?DEMO_POOL_TRADES:POOL_TRADES)+pool+'/trades?token='+encodeURIComponent(mint),{headers,redirect:'manual',signal:AbortSignal.timeout(10000)});
 }catch(err){
  const exception=['TypeError','TimeoutError','AbortError'].includes(err?.name)?err.name:'Other';
  let ping='not tested';if(demo){try{const r=await fetch('https://api.coingecko.com/api/v3/ping',{headers,redirect:'manual',signal:AbortSignal.timeout(4000)});ping='HTTP '+r.status;}catch(e){ping=['TypeError','TimeoutError','AbortError'].includes(e?.name)?e.name:'Other';}}
  return privateTradeResponse({error:'Trade provider connection failed.',connection:{stage:'pool fetch',exception,ping}},502);
 }
 try{
  if(u.status===429){retryAt=Date.now()+retryDelaySeconds(u.headers.get('Retry-After'))*1000;if(demo)demoTradeRetryAt=retryAt;else tradeRetryAt=retryAt;const body={error:'GeckoTerminal rate limit reached.',retryAt};if(cache&&ctx)ctx.waitUntil(cache.put(cooldownKey,cacheResponse({status:429,body},Math.ceil((retryAt-Date.now())/1000))).catch(()=>{}));return json(body,429);}
  if(demo&&(u.status===401||u.status===403))return privateTradeResponse({error:'Demo API access unavailable.'},502);
  if(!u.ok)return json({error:'Trade provider request failed.',upstreamStatus:u.status},502);
  let raw;try{raw=await u.json();}catch{return json({error:'Trade provider returned non-JSON data.'},502);}
  const now=Date.now();let data;try{data=parsePoolTrades(raw,mint,now,true);}catch(err){return json({error:'Trade provider returned no usable records.',received:err.received??null,diagnostic:err.diagnostic??null},502);}
  const body={source:'GeckoTerminal',pool,mint,fetchedAt:new Date(now).toISOString(),...data};const response=cacheResponse(body,60);
  if(cache&&ctx){try{ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));}catch{/* Cache failure must not block a valid response */}}return demo?privateTradeResponse(body):response;
 }catch(err){return privateTradeResponse({error:'Trade provider connection failed.',connection:{stage:'response handling',exception:['TypeError','TimeoutError','AbortError'].includes(err?.name)?err.name:'Other',ping:'not tested'}},502);}
}

let rugRetryAt=0, rugFailures=0;
function rugLimited(retryAt) {
 return new Response(JSON.stringify({error:'RugCheck rate limit reached.',upstreamStatus:429,retryAt}),{
   status:429,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Retry-After':String(Math.max(1,Math.ceil((retryAt-Date.now())/1000)))}
 });
}
async function rugcheck(url,address,type,ctx){
 const key=new Request(url.origin+'/api/rugcheck?type='+type+'&address='+address);
 const cooldownKey=new Request(url.origin+'/api/rugcheck?internal=cooldown');
 const cache=globalThis.caches?.default;
 const stored=await cache?.match(key).catch(()=>undefined);
 if(stored)return stored;
 try{const marker=await(await cache?.match(cooldownKey))?.json();if(Number.isFinite(marker?.retryAt))rugRetryAt=Math.max(rugRetryAt,marker.retryAt);}catch{/* no marker */}
 if(rugRetryAt>Date.now())return rugLimited(rugRetryAt);
 try{
  const upstream=await fetch(RUGCHECK+address+PATHS[type],{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
  if(upstream.status===429){
   rugFailures++;
   rugRetryAt=Math.max(rugRetryAt,Date.now()+retryDelaySeconds(upstream.headers.get('Retry-After'),Date.now(),rugFailures)*1000);
   if(cache&&ctx)ctx.waitUntil(cache.put(cooldownKey,cacheResponse({retryAt:rugRetryAt},Math.ceil((rugRetryAt-Date.now())/1000))).catch(()=>{}));
   return rugLimited(rugRetryAt);
  }
  if(!upstream.ok)return json({error:'RugCheck request failed.',upstreamStatus:upstream.status},502);
  const contentType=upstream.headers.get('content-type')||'';
  if(!/^application\/(?:json|[^;]+\+json)(?:;|$)/i.test(contentType.trim()))return json({error:'RugCheck returned a non-JSON response.'},502);
  if(rugRetryAt<=Date.now())rugFailures=0;
  const response=new Response(upstream.body,{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public,max-age=60','X-MemeScope-Fetched-At':String(Date.now())}});
  if(cache&&ctx)ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
  return response;
 }catch(err){return json({error:err?.name==='TimeoutError'?'RugCheck timed out.':'Could not reach RugCheck.'},err?.name==='TimeoutError'?504:502);}
}

// Only public DexScreener observations are shared. Keep the original retrieval
// time when returning a cached sample, including after a provider failure.
const MARKET_FRESH = 30_000, MARKET_MAX_AGE = 600_000;
const marketRequests = new Map();
const recentMarkets = new Map();
let marketRetryAt = 0, marketFailures = 0;
const marketURL = 'https://api.dexscreener.com/token-pairs/v1/solana/';

async function cachedJSON(cache, key) {
  try { return await (await cache?.match(key))?.json(); }
  catch { return null; }
}

function storeJSON(cache, ctx, key, data, seconds) {
  if (!cache || !ctx) return;
  const write = async () => cache.put(key, cacheResponse(data, seconds));
  ctx.waitUntil(write().catch(() => {}));
}

async function requestMarket(mint, cache, ctx, cooldownKey, key) {
  try {
    const r = await fetch(marketURL + mint, {
      headers: { Accept: 'application/json' }, redirect: 'manual', signal: AbortSignal.timeout(12000)
    });
    if (r.status === 429) {
      const now = Date.now();
      const delay = retryDelaySeconds(r.headers.get('Retry-After'), now, ++marketFailures);
      marketRetryAt = Math.max(marketRetryAt, now + delay * 1000);
      const body = { retryAt: marketRetryAt, upstreamStatus: 429 };
      storeJSON(cache, ctx, cooldownKey, body, Math.ceil((marketRetryAt - now) / 1000));
      return { status: 429, body };
    }
    if (!r.ok) return { status: 502, body: { upstreamStatus: r.status } };
    const raw = await r.json();
    if (!Array.isArray(raw)) throw Error('Invalid market response');
    // Reject unrelated data instead of putting it into another mint's cache.
    const pairs = raw.filter(p => p?.chainId === 'solana' && typeof p.pairAddress === 'string'
      && validAddress(p.pairAddress) && (p.baseToken?.address === mint || p.quoteToken?.address === mint));
    if (raw.length && !pairs.length) throw Error('Mismatched market response');
    const fetchedAt = Date.now();
    if (marketRetryAt <= fetchedAt) marketFailures = 0;
    const body = { mint, pairs, fetchedAt };
    if (recentMarkets.size >= 32) recentMarkets.delete(recentMarkets.keys().next().value);
    recentMarkets.set(mint, body);
    storeJSON(cache, ctx, key, body, MARKET_MAX_AGE / 1000);
    return { status: 200, body };
  } catch (e) {
    return { status: e?.name === 'TimeoutError' ? 504 : 502, body: {} };
  }
}

async function market(url, ctx) {
  const mint = url.searchParams.get('address') || '';
  if (!validAddress(mint) || [...url.searchParams].length !== 1) return json({error:'Invalid Solana token address.'},400);
  const cache = globalThis.caches?.default;
  const key = new Request(url.origin + '/api/market?address=' + mint);
  const cooldownKey = new Request(url.origin + '/api/market?internal=cooldown');
  const local = recentMarkets.get(mint);
  const valid = v => v?.mint === mint && Array.isArray(v.pairs) && Number.isFinite(v.fetchedAt)
    && v.fetchedAt <= Date.now() && Date.now() - v.fetchedAt <= MARKET_MAX_AGE;
  const fresh = v => valid(v) && Date.now() - v.fetchedAt < MARKET_FRESH;
  if (fresh(local)) return json(local, 200);
  const [previous, marker] = await Promise.all([cachedJSON(cache, key), cachedJSON(cache, cooldownKey)]);
  const latest = recentMarkets.get(mint);
  const last = valid(previous) && (!valid(latest) || previous.fetchedAt > latest.fetchedAt) ? previous : latest;
  if (fresh(last)) return json(last, 200);
  if (Number.isFinite(marker?.retryAt)) marketRetryAt = Math.max(marketRetryAt, marker.retryAt);
  let result;
  if (marketRetryAt > Date.now()) {
    result = {status:429,body:{upstreamStatus:429,retryAt:marketRetryAt}};
  } else {
    let pending = marketRequests.get(mint);
    if (!pending) {
      pending = requestMarket(mint, cache, ctx, cooldownKey, key).finally(() => marketRequests.delete(mint));
      marketRequests.set(mint, pending);
    }
    result = await pending;
  }
  if (result.status === 200) return json(result.body, 200);
  const fallback = valid(last) && last.pairs.length > 0;
  const data = { ...result.body, error: result.status === 429 ? 'DexScreener rate limit reached.' : 'Market data unavailable.' };
  const response = fallback ? json({...last, ...data, stale:true}, 200) : json(data, result.status);
  if (result.status === 429) response.headers.set('Retry-After', String(Math.max(1, Math.ceil((data.retryAt - Date.now()) / 1000))));
  return response;
}

export default {
  async fetch(request, _env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/market' && url.pathname !== '/api/rugcheck' && url.pathname !== '/api/new-pools' && url.pathname !== '/api/pool-trades') return new Response('Not found', { status: 404 });
    if (request.method !== 'GET') return json({ error: 'Only GET is allowed.' }, 405);
    if (url.pathname === '/api/market') return market(url,ctx);
    if (url.pathname === '/api/pool-trades') return poolTrades(request,url,_env,ctx);
    if (url.pathname === '/api/new-pools') return discovery(request,ctx);

    const address = url.searchParams.get('address') || '';
    const type = url.searchParams.get('type') || '';
    // Only these two inputs are read. The destination is always RugCheck.
    if (!validAddress(address)) return json({ error: 'Invalid Solana token address.' }, 400);
    if (!Object.hasOwn(PATHS, type)) return json({ error: 'type must be summary or report.' }, 400);

    return rugcheck(url,address,type,ctx);
  },
};

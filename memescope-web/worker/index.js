// Website Worker: serves /api/rugcheck. All other requests are the static site.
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
    });
  }
  if (raw.data.length && found.size === 0) throw new Error('No valid Solana pool records.');
  return [...found.values()].sort((a,b) => (b.createdAt ?? -1)-(a.createdAt ?? -1)).slice(0,20);
}

let discoveryMemo;
let discoveryInFlight;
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
      if (!upstream.ok) result = {status:upstream.status===429?429:502,body:{error:upstream.status===429?'GeckoTerminal rate limit reached. Try again in a minute.':'GeckoTerminal request failed.',upstreamStatus:upstream.status}};
      else {
        let payload;
        try { payload = await upstream.json(); } catch { result={status:502,body:{error:'GeckoTerminal returned non-JSON data.'}}; }
        if (!result) {
          try { const pools = parseNewPools(payload); result = {status:200,body:{source:'GeckoTerminal',fetchedAt:new Date().toISOString(),pools}}; }
          catch { result={status:502,body:{error:'GeckoTerminal returned no usable Solana pool records.'}}; }
        }
      }
    } catch (err) {
      result = {status:err?.name==='TimeoutError'?504:502,body:{error:err?.name==='TimeoutError'?'GeckoTerminal timed out.':'Could not reach GeckoTerminal.'}};
    }
    discoveryMemo = {...result,until:Date.now()+60000};
    return discoveryMemo;
  })().finally(()=>{discoveryInFlight=undefined;});
  return discoveryInFlight;
}
async function discovery(request,ctx) {
  const url = new URL(request.url);
  if (url.search) return json({error:'Unexpected query parameters.'},400);
  const key = new Request(url.origin+'/api/new-pools');
  const cache = globalThis.caches?.default;
  const stored = await cache?.match(key).catch(()=>undefined);
  if (stored) return stored;
  const result = await loadDiscovery();
  if (result.status!==200) return json(result.body,result.status);
  const response = new Response(JSON.stringify(result.body),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public,max-age=60'}});
  if (cache && ctx) ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
  return response;
}

export default {
  async fetch(request, _env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/rugcheck' && url.pathname !== '/api/new-pools') return new Response('Not found', { status: 404 });
    if (request.method !== 'GET') return json({ error: 'Only GET is allowed.' }, 405);
    if (url.pathname === '/api/new-pools') return discovery(request,ctx);

    const address = url.searchParams.get('address') || '';
    const type = url.searchParams.get('type') || '';
    // Only these two inputs are read. The destination is always RugCheck.
    if (!validAddress(address)) return json({ error: 'Invalid Solana token address.' }, 400);
    if (!Object.hasOwn(PATHS, type)) return json({ error: 'type must be summary or report.' }, 400);

    try {
      const upstream = await fetch(RUGCHECK + address + PATHS[type], {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!upstream.ok) {
        return json({ error: 'RugCheck request failed.', upstreamStatus: upstream.status }, upstream.status === 429 ? 429 : 502);
      }
      const contentType = upstream.headers.get('content-type') || '';
      if (!/^application\/(?:json|[^;]+\+json)(?:;|$)/i.test(contentType.trim())) {
        return json({ error: 'RugCheck returned a non-JSON response.' }, 502);
      }
      // The body is passed through unread, which keeps CPU use low on large reports.
      return new Response(upstream.body, {
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, max-age=60' },
      });
    } catch (err) {
      return json({ error: err.name === 'TimeoutError' ? 'RugCheck timed out.' : 'Could not reach RugCheck.' }, err.name === 'TimeoutError' ? 504 : 502);
    }
  },
};

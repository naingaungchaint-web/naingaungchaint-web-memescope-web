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

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/rugcheck') return new Response('Not found', { status: 404 });
    if (request.method !== 'GET') return json({ error: 'Only GET is allowed.' }, 405);

    const address = url.searchParams.get('address') || '';
    const type = url.searchParams.get('type') || '';
    // Only these two inputs are read. The destination is always RugCheck.
    if (!validAddress(address)) return json({ error: 'Invalid Solana token address.' }, 400);
    if (!Object.hasOwn(PATHS, type)) return json({ error: 'type must be summary or report.' }, 400);

    try {
      const upstream = await fetch(RUGCHECK + address + PATHS[type], {
        headers: { Accept: 'application/json' },
        redirect: 'error',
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

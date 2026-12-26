export const API = 'https://memescope-api.8484984aungzayyatue.workers.dev/';
const TIMEOUT_MS = 15000;

type Frames = { m5?: number; h1?: number; h6?: number; h24?: number };

export interface Pair {
  chainId: string;
  dexId?: string;
  labels?: string[];
  pairAddress: string;
  baseToken: { address: string; name?: string; symbol?: string };
  quoteToken?: { symbol?: string };
  priceUsd?: string;
  marketCap?: number;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: Frames;
  priceChange?: Frames;
  txns?: Partial<Record<keyof Frames, { buys?: number; sells?: number }>>;
}

export const num = (v: unknown): number | null =>
  v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);

export function isSolanaAddress(s: string): boolean {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n = BigInt(0);
  for (const c of s) n = n * BigInt(58) + BigInt(alphabet.indexOf(c));
  let bytes = s.match(/^1*/)![0].length;
  while (n > BigInt(0)) {
    n >>= BigInt(8);
    bytes++;
  }
  return bytes === 32;
}

/** Keeps only pairs where the token is the base token, highest USD liquidity first. */
export function selectPairs(data: unknown[], token: string) {
  const all = (data as Pair[]).filter((p) => p && p.chainId === 'solana' && p.pairAddress);
  const pairs = all.filter((p) => p.baseToken?.address === token);
  const liq = (p: Pair) => num(p.liquidity?.usd) ?? -1;
  pairs.sort((a, b) => liq(b) - liq(a));
  return { pairs, excluded: all.length - pairs.length };
}

export const requestUrl = (token: string) => API + '?address=' + encodeURIComponent(token);

class HttpError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function getPairs(token: string): Promise<unknown[]> {
  let timer: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('The request timed out.')), TIMEOUT_MS);
  });
  const request = (async () => {
    const res = await fetch(requestUrl(token), { method: 'GET', mode: 'cors' });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const detail =
        (typeof body?.error === 'string' ? ' ' + body.error : '') +
        (body?.upstreamStatus ? ` (DexScreener HTTP ${body.upstreamStatus})` : '');
      throw new HttpError(
        res.status === 429
          ? 'Rate limit reached (HTTP 429). Wait a minute and refresh.'
          : `Your Worker returned HTTP ${res.status}.${detail}`,
        res.status,
      );
    }
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error('The Worker returned an unexpected response.');
    return data;
  })();
  try {
    return await Promise.race([request, timeout]);
  } finally {
    window.clearTimeout(timer);
  }
}

export function errorText(e: unknown): string {
  if (e instanceof TypeError) return 'Could not load data from your Worker. See the details below.';
  if (e instanceof SyntaxError) return 'The Worker sent a response that is not valid JSON.';
  return e instanceof Error ? e.message : String(e);
}

let cspBlocked: string | null = null;
document.addEventListener('securitypolicyviolation', (e) => {
  if (String(e.blockedURI).startsWith(new URL(API).origin)) cspBlocked = e.effectiveDirective;
});

export async function diagnose(url: string, e: unknown): Promise<[string, string][]> {
  const err = e as Error & { status?: number };
  await new Promise((r) => setTimeout(r, 100));
  let cause: string;
  if (err.status) cause = 'The Worker answered with an error. This is not a CORS or sandbox block.';
  else if (cspBlocked) cause = `Blocked by this page's security policy (${cspBlocked}).`;
  else if (err.message === 'The request timed out.') cause = 'No answer within 15 seconds.';
  else if (e instanceof SyntaxError) cause = 'The response was not valid JSON.';
  else {
    // A no-cors request hides the response but shows whether the server can be reached.
    let reached = false;
    try {
      const r = await Promise.race([
        fetch(url, { method: 'GET', mode: 'no-cors' }),
        new Promise<never>((_, no) => setTimeout(no, 8000)),
      ]);
      reached = r.type === 'opaque';
    } catch {
      reached = false;
    }
    cause = reached
      ? 'The server is reachable but the page could not read the reply. A missing or wrong CORS header on the Worker is the most likely reason.'
      : 'Not identified. It could be the network, DNS or a browser extension. There is no evidence that it is CORS.';
  }
  const framed = window.self !== window.top ? ', inside a frame' : '';
  return [
    ['Request URL', url],
    ['Request status', err.status ? 'Response received, but it was an error' : 'Failed before the page received a readable response'],
    ['HTTP status', err.status ? String(err.status) : 'Not available'],
    ['Error name', err.name || 'N/A'],
    ['Error message', err.message || String(e)],
    ['Likely cause', cause],
    ['Page opened as', `${location.protocol}//${location.host}${framed}`],
  ];
}

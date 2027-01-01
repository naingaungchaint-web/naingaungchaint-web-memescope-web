export const API = '/api/market';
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
  info?: { socials?: {type?: string; url?: string}[] };
  marketCap?: number;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: Frames;
  priceChange?: Frames;
  txns?: Partial<Record<keyof Frames, { buys?: number; sells?: number }>>;
}

export function num(v: unknown): number | null {
  if (typeof v !== 'number' && (typeof v !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()))) return null;
  return Number.isFinite(Number(v)) ? Number(v) : null;
}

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
  const available = new Map<string, Pair>();
  for (const value of data) {
    const p = value as Pair;
    if (p?.chainId !== 'solana' || typeof p.pairAddress !== 'string' || !isSolanaAddress(p.pairAddress)) continue;
    if (typeof p.baseToken?.address !== 'string' || !isSolanaAddress(p.baseToken.address)) continue;
    if ([p.dexId, p.baseToken.name, p.baseToken.symbol, p.quoteToken?.symbol].some(x => x != null && typeof x !== 'string')) continue;
    if (p.labels != null && (!Array.isArray(p.labels) || p.labels.some(label => typeof label !== 'string'))) continue;
    if (!available.has(p.pairAddress)) available.set(p.pairAddress,p);
  }
  const all = [...available.values()];
  const pairs = all.filter(p => p.baseToken.address === token);
  const liq = (p: Pair) => num(p.liquidity?.usd) ?? -1;
  pairs.sort((a, b) => liq(b) - liq(a));
  return { pairs, excluded: all.length - pairs.length };
}

export const requestUrl = (token: string) => API + '?address=' + encodeURIComponent(token);

export class MarketError extends Error {
  constructor(message: string, readonly status = 0, readonly retryAt = 0) {
    super(message);
  }
}

export function retryDeadline(res: Response, body: unknown, now = Date.now()) {
  const header = res.headers.get('Retry-After')?.trim() ?? '';
  const time = /^\d+$/.test(header) ? now + Number(header) * 1000 : Date.parse(header);
  const valid = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x > now && x <= 8.64e15;
  return Math.max(valid(time) ? time : 0, valid(body) ? body : 0) || now + 60_000;
}

export async function getPairs(token: string, signal: AbortSignal) {
  const res = await fetch(requestUrl(token), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    cache: 'no-store'
  });
  const data = await res.json().catch(() => null);
  const limited = res.status === 429 || data?.upstreamStatus === 429;
  const retryAt = limited ? retryDeadline(res, data?.retryAt) : 0;
  const message = limited ? 'DexScreener rate limit reached.' : 'Market data unavailable.';
  if (!res.ok) throw new MarketError(message, res.status, retryAt);
  const now = Date.now();
  if (data?.mint !== token || !Array.isArray(data.pairs) || !Number.isSafeInteger(data.fetchedAt)
      || data.fetchedAt > now + 5000 || now - data.fetchedAt > 600_000) {
    throw new MarketError(message, res.status, retryAt);
  }
  const result = selectPairs(data.pairs, token);
  if (!result.pairs.length) {
    throw new MarketError(limited ? message : 'No Solana pairs found with this token as the base token. Check the address, or the token may not be trading yet.',res.status,retryAt);
  }
  return { ...result, updated: new Date(Math.min(data.fetchedAt, now)), retryAt,
    stale: data.stale === true || limited || now - data.fetchedAt > 90_000 };
}

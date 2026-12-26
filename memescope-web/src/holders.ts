import { num } from './api';

const PUMP_PROGRAM = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** Rule-of-thumb limits for wallets other than known pools. Not an official rating. */
export const THRESHOLDS = { highTop10: 30, highSingle: 10, moderateTop10: 15, moderateSingle: 5 };

export interface Holder { wallet: string; pct: number | null; insider: boolean; label: string; isPool: boolean }
export interface Holding { address: string | null; pct: number | null; note: string }
export interface HolderInfo {
  total: number | null;
  top: Holder[] | null;
  includingPools: number | null;
  excludingPools: number | null;
  largestWallet: number | null;
  dominance: 'High' | 'Moderate' | 'Lower' | null;
  insiderCount: number | null;
  creator: Holding;
  curve: Holding;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

// ---- Pump.fun bonding curve address, derived from the mint -------------------
const P = 2n ** 255n - 19n;
const mod = (a: bigint) => ((a % P) + P) % P;
function power(base: bigint, exp: bigint): bigint {
  let result = 1n;
  for (let b = mod(base); exp > 0n; exp >>= 1n, b = mod(b * b)) if (exp & 1n) result = mod(result * b);
  return result;
}
const D = mod(-121665n * power(121666n, P - 2n));

function onCurve(bytes: Uint8Array): boolean {
  let y = 0n;
  for (let i = 31; i >= 0; i--) y = (y << 8n) | BigInt(bytes[i]);
  y &= (1n << 255n) - 1n;
  if (y >= P) return false;
  const x2 = mod((y * y - 1n) * power(D * y * y + 1n, P - 2n));
  return x2 === 0n || power(x2, (P - 1n) / 2n) === 1n;
}

function decode(address: string): number[] {
  let n = 0n;
  for (const c of address) n = n * 58n + BigInt(ALPHABET.indexOf(c));
  const out: number[] = [];
  for (let i = 0; i < 32; i++, n >>= 8n) out.unshift(Number(n & 255n));
  return out;
}

function encode(bytes: Uint8Array): string {
  let n = 0n;
  for (const b of bytes) n = (n << 8n) | BigInt(b);
  let out = '';
  for (; n > 0n; n /= 58n) out = ALPHABET[Number(n % 58n)] + out;
  for (let i = 0; i < bytes.length && bytes[i] === 0; i++) out = '1' + out;
  return out;
}

export async function bondingCurveAddress(mint: string): Promise<string | null> {
  const text = new TextEncoder();
  for (let bump = 255; bump >= 0; bump--) {
    const input = new Uint8Array([
      ...text.encode('bonding-curve'), ...decode(mint), bump,
      ...decode(PUMP_PROGRAM), ...text.encode('ProgramDerivedAddress'),
    ]);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', input));
    if (!onCurve(hash)) return encode(hash);
  }
  return null;
}

// ---- RugCheck report ---------------------------------------------------------
export function parseHolders(report: Obj, curveAddress: string | null): HolderInfo {
  const known = obj(report.knownAccounts);
  const info = (a: string) => obj(known?.[a]);
  const markets = Array.isArray(report.markets) ? report.markets.map((m) => obj(m) ?? {}) : null;
  const poolAccounts = new Set(
    (markets ?? []).flatMap((m) => [str(m.pubkey), str(m.liquidityA), str(m.liquidityB)]).filter(Boolean),
  );
  const isPool = (a: string) => poolAccounts.has(a) || info(a)?.type === 'AMM' || (!!curveAddress && a === curveAddress);

  // Group token accounts by owner wallet. An entry without an owner makes the list unreliable.
  const raw = Array.isArray(report.topHolders) ? report.topHolders.map((h) => obj(h) ?? {}) : null;
  let top: Holder[] | null = null;
  if (raw && raw.every((h) => str(h.owner))) {
    const byOwner = new Map<string, Holder>();
    for (const h of raw) {
      const wallet = str(h.owner);
      const pct = num(h.pct);
      const seen = byOwner.get(wallet);
      const pool = isPool(wallet) || isPool(str(h.address));
      if (seen) {
        seen.pct = seen.pct === null || pct === null ? null : seen.pct + pct;
        seen.insider ||= h.insider === true;
        seen.isPool ||= pool;
      } else {
        byOwner.set(wallet, {
          wallet, pct, insider: h.insider === true, isPool: pool,
          label: str(info(wallet)?.name) || str(info(str(h.address))?.name),
        });
      }
    }
    top = [...byOwner.values()];
    // With a percentage missing, the ranking is unknown: keep RugCheck's order and report no totals.
    if (top.every((h) => h.pct !== null)) top.sort((a, b) => b.pct! - a.pct!);
  }
  const ranked = !!top?.every((h) => h.pct !== null);

  const totalRaw = num(report.totalHolders);
  const total = totalRaw === null || (totalRaw === 0 && !!top?.length) ? null : totalRaw;

  /** A top-10 sum, or null when the list is too short or a percentage is missing. */
  const top10 = (list: Holder[] | null): number | null => {
    if (!list?.length || !ranked) return null;
    const complete = total !== null && total <= (raw?.length ?? 0);
    if (list.length < 10 && !complete) return null;
    const ten = list.slice(0, 10);
    return ten.reduce((sum, h) => sum + h.pct!, 0);
  };
  const wallets = top && (known || markets) ? top.filter((h) => !h.isPool) : null;
  const excludingPools = top10(wallets);
  const largestWallet = excludingPools === null ? null : wallets![0].pct;

  let dominance: HolderInfo['dominance'] = null;
  if (excludingPools !== null && largestWallet !== null) {
    const t = THRESHOLDS;
    dominance = excludingPools >= t.highTop10 || largestWallet >= t.highSingle ? 'High'
      : excludingPools >= t.moderateTop10 || largestWallet >= t.moderateSingle ? 'Moderate' : 'Lower';
  }

  // Creator: shown only when RugCheck also labels that account as the creator.
  const creatorAddress = str(report.creator) || null;
  const token = obj(report.token);
  const supply = num(token?.supply);
  const balance = num(report.creatorBalance);
  const creator: Holding = { address: creatorAddress, pct: null, note: 'Not verified' };
  if (creatorAddress && info(creatorAddress)?.type === 'CREATOR' && balance !== null && supply) {
    const listed = top?.find((h) => h.wallet === creatorAddress);
    if (balance === 0 && listed?.pct) creator.note = 'RugCheck data conflicts';
    else {
      creator.pct = (balance / supply) * 100;
      creator.note = 'As reported by RugCheck';
    }
  }

  // Bonding curve: the derived address must also appear in RugCheck's data.
  const curve: Holding = { address: null, pct: null, note: 'Not verified' };
  const listedCurve = top?.find((h) => h.wallet === curveAddress);
  if (curveAddress && (listedCurve || info(curveAddress))) {
    curve.address = curveAddress;
    curve.pct = listedCurve?.pct ?? null;
    const smallest = raw?.length ? num(raw[raw.length - 1].pct) : null;
    curve.note = listedCurve ? 'Address derived from the mint'
      : smallest === null ? 'Balance not reported'
      : `Balance not reported. Not among the listed top accounts (smallest is ${smallest.toFixed(2)}%)`;
  }

  return {
    total, top: top?.slice(0, 10) ?? null, includingPools: top10(top), excludingPools, largestWallet, dominance,
    insiderCount: num(report.graphInsidersDetected), creator, curve,
  };
}

const PUMP_PROGRAM = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** Rule-of-thumb limits for wallets other than known pools. Not an official rating. */
export const THRESHOLDS = { highTop10: 30, highSingle: 10, moderateTop10: 15, moderateSingle: 5 };

/** Individual reported non-pool shares use the same heuristic bands as dominance. */
export function holderShareBand(value: number | null, metric: 'top10' | 'single'): 'High' | 'Moderate' | 'Lower' | 'Unknown' {
  if (value === null || !Number.isFinite(value) || value < 0 || value > 100) return 'Unknown';
  const high = metric === 'top10' ? THRESHOLDS.highTop10 : THRESHOLDS.highSingle;
  const moderate = metric === 'top10' ? THRESHOLDS.moderateTop10 : THRESHOLDS.moderateSingle;
  return value >= high ? 'High' : value >= moderate ? 'Moderate' : 'Lower';
}


export interface Holder { wallet: string; pct: number | null; insider: boolean; label: string; isPool: boolean }
export interface Holding { address: string | null; pct: number | null; note: string }
export interface HolderInfo {
  total: number | null;
  top: Holder[] | null;
  includingPools: number | null;
  excludingPools: number | null;
  top20IncludingPools: number | null;
  top20ExcludingPools: number | null;
  dataIssues: string[];
  largestWallet: number | null;
  dominance: 'High' | 'Moderate' | 'Lower' | null;
  insiderCount: number | null;
  creator: Holding;
  curve: Holding;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null);
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const numeric = (v: unknown): number | null => {
  if (typeof v !== 'number' && (typeof v !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()))) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const pctValue = (v: unknown): number | null => {
  const n = numeric(v);
  return n !== null && n <= 100 ? n : null;
};
const countValue = (v: unknown): number | null => {
  const n = numeric(v);
  return n !== null && Number.isSafeInteger(n) ? n : null;
};
const BURN_OWNER = '1nc1nerator11111111111111111111111111111111';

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
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint) || encode(new Uint8Array(decode(mint))) !== mint) return null;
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
  const dataIssues: string[] = [];
  const known = obj(report.knownAccounts);
  const info = (a: string) => obj(known?.[a]);
  const markets = Array.isArray(report.markets) ? report.markets.map((m) => obj(m) ?? {}) : null;
  const poolAccounts = new Set(
    (markets ?? []).flatMap((m) => [str(m.pubkey), str(m.liquidityA), str(m.liquidityB)].filter(Boolean)),
  );
  const isPool = (a: string) => poolAccounts.has(a) || info(a)?.type === 'AMM' || (!!curveAddress && a === curveAddress);
  const isBurn = (a: string) => a === BURN_OWNER || info(a)?.type === 'BURN' || info(a)?.type === 'BURN_ADDRESS';

  const raw = Array.isArray(report.topHolders) ? report.topHolders.map((h) => obj(h) ?? {}) : null;
  const byOwner = new Map<string, Holder>();
  const seenAccounts = new Map<string, { owner: string; pct: number | null }>();
  let invalid = false;
  if (!raw) dataIssues.push('RugCheck did not provide a holder list.');
  for (const h of raw ?? []) {
    const wallet = str(h.owner);
    const address = str(h.address);
    const pct = pctValue(h.pct);
    if (!wallet) {
      invalid = true;
      dataIssues.push('A holder account has no owner.');
      continue;
    }
    if (pct === null) {
      invalid = true;
      dataIssues.push('A holder share is missing or outside 0–100%.');
    }
    if (address) {
      const previous = seenAccounts.get(address);
      if (previous) {
        if (previous.owner !== wallet || previous.pct !== pct) {
          invalid = true;
          dataIssues.push('Conflicting entries for the same token account.');
        } else dataIssues.push('Repeated token account removed.');
        continue;
      }
      seenAccounts.set(address, { owner: wallet, pct });
    } else if (byOwner.has(wallet)) {
      invalid = true;
      dataIssues.push('Repeated owner without a token account address; cannot deduplicate.');
    }
    const prior = byOwner.get(wallet);
    const burned = isBurn(wallet) || isBurn(address);
    const pool = isPool(wallet) || isPool(address) || burned;
    const label = burned ? 'Burn address' : str(info(wallet)?.name) || str(info(address)?.name);
    if (prior) {
      prior.pct = prior.pct === null || pct === null ? null : prior.pct + pct;
      prior.insider ||= h.insider === true;
      prior.isPool ||= pool;
      if (burned) prior.label = label;
    } else byOwner.set(wallet, { wallet, pct, insider: h.insider === true, isPool: pool, label });
  }
  const top = raw ? [...byOwner.values()] : null;
  if (top?.every((h) => h.pct !== null)) top.sort((a, b) => b.pct! - a.pct!);
  else invalid = true;
  if (top?.some((h) => h.pct !== null && h.pct > 100) || (top?.reduce((sum, h) => sum + (h.pct ?? 0), 0) ?? 0) > 100.05) {
    invalid = true;
    dataIssues.push('Reported holder shares exceed total supply.');
  }
  const total = countValue(report.totalHolders);
  if (total !== null && top && total < top.length) {
    invalid = true;
    dataIssues.push('Reported holder count conflicts with the listed wallets.');
  }
  const complete = !!top?.length && total === top.length && raw?.length === top.length;
  const ranked = !invalid && !!top?.length;
  const sumTop = (list: Holder[] | null, n: number): number | null => {
    if (!ranked || !list || (list.length < n && !complete)) return null;
    return list.slice(0, n).reduce((sum, h) => sum + h.pct!, 0);
  };
  const wallets = top && (known || markets) ? top.filter((h) => !h.isPool) : null;
  if (top && !wallets) dataIssues.push('Pool classification unavailable.');
  const includingPools = sumTop(top, 10);
  const excludingPools = sumTop(wallets, 10);
  const top20IncludingPools = sumTop(top, 20);
  const top20ExcludingPools = sumTop(wallets, 20);
  const largestWallet = ranked ? wallets?.[0]?.pct ?? null : null;
  let dominance: HolderInfo['dominance'] = null;
  const t = THRESHOLDS;
  if ((excludingPools !== null && excludingPools >= t.highTop10) || (largestWallet !== null && largestWallet >= t.highSingle)) dominance = 'High';
  else if (excludingPools !== null && largestWallet !== null) {
    dominance = excludingPools >= t.moderateTop10 || largestWallet >= t.moderateSingle ? 'Moderate' : 'Lower';
  }

  const creatorAddress = str(report.creator) || null;
  const token = obj(report.token);
  const supply = numeric(token?.supply);
  const balance = numeric(report.creatorBalance);
  const creator: Holding = { address: creatorAddress, pct: null, note: 'Not verified' };
  if (creatorAddress && info(creatorAddress)?.type === 'CREATOR' && balance !== null && supply && balance <= supply) {
    const listed = top?.find((h) => h.wallet === creatorAddress);
    const computed = balance / supply * 100;
    if (listed?.pct != null && Math.abs(computed - listed.pct) > 0.1) {
      creator.note = 'RugCheck data conflicts';
      dataIssues.push('Creator balance conflicts with listed share.');
    } else {
      creator.pct = computed;
      creator.note = 'As reported by RugCheck; wallet ownership not independently verified';
    }
  }
  const curve: Holding = { address: null, pct: null, note: 'Not verified' };
  const listedCurve = top?.find((h) => h.wallet === curveAddress);
  if (curveAddress && (listedCurve || info(curveAddress))) {
    curve.address = curveAddress;
    curve.pct = ranked ? listedCurve?.pct ?? null : null;
    curve.note = listedCurve ? 'Address derived from the mint' : 'Balance not reported';
  }
  return {
    total: total === 0 && !!top?.length ? null : total,
    top: ranked ? top!.slice(0, 20) : null, includingPools, excludingPools, top20IncludingPools, top20ExcludingPools,
    largestWallet, dominance, dataIssues: [...new Set(dataIssues)],
    insiderCount: countValue(report.graphInsidersDetected), creator, curve,
  };
}

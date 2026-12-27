const PUMP_PROGRAM = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** Rule-of-thumb limits for wallets other than known pools. Not an official rating. */
export const THRESHOLDS = { highTop10: 30, highSingle: 10, moderateTop10: 15, moderateSingle: 5 };

export interface Holder { wallet: string; pct: number | null; insider: boolean; label: string; isPool: boolean; excluded: string[]; eligiblePct: number | null }
export interface Holding { address: string | null; pct: number | null; note: string }
export interface HolderInfo {
  total: number | null;
  top: Holder[] | null;
  includingPools: number | null;
  excludingPools: number | null;
  top20IncludingPools: number | null;
  top20ExcludingPools: number | null;
  dataIssues: string[];
  basis: 'raw' | 'reported' | null;
  accountCount: number;
  ownerCount: number;
  eligibleCount: number | null;
  coverage: number | null;
  largestAddress: string | null;
  networks: { count: number; largestActive: number | null } | null;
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

function validAddress(value: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value) && encode(new Uint8Array(decode(value))) === value;
}

export async function bondingCurveAddress(mint: string): Promise<string | null> {
  if (!validAddress(mint)) return null;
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
const SYSTEM = '11111111111111111111111111111111';

// Never coerce booleans, floats or an already rounded JSON number into an SPL balance.
function units(v: unknown): bigint | null {
  if (typeof v === 'number') return Number.isSafeInteger(v) && v >= 0 ? BigInt(v) : null;
  if (typeof v !== 'string' || !/^\d{1,20}$/.test(v)) return null;
  const n = BigInt(v);
  return n < 2n ** 64n ? n : null;
}

function readNetworks(raw: unknown): HolderInfo['networks'] {
  if (!Array.isArray(raw)) return null;
  const ids = new Set<string>();
  let largestActive: number | null = null;
  for (const item of raw) {
    const network = obj(item);
    const id = str(network?.id);
    const active = countValue(network?.activeAccounts);
    const size = countValue(network?.size);
    if (!id || ids.has(id) || active === null || size === null || active > size) return null;
    ids.add(id);
    largestActive = Math.max(largestActive ?? 0, active);
  }
  return { count: ids.size, largestActive };
}

type Account = { wallet: string; amount: bigint; insider: boolean; excluded: string; label: string };
type Owner = { wallet: string; amount: bigint; eligible: bigint; insider: boolean; excluded: Set<string>; label: string };
const byAmount = (a: bigint, b: bigint) => a > b ? -1 : a < b ? 1 : 0;

function rank(owners: Owner[], n: number, filtered: boolean, complete: boolean) {
  if (!owners.length || (owners.length < n && !complete)) return null;
  return owners.slice(0, n).reduce((sum, o) => sum + (filtered ? o.eligible : o.amount), 0n);
}

// Compare exact units before display rounding. Keep the dashboard's existing heuristics.
function dominance(top: bigint | null, largest: bigint | null, supply: bigint): HolderInfo['dominance'] {
  if (largest === null) return null;
  if (largest * 100n >= BigInt(THRESHOLDS.highSingle) * supply) return 'High';
  if (top === null) return null;
  if (top * 100n >= BigInt(THRESHOLDS.highTop10) * supply) return 'High';
  if (top * 100n >= BigInt(THRESHOLDS.moderateTop10) * supply ||
      largest * 100n >= BigInt(THRESHOLDS.moderateSingle) * supply) return 'Moderate';
  return 'Lower';
}

export function parseHolders(report: Obj, curveAddress: string | null): HolderInfo {
  const token = obj(report.token);
  const raw = report.topHolders;
  const hasAmounts = Array.isArray(raw) && raw.some(row => {
    const entry = obj(row);
    return entry && 'amount' in entry;
  });
  const mintSupply = units(token?.supply);
  // Keep the percentage-only format as a labeled fallback. Never mix it with
  // raw amounts or use its rounded shares to establish complete coverage.
  // 12 decimal places keep the entire 0–100 range below MAX_SAFE_INTEGER.
  const percentScale = 1e12;
  const legacy = !hasAmounts && report.mint === undefined;
  const supply = hasAmounts ? mintSupply : BigInt(100 * percentScale);
  const address = (v: unknown) => {
    const id = str(v);
    if (!id || (!legacy && !validAddress(id))) return null;
    return id;
  };
  const known = obj(report.knownAccounts);
  const info = (a: string) => obj(known?.[a]);
  const markets = new Set<string>();
  if (Array.isArray(report.markets)) {
    for (const entry of report.markets) {
      const market = obj(entry);
      for (const key of ['pubkey', 'liquidityA', 'liquidityB']) {
        const id = address(market?.[key]);
        if (id) markets.add(id);
      }
    }
  }
  const curveId = address(curveAddress);
  const creatorId = address(report.creator);
  const creator: Holding = { address: creatorId, pct: null, note: 'Creator role or balance unverified.' };
  const curve: Holding = { address: null, pct: null, note: 'No matching Pump.fun account reported.' };
  const dataIssues: string[] = [];
  const result: HolderInfo = {
    total: countValue(report.totalHolders), top: null, accountCount: 0, ownerCount: 0,
    eligibleCount: null, coverage: null, includingPools: null, top20IncludingPools: null,
    excludingPools: null, top20ExcludingPools: null, largestWallet: null, largestAddress: null,
    dominance: null, insiderCount: countValue(report.graphInsidersDetected),
    networks: readNetworks(report.insiderNetworks), creator, curve, dataIssues, basis: null,
  };
  function unavailable(note: string) {
    dataIssues.push(note);
    return result;
  }
  if (!Array.isArray(raw)) return unavailable('RugCheck did not supply a holder list.');
  if (!raw.length) {
    result.top = [];
    return unavailable('RugCheck returned an empty list. Concentration is unknown.');
  }
  if (!legacy && !validAddress(str(report.mint))) return unavailable('Invalid or missing report mint.');
  if (!supply || (token && 'supply' in token && !mintSupply)) {
    return unavailable('Missing, invalid or imprecise mint supply. Exact balances are required to calculate shares.');
  }
  const pct = (amount: bigint | null) => {
    if (amount === null) return null;
    if (amount === supply) return 100;
    // Converting u64 to Number can round nearly complete coverage up to 100%.
    return Math.min(100 - 100 * Number.EPSILON, Number(amount * 100n) / Number(supply));
  };

  // Match explicit identities, never substrings of a display name. An incinerator
  // transfer does not prove SPL supply was burned. Leave the denominator intact.
  function exclusion(id: string): string {
    const type = info(id)?.type;
    if (id === curveId || type === 'BONDING_CURVE') return 'Bonding curve';
    if (id === BURN_OWNER || type === 'BURN' || type === 'BURN_ADDRESS') return 'Burn address';
    if (id === SYSTEM) return 'System program';
    if (markets.has(id) || type === 'AMM') return 'Pool';
    if (type === 'LOCKER') return 'Locker';
    return '';
  }

  const accounts = new Map<string, Account>();
  let observed = 0n;
  let mismatch = false;
  for (const entry of raw) {
    const h = obj(entry);
    const id = address(h?.address);
    const wallet = address(h?.owner);
    const reported = pctValue(h?.pct);
    const amount = hasAmounts ? units(h?.amount)
      : reported === null ? null : BigInt(Math.round(reported * percentScale));
    if (hasAmounts && amount === null) return unavailable('A raw balance is missing, invalid or imprecise. Rankings withheld.');
    if (!h || !id || !wallet || amount === null || (h.mint !== undefined && h.mint !== report.mint)) {
      return unavailable('A token account has an invalid address, owner, mint or balance. Rankings withheld.');
    }
    if (h.decimals !== undefined && token?.decimals !== undefined &&
        (countValue(h.decimals) === null || h.decimals !== token.decimals || Number(h.decimals) > 255)) {
      return unavailable('Token account decimals conflict with the mint. Rankings withheld.');
    }
    // Allow 0.005 percentage points for providers that round to two decimals.
    if (hasAmounts && h.pct != null && (reported === null || Math.abs(reported - pct(amount)!) > 0.005)) {
      mismatch = true;
    }
    if (amount > supply) return unavailable('A token account exceeds the mint supply. Rankings withheld.');
    const seen = accounts.get(id);
    if (seen) {
      if (seen.wallet !== wallet || seen.amount !== amount) {
        return unavailable('RugCheck returned conflicting records for one token account. Rankings withheld.');
      }
      seen.insider ||= h.insider === true;
      continue;
    }
    observed += amount;
    if (observed > supply) return unavailable('Reported balances exceed the mint supply. Rankings withheld.');
    accounts.set(id, {
      wallet, amount, insider: h.insider === true,
      excluded: exclusion(wallet) || exclusion(id),
      label: str(info(wallet)?.name) || str(info(id)?.name),
    });
  }
  if (accounts.size < raw.length) dataIssues.push('Repeated token accounts were counted once.');
  if (mismatch) dataIssues.push('Provider percentages differ from raw balances. Shares use raw balances and mint supply.');
  const grouped = new Map<string, Owner>();
  let positiveAccounts = 0;
  for (const a of accounts.values()) {
    if (!a.amount) continue;
    positiveAccounts++;
    const owner = grouped.get(a.wallet) ?? {
      wallet: a.wallet, amount: 0n, eligible: 0n, excluded: new Set<string>(), insider: false, label: a.label,
    };
    owner.amount += a.amount;
    owner.insider ||= a.insider;
    if (a.excluded) owner.excluded.add(a.excluded);
    else owner.eligible += a.amount;
    grouped.set(a.wallet, owner);
  }
  const owners = [...grouped.values()].sort((a, b) => byAmount(a.amount, b.amount));
  result.accountCount = accounts.size;
  result.ownerCount = owners.length;
  if (result.total !== null && result.total < positiveAccounts) {
    result.total = null;
    return unavailable('Reported holder count is below the number of funded accounts in the sample.');
  }
  // Account counts alone cannot prove that all balances were seen.
  result.basis = hasAmounts ? 'raw' : 'reported';
  const complete = hasAmounts && observed === supply;
  if (complete && result.total !== null && result.total > positiveAccounts) {
    result.total = null;
    result.basis = null;
    return unavailable('The reported holder count conflicts with full supply coverage.');
  }
  result.coverage = pct(observed);
  result.includingPools = pct(rank(owners, 10, false, complete));
  result.top20IncludingPools = pct(rank(owners, 20, false, complete));

  const hasPoolData = markets.size > 0 || Object.entries(known ?? {}).some(
    ([id, value]) => address(id) && obj(value)?.type === 'AMM',
  );
  const canFilter = legacy
    ? !!known || Array.isArray(report.markets)
    : hasPoolData && !!curveId;
  result.top = owners.slice(0, 20).map(o => ({
    wallet: o.wallet, isPool: o.excluded.has('Pool'), pct: pct(o.amount), insider: o.insider, excluded: [...o.excluded],
    eligiblePct: canFilter ? pct(o.eligible) : null, label: o.label,
  }));
  if (canFilter) {
    const eligible = owners.filter(o => o.eligible > 0n).sort((a, b) => byAmount(a.eligible, b.eligible));
    result.eligibleCount = eligible.length;
    const first = eligible[0];
    const ten = rank(eligible, 10, true, complete);
    result.excludingPools = pct(ten);
    result.top20ExcludingPools = pct(rank(eligible, 20, true, complete));
    result.largestAddress = first?.wallet ?? null;
    result.largestWallet = pct(first?.eligible ?? null);
    if (hasAmounts) result.dominance = dominance(ten, first?.eligible ?? null, supply);
    if (result.top20ExcludingPools === null) {
      dataIssues.push(eligible.length
        ? 'Filtered ' + (eligible.length < 10 ? 'top 10 and top 20 need' : 'top 20 needs') +
          ' more data. Only ' + eligible.length + ' eligible ' + (eligible.length === 1 ? 'owner was' : 'owners were') + ' listed.'
        : 'No eligible owner was identified in this sample.');
    }
  } else {
    dataIssues.push('Missing pool identifiers or curve derivation. Filtered rankings are unavailable.');
  }

  if (creatorId && info(creatorId)?.type === 'CREATOR' && !exclusion(creatorId)) {
    const balance = units(report.creatorBalance);
    const listed = grouped.get(creatorId)?.amount;
    if (mintSupply && balance !== null) {
      const share = Number(balance * 100n) / Number(mintSupply);
      const conflicts = balance > mintSupply ||
        (listed !== undefined && Math.abs(share - pct(listed)!) > 0.1) ||
        (hasAmounts && (balance < (listed ?? 0n) || balance > (listed ?? 0n) + supply - observed));
      if (conflicts) {
        creator.note = 'RugCheck data conflicts';
        dataIssues.push('Creator balance conflicts with listed share or mint supply.');
      } else {
        creator.pct = share;
        creator.note = 'Reported by RugCheck. Developer ownership is unconfirmed.';
      }
    }
  }
  if (curveId && (grouped.has(curveId) || info(curveId))) {
    curve.address = curveId;
    curve.pct = pct(grouped.get(curveId)?.amount ?? null);
    curve.note = curve.pct === null ? 'Matched address. Balance unavailable.' : 'Listed balance for the derived Pump.fun address.';
  }
  return result;
}

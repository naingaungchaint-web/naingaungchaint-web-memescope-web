import { parseHolders, type HolderInfo } from './holders';

export type Authority = { state: 'revoked' | 'enabled' | 'unknown'; address?: string };
export interface Risk { name: string; level: string; description: string; value: string }
export interface Market { address: string; type: string; liquidityUsd: number | null; lockedPct: number | null; lockedUsd: number | null }
export interface Safety {
  score: number | null;
  rawScore: number | null;
  level: { label: string; tone: 'bad' | 'warn' | 'neutral' };
  rugged: boolean | null;
  mint: Authority;
  freeze: Authority;
  lockedPct: number | null;
  totalLiquidityUsd: number | null;
  risks: Risk[] | null;
  verification: string;
  markets: Market[] | null;
  problems: string[];
  checked: Date;
  holders: HolderInfo | null;
  supply: string | null;
  decimals: number | null;
  metadata: {name: string; symbol: string} | null;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null);
const text = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');
const numeric = (v: unknown, max = Infinity): number | null => {
  if (typeof v !== 'number' && (typeof v !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()))) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};
export function validAddress(s: unknown): s is string {
  if (typeof s !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n = 0n;
  for (const c of s) n = n * 58n + BigInt(alphabet.indexOf(c));
  let bytes = s.match(/^1*/)![0].length;
  while (n > 0n) { n >>= 8n; bytes++; }
  return bytes === 32;
}
function tokenSupply(report: Obj | null): string | null {
  const token = obj(report?.token);
  const raw = token?.supply;
  const decimals = numeric(token?.decimals, 255);
  if (decimals === null || !Number.isInteger(decimals)) return null;
  if (!(typeof raw === 'string' && /^\d{1,80}$/.test(raw)) && !(typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0)) return null;
  const digits = BigInt(raw as string | number).toString().padStart(decimals + 1, '0');
  const whole = decimals ? digits.slice(0, -decimals) : digits;
  const frac = decimals ? digits.slice(-decimals).replace(/0+$/, '') : '';
  return whole + (frac ? '.' + frac : '');
}

/** "revoked" only when RugCheck explicitly returns null. A missing field stays unknown. */
function authority(report: Obj | null, key: 'mintAuthority' | 'freezeAuthority'): Authority {
  const found = [obj(report?.token), report]
    .filter((s): s is Obj => !!s && Object.prototype.hasOwnProperty.call(s, key))
    .map((s) => s[key]);
  const enabled = found.find((v) => validAddress(v) && v !== '11111111111111111111111111111111');
  if (enabled) {
    // Conflicting valid addresses cannot identify a single verified authority.
    if (found.some((v) => validAddress(v) && v !== enabled)) return { state: 'unknown' };
    return { state: 'enabled', address: enabled as string };
  }
  return found.length && found.every((v) => v === null) ? { state: 'revoked' } : { state: 'unknown' };
}

function verification(report: Obj | null): string {
  if (!report || !('verification' in report)) return 'Unknown';
  if (report.verification === null) return 'No verification record';
  const v = obj(report.verification);
  if (!v) return 'Unknown';
  if (v.jup_verified === true) return 'Verified (Jupiter)';
  if (v.jup_verified === false) return 'Has a record, not Jupiter verified';
  return 'Has a verification record, status unknown';
}

function markets(report: Obj | null): Market[] | null {
  if (!Array.isArray(report?.markets)) return null;
  if (report.markets.length && !report.markets.some((m) => validAddress(obj(m)?.pubkey))) return null;
  return report.markets
    .filter((m) => validAddress(obj(m)?.pubkey))
    .map((m) => {
      const market = obj(m) ?? {};
      const lp = obj(market.lp);
      const base = numeric(lp?.baseUSD);
      const quote = numeric(lp?.quoteUSD);
      return {
        address: text(market.pubkey),
        type: text(market.marketType),
        liquidityUsd: base !== null && quote !== null ? numeric(base + quote) : null,
        lockedPct: numeric(lp?.lpLockedPct,100),
        lockedUsd: numeric(lp?.lpLockedUSD),
      };
    })
    .sort((a, b) => (b.liquidityUsd ?? -1) - (a.liquidityUsd ?? -1));
}

export function parseSafety(summary: Obj | null, report: Obj | null, problems: string[], curve: string | null = null): Safety {
  const issues = [...problems];
  const lists = [report?.risks, summary?.risks].filter(Array.isArray) as unknown[][];
  const riskMap = new Map<string, Risk>();
  let malformed = false;
  for (const list of lists) for (const r of list) {
    const risk = obj(r);
    if (!risk || typeof risk.name !== 'string' || !risk.name.trim()) { malformed = true; continue; }
    const level = typeof risk.level === 'string' && risk.level.trim() ? risk.level.trim().toLowerCase() : 'unknown';
    const item = { name: risk.name, level, description: text(risk.description), value: text(risk.value) };
    riskMap.set(JSON.stringify([item.name, item.level, item.value]), item);
  }
  if (malformed) issues.push('Some RugCheck risk entries could not be interpreted.');
  const risks = riskMap.size ? [...riskMap.values()] : lists.length && !malformed ? [] : null;
  const score = numeric(report?.score_normalised,100) ?? numeric(summary?.score_normalised,100);
  const rawScore = numeric(report?.score) ?? numeric(summary?.score);
  const lpLocked = numeric(summary?.lpLockedPct,100);
  if (summary?.lpLockedPct != null && lpLocked === null) issues.push('RugCheck returned an invalid LP lock percentage.');
  if ((report?.score_normalised != null || summary?.score_normalised != null) && score === null) issues.push('RugCheck returned an invalid normalized risk score.');
  const decimals = numeric(obj(report?.token)?.decimals,18);
  const meta = obj(report?.tokenMeta);
  const metadata = meta && (typeof meta.name === 'string' || typeof meta.symbol === 'string') ? {
    name: typeof meta.name === 'string' ? meta.name : '', symbol: typeof meta.symbol === 'string' ? meta.symbol : ''
  } : null;
  const rugged = typeof report?.rugged === 'boolean' ? report.rugged : null;

  // Never a "safe" level: no flags is not proof of safety.
  let level: Safety['level'] = { label: 'Unknown', tone: 'neutral' };
  if (rugged) level = { label: 'Marked as rugged', tone: 'bad' };
  else if (risks?.some((r) => r.level === 'danger' || r.level === 'critical')) level = { label: 'Danger', tone: 'bad' };
  else if (risks?.length) level = { label: 'Warnings', tone: 'warn' };
  else if (risks) level = { label: 'No flags reported', tone: 'neutral' };

  return {
    score, rawScore,
    level,
    rugged,
    mint: authority(report, 'mintAuthority'),
    freeze: authority(report, 'freezeAuthority'),
    lockedPct: lpLocked,
    totalLiquidityUsd: numeric(report?.totalMarketLiquidity),
    risks,
    verification: verification(report),
    markets: markets(report),
    problems: issues,
    supply: tokenSupply(report),
    decimals: Number.isInteger(decimals) ? decimals : null,
    metadata,
    checked: new Date(),
    holders: report ? parseHolders(report, curve) : null,
  };
}


/** Provider retry deadline in seconds; never enable a retry before it expires. */
export function rugCooldownSeconds(retryAt:number|null, now=Date.now()):number {
  return retryAt !== null && Number.isFinite(retryAt) ? Math.max(0, Math.ceil((retryAt-now)/1000)) : 0;
}
export const RUG_LIMIT_MESSAGE='RugCheck rate limit reached.';
export function rugCooldownMessage(lang:string, seconds:number):string {
  if(seconds>0){
    if(lang==='my')return `RugCheck ခဏမရနိုင်ပါ။ ${seconds} စက္ကန့်အကြာ ပြန်စစ်နိုင်ပါမယ်။`;
    if(lang==='th')return `RugCheck ไม่พร้อมใช้งานชั่วคราว ลองอีกครั้งใน ${seconds} วินาที`;
    return `RugCheck is temporarily unavailable. Try again in ${seconds}s.`;
  }
  if(lang==='my')return 'RugCheck ပြန်စစ်နိုင်ပါပြီ။ Check again ကို နှိပ်ပါ။';
  if(lang==='th')return 'ลองตรวจสอบ RugCheck อีกครั้งได้แล้ว';
  return 'RugCheck can be retried now. Check again to update data.';
}

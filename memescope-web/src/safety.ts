import { useEffect, useState } from 'react';
import { num } from './api';
import { bondingCurveAddress, parseHolders, type HolderInfo } from './holders';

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
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null);
const text = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');

/** "revoked" only when RugCheck explicitly returns null. A missing field stays unknown. */
function authority(report: Obj | null, key: 'mintAuthority' | 'freezeAuthority'): Authority {
  const found = [obj(report?.token), report]
    .filter((s): s is Obj => !!s && Object.prototype.hasOwnProperty.call(s, key))
    .map((s) => s[key]);
  const enabled = found.find((v) => typeof v === 'string' && v !== '' && v !== '11111111111111111111111111111111');
  if (enabled) return { state: 'enabled', address: enabled as string };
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
  return report.markets
    .map((m) => {
      const market = obj(m) ?? {};
      const lp = obj(market.lp);
      const base = num(lp?.baseUSD);
      const quote = num(lp?.quoteUSD);
      return {
        address: text(market.pubkey),
        type: text(market.marketType),
        liquidityUsd: base !== null && quote !== null ? base + quote : null,
        lockedPct: num(lp?.lpLockedPct),
        lockedUsd: num(lp?.lpLockedUSD),
      };
    })
    .sort((a, b) => (b.liquidityUsd ?? -1) - (a.liquidityUsd ?? -1));
}

export function parseSafety(summary: Obj | null, report: Obj | null, problems: string[], curve: string | null = null): Safety {
  const main = report ?? summary ?? {};
  const list = Array.isArray(report?.risks) ? report.risks : Array.isArray(summary?.risks) ? summary.risks : null;
  const risks =
    list?.map((r) => {
      const risk = obj(r) ?? {};
      return { name: text(risk.name) || 'Unnamed risk', level: text(risk.level).toLowerCase(), description: text(risk.description), value: text(risk.value) };
    }) ?? null;
  const rugged = typeof report?.rugged === 'boolean' ? report.rugged : null;

  // Never a "safe" level: no flags is not proof of safety.
  let level: Safety['level'] = { label: 'Unknown', tone: 'neutral' };
  if (rugged) level = { label: 'Marked as rugged', tone: 'bad' };
  else if (risks?.some((r) => r.level === 'danger' || r.level === 'critical')) level = { label: 'Danger', tone: 'bad' };
  else if (risks?.length) level = { label: 'Warnings', tone: 'warn' };
  else if (risks) level = { label: 'No flags reported', tone: 'neutral' };

  return {
    score: num(main.score_normalised) ?? num(summary?.score_normalised),
    rawScore: num(main.score) ?? num(summary?.score),
    level,
    rugged,
    mint: authority(report, 'mintAuthority'),
    freeze: authority(report, 'freezeAuthority'),
    lockedPct: num(summary?.lpLockedPct),
    totalLiquidityUsd: num(report?.totalMarketLiquidity),
    risks,
    verification: verification(report),
    markets: markets(report),
    problems,
    checked: new Date(),
    holders: report ? parseHolders(report, curve) : null,
  };
}

// Keep raw SPL integers from JSON source when they exceed Number's exact range.
// Older engines without reviver context leave unsafe numbers for holders.ts to reject.
export function parseRugCheckJson(source: string): Obj | null {
  try {
    return obj(JSON.parse(source, (key: string, value: unknown, context?: { source?: string }) => {
      if ((key === 'amount' || key === 'supply' || key === 'creatorBalance') &&
          typeof value === 'number' && !Number.isSafeInteger(value) && context?.source) return context.source;
      return value;
    }));
  } catch {
    return null;
  }
}

async function get(address: string, type: 'summary' | 'report'): Promise<Obj> {
  let timer: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('The request timed out.')), 15000);
  });
  const request = (async () => {
    const res = await fetch(`/api/rugcheck?type=${type}&address=${encodeURIComponent(address)}`);
    const body = parseRugCheckJson(await res.text());
    if (!res.ok) {
      const status = num(body?.upstreamStatus);
      throw new Error(
        status === 429 ? 'RugCheck rate limit reached. Try again in a minute.'
          : `${text(body?.error) || `HTTP ${res.status}`}${status ? ` (RugCheck HTTP ${status})` : ''}`,
      );
    }
    if (!body || !(('risks' in body) || ('score' in body))) throw new Error('Unexpected response from RugCheck.');
    if ((type === 'report' || body.mint !== undefined) && body.mint !== address) {
      throw new Error('Could not match the RugCheck response to this mint.');
    }
    return body;
  })();
  try {
    return await Promise.race([request, timeout]);
  } finally {
    window.clearTimeout(timer);
  }
}

/** Results are tagged with their request, so one token's data is never shown for another. */
export function useSafety(address: string | null, nonce: number) {
  const key = `${address}:${nonce}`;
  const [result, setResult] = useState<{ key: string; data: Safety | null; error: string }>({ key: '', data: null, error: '' });

  useEffect(() => {
    if (!address) return;
    let live = true;
    void (async () => {
      const [summary, report] = await Promise.allSettled([get(address, 'summary'), get(address, 'report')]);
      if (!live) return;
      const reason = (r: PromiseSettledResult<Obj>) => (r.status === 'rejected' ? (r.reason as Error).message : '');
      if (summary.status === 'rejected' && report.status === 'rejected') {
        setResult({ key, data: null, error: reason(report) });
        return;
      }
      const problems = [
        summary.status === 'rejected' ? `Summary unavailable: ${reason(summary)}` : '',
        report.status === 'rejected' ? `Full report unavailable: ${reason(report)}` : '',
      ].filter(Boolean);
      const value = (r: PromiseSettledResult<Obj>) => (r.status === 'fulfilled' ? r.value : null);
      const curve = await bondingCurveAddress(address).catch(() => null);
      if (!live) return;
      setResult({ key, data: parseSafety(value(summary), value(report), problems, curve), error: '' });
    })();
    return () => { live = false; };
  }, [address, key]);

  const current = result.key === key;
  return { loading: !!address && !current, data: current ? result.data : null, error: current ? result.error : '' };
}

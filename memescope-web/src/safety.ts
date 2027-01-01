import { useEffect, useState } from 'react';
import { bondingCurveAddress } from './holders';
import { parseSafety, rugCooldownSeconds, RUG_LIMIT_MESSAGE, type Safety } from './safetyData';
export { parseSafety } from './safetyData';
export type { Authority, Safety } from './safetyData';
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : null);

type Report = {body:Obj;fetchedAt:number};
let rugRetryAt=0;
const limitMessage=RUG_LIMIT_MESSAGE;
async function get(address: string, type: 'summary' | 'report', parent: AbortSignal, requireTimestamp=false): Promise<Report> {
  if(rugRetryAt>Date.now())throw new Error(limitMessage);
  const controller = new AbortController();
  const abort = () => controller.abort(parent.reason);
  parent.addEventListener('abort', abort, {once: true});
  if (parent.aborted) abort();
  const timer = setTimeout(() => controller.abort(new DOMException('The request timed out.', 'TimeoutError')), 15000);
  try {
    const res = await fetch(`/api/rugcheck?type=${type}&address=${encodeURIComponent(address)}`, { signal: controller.signal });
    const body = obj(await res.json().catch(() => null));
    if (controller.signal.aborted) throw controller.signal.reason;
    if (!res.ok) {
      const status = typeof body?.upstreamStatus === 'number' ? body.upstreamStatus : null;
      if(status===429||res.status===429){const when=typeof body?.retryAt==='number'&&Number.isFinite(body.retryAt)&&body.retryAt>Date.now()?body.retryAt:Date.now()+60000;rugRetryAt=Math.max(rugRetryAt,when);throw Error(limitMessage);}
      throw new Error(`HTTP ${res.status}${status ? ` (RugCheck HTTP ${status})` : ''}`);
    }
    if (!body || !('risks' in body || 'score' in body || 'score_normalised' in body)) throw new Error('Unexpected response from RugCheck.');
    if ('mint' in body && body.mint !== address) throw new Error('RugCheck returned a different or invalid token.');
    const timestamp = Number(res.headers.get('X-MemeScope-Fetched-At'));
    const now = Date.now();
    if(requireTimestamp&&(!Number.isSafeInteger(timestamp)||timestamp<=0||timestamp>now||now-timestamp>300000))throw new Error('Safety report timestamp unavailable or stale.');
    return {body, fetchedAt:Number.isSafeInteger(timestamp) && timestamp>0 ? Math.min(now,timestamp) : now};
  } finally {
    clearTimeout(timer);
    parent.removeEventListener('abort', abort);
  }
}
/** One bounded report for discovery; shares manual scan cooldown. */
export async function discoverSafety(address:string, signal:AbortSignal):Promise<Safety> {
  const report=await get(address,'report',signal,true);
  const curve=await bondingCurveAddress(address).catch(()=>null);
  const safety=parseSafety(null,report.body,[],curve);
  safety.checked=new Date(report.fetchedAt);
  return safety;
}
/** Results are tagged with their request, so one token's data is never shown for another. */
export function useSafety(address: string | null, nonce: number) {
  const key = `${address}:${nonce}`;
  const [result, setResult] = useState<{ key: string; data: Safety | null; error: string }>({ key: '', data: null, error: '' });

  useEffect(() => {
    if (!address) return;
    let live = true;
    const controller = new AbortController();
    void (async () => {
      const [summary, report] = await Promise.allSettled([get(address, 'summary', controller.signal), get(address, 'report', controller.signal)]);
      if (!live) return;
      const reason = (r: PromiseSettledResult<Report>) => (r.status === 'rejected' ? (r.reason as Error).message : '');
      if (summary.status === 'rejected' && report.status === 'rejected') {
        setResult({ key, data: null, error: reason(report) });
        return;
      }
      const problems = [
        summary.status === 'rejected' ? `Summary unavailable: ${reason(summary)}` : '',
        report.status === 'rejected' ? `Full report unavailable: ${reason(report)}` : '',
      ].filter(Boolean);
      const value = (r: PromiseSettledResult<Report>) => (r.status === 'fulfilled' ? r.value.body : null);
      const curve = await bondingCurveAddress(address).catch(() => null);
      if (!live) return;
      const data=parseSafety(value(summary), value(report), problems, curve);
      const times=[summary,report].flatMap(r=>r.status==='fulfilled'?[r.value.fetchedAt]:[]);
      data.checked=new Date(Math.min(...times));
      setResult({ key, data, error: '' });
    })();
    return () => { live = false; controller.abort(); };
  }, [address, key]);

  const retryAt = rugRetryAt || null;
  const [,setCooldownTick] = useState(0);
  useEffect(() => {
    if (!rugCooldownSeconds(retryAt)) return;
    const timer = window.setInterval(() => {
      setCooldownTick(n=>n+1);
      if (!rugCooldownSeconds(retryAt)) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);
  const current = result.key === key;
  return { loading: !!address && !current, data: current ? result.data : null, error: current ? result.error : '', retrySeconds: rugCooldownSeconds(retryAt) };
}

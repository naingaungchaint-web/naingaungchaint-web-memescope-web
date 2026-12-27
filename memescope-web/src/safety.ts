import { useEffect, useState } from 'react';
import { bondingCurveAddress } from './holders';
import { parseSafety, type Safety } from './safetyData';
export { parseSafety } from './safetyData';
export type { Authority, Safety } from './safetyData';
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : null);

async function get(address: string, type: 'summary' | 'report', parent: AbortSignal): Promise<Obj> {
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
      throw new Error(status === 429 || res.status === 429 ? 'RugCheck rate limit reached. Try again in a minute.'
        : `HTTP ${res.status}${status ? ` (RugCheck HTTP ${status})` : ''}`);
    }
    if (!body || !('risks' in body || 'score' in body || 'score_normalised' in body)) throw new Error('Unexpected response from RugCheck.');
    if ('mint' in body && body.mint !== address) throw new Error('RugCheck returned a different or invalid token.');
    return body;
  } finally {
    clearTimeout(timer);
    parent.removeEventListener('abort', abort);
  }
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
    return () => { live = false; controller.abort(); };
  }, [address, key]);

  const current = result.key === key;
  return { loading: !!address && !current, data: current ? result.data : null, error: current ? result.error : '' };
}

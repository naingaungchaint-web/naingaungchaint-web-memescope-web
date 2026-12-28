import { useCallback, useEffect, useRef, useState } from 'react';
import { getPairs, isSolanaAddress, MarketError, num, requestUrl, type Pair } from './api';

const REFRESH_MS = 30_000;
interface State {
  address: string | null;
  pairs: Pair[];
  selected: string | null;
  excluded: number;
  updated: Date | null;
  loading: boolean;
  error: string;
  stale: boolean;
  diagnostics: [string, string][] | null;
}
const EMPTY: State = { address:null, pairs:[], selected:null, excluded:0, updated:null, loading:false, error:'', stale:false, diagnostics:null };
const limited = 'DexScreener rate limit reached.';

export function useToken(initial: string) {
  const [state, setState] = useState<State>(EMPTY);
  const [clock, setClock] = useState(Date.now);
  const address = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const retryAt = useRef(0);
  const next = useRef(0);
  const failures = useRef(0);
  const clockAt = useRef(0);

  const load = useCallback(async () => {
    const mint = address.current;
    if (!mint || active.current || Date.now() < retryAt.current) return;
    const controller = new AbortController();
    active.current = controller;
    setState(s => ({ ...s, loading:true }));
    try {
      const {pairs,excluded,updated,retryAt:retry,stale} = await getPairs(mint,controller.signal);
      if (controller.signal.aborted) return;
      retryAt.current = retry;
      failures.current = 0;
      next.current = Math.max(retry, Date.now() + REFRESH_MS);
      setState(s => {
        const kept = pairs.some(p => p.pairAddress === s.selected);
        const primary = (num(pairs[0].liquidity?.usd) ?? -1) >= 0 ? pairs[0].pairAddress : null;
        const switched = !kept && s.selected;
        return {address:mint,pairs,excluded,updated,loading:false,stale,diagnostics:null,
          selected:kept ? s.selected : primary,
          error:retry ? limited : stale ? 'Market data refresh failed' : switched ? 'The pair you were viewing is no longer returned. Showing the primary pair.' : ''};
      });
    } catch (e) {
      if (controller.signal.aborted) return;
      const err = e instanceof MarketError ? e : new MarketError('Market data unavailable.');
      retryAt.current = err.retryAt;
      const delay = Math.min(5*60_000, REFRESH_MS * 2 ** Math.min(failures.current++,4));
      next.current = err.retryAt || Date.now()+delay;
      setState(s => ({...s, loading:false, stale:true, error:err.message,
        diagnostics:[['Request URL',requestUrl(mint)],['HTTP status',String(err.status || '—')],['Error message',err.message]]}));
    } finally {
      if (active.current === controller) {
        active.current = null;
        setClock(Date.now());
      }
    }
  }, []);

  const scan = useCallback((input: string, preferredPair?: string) => {
    const mint = input.trim();
    if (mint === address.current) {
      if (preferredPair) setState(s => s.pairs.some(p=>p.pairAddress===preferredPair) ? {...s,selected:preferredPair} : s);
      void load();
      return;
    }
    active.current?.abort();
    active.current = null;
    if (!isSolanaAddress(mint)) {
      address.current = null;
      setState({...EMPTY,error:'That is not a valid Solana address. It should be 32 to 44 base58 characters.'});
      return;
    }
    address.current = mint;
    failures.current = 0;
    setState({...EMPTY,address:mint,selected:preferredPair && isSolanaAddress(preferredPair)?preferredPair:null,
      error:Date.now()<retryAt.current ? limited : ''});
    void load();
  }, [load]);

  useEffect(() => {
    scan(initial);
    const tick = () => {
      if (document.hidden) return;
      const now = Date.now();
      if (retryAt.current || now >= clockAt.current) { setClock(now); clockAt.current = now + 10_000; }
      if (now >= next.current && address.current) void load();
    };
    const timer = window.setInterval(tick,1000);
    document.addEventListener('visibilitychange',tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange',tick);
      active.current?.abort();
      active.current = null;
    };
  }, [scan,initial,load]);

  const select = useCallback((selected: string) => setState(s=>({...s,selected})), []);
  const now = Math.max(Date.now(),clock);
  const age = state.updated ? now-state.updated.getTime() : null;
  const expired = age !== null && age > 600_000;
  const stale = state.stale || (age !== null && (age < 0 || age > 90_000));
  return {...state,...(expired ? {pairs:[],selected:null} : {}),stale,hasToken:!!state.address,
    retrySeconds:Math.max(0,Math.ceil((retryAt.current-now)/1000)),scan,refresh:load,select};
}

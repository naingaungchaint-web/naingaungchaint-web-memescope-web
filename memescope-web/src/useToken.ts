import { useCallback, useEffect, useRef, useState } from 'react';
import { diagnose, errorText, getPairs, isSolanaAddress, num, requestUrl, selectPairs, type Pair } from './api';

const REFRESH_MS = 30000;

interface State {
  pairs: Pair[];
  selected: string | null;
  excluded: number;
  updated: Date | null;
  loading: boolean;
  error: string;
  diagnostics: [string, string][] | null;
}

const EMPTY: State = { pairs: [], selected: null, excluded: 0, updated: null, loading: false, error: '', diagnostics: null };

export function useToken(initial: string) {
  const [state, setState] = useState<State>(EMPTY);
  const token = useRef<string | null>(null);
  const busy = useRef(false);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const address = token.current;
    if (!address || busy.current) return; // never overlap requests
    busy.current = true;
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true }));
    try {
      const { pairs, excluded } = selectPairs(await getPairs(address), address);
      if (id !== seq.current) return;
      if (!pairs.length)
        throw new Error('No Solana pairs found with this token as the base token. Check the address, or the token may not be trading yet.');
      setState((s) => {
        const kept = pairs.some((p) => p.pairAddress === s.selected);
        const primary = num(pairs[0].liquidity?.usd) === null ? null : pairs[0].pairAddress;
        return {
          pairs,
          excluded,
          updated: new Date(),
          loading: false,
          diagnostics: null,
          selected: kept ? s.selected : primary,
          error: !kept && s.selected ? 'The pair you were viewing is no longer returned. Showing the primary pair.' : '',
        };
      });
    } catch (e) {
      if (id !== seq.current) return;
      setState((s) => ({
        ...s,
        loading: false,
        error: s.updated ? `Refresh failed: ${errorText(e)} The figures below are old, from ${s.updated.toLocaleString()}.` : errorText(e),
      }));
      const diagnostics = await diagnose(requestUrl(address), e);
      if (id === seq.current) setState((s) => ({ ...s, diagnostics }));
    } finally {
      if (id === seq.current) busy.current = false;
    }
  }, []);

  const scan = useCallback(
    (input: string, preferredPair?: string) => {
      const address = input.trim();
      seq.current++; // ignore any older response
      busy.current = false;
      if (!isSolanaAddress(address)) {
        token.current = null;
        setState({ ...EMPTY, error: 'That is not a valid Solana address. It should be 32 to 44 base58 characters.' });
        return;
      }
      token.current = address;
      setState({ ...EMPTY, selected: preferredPair && isSolanaAddress(preferredPair) ? preferredPair : null });
      void load();
    },
    [load],
  );

  useEffect(() => {
    scan(initial);
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [initial, scan, load]);

  const select = useCallback((pairAddress: string) => setState((s) => ({ ...s, selected: pairAddress })), []);

  return { ...state, address: token.current, hasToken: token.current !== null, scan, refresh: load, select };
}

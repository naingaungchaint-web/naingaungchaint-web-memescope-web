import { num } from './api';

export const NA = 'N/A';
export const usd = (v: unknown) => {
  const n = num(v);
  return n === null ? NA : '$' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
};
export const price = (v: unknown) => {
  const n = num(v);
  if (n === null) return NA;
  return '$' + n.toLocaleString('en-US', n >= 1 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 10 });
};
export const count = (v: unknown) => num(v)?.toLocaleString('en-US') ?? NA;
export const pct = (v: unknown) => {
  const n = num(v);
  return n === null ? NA : (n > 0 ? '▲ +' : n < 0 ? '▼ ' : '') + n.toFixed(2) + '%';
};
export const tone = (v: unknown) => ((num(v) ?? 0) > 0 ? 'up' : (num(v) ?? 0) < 0 ? 'down' : '');

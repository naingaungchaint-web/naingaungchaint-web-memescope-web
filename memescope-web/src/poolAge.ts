export const POOL_AGE_WINDOWS = [
  {value:'0',label:'All reported'}, {value:'5',label:'5 min'}, {value:'10',label:'10 min'},
  {value:'15',label:'15 min'}, {value:'60',label:'1 hour'}, {value:'360',label:'6 hours'}
] as const;

export function matchesPoolAge(createdAt:number|null, window:string, now:number):boolean {
  if (window==='0') return true;
  if (!POOL_AGE_WINDOWS.some(w=>w.value===window) || createdAt===null || !Number.isFinite(createdAt) || !Number.isFinite(now)) return false;
  const elapsed=now-createdAt;
  return elapsed>=0 && elapsed<=Number(window)*60000;
}

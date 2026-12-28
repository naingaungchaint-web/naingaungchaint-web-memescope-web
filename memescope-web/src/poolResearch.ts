/** Free, exact-mint X research link. Never represents a fetched or verified post. */
export function xMintSearch(mint:string):string {
  return 'https://x.com/search?'+new URLSearchParams({q:'"'+mint+'"',src:'typed_query',f:'live'}).toString();
}
export type PoolFlag = 'Stale or paused data'|'Insufficient data'|'High liquidity risk'|'Liquidity caution'|'Market data only';
/** Match the illustrative liquidity bands used by the risk engine. No buy/return prediction. */
export function poolFlag(liquidity:number|null,fetchedAt:string,stale:boolean,now=Date.now()):PoolFlag {
  const time=Date.parse(fetchedAt);
  if(stale||!Number.isFinite(time)||time>now||now-time>90000)return 'Stale or paused data';
  if(liquidity===null||!Number.isFinite(liquidity)||liquidity<0)return 'Insufficient data';
  if(liquidity<5000)return 'High liquidity risk';
  if(liquidity<20000)return 'Liquidity caution';
  return 'Market data only';
}

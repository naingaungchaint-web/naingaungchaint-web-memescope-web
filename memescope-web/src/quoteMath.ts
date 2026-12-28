export const sizes = [10,25,50,100,500] as const;
export const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const maxUnits=18_446_744_073_709_551_615n;
export function exitUnits(dollars:number,price:string|undefined,decimals:number|null) {
  if(!sizes.some(s=>s===dollars) || !price || decimals===null || !Number.isInteger(decimals) || decimals<0 || decimals>18) return null;
  const values=/^(\d{1,60})(?:\.(\d{1,60}))?(?:e([+-]?\d{1,2}))?$/i.exec(price);
  if(!values) return null;
  const fraction=values[2]||'';
  const mantissa=BigInt(values[1]+fraction);
  if(!mantissa) return null;
  const exponent=decimals+fraction.length-Number(values[3]||0);
  const units=BigInt(dollars)*10n**BigInt(Math.max(0,exponent))/(mantissa*10n**BigInt(Math.max(0,-exponent)));
  return units>0n && units<=maxUnits ? units.toString() : null;
}

export interface ExitEstimate {usdc:number;impact:number|null;units:string;fetchedAt:number}
export function parseExitQuote(raw:unknown,mint:string,units:string,now=Date.now()):ExitEstimate|null {
  const q=raw as Record<string,unknown>;
  if (!q || mint===USDC || q.inputMint!==mint || q.outputMint!==USDC || q.inAmount!==units ||
      q.transaction || q.taker || q.errorCode || q.error || typeof q.outAmount!=='string' ||
      !/^[1-9]\d{0,19}$/.test(q.outAmount) || BigInt(q.outAmount)>maxUnits) return null;
  // V2 priceImpact is already in percentage points. Ignore the deprecated ratio field.
  const impact=typeof q.priceImpact==='number' && Number.isFinite(q.priceImpact) ? q.priceImpact : null;
  return {usdc:Number(q.outAmount)/1e6,impact,units,fetchedAt:now};
}

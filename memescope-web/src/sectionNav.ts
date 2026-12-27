export type SectionPosition={id:string;top:number};
/** Select the last section whose heading has passed the sticky bar. */
export function currentSection(positions:SectionPosition[],line:number,atBottom=false):string{
 const sorted=positions.filter(x=>Number.isFinite(x.top)).slice().sort((a,b)=>a.top-b.top);
 if(!sorted.length)return '';
 if(atBottom)return sorted[sorted.length-1].id;
 let id=sorted[0].id;for(const x of sorted){if(x.top>line)break;id=x.id;}return id;
}

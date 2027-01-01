import {useEffect,useRef,useState} from 'react';
import {useLocale} from './LocaleContext';
import {currentSection} from './sectionNav';
type Item={id:string;label:string};
export function SectionNavigation({hasPair,hasPairs,hasToken}:{hasPair:boolean;hasPairs:boolean;hasToken:boolean}){
 const {tr}=useLocale(),nav=useRef<HTMLElement>(null),links=useRef<HTMLDivElement>(null),[active,setActive]=useState('scanner');
 const [expanded,setExpanded]=useState(false);
 const items:Item[]=[{id:'scanner',label:'Token scanner'},{id:'auto-discovery',label:'Automated Coin Discovery'},{id:'discover',label:'New pools'},{id:'overview',label:'Overview'},...(hasPair?[{id:'trends',label:'History & statistics'}]:[]),{id:'tools',label:'Compare & alerts'},...(hasPairs?[{id:'pairs',label:'DEX pairs'}]:[]),...(hasPair?[{id:'chart',label:'Chart'}]:[]),...(hasToken?[{id:'risk-engine',label:'Risk engine'},{id:'safety',label:'Safety'},{id:'holders',label:'Holders'}]:[]),{id:'wallet-copy',label:'Wallet tracker & paper copy'},{id:'watchlist',label:'Watchlist'},{id:'research',label:'Research brief'},{id:'paper',label:'Paper trading'},{id:'performance',label:'Performance'}];
 useEffect(()=>{
  let frame=0;let lastHeight=0;
  const update=()=>{frame=0;if(!nav.current)return;const rect=nav.current.getBoundingClientRect();
   const height=Math.ceil(rect.height);if(height!==lastHeight){lastHeight=height;document.documentElement.style.setProperty('--section-nav-height',height+'px');}
   const positions=items.flatMap(x=>{const el=document.getElementById(x.id);return el?[{id:x.id,top:el.getBoundingClientRect().top}]:[];});
   const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4&&window.scrollY>0;
   const id=currentSection(positions,Math.max(height,rect.bottom)+18,bottom);if(id)setActive(id);
  };
  const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update);};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  const observer=new ResizeObserver(schedule);if(nav.current)observer.observe(nav.current);const main=document.querySelector('main.terminal');if(main)observer.observe(main);
  schedule();
  return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer.disconnect();if(frame)window.cancelAnimationFrame(frame);};
 },[hasPair,hasPairs,hasToken]);
 useEffect(()=>{const container=links.current;if(!container)return;const link=container.querySelector<HTMLElement>('a[aria-current="location"]');if(!link)return;const a=link.getBoundingClientRect(),c=container.getBoundingClientRect();if(a.left<c.left)container.scrollLeft+=a.left-c.left-6;else if(a.right>c.right)container.scrollLeft+=a.right-c.right+6;},[active]);
 const jump=(id:string)=>{const el=document.getElementById(id);if(!el)return;setExpanded(false);if(el instanceof HTMLDetailsElement)el.open=true;setActive(id);history.replaceState(null,'','#'+id);el.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
 const current=items.find(x=>x.id===active)??items[0];
 return <nav onKeyDown={e=>{if(e.key==='Escape')setExpanded(false);}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setExpanded(false);}} ref={nav} className="section-nav section-dock" aria-label={tr('Dashboard sections')}>
 <button className="ms-jump ghost" type="button" aria-label={tr('Jump to section')} title={tr('Jump to section')} aria-controls="ms-links" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'×':'☰'}</button>
 <div id="ms-links" ref={links} className="section-links">{items.map(x=><a key={x.id} href={'#'+x.id} aria-current={x.id===current.id?'location':undefined} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();jump(x.id);}}>{tr(x.label)}</a>)}</div>
 </nav>;
}

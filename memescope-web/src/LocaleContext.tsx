import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { normalizeLocale, translate, STORAGE_KEY, type Locale, type Values } from './locale';
const Ctx=createContext<{lang:Locale;setLang:(next:Locale)=>void;tr:(key:string,values?:Values)=>string}>({lang:'en',setLang:()=>{},tr:key=>key});
export function LocaleProvider({children}:{children:ReactNode}){
 const [lang,setLang]=useState<Locale>(()=>{try{return normalizeLocale(window.localStorage.getItem(STORAGE_KEY));}catch{return 'en';}});
 useEffect(()=>{document.documentElement.lang=lang;try{window.localStorage.setItem(STORAGE_KEY,lang);}catch{/* preference is session-only */}},[lang]);
 return <Ctx.Provider value={{lang,setLang,tr:(key,values)=>translate(lang,key,values)}}>{children}</Ctx.Provider>;
}
export const useLocale=()=>useContext(Ctx);

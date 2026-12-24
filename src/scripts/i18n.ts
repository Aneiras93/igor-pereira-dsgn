// @ts-nocheck
import EN from '../data/en.json';
import { $, store } from './util';

const listeners = [];
/** Runs after the language changes (the project detail re-renders itself here). */
export const onLang = (fn) => listeners.push(fn);
export const PT={};for(const k in EN) PT[EN[k]]=k;
const norm=x=>x.replace(/\s+/g,' ').trim();
let LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='pt')return q;const st=store.get('ipd-lang');if(st==='en'||st==='pt')return st;return /^pt/i.test(navigator.language||'pt')?'pt':'en';})();
function t(pt){return LANG==='en'&&EN[pt]?EN[pt]:pt}
// Each text node / attribute remembers its Portuguese original, because different
// Portuguese texts can share one English translation ("Serviços" and "Frentes de serviço" -> "Services").
const ORIG=new WeakMap(), ORIGA=new WeakMap();
const toEn=pt=>{const k=norm(pt);return EN[k]?pt.replace(pt.trim(),EN[k]):pt};
const render=pt=>LANG==='en'?toEn(pt):pt;
function ptOf(cur,stored,fresh){
  if(stored!==undefined&&(stored===false||cur===stored||cur===toEn(stored)))return stored;
  const k=norm(cur);if(!k)return false;
  if(EN[k]!==undefined)return cur;                       // already Portuguese
  if(!fresh&&PT[k])return cur.replace(cur.trim(),PT[k]); // English written by a script while in English mode
  return false;                                          // names, numbers, brand words
}
const SKIP='script,style,pre,code,textarea';
function translateTree(root,fresh){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n;while((n=w.nextNode())){const pt=ptOf(n.nodeValue,ORIG.get(n),fresh);ORIG.set(n,pt);if(pt===false)continue;const v=render(pt);if(v!==n.nodeValue)n.nodeValue=v;}
  root.querySelectorAll('[aria-label],[alt],[data-zoom]').forEach(el=>{if(el.id==='langBtn')return;const m=ORIGA.get(el)||{};for(const a of ['aria-label','alt','data-zoom']){const v=el.getAttribute(a);if(!v)continue;const pt=ptOf(v,m[a],fresh);m[a]=pt;if(pt===false)continue;const nv=render(pt);if(nv!==v)el.setAttribute(a,nv);}ORIGA.set(el,m);});
  root.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{const u=new URL(a.href),tx=u.searchParams.get('text');if(!tx)return;if(!a.dataset.waPt)a.dataset.waPt=EN[norm(tx)]!==undefined?tx:(PT[norm(tx)]||tx);const nt=render(a.dataset.waPt);if(nt!==tx){u.searchParams.set('text',nt);a.href=u.toString();}});
}
function applyLang(lang,{save=true,relayout=true}={}){
  LANG=lang;document.documentElement.lang=lang==='en'?'en':'pt-BR';
  translateTree(document.body);
  const b=$('#langBtn');b.textContent=lang==='en'?'PT':'EN';b.lang=lang==='en'?'pt':'en';b.setAttribute('aria-label',lang==='en'?'Mudar para português':'Switch to English');
  const mb=$('#menuBtn');if(mb)mb.textContent=mb.getAttribute('aria-expanded')==='true'?t('Fechar'):'Menu';
  if(save){store.set('ipd-lang',lang);try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(history.state,'',u)}catch(e){}}
  if(relayout) listeners.forEach(f=>f());
}
export const getLang = () => LANG;
export { t, translateTree, applyLang };
export function initLang() {
$('#langBtn').addEventListener('click', () => applyLang(LANG === 'en' ? 'pt' : 'en'));
translateTree(document.body, true);   // registers every Portuguese original
applyLang(LANG, { save: false, relayout: false });
}

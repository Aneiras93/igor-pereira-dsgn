// @ts-nocheck
import { $ } from './util';
import { t } from './i18n';

export function initMenu() {
const menuBtn=$('#menuBtn'),mnav=$('#mnav');
function setMenu(open){mnav.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));menuBtn.textContent=open?t('Fechar'):'Menu';}
menuBtn.addEventListener('click',()=>setMenu(mnav.hidden));
mnav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mnav.hidden){setMenu(false);menuBtn.focus()}});
}

// @ts-nocheck
import { $, reduce, store, revealSection } from './util';
import { t, getLang } from './i18n';
import { detail, lb } from './projects';

const EMAIL='design.igorpereira@gmail.com', WA='5511988366161';
const XP_KEY='ipd-exit-popup';
let xpShown=!!store.get(XP_KEY);
export function markContacted(){xpShown=true;store.set(XP_KEY,'contato');}
export function initPopup() {
let xpLast=null;
const t0=Date.now(), xp=$('#xp');
document.addEventListener('click',e=>{if(e.target.closest('a[href^="https://wa.me"]')) markContacted();},true);
function blocked(){
  return xpShown||Date.now()-t0<12000||!detail.hidden||!lb.hidden||!$('#mnav').hidden||document.body.classList.contains('locked')
    ||$('#contato').contains(document.activeElement);
}
function openXp(){
  if(blocked()) return;
  xpShown=true;store.set(XP_KEY,'visto');
  xpLast=document.activeElement;xp.hidden=false;document.body.classList.add('locked');
  $('#xpClose').focus();
}
function closeXp(){
  if(xp.hidden) return;
  xp.hidden=true;document.body.classList.remove('locked');
  if(xpLast&&xpLast.focus) xpLast.focus({preventScroll:true});
}
$('#xpClose').addEventListener('click',closeXp);
xp.addEventListener('click',e=>{if(e.target===xp) closeXp();});
addEventListener('keydown',e=>{
  if(xp.hidden) return;
  if(e.key==='Escape'){closeXp();return}
  if(e.key==='Tab'){const f=[...xp.querySelectorAll('a,button,input')].filter(el=>!el.disabled&&el.offsetParent);const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
$('#xpQuote').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closeXp();revealSection('contato');setTimeout(()=>$('#f-nome').focus({preventScroll:true}),reduce?0:900);});
$('#xpForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const n=$('#xp-nome'),c=$('#xp-contato'),msg=$('#xpMsg'),btn=$('#xpSend');
  const contato=c.value.trim(), digits=contato.replace(/\D/g,'');
  const ok=n.value.trim()&&(/^\S+@\S+\.\S+$/.test(contato)||digits.length>=10);
  n.setAttribute('aria-invalid',n.value.trim()?'false':'true');c.setAttribute('aria-invalid',ok||!n.value.trim()?'false':'true');
  if(!ok){msg.textContent=t('Escreva seu nome e um e-mail ou WhatsApp com DDD.');(n.value.trim()?c:n).focus();return}
  btn.disabled=true;btn.textContent=t('Enviando…');
  try{
    const r=await fetch('https://formsubmit.co/ajax/'+EMAIL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({_subject:'Contato rápido pelo site · '+n.value.trim(),_template:'table',_captcha:'false',Nome:n.value.trim(),Contato:contato,Origem:'Pop-up de saída',Idioma:getLang()==='en'?'Inglês':'Português'})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||String(j.success)==='false') throw new Error('falhou');
    markContacted();$('#xpForm').hidden=true;$('.xp-or').hidden=true;
    msg.textContent=t('Recebido! Eu chamo você em breve.');
  }catch(err){
    msg.innerHTML=t('Não consegui enviar daqui.')+' <a href="https://wa.me/'+WA+'?text='+encodeURIComponent((getLang()==='en'?'Hi Igor! I am ':'Olá, Igor! Sou ')+n.value.trim()+(getLang()==='en'?'. My contact: ':'. Meu contato: ')+contato)+'" target="_blank" rel="noopener" style="color:var(--signal)">'+t('Mande pelo WhatsApp →')+'</a>';
  }finally{btn.disabled=false;btn.textContent=t('Enviar');}
});
// desktop: the pointer leaves through the top of the window (tabs, address bar, close button)
document.addEventListener('mouseout',e=>{if(!e.relatedTarget&&e.clientY<=8) openXp();});
// touch screens: a fast flick back up after browsing a while, or a long visit without reaching the contact form
if(matchMedia('(hover: none)').matches){
  let ly=scrollY,lt=performance.now(),maxY=0;
  addEventListener('scroll',()=>{
    const y=scrollY,t=performance.now(),v=(ly-y)/Math.max(1,t-lt);
    maxY=Math.max(maxY,y);
    if(v>2.2&&maxY>innerHeight*1.5&&y>innerHeight*0.5) openXp();
    ly=y;lt=t;
  },{passive:true});
  setTimeout(()=>{const c=$('#contato').getBoundingClientRect();if(c.top>innerHeight) openXp();},45000);
}

}

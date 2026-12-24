// @ts-nocheck
import { $, $$, reduce, revealSection } from './util';
import { t, getLang, PT } from './i18n';
import { markContacted } from './popup';

export function initForms() {
/* ---------- countdown ---------- */
const clock=$('#clock');
const spFmt=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
const tickClock=()=>{clock.textContent=spFmt.format(new Date())};tickClock();setInterval(tickClock,15000);

/* ---------- services → contact form ---------- */
$$('#svcList button').forEach(b=>b.addEventListener('click',()=>{
  const box=document.querySelector(`input[name="servico"][value="${b.dataset.svc}"]`);
  if(box) box.checked=true;
  ['#done','#sent'].forEach(id=>{const b=$(id);if(!b.hidden){b.hidden=true;$('#lead').hidden=false;}});
  revealSection('contato');
  setTimeout(()=>$('#f-nome').focus({preventScroll:true}),reduce?0:900);
}));

/* ---------- copy helpers ---------- */
function copyText(text,btn,label,fallbackEl){
  const done=()=>{btn.textContent=t('Copiado');setTimeout(()=>btn.textContent=t(label),1800)};
  const sel=()=>{if(fallbackEl) getSelection().selectAllChildren(fallbackEl)};
  try{navigator.clipboard.writeText(text).then(done).catch(sel)}catch(e){sel()}
}
const mail=$('#mail');
$('#copyBtn').addEventListener('click',e=>copyText(mail.textContent,e.currentTarget,'Copiar',mail));

/* ---------- form: sends straight to the studio inbox; falls back to WhatsApp / e-mail ---------- */
const EMAIL='design.igorpereira@gmail.com', WA='5511988366161';
const form=$('#lead'),doneBox=$('#done'),sentBox=$('#sent'),summary=$('#summary'),sendBtn=$('#sendBtn');
function setErr(input,errEl,msg){input.setAttribute('aria-invalid',msg?'true':'false');errEl.textContent=msg||'';if(msg) input.setAttribute('aria-describedby',errEl.id);else input.removeAttribute('aria-describedby');}
function show(box){form.hidden=true;doneBox.hidden=box!==doneBox;sentBox.hidden=box!==sentBox;const h=box.querySelector('h3');h.setAttribute('tabindex','-1');h.focus();}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const nome=$('#f-nome'),email=$('#f-email'),msg=$('#f-msg');
  let ok=true;
  if(!nome.value.trim()){setErr(nome,$('#e-nome'),t('Escreva seu nome.'));ok=false}else setErr(nome,$('#e-nome'));
  if(!/^\S+@\S+\.\S+$/.test(email.value.trim())){setErr(email,$('#e-email'),t('Use um e-mail no formato nome@dominio.com.'));ok=false}else setErr(email,$('#e-email'));
  if(msg.value.trim().length<10){setErr(msg,$('#e-msg'),t('Conte um pouco mais, pelo menos uma frase.'));ok=false}else setErr(msg,$('#e-msg'));
  if(!ok){form.querySelector('[aria-invalid="true"]').focus();return}
  const servs=$$('input[name="servico"]:checked').map(i=>i.value);
  const emp=$('#f-empresa').value.trim();
  const EN_=getLang()==='en';const text=(EN_?'Hi Igor!\n\nName: ':'Olá, Igor!\n\nNome: ')+nome.value.trim()+'\nE-mail: '+email.value.trim()+(emp?(EN_?'\nCompany: ':'\nEmpresa: ')+emp:'')+(EN_?'\nServices: ':'\nServiços: ')+(servs.length?servs.map(t).join(', '):(EN_?'Not sure yet':'Ainda não sei'))+(EN_?'\nTimeline: ':'\nPrazo: ')+$('#f-prazo').value+'\n\n'+msg.value.trim();
  sendBtn.disabled=true;const label=sendBtn.textContent;sendBtn.textContent=t('Enviando…');
  try{
    const r=await fetch('https://formsubmit.co/ajax/'+EMAIL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({_subject:'Novo projeto pelo site · '+(emp||nome.value.trim()),_template:'table',_captcha:'false',Nome:nome.value.trim(),email:email.value.trim(),Empresa:emp||'-',Servicos:servs.join(', ')||'Ainda não sei',Prazo:PT[$('#f-prazo').value]||$('#f-prazo').value,Idioma:getLang()==='en'?'Inglês':'Português',Mensagem:msg.value.trim()})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||String(j.success)==='false') throw new Error('falhou');
    form.reset();show(sentBox);markContacted();
  }catch(err){
    summary.textContent=text;
    $('#waLink').href='https://wa.me/'+WA+'?text='+encodeURIComponent(text);
    $('#mailLink').href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Novo projeto · '+(emp||nome.value.trim()))+'&body='+encodeURIComponent(text);
    show(doneBox);
  }finally{sendBtn.disabled=false;sendBtn.textContent=label;}
});
$('#copyMsg').addEventListener('click',e=>copyText(summary.textContent,e.currentTarget,'Copiar mensagem',summary));
$('#editMsg').addEventListener('click',()=>{doneBox.hidden=true;form.hidden=false;$('#f-nome').focus()});
$('#newMsg').addEventListener('click',()=>{sentBox.hidden=true;form.hidden=false;$('#f-nome').focus()});

}

// @ts-nocheck
import P from '../data/projects.json';
import { $, $$, scrollToY } from './util';
import { t, translateTree, onLang } from './i18n';

const order=Object.keys(P);
const detail=$('#detail'),dInner=$('#dInner');
let lastTile=null, current=null;
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function openDetail(id){
  const d=P[id]; if(!d) return closeDetail();
  current=id;
  const nx=order[(order.indexOf(id)+1)%order.length];
  $('#dCode').textContent=d.code+' · '+d.cat;
  const cover=d.imgs[0];
  dInner.innerHTML=
    '<div class="dmeta"><b>'+d.code+'</b>'+d.meta.map(m=>'<span>'+esc(m)+'</span>').join('')+'</div>'+
    '<h1 id="dTitle">'+esc(d.name)+'</h1>'+
    '<p class="lead">'+esc(d.lead)+'</p>'+
    '<dl class="facts">'+d.facts.map(f=>'<div><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>').join('')+'</dl>'+
    '<button class="cover" type="button" data-i="0" data-zoom="Ampliar +" aria-label="'+t('Ampliar imagem')+' 1"><img src="'+cover.src+'" alt="'+esc(d.name)+', '+t('imagem principal')+'" width="'+cover.w+'" height="'+cover.h+'"></button>'+
    (d.imgs.length>1?'<div class="gallery">'+d.imgs.slice(1).map((m,k)=>'<button class="shot" type="button" data-i="'+(k+1)+'" data-zoom="Ampliar +" aria-label="'+t('Ampliar imagem')+' '+(k+2)+'"><img src="'+m.src+'" alt="'+esc(d.name)+', '+t('peça')+' '+(k+2)+'" width="'+m.w+'" height="'+m.h+'" loading="lazy" decoding="async"></button>').join('')+'</div>':'')+
    '<div class="next"><span class="mono">Próxima missão</span><a href="#'+nx+'">'+esc(P[nx].name)+' →</a></div>';
  translateTree(dInner,true);$('#dCode').textContent=d.code+' · '+t(d.cat);
  dInner.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>openLb(+b.dataset.i)));
  if(detail.hidden){lastTile=document.activeElement;savedY=scrollY;}
  const wasHidden=detail.hidden;detail.hidden=false;detail.scrollTop=0;document.body.classList.add('locked');
  if(wasHidden) document.dispatchEvent(new CustomEvent('detail-open'));
  $('#backBtn').focus({preventScroll:true});
}
function closeDetail(){
  closeLb();
  if(detail.hidden) return;
  detail.hidden=true;document.body.classList.remove('locked');current=null;
  if(lastTile&&lastTile.focus) lastTile.focus({preventScroll:true});
}
/* lightbox */
const lb=$('#lb'),lbImg=$('#lbImg'),lbN=$('#lbN');let lbI=0;
function showLb(){const m=P[current].imgs[lbI];lbImg.src=m.src;lbImg.width=m.w;lbImg.height=m.h;lbImg.alt=P[current].name+', '+t('peça')+' '+(lbI+1);lbN.textContent=String(lbI+1).padStart(2,'0')+' / '+String(P[current].imgs.length).padStart(2,'0');$('#lbPrev').disabled=lbI===0;$('#lbNext').disabled=lbI===P[current].imgs.length-1;}
function openLb(i){if(!current)return;lbI=i;showLb();lb.hidden=false;$('#lbClose').focus();}
function closeLb(){if(!lb.hidden){lb.hidden=true;const b=dInner.querySelector('[data-i="'+lbI+'"]');if(b)b.focus({preventScroll:true});}}
$('#lbClose').addEventListener('click',closeLb);
$('#lbPrev').addEventListener('click',()=>{if(lbI>0){lbI--;showLb()}});
$('#lbNext').addEventListener('click',()=>{if(lbI<P[current].imgs.length-1){lbI++;showLb()}});
lb.addEventListener('click',e=>{if(e.target===lb)closeLb()});
let savedY=null;
function route(){const h=location.hash.slice(1); if(P[h]) openDetail(h); else {const was=!detail.hidden; closeDetail(); if(was&&savedY!=null){const y=savedY;requestAnimationFrame(()=>scrollToY(y,true));}}}
addEventListener('hashchange',route);
$('#backBtn').addEventListener('click',()=>{location.hash='projetos'});
addEventListener('keydown',e=>{
  if(!lb.hidden){if(e.key==='Escape')closeLb();else if(e.key==='ArrowRight')$('#lbNext').click();else if(e.key==='ArrowLeft')$('#lbPrev').click();return}
  if(e.key==='Escape'&&!detail.hidden) location.hash='projetos';
});

onLang(() => { if (current && !detail.hidden) { const y = detail.scrollTop; openDetail(current); detail.scrollTop = y; } });
export { detail, lb };
export function initProjects() { route(); }

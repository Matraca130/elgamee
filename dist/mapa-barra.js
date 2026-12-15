import {instalarConceptos} from './mapa-comun.js';
import {selectorRapido} from './mapa-seletor-vista.js?v=parasitos-1';
import {icon} from './mapa-icones.js';

const key='atlas-mapa-atalhos-1';
const shortcuts={
 keywords:['eye','Palavras-chave'],search:['search','Buscar no mapa'],focus:['fit','Modo foco'],
 list:['layout','Mis mapas'],new:['plus','Mapa libre'],effects:['orbit','Efeitos'],full:['full','Tela cheia']
};
const defaults=['keywords','search','focus'];
export function lerAtalhos(raw){
 try{
  const value=JSON.parse(raw);
  if(Array.isArray(value))return [...new Set(value.filter(k=>typeof k==='string'&&Object.hasOwn(shortcuts,k)))];
 }catch{}
 return [...defaults];
}
// A ordem de escolha define a prioridade. Redimensionar não altera as preferências.
export function atalhosVisiveis(pins,width){
 const slots=[244,294,352,444,520,608,688].filter(min=>width>=min).length;
 return pins.slice(0,slots);
}
const pin='<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8m-7 0v6l-3 4v1h12v-1l-3-4V4m-3 11v6"/></svg>';

export function barraMapa({paginas,actual,retrato,select,crear,rename,options,notify,confirm}){
 const get=id=>document.getElementById(id);
 const pages=get('pages'),more=get('bar-more'),current=get('map-current'),list=get('bar-choices');
 const picker=get('map-picker'),menu=get('bar-options'),focus=get('bar-focus'),reveal=get('bar-reveal');
 const selector=selectorRapido(picker,{paginas,actual,retrato});
 const buttons=new Map([...pages.querySelectorAll('[data-shortcut]')].map(b=>[b.dataset.shortcut,b]));
 const header=document.querySelector('body>header');
 new ResizeObserver(()=>pages.style.setProperty('--bar-offset',header.offsetHeight+'px')).observe(header);
 let pins=lerAtalhos(),opened=null,anchor=null,preferencias=null;
 try{pins=lerAtalhos(localStorage.getItem(key))}catch{}
 list.innerHTML=Object.entries(shortcuts).map(([id,[i,label]])=>
  '<div class="bar-action"><button type="button" data-run="'+id+'">'+icon(i)+'<span>'+label+'</span></button>'+
  '<button type="button" data-fix="'+id+'">'+pin+'</button></div>').join('');
 function layout(){
  // Reservar espacio para el Tutor, su desplegable y el nombre del mapa.
  const width=pages.classList.contains('tm-livre')?pages.parentElement.clientWidth:pages.clientWidth;
  const visible=atalhosVisiveis(pins,width-get('tutor-toggle').offsetWidth-get('tu-ajustes').offsetWidth);
  for(const [id,b] of buttons){
   b.hidden=!visible.includes(id);
   b.style.order=String(visible.indexOf(id));
   const toggle=list.querySelector('[data-fix="'+id+'"]'),on=pins.includes(id);
   const label=(on?'Desafixar':'Fixar')+' '+shortcuts[id][1]+(on?' da barra':' na barra');
   toggle.setAttribute('aria-pressed',String(on));toggle.setAttribute('aria-label',label);toggle.title=label;
  }
  place();
 }
 function place(){
  if(!opened)return;
  const a=anchor.getBoundingClientRect();
  const x=anchor===more?a.right-opened.offsetWidth:a.left;
  opened.style.left=Math.max(8,Math.min(x,innerWidth-opened.offsetWidth-8))+'px';
  // Una barra personalizada puede estar junto al borde inferior.
  const arriba=opened===picker&&innerHeight-a.bottom<390&&a.top>innerHeight-a.bottom;
  const y=arriba?Math.max(6,a.top-5-opened.offsetHeight):Math.max(6,Math.min(a.bottom+5,innerHeight-150));
  opened.style.top=y+'px';
  opened.style.maxHeight=Math.max(80,arriba?a.top-11:innerHeight-y-8)+'px';
 }
 function close(restore=false){
  if(!opened)return;
  opened.hidden=true;anchor.setAttribute('aria-expanded','false');
  if(restore)anchor.focus({preventScroll:true});
  opened=null;anchor=null;
 }
 function toggle(which,button){
  if(opened===which){close(true);return}
  close();get('popup').hidden=true;
  if(which===picker)selector.abrir();
  else{
   list.querySelector('[data-run="keywords"] span').textContent=buttons.get('keywords').querySelector('span').textContent;
   list.querySelector('[data-run="focus"] span').textContent=focus.title;
  }
  opened=which;anchor=button;
  which.hidden=false;button.setAttribute('aria-expanded','true');
  which.style.maxHeight='';which.scrollTop=0;place();
  const activo=which===picker&&which.querySelector('#map-grid [aria-current]');
  (activo||which.querySelector(which===picker?'#map-grid button':'button')).focus({preventScroll:true});
  if(activo)activo.scrollIntoView({block:'nearest'});
 }
 instalarConceptos({boton:get('mapa-conceptos'),paginas,select,confirm});
 current.onclick=()=>toggle(picker,current);
 more.onclick=()=>toggle(menu,more);
 picker.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(selector.navegar(btn)){place();return}
  close(true);
  if(btn.id==='bar-rename')rename();
  else if(btn.dataset.newFicha)crear(btn.dataset.newFicha);
  else if(btn.dataset.pageId)select(btn.dataset.pageId);
 });
 menu.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const {fix,run}=btn.dataset;
  if(fix){
   if(preferencias){preferencias.atalho(fix);return}
   pins=pins.includes(fix)?pins.filter(id=>id!==fix):[fix,...pins];
   layout();
   try{localStorage.setItem(key,JSON.stringify(pins))}catch{notify('Atalhos disponíveis só nesta sessão.')}
   return;
  }
  close(true);
  if(run!=='effects')confirm();
  if(run)buttons.get(run).click();
  else if(btn.id==='bar-page')options(more);
 });
 document.addEventListener('pointerdown',e=>{
  if(opened&&!opened.contains(e.target)&&!anchor.contains(e.target))close();
 },true);
 document.addEventListener('focusin',e=>{
  if(opened&&!opened.contains(e.target)&&!anchor.contains(e.target))close();
 });
 window.addEventListener('resize',place);
 new ResizeObserver(()=>{if(opened===picker)place()}).observe(picker);
 window.addEventListener('storage',e=>{if(!preferencias&&e.key===key){pins=lerAtalhos(e.newValue);layout()}});
 const medidas=new ResizeObserver(layout);
 for(const el of [pages,get('tutor-toggle'),get('tu-ajustes')])medidas.observe(el);
 layout();

 // Em foco, os controles voltam por cima do mapa, sem mudar o zoom a cada passagem.
 const body=document.body;
 let immersive=false;
 function show(value){
  body.classList.toggle('bar-visible',value);
  reveal.hidden=!immersive||value;
 }
 function setFocus(on){
  immersive=on;body.classList.toggle('map-immersive',on);
  focus.setAttribute('aria-pressed',String(on));
  focus.title=on?'Sair do foco':'Modo foco';
  focus.setAttribute('aria-label',focus.title);
  show(false);
  if(on)get('board').focus({preventScroll:true});
  else (focus.hidden?more:focus).focus({preventScroll:true});
 }
 focus.onclick=()=>preferencias?preferencias.foco(!immersive):setFocus(!immersive);
 reveal.onclick=()=>{show(true);more.focus({preventScroll:true})};
 function hide(){
  if(body.classList.contains('bar-visible')&&!opened&&get('popup').hidden&&get('fx-panel').hidden&&get('time-panel').hidden&&
     get('map-title-editor')?.hidden&&!document.querySelector('dialog[open]'))show(false);
 }
 document.addEventListener('pointermove',e=>{
  if(!immersive||e.pointerType==='touch'||e.buttons)return;
  if(e.clientY<=12)show(true);
  else if(body.classList.contains('bar-visible')&&e.clientY>header.offsetHeight+pages.offsetHeight+18)hide();
 },{passive:true});
 document.addEventListener('pointerdown',e=>{
  if(immersive&&e.target.closest('#board'))hide();
 });
 document.addEventListener('focusin',e=>{
  if(immersive&&(header.contains(e.target)||pages.contains(e.target)))show(true);
 });
 document.addEventListener('keydown',e=>{
  if(document.querySelector('#tela-painel:not([hidden]),#tela-concluir:not([hidden])')||e.key!=='Escape'||e.isComposing||document.querySelector('dialog[open]'))return;
  if(opened){
   if(opened!==picker||!selector.atras())close(true);else place();
  }
  else if(immersive&&get('popup').hidden&&get('time-panel').hidden&&get('fx-panel').hidden&&
    get('recall').hidden&&!e.target.closest('input,textarea,[contenteditable=true]'))focus.click();
  else return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 return {
  integrar(acoes){
   preferencias=acoes;
   try{if(localStorage.getItem(key)!==null)return [...pins]}catch{}
   return null;
  },
  configurar(atalhos,focoAtivo){
   pins=atalhos.filter(k=>buttons.has(k));layout();
   if(immersive!==focoAtivo)setFocus(focoAtivo);
  },
  update(face,name){
   current.querySelector('.current-face').innerHTML=face;
   current.querySelector('.name').textContent=name;
   current.title=name+' · Trocar de mapa';
   current.setAttribute('aria-label',current.title);
   if(opened===picker)selector.actualizar();
  }
 };
}

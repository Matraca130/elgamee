import {colors} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

const KEY='atlas-mapa-efeitos-v1';
export const palettes={
 neon:{title:'Neon',tones:['#b58aff','#29f4d3','#ff608d','#ffb347','#54beff','#d8ff48','#ff74ed','#58f695']},
 pastel:{title:'Pastel',tones:['#d2bcff','#9ef5e9','#ffaec2','#ffdaa1','#abcfff','#eff9ae','#f5bdf9','#aff5bb']},
 classic:{title:'Clássica',tones:colors}
};
export function appearance(raw){
 const value=raw&&typeof raw==='object'?raw:{};
 const state={palette:typeof value.palette==='string'&&Object.hasOwn(palettes,value.palette)?value.palette:'neon',shape:value.shape==='card'?'card':'pill'};
 for(const key of ['motion','stars','flow','orbit'])state[key]=value[key]!==false;
 return state;
}
export function activeEffects(state,reduced){
 const active=state.motion&&!reduced;
 return {active,flow:active&&state.flow,orbit:active&&state.orbit,stars:active&&state.stars};
}

// Recriar os nós ao editar não deve reiniciar a órbita nem as luzes.
export function syncPhase(layer){
 layer.style.setProperty('--map-phase',-(document.timeline?.currentTime??performance.now())+'ms');
}

// Uma quantidade fixa de estrelas e um limite de luzes por mapa mantêm
// o custo independente da quantidade de anotações e das áreas vazias.
function sky(){
 return Array.from({length:38},(_,i)=>{
  const x=(i*61+11)%97+1,y=(i*37+17)%84+8;
  return '<i style="left:'+x+'%;top:'+y+'%;--tone:var(--map-color-'+(i%5)+');animation-delay:-'+((i*11)%50)/10+'s;animation-duration:'+(4+i%5)+'s"></i>';
 }).join('');
}
export function branchLight(path,color,index,primary){
 if(index>=(primary?10:8))return '';
 const duration=(primary?3.8:5.7)+index%4*.45;
 const delay=(index*1.67+(primary ? .95 : 2.6))%duration;
 return '<i class="'+(primary?'comet':'speck')+'" style="--c:'+color+';animation-duration:'+duration+'s;animation-delay:calc(var(--map-phase,0ms) - '+delay+'s);offset-path:path(\''+path+'\')"></i>';
}
export function installEffects(board){
 const byId=id=>document.getElementById(id);
 const open=byId('fx-open'),panel=byId('fx-panel'),colorsBox=byId('fx-colors');
 const play=byId('fx-play'),media=matchMedia('(prefers-reduced-motion: reduce)');
 const read=()=>{
  try{return appearance(JSON.parse(localStorage.getItem(KEY)))}catch{return appearance()}
 };
 let state=read();
 byId('stars').innerHTML=sky();
 colorsBox.innerHTML=Object.entries(palettes).map(([key,{title,tones}])=>
  '<button type="button" data-palette="'+key+'"><span aria-hidden="true">'+
   tones.slice(0,5).map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+title+'</button>'
 ).join('');
 function paint(){
  const {active,flow,orbit,stars}=activeEffects(state,media.matches);
  const style=document.body.style;
  palettes[state.palette].tones.forEach((c,i)=>style.setProperty('--map-color-'+i,c));
  board.dataset.palette=state.palette;
  board.dataset.shape=state.shape;
  for(const [name,on] of Object.entries({active,flow,orbit,stars}))board.classList.toggle('fx-'+name,on);
  open.classList.toggle('fx-on',active);
  for(const btn of panel.querySelectorAll('[data-palette]'))btn.setAttribute('aria-pressed',String(btn.dataset.palette===state.palette));
  for(const btn of panel.querySelectorAll('[data-shape]'))btn.setAttribute('aria-pressed',String(btn.dataset.shape===state.shape));
  play.innerHTML=icon(active?'pause':'play')+(active?'Pausar':'Ativar');
  play.setAttribute('aria-label',active?'Pausar animações':'Ativar animações');
  play.disabled=media.matches;
  byId('fx-reduced').hidden=!media.matches;
  for(const btn of panel.querySelectorAll('[data-layer]')){
   btn.setAttribute('aria-checked',String(state[btn.dataset.layer]));
   btn.disabled=!active;
  }
 }
 function save(){
  paint();
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 }
 function close(focus=false){
  panel.hidden=true;open.setAttribute('aria-expanded','false');
  if(focus){
   const editor=byId('map-title-editor');
   const target=editor&&!editor.hidden?editor:open;
   target.focus({preventScroll:true});
  }
 }
 function place(){
  if(panel.hidden)return;
  const r=open.getBoundingClientRect(),top=r.bottom+8;
  panel.style.top=top+'px';
  panel.style.maxHeight=Math.max(100,innerHeight-top-12)+'px';
  panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,r.right-panel.offsetWidth+16))+'px';
 }
 open.onclick=()=>{
  if(!panel.hidden){close(true);return}
  panel.hidden=false;open.setAttribute('aria-expanded','true');place();
  byId('fx-close').focus({preventScroll:true});
 };
 byId('fx-close').onclick=()=>close(true);
 panel.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const {palette,shape,layer}=btn.dataset;
  if(palette)state.palette=palette;
  else if(shape)state.shape=shape;
  else if(layer)state[layer]=!state[layer];
  else if(btn===play)state.motion=!state.motion;
  else return;
  save();
 });
 document.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close(true)}
  else if(panel.contains(e.target))e.stopPropagation();
 },true);
 const outside=e=>{if(!panel.hidden&&!panel.contains(e.target)&&!open.contains(e.target))close()};
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside);
 window.addEventListener('resize',place);
 window.addEventListener('storage',e=>{if(e.key===KEY){state=read();paint()}});
 media.addEventListener('change',paint);
 document.addEventListener('visibilitychange',()=>board.classList.toggle('fx-hidden',document.hidden));
 paint();
}

// Só o tópico recém-criado ou ativado recebe este efeito breve.
export function celebrate(el){
 if(!el?.closest('.fx-active'))return;
 el.querySelector('.fx-burst')?.remove();
 const burst=document.createElement('span');
 burst.className='fx-burst';burst.setAttribute('aria-hidden','true');
 for(let i=0;i<8;i++){
  const dot=document.createElement('i');
  dot.style.setProperty('--angle',i*45+'deg');
  burst.append(dot);
 }
 el.append(burst);
 setTimeout(()=>burst.remove(),800);
}

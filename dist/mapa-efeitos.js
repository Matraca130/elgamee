import {colors,topicColor} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

const luminosidades=['escuro','medio','claro'];
const KEY='atlas-mapa-efeitos-v1';
export const palettes={
 neon:{title:'Neon',tones:['#b58aff','#29f4d3','#ff608d','#ffb347','#54beff','#d8ff48','#ff74ed','#58f695']},
 pastel:{title:'Pastel',tones:['#d2bcff','#9ef5e9','#ffaec2','#ffdaa1','#abcfff','#eff9ae','#f5bdf9','#aff5bb']},
 classic:{title:'Clássica',tones:colors}
};
const modos={
 branch:['Por ramo','Cada tema tem sua cor. Use o lápis para mudar a cor de uma palavra.'],
 tones:['Tons do ramo','Cada tema tem sua cor. Os quatro tons do ramo vão do mais forte ao mais claro e se repetem.'],
 level:['Por nível','Os temas começam com a mesma cor. A cada nível, todos os ramos mudam de cor juntos.'],
 single:['Cor única','Todos os temas e palavras usam a cor escolhida.'],
 scale:['Tom por nível','Os temas têm a mesma cor. A cada nível, o tom clareia e a escala se repete após quatro tons.'],
 keywords:['Após o tema','Os temas mantêm suas cores. A partir da primeira palavra, a cor depende apenas do nível.']
};
export const nomesCores=['Violeta','Turquesa','Rosa','Âmbar','Azul','Lima','Orquídea','Verde'];
const tamanhos={uniform:18,theme:24,word:20,detail:16};
const labels={uniform:'Todos',theme:'Temas',word:'Palavras',detail:'Detalhes'};
const usaBase=modo=>['level','single','scale'].includes(modo);
export function corAutomatica(modo,tema){
 return usaBase(modo)||(!tema&&(modo==='keywords'||modo==='tones'));
}

// O livro mantém os pais antes dos filhos. Ligações livres, posição e
// recolhimento não alteram a distância de uma palavra ao centro.
export function niveisDoMapa(nodes){
 const niveis=new Map();
 for(const n of nodes)niveis.set(n.id,n.parent===null?0:niveis.get(n.parent)+1);
 return niveis;
}
export function coresDoMapa(nodes,mode,baseColor=0,niveis=niveisDoMapa(nodes)){
 const indices=new Map();
 for(const n of nodes){
  const nivel=niveis.get(n.id);
  let indice=n.color;
  if(nivel>0){
   if(mode==='level')indice=(baseColor+nivel-1)%colors.length;
   else if(mode==='single'||mode==='scale')indice=baseColor;
   else if(mode==='tones'&&nivel>1)indice=indices.get(n.parent);
   else if(mode==='keywords'&&nivel>1)indice=(nivel-1)%colors.length;
  }
  indices.set(n.id,indice);
 }
 return indices;
}
export function corDoNivel(indice,modo,nivel){
 const cor=topicColor(indice);
 if(nivel<2||!['tones','scale'].includes(modo))return cor;
 // Reiniciar a escala evita que as palavras mais distantes virem brancas.
 const tinta=[100,66,41,25][(nivel-1)%4];
 return tinta===100?cor:'color-mix(in srgb,'+cor+' '+tinta+'%,white)';
}
export function tamanhoBase(state,nivel){
 if(!nivel||state.sizeMode==='original')return 0;
 return state.sizes[state.sizeMode==='uniform'?'uniform':nivel===1?'theme':nivel===2?'word':'detail'];
}
// O ponto de partida é o tamanho escolhido no painel. Ajustes manuais e a
// estrela continuam sendo porcentagens, inclusive ao voltar ao modo padrão.
export function escalaDoTitulo(base,percentual){
 return {
  valor:base?base/16*percentual/100+'rem':percentual+'%',
  fator:percentual/100*(base?base/18:1)
 };
}
function amostra(mode,baseColor){
 const exemplo=[{id:0,parent:null,color:0}];
 for(const cor of [0,3]){
  for(let i=0;i<3;i++)exemplo.push({id:exemplo.length,parent:i?exemplo.length-1:0,color:cor});
 }
 const indices=coresDoMapa(exemplo,mode,baseColor);
 const linha=(y,inicio)=>[0,1,2].map(i=>{
  const cor=corDoNivel(indices.get(inicio+i),mode,i+1);
  return '<rect x="'+(15+i*19)+'" y="'+(y-3.5)+'" width="14" height="7" rx="3.5" fill="'+cor+'"/>';
 }).join('');
 return '<path d="M6 15 Q9 7 15 7H62 M6 15 Q9 23 15 23H62" fill="none" stroke="#9599b7" stroke-width="1.5"/>'+
  '<circle cx="5" cy="15" r="4" fill="#f1f2ff"/>'+linha(7,1)+linha(23,4);
}
function tamanhoGalaxias(valor){
 return Number.isInteger(valor)&&valor>=80&&valor<=150&&valor%5===0?valor:100;
}
export function appearance(raw){
 const value=raw&&typeof raw==='object'?raw:{};
 const state={palette:typeof value.palette==='string'&&Object.hasOwn(palettes,value.palette)?value.palette:'neon',shape:value.shape==='card'?'card':'pill'};
 state.colorMode=typeof value.colorMode==='string'&&Object.hasOwn(modos,value.colorMode)?value.colorMode:'branch';
 state.baseColor=Number.isInteger(value.baseColor)&&value.baseColor>=0&&value.baseColor<colors.length?value.baseColor:0;
 state.sizeMode=['uniform','level'].includes(value.sizeMode)?value.sizeMode:'original';
 state.sizes={...tamanhos};
 for(const key of Object.keys(tamanhos)){
  const num=value.sizes?.[key];
  if(Number.isInteger(num)&&num>=14&&num<=32)state.sizes[key]=num;
 }
 state.luz=luminosidades.includes(value.luz)?value.luz:'escuro';
 state.tamanhoGalaxias=tamanhoGalaxias(value.tamanhoGalaxias);
 for(const key of ['motion','stars','flow','orbit','cosmos','universo'])state[key]=value[key]!==false;
 return state;
}
export function activeEffects(state,reduced){
 const active=state.motion&&!reduced;
 return {active,flow:active&&state.flow,orbit:active&&state.orbit,stars:active&&state.stars};
}

// Recriar os nós ao editar não deve reiniciar a órbita nem as luzes.
export function syncPhase(layer){
 layer.style.setProperty('--map-phase',-(document.timeline?.currentTime??performance.now())+'ms');
 if(layer.id==='nodes'){
  // Os nós já estão no DOM. Contar sem medir o layout nem observar o scroll.
  const denso=layer.childElementCount>=80||layer.getElementsByClassName('pulse').length>12;
  layer.closest('#board').classList.toggle('fx-dense',denso);
 }
}

// O traçado pode permanecer idêntico ao marcar, digitar ou trocar de seleção.
// Conservar os elementos evita reconstruir os caminhos e reiniciar as luzes.
const desenhos=new WeakMap();
export function renderLights(layer,lights){
 const html=lights.join('');
 if(desenhos.get(layer)===html)return;
 desenhos.set(layer,html);
 layer.innerHTML=html;
 syncPhase(layer);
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
 const classe=(primary?'comet':'speck')+(index>=(primary?5:3)?' fx-extra':'');
 return '<i class="'+classe+'" style="--c:'+color+';animation-duration:'+duration+'s;animation-delay:calc(var(--map-phase,0ms) - '+delay+'s);offset-path:path(\''+path+'\')"></i>';
}
export function installEffects(board,onStyle,onScene){
 const byId=id=>document.getElementById(id);
 const open=byId('fx-open'),panel=byId('fx-panel'),colorsBox=byId('fx-colors');
 const galaxias=byId('fx-tamanho-galaxias'),valorGalaxias=byId('fx-tamanho-valor');
 const play=byId('fx-play'),media=matchMedia('(prefers-reduced-motion: reduce)');
 const read=()=>{
  try{return appearance(JSON.parse(localStorage.getItem(KEY)))}catch{return appearance()}
 };
 const state=read();
 let anterior;
 byId('fx-base').innerHTML=nomesCores.map((nome,i)=>
  '<button type="button" data-base="'+i+'" title="'+nome+'" aria-label="'+nome+'" style="--swatch:'+topicColor(i)+'"></button>'
 ).join('');
 byId('fx-sliders').innerHTML=Object.entries(labels).map(([key,nome])=>
  '<label>'+nome+'<input type="range" min="14" max="32" step="1" aria-label="Tamanho · '+nome+'" data-size="'+key+'"><output></output></label>'
 ).join('');
 byId('stars').innerHTML=sky();
 byId('fx-modes').innerHTML=Object.entries(modos).map(([key,[title,tip]])=>
  '<button type="button" data-color-mode="'+key+'" title="'+tip+'"><svg viewBox="0 0 68 30" aria-hidden="true"></svg>'+title+'</button>'
 ).join('');
 colorsBox.innerHTML=Object.entries(palettes).map(([key,{title,tones}])=>
  '<button type="button" data-palette="'+key+'"><span aria-hidden="true">'+
   tones.slice(0,5).map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+title+'</button>'
 ).join('');
 function ajustarGalaxias(){
  const valor=state.tamanhoGalaxias;
  board.style.setProperty('--tamanho-galaxias',String(valor/100));
  galaxias.value=String(valor);
  galaxias.setAttribute('aria-valuetext',valor+'%');
  valorGalaxias.value=valor+'%';
 }
 function paint(){
  const {active,flow,orbit,stars}=activeEffects(state,media.matches);
  const style=document.body.style;
  palettes[state.palette].tones.forEach((c,i)=>style.setProperty('--map-color-'+i,c));
  document.body.dataset.luz=state.luz;
  if(anterior?.tamanhoGalaxias!==state.tamanhoGalaxias)ajustarGalaxias();
  for(const btn of panel.querySelectorAll('[data-luz]'))btn.setAttribute('aria-pressed',String(btn.dataset.luz===state.luz));
  board.classList.toggle('fx-universo',state.universo);
  board.dataset.palette=state.palette;
  board.dataset.shape=state.shape;
  board.dataset.colorMode=state.colorMode;
  for(const btn of panel.querySelectorAll('[data-color-mode]')){
   btn.setAttribute('aria-pressed',String(btn.dataset.colorMode===state.colorMode));
   if(anterior?.baseColor!==state.baseColor)btn.querySelector('svg').innerHTML=amostra(btn.dataset.colorMode,state.baseColor);
  }
  byId('fx-base-row').hidden=!usaBase(state.colorMode);
  for(const btn of panel.querySelectorAll('[data-base]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.base)===state.baseColor));
  for(const btn of panel.querySelectorAll('[data-size-mode]'))btn.setAttribute('aria-pressed',String(btn.dataset.sizeMode===state.sizeMode));
  byId('fx-size-options').hidden=state.sizeMode==='original';
  byId('fx-depth-tip').hidden=state.sizeMode!=='level';
  for(const slider of panel.querySelectorAll('[data-size]')){
   const key=slider.dataset.size;
   slider.parentElement.hidden=(key==='uniform')!==(state.sizeMode==='uniform');
   slider.value=state.sizes[key];
   slider.nextElementSibling.value=slider.value+' px';
   slider.setAttribute('aria-valuetext',slider.value+' pixels');
  }
  if(anterior?.colorMode!==state.colorMode)byId('fx-mode-tip').textContent=modos[state.colorMode][1];
  for(const [name,on] of Object.entries({active,flow,orbit,stars}))board.classList.toggle('fx-'+name,on);
  board.classList.toggle('fx-cosmos',active&&state.cosmos);
  open.classList.toggle('fx-on',active);
  for(const btn of panel.querySelectorAll('[data-palette]'))btn.setAttribute('aria-pressed',String(btn.dataset.palette===state.palette));
  for(const btn of panel.querySelectorAll('[data-shape]'))btn.setAttribute('aria-pressed',String(btn.dataset.shape===state.shape));
  play.innerHTML=icon(active?'pause':'play')+(active?'Pausar':'Ativar');
  play.setAttribute('aria-label',active?'Pausar animações':'Ativar animações');
  play.disabled=media.matches;
  byId('fx-reduced').hidden=!media.matches;
  for(const btn of panel.querySelectorAll('[data-layer]')){
   btn.setAttribute('aria-checked',String(state[btn.dataset.layer]));
   btn.disabled=!active&&btn.dataset.layer!=='universo';
  }
  if(anterior){
   const medir=anterior.sizeMode!==state.sizeMode||Object.keys(tamanhos).some(k=>state.sizes[k]!==anterior.sizes[k]);
   const colorir=anterior.colorMode!==state.colorMode||anterior.baseColor!==state.baseColor;
   if(medir||colorir)onStyle?.(medir,colorir);
   const luzMudou=anterior.luz!==state.luz,cenarioMudou=anterior.universo!==state.universo;
   if(luzMudou||cenarioMudou)onScene?.(luzMudou,cenarioMudou);
  }
  anterior={...state,sizes:{...state.sizes}};
 }
 function save(){
  paint();
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 }
 const anchor=()=>open.hidden?byId('bar-more'):open;
 function close(focus=false){
  panel.hidden=true;open.setAttribute('aria-expanded','false');
  if(focus){
   const editor=byId('map-title-editor');
   const target=editor&&!editor.hidden?editor:anchor();
   target.focus({preventScroll:true});
  }
 }
 function place(){
  if(panel.hidden)return;
  const r=anchor().getBoundingClientRect(),acima=r.top>innerHeight-r.bottom;
  const margem=Math.max(8,(acima?innerHeight-r.top:r.bottom)+8);
  panel.style.top=acima?'auto':margem+'px';
  panel.style.bottom=acima?margem+'px':'auto';
  panel.style.maxHeight=Math.max(100,innerHeight-margem-12)+'px';
  panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,(r.width?r.right+16:innerWidth-8)-panel.offsetWidth))+'px';
 }
 open.onclick=()=>{
  if(!panel.hidden){close(true);return}
  panel.hidden=false;panel.scrollTop=0;open.setAttribute('aria-expanded','true');place();
  byId('fx-close').focus({preventScroll:true});
 };
 byId('fx-close').onclick=()=>close(true);
 // Durante o arraste, só o fundo e o percentual mudam. Grave ao soltar.
 galaxias.onchange=save;
 panel.addEventListener('input',e=>{
  if(e.target===galaxias){
   state.tamanhoGalaxias=tamanhoGalaxias(galaxias.valueAsNumber);
   ajustarGalaxias();
   return;
  }
  const key=e.target.dataset.size;
  if(!Object.hasOwn(tamanhos,key))return;
  state.sizes[key]=e.target.valueAsNumber;
  save();
 });
 panel.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const {palette,shape,layer,colorMode,sizeMode,base,luz}=btn.dataset;
  if(luminosidades.includes(luz))state.luz=luz;
  else if(colorMode)state.colorMode=colorMode;
  else if(sizeMode)state.sizeMode=sizeMode;
  else if(base!==undefined)state.baseColor=Number(base);
  else if(palette)state.palette=palette;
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
 window.addEventListener('storage',e=>{if(e.key===KEY){Object.assign(state,read());paint()}});
 media.addEventListener('change',paint);
 function visibilidade(){
  board.classList.toggle('fx-hidden',document.hidden);
 }
 document.addEventListener('visibilitychange',visibilidade);
 visibilidade();
 paint();
 return state;
}

// A mesma marca para títulos, ramos e palavras. Sem nós extras quando desmarcado.
const planeta='<i class="pulse-space" aria-hidden="true"><i class="pulse-orbit"></i>'+
 '<i class="pulse-star">'+icon('star')+'</i></i>';
export function marcaEssencial(n){return n.pulse?planeta:''}

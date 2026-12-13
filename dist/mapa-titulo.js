import {clamp,find,rootOf} from './mapa-modelo.js';

// Um campo nativo fora do plano ampliado mantém o cursor legível no zoom mínimo.
// A página e o tópico são resolvidos por ID para não escrever na aba errada.
export function tituloDireto({page,board,tabs,scale,save,notify,addChild,finDeEdicion}){
 const input=document.createElement('input');
 input.id='map-title-editor';
 input.hidden=true;
 input.maxLength=120;
 input.autocomplete='off';
 input.enterKeyHint='done';
 input.title='Enter para salvar · Esc para cancelar';
 document.body.append(input);
 let active=null;
 function anchor(){
  if(!active||page().id!==active.pageId)return null;
  return active.tab?tabs.querySelector('[aria-current] .name'):
   document.getElementById('n-'+active.id)?.querySelector('.title-text');
 }
 function place(){
  if(!active)return;
  const label=anchor();
  if(!label){finish(false);return}
  label.classList.add('editing-name');
  const rect=label.getBoundingClientRect(),style=getComputedStyle(label);
  const z=active.tab?1:scale();
  const size=clamp(parseFloat(style.fontSize)*z,16,32);
  const bounds=active.tab?tabs.getBoundingClientRect():board.getBoundingClientRect();
  const available=Math.max(120,bounds.right-bounds.left-16);
  const width=Math.min(available,Math.max(active.create?144:128,rect.width+26,Math.min(420,input.value.length*size*.59+26)));
  const height=Math.max(36,size*1.5+6);
  const left=clamp(rect.left+(rect.width-width)/2,bounds.left+8,bounds.right-width-8);
  const top=clamp(rect.top+(rect.height-height)/2,4,innerHeight-height-4);
  Object.assign(input.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',
   fontSize:size+'px',fontWeight:style.fontWeight,letterSpacing:style.letterSpacing,color:style.color});
  input.style.setProperty('--accent-title',style.getPropertyValue('--c').trim()||'#b49aff');
 }
 function start(n,tab=false,create=null,tutor=false){
  if(active)finish(true);
  active={pageId:page().id,id:n.id,original:n.title,tab,create};
  input.toggleAttribute('data-titulo-libre',!!page().libre&&n===rootOf(page()));
  input.value=create?'':n.title;
  input.lang=tutor?'es-AR':'pt-BR';
  input.placeholder=create?(tutor?'Palabra clave':'Palavra-chave'):'';
  input.title=tutor?'Enter crea otro nodo al lado · Tab crea uno debajo · Esc cancela':
   create?'Enter cria ao lado · Tab cria abaixo · Esc cancela':'Enter para salvar · Esc para cancelar';
  input.enterKeyHint=create?'next':'done';
  input.setAttribute('aria-label',create?input.placeholder:n===rootOf(page())?'Título da página':'Título do tópico');
  input.hidden=false;place();if(!active)return;
  input.focus({preventScroll:true});input.select();
 }
 function finish(apply,defer=false,key=''){
  if(!active)return;
  const {pageId,id,original,create,tab}=active;
  anchor()?.classList.remove('editing-name');
  active=null;
  finDeEdicion?.(input);input.hidden=true;
  const value=input.value.trim();
  if(create){create(apply?value:'',key,defer);return}
  if(!apply)return;
  const n=page().id===pageId&&find(page(),id);
  if(!n||n.title!==original){notify('Esse título mudou em outra aba. Confira a versão atual.');return}
  if(value&&value!==original)save(n,value,defer);
  if(!tab&&key==='Tab')addChild?.(n);
 }
 // Sólo la selección automática de un título recién abierto admite
 // el atajo del mapa. Al colocar el cursor, vuelve a ser edición normal.
 function seleccionInicial(target,id){
  return target===input&&!!active&&!active.tab&&!active.create&&!active.touched&&
   active.id===id&&active.pageId===page().id&&input.value===active.original&&
   input.selectionStart===0&&input.selectionEnd===input.value.length;
 }
 input.onpointerdown=()=>{if(active)active.touched=true};
 input.onkeydown=e=>{
  if(active&&!['Delete','Backspace'].includes(e.key))active.touched=true;
  if(e.isComposing||!['Enter','Escape','Tab'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  if(e.repeat&&e.key==='Enter')return;
  finish(e.key!=='Escape',false,e.shiftKey&&e.key==='Tab'?'ShiftTab':e.key);
  if(!active)board.focus({preventScroll:true});
 };
 // Efeitos e a marca de memória do rascunho não interrompem a digitação.
 const effects=el=>el?.closest?.('#tu-trazo,.mt-canto,[data-digitar],#ba-area,#tramo-bar .tr-escribir,#tramo-bar .tr-rama,#tramo-bar .tr-conectar,#bar-more,#bar-options,#fx-open,#fx-panel,[data-do=pin-draft],[data-do=memory-draft],[data-do=otra],[data-do=teclas-nodo],[data-do=laminas],#teclas-nodo');
 input.onblur=e=>{if(!active?.pausa&&!effects(e?.relatedTarget))finish(true)};
 input.oninput=()=>{if(active)active.touched=true;place()};
 // Salve antes da ação seguinte, mantendo os botões e as abas sob o ponteiro.
 document.addEventListener('pointerdown',e=>{if(active&&!active.pausa&&e.target!==input&&!effects(e.target))finish(true,true)},true);
 window.addEventListener('pagehide',()=>finish(true));
 tabs.addEventListener('scroll',place);
 // Un caso abierto desde el campo es una pausa, no una confirmación.
 function suspender(){
  const token=active;
  if(!token)return ()=>{};
  const inicio=input.selectionStart,fin=input.selectionEnd,direccion=input.selectionDirection;
  token.pausa=true;
  return ()=>{
   if(active!==token)return;
   token.pausa=false;
   if(page().id!==token.pageId||input.hidden)return;
   place();
   if(active!==token)return;
   input.focus({preventScroll:true});input.setSelectionRange(inicio,fin,direccion);
  };
 }
 return {start,place,finish,seleccionInicial,suspender,id:()=>active?.pageId===page().id?active.id:null};
}

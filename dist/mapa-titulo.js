import {clamp,find,rootOf} from './mapa-modelo.js';

// Um campo nativo fora do plano ampliado mantém o cursor legível no zoom mínimo.
// A página e o tópico são resolvidos por ID para não escrever na aba errada.
export function tituloDireto({page,board,tabs,scale,save,notify}){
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
  const width=Math.min(available,Math.max(128,rect.width+26,Math.min(420,input.value.length*size*.59+26)));
  const height=Math.max(36,size*1.5+6);
  const left=clamp(rect.left+(rect.width-width)/2,bounds.left+8,bounds.right-width-8);
  const top=clamp(rect.top+(rect.height-height)/2,4,innerHeight-height-4);
  Object.assign(input.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',
   fontSize:size+'px',fontWeight:style.fontWeight,letterSpacing:style.letterSpacing,color:style.color});
  input.style.setProperty('--accent-title',style.getPropertyValue('--c').trim()||'#b49aff');
 }
 function start(n,tab=false){
  if(active)finish(true);
  active={pageId:page().id,id:n.id,original:n.title,tab};
  input.value=n.title;
  input.setAttribute('aria-label',n===rootOf(page())?'Título da página':'Título do tópico');
  input.hidden=false;place();
  input.focus({preventScroll:true});input.select();
 }
 function finish(apply,defer=false){
  if(!active)return;
  const {pageId,id,original}=active;
  anchor()?.classList.remove('editing-name');
  active=null;
  input.hidden=true;
  const value=input.value.trim();
  if(!apply||!value||value===original)return;
  const n=page().id===pageId&&find(page(),id);
  if(!n||n.title!==original){notify('Esse título mudou em outra aba. Confira a versão atual.');return}
  save(n,value,defer);
 }
 input.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape','Tab'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  finish(e.key!=='Escape');
  board.focus({preventScroll:true});
 };
 input.onblur=()=>finish(true);
 input.oninput=place;
 // Salve antes da ação seguinte, mantendo os botões e as abas sob o ponteiro.
 document.addEventListener('pointerdown',e=>{if(active&&e.target!==input)finish(true,true)},true);
 window.addEventListener('pagehide',()=>finish(true));
 tabs.addEventListener('scroll',place);
 return {start,place};
}

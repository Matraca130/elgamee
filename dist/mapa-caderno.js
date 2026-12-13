import {vincular,soltar} from './mapa-pares.js';
import {coordinar,puntosVisibles,temaDe} from './mapa-puntos.js';
import {icon} from './mapa-icones.js';
import {clamp,find,uid,topicColor,descendants} from './mapa-modelo.js';
import {abrirImagem} from './mapa-imagem.js';

const $=s=>document.querySelector(s);
const panel=$('#recall'),sheets=$('#sheets'),divider=$('#split-bar'),outer=$('#rec-resize');
const popup=$('#memo-pop'),wire=$('#memory-wire'),hint=$('#wire-hint');
const phone=matchMedia('(max-width:720px)');
const el=(tag,cls='',text='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};
const name=(b,t)=>{b.title=t;b.setAttribute('aria-label',t)};
function button(i,t,run,cls=''){
 const b=el('button',cls);b.type='button';b.innerHTML=icon(i);name(b,t);b.onclick=run;return b;
}
function readPref(key){
 try{return Number(localStorage.getItem('atlas-memoria-'+key))||0}catch{return 0}
}
function setPref(key,n){try{localStorage.setItem('atlas-memoria-'+key,String(n))}catch{}}

// A captura mantém o arraste ativo ao passar da folha para o mapa.
function drag(handle,start){
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();handle.setPointerCapture(e.pointerId);
  const action=start(e);
  handle.onpointermove=p=>{if(p.pointerId===e.pointerId)action.move(p)};
  handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=p=>{
   if(p.pointerId!==e.pointerId)return;
   handle.onpointermove=handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=null;
   action.end(p,p.type!=='pointerup');
  };
 };
}
function autoHeight(field,h){
 if(h){field.style.height=h+'px';return}
 field.style.height='0px';
 field.style.height=clamp(field.scrollHeight+2,38,520)+'px';
}
function visibleRows(p,selected){
 // As bandeiras representam o próprio tópico, sem uma segunda cópia do título.
 const branch=selected&&descendants(p,selected.id);
 const flags=p.nodes.filter(n=>n.forgot);
 if(branch)flags.sort((a,b)=>Number(branch.has(b.id))-Number(branch.has(a.id)));
 return [...flags.map(n=>({id:n.id,flag:true,side:n.memorySide||0,title:n.title})),...p.memory];
}

export function caderno({page,selected,save,commit,mark,choose,modal,checkpoint,prepareLink,refreshPoints,reverTermo,corVisivel=n=>topicColor(n.color)}){
 let active=null,glow=null,pending=null,section='lists',lastDual;
 const larguraInicial=readPref('largura'),alturaInicial=readPref('altura');
 let width=larguraInicial,height=alturaInicial,dimensoes={},aoAjustar;
 function configurarPainel(dados,aoSalvar){
  aoAjustar=aoSalvar;
  dimensoes=dados||{};
  const area=panel.parentElement.getBoundingClientRect();
  width=dimensoes.largura?area.width*dimensoes.largura:larguraInicial;
  height=dimensoes.altura?area.height*dimensoes.altura:alturaInicial;
  if(!panel.hidden)sizePanel();
 }
 const concealed=new Set(),cache=new Map(),slots=new Map(),panes=[];
 let links,focusRow=null;
 const roles=['Explicación','Punto clave'];
 function points(){
  const p=page();
  if(active===p&&panes[p.memoryDual?1:0].hidden)return new Map();
  return puntosVisibles(visibleRows(p),p.nodes[0].id,active===p?concealed:undefined);
 }
 function equalize(current){
  if(!enabled()||!page().memoryDual||panes.some(p=>p.hidden))return;
  if(current){
   // La escritura modifica solo una fila, incluso en listas extensas.
   const other=cache.get(links.pareja(current)?.id)||slots.get(current.id);
   const own=cache.get(current.id);
   if(!other||!own)return;
   own.root.style.minHeight=other.root.style.minHeight='';
   own.root.style.minHeight=other.root.style.minHeight=Math.max(own.root.offsetHeight,other.root.offsetHeight)+'px';
   return;
  }
  const [a,b]=panes.map(p=>[...p.list.children]);
  if(a.length!==b.length)return;
  for(const row of [...a,...b])row.style.minHeight='';
  const heights=a.map((row,i)=>Math.max(row.offsetHeight,b[i].offsetHeight));
  heights.forEach((h,i)=>a[i].style.minHeight=b[i].style.minHeight=h+'px');
 }
 function refresh(){draw();refreshPoints()}
 function reveal(id){
  const item=cache.get(id);
  if(!item||!item.root.isConnected)return;
  light(item.root.dataset.topic,false,false,id);
  item.root.scrollIntoView({block:'nearest',inline:'nearest'});
  (item.field||item.label).focus({preventScroll:true});
 }
 const enabled=()=>!panel.hidden&&section==='lists';
 const note=id=>page().memory.find(m=>m.id===id);
 const nodeEl=id=>document.getElementById('n-'+id);
 const caption=side=>page().memoryDual?roles[side]:'Lista';
 const fieldLabel=(side,draft)=>page().memoryDual?(draft?'Escribir en ':'Editar ')+roles[side]:(draft?'Escrever na Lista':'Anotação da Lista');
 const inSheet=(row,side)=>page().memoryDual?row.side===side:side===0;
 function fitSheets(){
  const full=sheets.clientWidth;
  if(!full)return;
  const min=Math.min(140,Math.floor((full-14)/2));
  const left=clamp((full-14)*page().memorySplit/100,min,full-14-min);
  sheets.style.setProperty('--left',left+'px');
  divider.setAttribute('aria-valuenow',Math.round(100*left/Math.max(1,full-14)));
  for(const pane of panes)for(const field of pane.list.querySelectorAll('textarea')){
   const m=cache.get(field.closest('.memo-row').dataset.row)?.row;
   if(field.offsetWidth)autoHeight(field,m?.image?0:m?.h);
  }
  equalize();
 }
 function sizePanel(){
  const total=panel.parentElement.getBoundingClientRect();
  const vertical=phone.matches;
  outer.setAttribute('aria-orientation',vertical?'horizontal':'vertical');
  const min=vertical?Math.min(215,total.height*.47):page().memoryDual?Math.min(395,total.width-312):302;
  const max=vertical?Math.max(min,total.height-155):Math.max(min,total.width-310);
  const value=clamp(vertical?height||total.height*.47:width||(page().memoryDual?Math.max(515,total.width*.43):Math.max(365,total.width*.285)),min,max);
  outer.setAttribute('aria-valuemin',Math.round(min));outer.setAttribute('aria-valuemax',Math.round(max));outer.setAttribute('aria-valuenow',Math.round(value));
  panel.style.setProperty('--extent',value+'px');
  fitSheets();return value;
 }
 function resizePanel(value,persist){
  if(phone.matches)height=value;else width=value;
  const next=sizePanel();
  if(persist){
   const eixo=phone.matches?'altura':'largura';
   if(!aoAjustar){setPref(eixo,next);return}
   const area=panel.parentElement.getBoundingClientRect();
   dimensoes={...dimensoes,[eixo]:value?next/Math.max(1,phone.matches?area.height:area.width):0};
   aoAjustar(dimensoes);
  }
 }
 drag(outer,e=>{
  const initial=sizePanel();
  const size=p=>initial+(phone.matches?e.clientY-p.clientY:e.clientX-p.clientX);
  return {move:p=>resizePanel(size(p)),end:(p,cancel)=>resizePanel(cancel?initial:size(p),true)};
 });
 outer.onkeydown=e=>{
  const dir=phone.matches?{ArrowUp:1,ArrowDown:-1}:{ArrowLeft:1,ArrowRight:-1};
  if(!dir[e.key])return;
  e.preventDefault();resizePanel(sizePanel()+dir[e.key]*24,true);
 };
 outer.ondblclick=()=>resizePanel(0,true);
 window.addEventListener('resize',()=>{if(!panel.hidden)sizePanel()});
 drag(divider,()=>{
  const current=page(),start=current.memorySplit,bounds=sheets.getBoundingClientRect();
  const ratio=p=>clamp(100*(p.clientX-bounds.left-7)/Math.max(1,bounds.width-14),15,85);
  return {move:p=>{current.memorySplit=ratio(p);fitSheets()},end:(p,cancel)=>{
   if(current!==page())return;
   current.memorySplit=cancel?start:ratio(p);fitSheets();save();
  }};
 });
 divider.onkeydown=e=>{
  const key=e.key;if(!['ArrowRight','ArrowLeft','Home','End','Enter'].includes(key))return;
  e.preventDefault();e.stopPropagation();
  page().memorySplit=({Home:15,End:85,Enter:50})[key]??clamp(page().memorySplit+(key==='ArrowRight'?4:-4),15,85);
  fitSheets();save();
 };
 divider.ondblclick=()=>{page().memorySplit=50;fitSheets();save()};
 $('#divide').onclick=()=>{
  cancel();clearGlow();concealed.clear();
  panes.forEach(p=>p.hidden=false);
  commit(()=>{page().memoryDual=!page().memoryDual},false);
 };
 function setSection(to){
  if(section!==to&&(to==='errores'||section==='errores'))$('#rec-scroll').scrollTop=0;
  section=to;cancel();clearGlow();closeMenu();
  for(const b of document.querySelectorAll('#rec-nav button')){
   const on=b.dataset.section===to;
   b.setAttribute('aria-pressed',on);document.getElementById(b.dataset.section).hidden=!on;
  }
  $('#rec-scroll').hidden=to==='lists'||to==='olvidos';$('#divide').hidden=to!=='lists';
  $('#miss-tools').hidden=to!=='olvidos'&&to!=='explain';
  $('#olvidos').hidden=to!=='olvidos';
  if(enabled())draw();
  sizePanel();
 }
 function closeMenu(){popup.hidden=true;popup.replaceChildren()}
 function paint(){
  const on=enabled()&&glow;

  for(const n of document.querySelectorAll('.memory-glow'))if(n.dataset.id!==on)n.classList.remove('memory-glow');
  if(on)nodeEl(on)?.classList.add('memory-glow');
  const origin=links?.indice.get(pending);
  for(const item of cache.values()){
   const lit=!!on&&item.root.dataset.topic===on&&(!focusRow||item.row.id===focusRow||links.pareja(item.row)?.id===focusRow);
   item.root.classList.toggle('pair-target',page().memoryDual&&!!origin&&origin.side!==item.row.side&&!concealed.has(item.row.id));
   item.root.classList.toggle('lit',lit);
   item.link.setAttribute('aria-pressed',String(lit||pending===item.root.dataset.row));
  }
 }
 function clearGlow(){glow=focusRow=null;paint()}
 function light(id,fromMap=false,toggle=true,rowId=null){
  if(!enabled())return;
  if(fromMap)$('#board').classList.remove('from-memory');
  const matches=[...cache.values()].filter(a=>a.root.dataset.topic===id&&a.root.isConnected);
  glow=(!matches.length||(toggle&&glow===id&&focusRow===rowId))?null:id;
  focusRow=glow?rowId:null;
  const origin=links.indice.get(focusRow);
  if(origin)refreshPoints(origin.side?origin.id:links.pareja(origin)?.id);
  if(glow){
   if(fromMap){
    const seen=new Set();
    for(const a of matches){
     if(!seen.has(a.root.parentElement))a.root.scrollIntoView({block:'nearest',inline:'nearest'});
     seen.add(a.root.parentElement);
    }
   }else{choose(find(page(),id));$('#board').classList.add('from-memory')}
  }
  paint();
 }
 function cancel(){
  const prev=pending;
  pending=null;
  $('#board').classList.remove('memo-picking');
  document.querySelector('.memo-target')?.classList.remove('memo-target');
  hint.hidden=wire.hidden=true;
  if(prev)paint();
  return !!prev;
 }
 function startLink(id){
  if(!note(id))return;
  prepareLink();clearGlow();pending=id;hint.hidden=false;
  hint.firstChild.textContent=page().memoryDual?'Elegí un tema del mapa o una fila del otro lado ':'Toque em um tópico para conectar ';
  $('#board').classList.add('memo-picking');paint();
 }
 function connectPair(id){
  const source=note(pending),target=links.indice.get(id);
  if(!source||!target||source.side===target.side||concealed.has(id))return false;
  cancel();
  commit(()=>vincular(page(),source,target),false);
  reveal(source.side?source.id:id);
  return true;
 }
 function connectTo(node){
  if(!pending)return false;
  const row=note(pending);cancel();
  if(row&&node){
   const other=links.pareja(row);
   commit(()=>{
    // Las notas libres de un par comparten ancla. Una marca siempre
    // representa su propio tema, por lo que soltarla permite cambiarlo.
    if(other?.flag&&other.id!==node.id)soltar(page(),row.id);
    if(other&&!other.flag){
     vincular(page(),row,other);
     // El tema queda en la explicación incluso si se arrastra el punto.
     const [left,right]=row.side?[other,row]:[row,other];
     left.topic=node.id;
     right.topic=null;
    }else row.topic=node.id;
   },false);
   light(node.id,false,false,row.id);
  }
  return true;
 }
 hint.querySelector('button').onclick=cancel;
 function makeGrip(b,row){
  const click=()=>{
   if(!row.topic&&!links.pareja(row))startLink(row.id);
   else light(links.destino(row),false,true,row.id);
  };
  // Clicar mostra a ligação. Arrastar também permite trocar o destino.
  b.onclick=e=>{if(!e.detail)click()};
  drag(b,e=>{
   const rect=b.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   const hit=p=>document.elementFromPoint(p.clientX,p.clientY)?.closest('#nodes .node,.memo-row.pair-target');
   let moved=false;
   function move(p){
    if(!moved&&Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)<5)return;
    if(!moved){moved=true;startLink(row.id);hint.hidden=true}
    if(pending!==row.id)return;
    const tx=p.clientX,ty=p.clientY,d=(tx-x)*.44;
    wire.hidden=false;
    wire.lastElementChild.setAttribute('d',`M${x} ${y} C${x+d} ${y} ${tx-d} ${ty} ${tx} ${ty}`);
    document.querySelector('.memo-target')?.classList.remove('memo-target');
    hit(p)?.classList.add('memo-target');
   }
   return {move,end:(p,aborted)=>{
    if(aborted){cancel();return}
    if(!moved){const prev=pending;cancel();if(prev!==row.id)click();return}
    const target=hit(p);
    if(target?.dataset.row)connectPair(target.dataset.row);
    else if(target)connectTo(find(page(),target.dataset.id));
    else cancel();
   }};
  });
 }
 function remove(row){
  if(row.flag)mark(find(page(),row.id));
  else commit(()=>{page().memory=page().memory.filter(m=>m.id!==row.id)},false);
  concealed.delete(row.id);
 }
 function clearSide(side){
  const p=page(),label=caption(side);
  modal(p.memoryDual?'¿Vaciar '+label+'?':'Limpar a lista?',
   p.memoryDual?'<p>Se quitarán las notas y marcas de esta columna. Se conservarán la otra columna y los temas del mapa. Podés deshacer el cambio.</p>':'<p>As anotações e as bandeiras desta lista serão removidas. Os tópicos do mapa serão mantidos. Você pode desfazer a limpeza.</p>',()=>{
    if(p!==page())return;
    cancel();panes[side].hidden=false;
    commit(()=>{
     for(const n of p.nodes)if(n.forgot&&(!p.memoryDual||n.memorySide===side))n.forgot=false;
     p.memory=p.memory.filter(m=>!inSheet(m,side));
    },false);
   },p.memoryDual?'Vaciar':'Limpar',true);
 }
 function newRow(side){return {id:uid(),text:'',topic:null,side,w:100,h:0,image:''}}
 function ink(side,row,partner){
  const p=page();
  abrirImagem({paper:true,image:row?.image||'',save:image=>{
   if(page()!==p)return;
   if(!row&&image)commit(()=>{
    const entry={...newRow(side),image};
    p.memory.push(entry);
    if(partner)vincular(p,entry,partner);
   },false);
   else if(!row)return;
   else if(!image&&!row.text.trim())remove(row);
   else commit(()=>{row.image=image},false);
   panes[side].draft?.root.scrollIntoView({block:'nearest'});
  }});
 }
 function menu(row,b){
  closeMenu();
  const p=page(),side=p.memoryDual?row.side:0;
  const option=(i,text,run,cls)=>{
   const o=button(i,text,()=>{closeMenu();b.focus({preventScroll:true});run()},cls);
   o.append(el('span','',text));popup.append(o);
  };
  const other=links.pareja(row);
  if(other)option('unlinked','Separar el par',()=>commit(()=>{
   soltar(p,row.id);
   // Si se vinculaban por el mismo tema, conservarlo en la explicación
   // o en la marca y liberar la nota, sin perder el texto.
   if(temaDe(row)&&temaDe(row)===temaDe(other)){
    const note=row.flag?other:other.flag?row:row.side?row:other;
    note.topic=null;
   }
  },false));
  if(!row.flag){
   option('link',p.memoryDual?'Vincular con otra fila o tema':row.topic?'Trocar tópico':'Conectar a tópico',()=>startLink(row.id));
   if(row.topic)option('unlinked',p.memoryDual?'Desconectar del tema':'Desconectar do tópico',()=>commit(()=>{row.topic=null},false));
   option('pen',row.image?'Editar manuscrito':'Escrever à mão',()=>ink(side,row));
   if(row.w!==100||row.h)option('fit','Restaurar tamanho',()=>commit(()=>{row.w=100;row.h=0},false));
  }
  if(p.memoryDual)option('split','Mover a '+roles[1-side],()=>{
   commit(()=>{if(row.flag)find(p,row.id).memorySide=1-side;else row.side=1-side},false);
   cache.get(row.id)?.root.scrollIntoView({block:'nearest'});
  });
  option('hidden','Ocultar item',()=>{concealed.add(row.id);refresh()});
  if(!row.flag)option('trash','Apagar anotação',()=>remove(row),'danger');
  const r=b.getBoundingClientRect();
  popup.hidden=false;
  popup.style.left=clamp(r.right-popup.offsetWidth,6,innerWidth-popup.offsetWidth-6)+'px';
  popup.style.top=(r.bottom+popup.offsetHeight<innerHeight?r.bottom:Math.max(6,r.top-popup.offsetHeight))+'px';
  popup.firstChild.focus({preventScroll:true});
 }
 document.addEventListener('pointerdown',e=>{
  if(!popup.contains(e.target))closeMenu();
  if(!pending||e.target.closest('#board,#wire-hint'))return;
  const target=e.target.closest('.memo-row.pair-target');
  if(target){
   e.preventDefault();e.stopPropagation();connectPair(target.dataset.row);return;
  }
  if(e.target.closest('.memo-link'))return;
  cancel();
 },true);
 document.addEventListener('keydown',e=>{
  if(pending&&['Enter',' '].includes(e.key)&&e.target.closest('.pair-target .memo-link')){
   e.preventDefault();e.stopPropagation();connectPair(e.target.closest('.memo-row').dataset.row);return;
  }
  if(document.querySelector('dialog[open]')||e.target.id==='map-title-editor')return;
  if(e.key==='Escape'&&(!popup.hidden||pending||glow)){
   e.preventDefault();e.stopPropagation();cancel();clearGlow();closeMenu();
  }
 },true);
 function resizeRow(row,handle,area,field){
  const update=(w,h)=>{
   row.w=clamp(Math.round(w),25,100);row.h=clamp(Math.round(h),38,1200);
   area.style.width=row.w+'%';autoHeight(field,row.image?0:row.h);
   if(row.image)area.querySelector('.memo-ink').style.height=row.h+'px';
   equalize(row);
  };
  drag(handle,e=>{
   const old={w:row.w,h:row.h},h=row.image?area.querySelector('.memo-ink').offsetHeight:field.offsetHeight,w=area.offsetWidth,total=area.parentElement.clientWidth;
   const move=p=>{
    update((w+p.clientX-e.clientX)*100/total,h+p.clientY-e.clientY);
   };
   return {move,end:(p,cancelled)=>{
    if(cancelled){Object.assign(row,old);draw()}
    else{move(p);save()}
   }};
  });
  handle.onkeydown=e=>{
   const delta={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-5,0],ArrowRight:[5,0]}[e.key];
   if(!delta)return;
   e.preventDefault();update(row.w+delta[0],(row.image?area.querySelector('.memo-ink').offsetHeight:field.offsetHeight)+delta[1]);save();
  };
  handle.onclick=e=>{if(!e.detail){row.w=100;row.h=0;draw();save()}};
 }
 function makeItem(row,side,draft=false,partner=null){
  const root=el('li','memo-row'),link=button('link','Conectar',null,'memo-link');
  const body=el('div','memo-body'),actions=el('div','memo-actions');
  const more=button('more','Opções do item',()=>menu(row,more),'memo-more');
  const show=button('eye','Revelar item',()=>{
   if(!concealed.delete(row.id))return;
   refresh();
   const termo=row.flag?find(page(),row.id):{id:row.id,title:row.text,note:''};
   if(termo?.title.trim())reverTermo?.(termo,root);
  },'memo-reveal');
  show.append('Mostrar');
  root.append(link,body,actions,show);
  root.dataset.row=row.id;
  const item={root,link,body,row,show,side};
  if(row.flag){
   root.classList.add('memo-flag');
   link.onclick=()=>light(links.destino(row),false,true,row.id);
   const label=button('dot',row.title,link.onclick,'memo-name');label.textContent=row.title;
   body.append(label);item.label=label;
   actions.append(button('minus','Retirar da Memória · '+row.title,()=>remove(row),'memo-done'),more);
  }else{
   const area=el('div','memo-area'),field=el('textarea','memo-text');
   const grip=button('resize','Ajustar largura e altura com o mouse, toque ou setas',null, 'memo-size');
   const drawing=button('pen','Editar escrita à mão',()=>ink(side,row),'memo-ink');
   const pen=button('pen',page().memoryDual?'Escribir a mano en '+roles[side]:'Escrever à mão na Lista',()=>ink(side,null,partner),'memo-pen');
   field.rows=1;field.maxLength=16000;field.value=row.text;
   area.style.width=row.w+'%';
   if(partner)root.classList.add('pair-slot');
   body.append(area);area.append(drawing,field,grip);
   actions.append(more,pen);
   root.classList.toggle('is-draft',draft);
   let editing=false;
   field.onfocus=()=>{
    editing=false;
    const dest=links.destino(row);
    if(dest)light(dest,false,false,row.id);else clearGlow();
   };
   field.onblur=()=>{editing=false};
   field.oninput=()=>{
    if(!editing){checkpoint();editing=true}
    row.text=field.value;
    if(draft){
     draft=false;page().memory.push(row);
     if(partner){
      slots.delete(partner.id);
      vincular(page(),row,partner);
      root.classList.remove('pair-slot');
     }else panes[side].draft=null;
     cache.set(row.id,item);
     root.classList.remove('is-draft');makeGrip(link,row);
     draw();
     if(partner&&links.pareja(row))light(links.destino(row),false,false,row.id);
    }
    autoHeight(field,row.image?0:row.h);equalize(row);save();
    if((row.side||partner)&&(links.pareja(row)||row.topic))refreshPoints(row.side?row.id:links.pareja(row)?.id);
   };
   field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Tab'&&!e.shiftKey&&page().memoryDual&&!side&&!draft&&!panes[1].hidden){
     const dest=cache.get(links.pareja(row)?.id)||slots.get(row.id);
     if(dest?.field&&!dest.root.classList.contains('concealed')){e.preventDefault();dest.field.focus();return}
    }
    if(e.key==='Enter'&&!e.shiftKey){
     e.preventDefault();
     if(!draft)panes[side].draft.field.focus();
    }else if(e.key==='Escape')field.blur();
   };
   if(draft)link.onclick=()=>field.focus();else makeGrip(link,row);
   resizeRow(row,grip,area,field);
   Object.assign(item,{area,field,drawing});
  }
  return item;
 }
 function refreshItem(item,row,side,draft=false){
  const {root,link,field,area,drawing}=item;
  const other=links.pareja(row);
  const topic=find(page(),links.destino(row));
  root.classList.toggle('paired',!!other);
  root.classList.toggle('key-point',!!row.side);
  if(!page().memoryDual)root.style.minHeight='';
  const off=concealed.has(row.id);
  root.classList.toggle('concealed',off);
  item.show.hidden=!off;
  root.dataset.topic=topic?.id||'';
  root.classList.toggle('connected',!!topic);
  root.style.setProperty('--topic',topic?corVisivel(topic):'#a2abbe');
  if(row.flag){
   // O mesmo botão mantém o foco e o vínculo quando a estrela muda no mapa.
   const estrela=!!find(page(),row.id)?.pulse;
   root.classList.toggle('memo-starred',estrela);
   if(item.estrela!==estrela){
    link.innerHTML=icon(estrela?'star':'flag');
    item.estrela=estrela;
   }
   item.label.textContent=row.title;name(item.label,'Destacar '+row.title);
   name(root.querySelector('.memo-done'),'Retirar da Memória · '+row.title);
   name(link,(estrela?'Ponto de memória com estrela · ':'Ponto de memória · ')+row.title);
  }else{
   link.innerHTML=icon(draft?'plus':topic?'link':'unlinked');
   name(link,draft?'Nova anotação':other?'Ver par en el mapa · '+topic.title:topic?'Destacar '+topic.title+' · Arraste para trocar':page().memoryDual?'Conectar con la otra columna o con un tema':'Conectar a um tópico');
   field.setAttribute('aria-label',fieldLabel(side,draft));
   field.placeholder=page().memoryDual?roles[side]+'…':draft?'Escreva aqui…':'Escrever…';
   if(field.value!==row.text)field.value=row.text;
   area.style.width=row.w+'%';
   drawing.hidden=!row.image;
   root.classList.toggle('has-ink',!!row.image);
   if(row.image&&drawing.firstElementChild?.getAttribute('src')!==row.image){
    const img=new Image();img.onload=()=>equalize(row);img.alt='Escrita à mão';img.src=row.image;drawing.replaceChildren(img);
   }
   if(row.image)drawing.style.height=row.h?row.h+'px':'auto';
  }
 }
 function makePane(root,side){
  const head=el('div','sheet-head'),label=el('strong'),counter=el('span','sheet-count');
  const list=el('ul','memo-list'),hidden=el('div','memo-cover');
  const toggle=()=>{
   pane.hidden=!pane.hidden;cancel();clearGlow();refresh();
   if(!pane.hidden&&page().memoryDual)list.scrollTop=panes[1-side].list.scrollTop;
  };
  const reveal=button('eye','Mostrar lista',toggle);reveal.append('Mostrar lista');hidden.append(reveal);
  const eye=button('eye','Ocultar lista',toggle);
  const clear=button('trash','Limpar lista',()=>clearSide(side),'memo-clear');
  head.append(label,counter,el('span','space'),eye,clear);
  root.append(head,list,hidden);
  const pane={root,label,counter,eye,clear,list,cover:hidden,hidden:false,draft:null};
  list.onclick=e=>{if(e.target===list)pane.draft?.field.focus()};
  list.onscroll=()=>{
   closeMenu();
   if(!page().memoryDual||panes.some(p=>p.hidden))return;
   const other=panes[1-side].list;
   if(Math.abs(other.scrollTop-list.scrollTop)>1)other.scrollTop=list.scrollTop;
  };
  return pane;
 }
 sheets.querySelectorAll('.sheet').forEach((root,side)=>panes.push(makePane(root,side)));
 function draw(){
  const p=page(),rows=visibleRows(p,selected()),count=rows.length;
  const pendientes=(p.erroresTutor||[]).reduce((n,e)=>n+Number(!e.repasado),0);
  const total=count+pendientes;
  $('#total').textContent=count;$('#badge').textContent=total;$('#badge').hidden=!total;
  $('#errores-count').textContent=pendientes;$('#errores-count').hidden=!pendientes;
  const texto=pendientes+(pendientes===1?' pendiente':' pendientes');
  name($('#rec-nav [data-section="errores"]'),'Errores del Tutor · '+texto);
  name($('.memory-btn'),pendientes?'Memória · Lista '+count+' · Errores del Tutor · '+texto:count?'Memória · '+count:'Memória e PDFs');
  if(active!==p){
   active=p;glow=focusRow=null;cancel();closeMenu();cache.clear();concealed.clear();slots.clear();
   $('#board').classList.remove('from-memory');
   for(const pane of panes){pane.draft=null;pane.hidden=false;pane.list.replaceChildren()}
  }
  if(!enabled()){paint();return}
  const dual=p.memoryDual;
  links=coordinar(rows,p.nodes[0].id);
  if(lastDual!==dual){
   if(lastDual!==undefined&&dual&&width&&width<475)width=0;
   lastDual=dual;
   for(const slot of slots.values())slot.root.remove();
   slots.clear();
   for(const pane of panes){pane.draft?.root.remove();pane.draft=null}
  }
  $('#divide').setAttribute('aria-pressed',dual);
  $('#divide span').textContent=dual?'Juntar':'Dividir';
  sheets.classList.toggle('dual',dual);
  $('#rec-tip span').textContent=dual?'Escribí en la misma fila para vincular. Arrastrá el enlace a otra fila o al mapa.':'Arraste o elo até um tópico ou toque nos dois para conectar.';
  panes[1].root.hidden=divider.hidden=!dual;
  const ids=new Set(rows.map(r=>r.id));
  for(const [id,a] of cache)if(!ids.has(id)){a.root.remove();cache.delete(id);concealed.delete(id)}
  if(glow&&!rows.some(r=>links.destino(r)===glow))glow=focusRow=null;
  for(const [id,a] of slots){
   const r=links.indice.get(id);
   if(!r||links.pareja(r)||r.side===a.side){a.root.remove();slots.delete(id)}
  }
  if(pending&&!note(pending))cancel();
  for(const [side,pane] of panes.entries()){
   if(!dual&&side===1)continue;
   const local=rows.filter(row=>inSheet(row,side));
   const lines=dual?links.lineas:rows.map(r=>[r]);
   const {list,hidden,eye,clear}=pane;
   pane.label.textContent=dual?roles[side]:'Anotações';
   pane.root.setAttribute('aria-label',pane.label.textContent);
   pane.counter.textContent=dual?local.length:'';
   name(eye,(hidden?'Mostrar ':'Ocultar ')+caption(side));
   eye.innerHTML=icon(hidden?'hidden':'eye');eye.setAttribute('aria-pressed',String(hidden));
   name(clear,(dual?'Vaciar ':'Limpar ')+caption(side));clear.disabled=!local.length||hidden;
   list.hidden=hidden;pane.cover.hidden=!hidden;
   let i=0;
   for(const line of lines){
    const row=line[side],other=line[1-side];
    let a;
    if(!row){
     a=slots.get(other.id);
     if(!a){
      a=makeItem(newRow(side),side,true,other);slots.set(other.id,a);
      refreshItem(a,a.row,side,true);
     }
    }else{
     a=cache.get(row.id);
     if(!a||a.side!==side||a.row.side!==row.side||(!row.flag&&a.row!==row)){
      a?.root.remove();a=makeItem(row,side);cache.set(row.id,a);
     }
     refreshItem(a,row,side);
    }
    // Conservar o campo ativo durante zoom, redimensionamento e entrada de texto.
    if(list.children[i]!==a.root){
     const before=list.children[i]||null;
     if(a.root.parentNode===list&&list.moveBefore)list.moveBefore(a.root,before);
     else list.insertBefore(a.root,before);
    }
    i++;
   }
   if(!pane.draft){
    pane.draft=makeItem(newRow(side),side,true);
    refreshItem(pane.draft,pane.draft.row,side,true);list.append(pane.draft.root);
   }
  }
  sizePanel();paint();
 }
 function close(){cancel();clearGlow();closeMenu();$('#board').classList.remove('from-memory')}
 return {draw,close,light,points,reveal,connectTo,cancel,setSection,configurarPainel,isPicking:()=>!!pending};
}

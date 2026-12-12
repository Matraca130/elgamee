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
function topicFor(row){return row.flag?row.id:row.topic}
function visibleRows(p,selected){
 // As bandeiras representam o próprio tópico, sem uma segunda cópia do título.
 const branch=selected&&descendants(p,selected.id);
 const flags=p.nodes.filter(n=>n.forgot);
 if(branch)flags.sort((a,b)=>Number(branch.has(b.id))-Number(branch.has(a.id)));
 return [...flags.map(n=>({id:n.id,flag:true,side:n.memorySide,title:n.title})),...p.memory];
}

export function caderno({page,selected,save,commit,mark,choose,modal,checkpoint,prepareLink}){
 let active=null,glow=null,pending=null,section='lists',lastDual;
 let width=readPref('largura'),height=readPref('altura');
 const concealed=new Set(),cache=new Map(),panes=[];
 const enabled=()=>!panel.hidden&&section==='lists';
 const note=id=>page().memory.find(m=>m.id===id);
 const nodeEl=id=>document.getElementById('n-'+id);
 const caption=side=>page().memoryDual?'Lista '+(side+1):'Lista';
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
  if(persist)setPref(phone.matches?'altura':'largura',next);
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
  for(const item of cache.values()){
   const lit=!!on&&item.root.dataset.topic===on;
   item.root.classList.toggle('lit',lit);
   item.link.setAttribute('aria-pressed',String(lit||pending===item.root.dataset.row));
  }
 }
 function clearGlow(){glow=null;paint()}
 function light(id,fromMap=false,toggle=true){
  if(!enabled())return;
  if(fromMap)$('#board').classList.remove('from-memory');
  const matches=[...cache.values()].filter(a=>a.root.dataset.topic===id&&a.root.isConnected);
  glow=(!matches.length||(toggle&&glow===id))?null:id;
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
  $('#board').classList.add('memo-picking');paint();
 }
 function connectTo(node){
  if(!pending)return false;
  const row=note(pending);cancel();
  if(row&&node){
   commit(()=>{row.topic=node.id},false);
   light(node.id,false,false);
  }
  return true;
 }
 hint.querySelector('button').onclick=cancel;
 function makeGrip(b,row){
  const click=()=>{if(!row.topic)startLink(row.id);else light(row.topic)};
  // Clicar mostra a ligação. Arrastar também permite trocar o destino.
  b.onclick=e=>{if(!e.detail)click()};
  drag(b,e=>{
   const rect=b.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   const hit=p=>document.elementFromPoint(p.clientX,p.clientY)?.closest('#nodes .node');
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
    if(target)connectTo(find(page(),target.dataset.id));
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
  modal('Limpar '+(p.memoryDual?'a '+label:'a lista')+'?',
   '<p>As anotações e as bandeiras desta lista serão removidas. Os tópicos do mapa'+(p.memoryDual?' e a outra lista':'')+' serão mantidos. Você pode desfazer a limpeza.</p>',()=>{
    if(p!==page())return;
    cancel();panes[side].hidden=false;
    commit(()=>{
     for(const n of p.nodes)if(n.forgot&&(!p.memoryDual||n.memorySide===side))n.forgot=false;
     p.memory=p.memory.filter(m=>!inSheet(m,side));
    },false);
   },'Limpar',true);
 }
 function newRow(side){return {id:uid(),text:'',topic:null,side,w:100,h:0,image:''}}
 function ink(side,row){
  const p=page();
  abrirImagem({paper:true,image:row?.image||'',save:image=>{
   if(page()!==p)return;
   if(!row&&image)commit(()=>p.memory.push({...newRow(side),image}),false);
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
  if(!row.flag){
   option('link',row.topic?'Trocar tópico':'Conectar a tópico',()=>startLink(row.id));
   if(row.topic)option('unlinked','Desconectar',()=>commit(()=>{row.topic=null},false));
   option('pen',row.image?'Editar manuscrito':'Escrever à mão',()=>ink(side,row));
   if(row.w!==100||row.h)option('fit','Restaurar tamanho',()=>commit(()=>{row.w=100;row.h=0},false));
  }
  if(p.memoryDual)option('split','Mover para a Lista '+(2-side),()=>{
   commit(()=>{if(row.flag)find(p,row.id).memorySide=1-side;else row.side=1-side},false);
   cache.get(row.id)?.root.scrollIntoView({block:'nearest'});
  });
  option('hidden','Ocultar item',()=>{concealed.add(row.id);draw()});
  if(!row.flag)option('trash','Apagar anotação',()=>remove(row),'danger');
  const r=b.getBoundingClientRect();
  popup.hidden=false;
  popup.style.left=clamp(r.right-popup.offsetWidth,6,innerWidth-popup.offsetWidth-6)+'px';
  popup.style.top=(r.bottom+popup.offsetHeight<innerHeight?r.bottom:Math.max(6,r.top-popup.offsetHeight))+'px';
  popup.firstChild.focus({preventScroll:true});
 }
 document.addEventListener('pointerdown',e=>{
  if(!popup.contains(e.target))closeMenu();
  if(!pending||e.target.closest('#board,#wire-hint,.memo-link'))return;
  cancel();
 },true);
 document.addEventListener('keydown',e=>{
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
 function makeItem(row,side,draft=false){
  const root=el('li','memo-row'),link=button('link','Conectar',null,'memo-link');
  const body=el('div','memo-body'),actions=el('div','memo-actions');
  const more=button('more','Opções do item',()=>menu(row,more),'memo-more');
  const show=button('eye','Revelar item',()=>{concealed.delete(row.id);draw()},'memo-reveal');
  show.append('Mostrar');
  root.append(link,body,actions,show);
  root.dataset.row=row.id;
  const item={root,link,body,row,show,side};
  if(row.flag){
   root.classList.add('memo-flag');
   link.onclick=()=>light(row.id);
   const label=button('dot',row.title,link.onclick,'memo-name');label.textContent=row.title;
   body.append(label);item.label=label;
   actions.append(button('minus','Retirar da Memória · '+row.title,()=>remove(row),'memo-done'),more);
  }else{
   const area=el('div','memo-area'),field=el('textarea','memo-text');
   const grip=button('resize','Ajustar largura e altura com o mouse, toque ou setas',null, 'memo-size');
   const drawing=button('pen','Editar escrita à mão',()=>ink(side,row),'memo-ink');
   const pen=button('pen','Escrever à mão na '+caption(side),()=>ink(side),'memo-pen');
   field.rows=1;field.maxLength=16000;field.value=row.text;
   area.style.width=row.w+'%';
   field.placeholder=draft?'Escreva aqui…':'Escrever…';
   field.setAttribute('aria-label',draft?'Escrever na '+caption(side):'Anotação da '+caption(side));
   body.append(area);area.append(drawing,field,grip);
   actions.append(more,pen);
   root.classList.toggle('is-draft',draft);
   let editing=false;
   field.onfocus=()=>{editing=false;if(row.topic)light(row.topic,false,false);else clearGlow()};
   field.onblur=()=>{editing=false};
   field.oninput=()=>{
    if(!editing){checkpoint();editing=true}
    row.text=field.value;
    if(draft){
     draft=false;page().memory.push(row);panes[side].draft=null;cache.set(row.id,item);
     root.classList.remove('is-draft');makeGrip(link,row);
     field.setAttribute('aria-label','Anotação da '+caption(side));field.placeholder='Escrever…';
     draw();
    }
    autoHeight(field,row.image?0:row.h);save();
   };
   field.onkeydown=e=>{
    if(e.isComposing)return;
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
  const topic=find(page(),topicFor(row));
  const off=concealed.has(row.id);
  root.classList.toggle('concealed',off);
  item.show.hidden=!off;
  root.dataset.topic=topic?.id||'';
  root.classList.toggle('connected',!!topic);
  root.style.setProperty('--topic',topic?topicColor(topic.color):'#a2abbe');
  if(row.flag){
   // O mesmo botão mantém o foco e o vínculo quando a estrela muda no mapa.
   const estrela=!!topic?.pulse;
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
   name(link,draft?'Nova anotação':topic?'Destacar '+topic.title+' · Arraste para trocar':'Conectar a um tópico');
   field.setAttribute('aria-label',(draft?'Escrever na ':'Anotação da ')+caption(side));
   if(field.value!==row.text)field.value=row.text;
   area.style.width=row.w+'%';
   drawing.hidden=!row.image;
   root.classList.toggle('has-ink',!!row.image);
   if(row.image&&drawing.firstElementChild?.getAttribute('src')!==row.image){
    const img=new Image();img.alt='Escrita à mão';img.src=row.image;drawing.replaceChildren(img);
   }
   if(row.image)drawing.style.height=row.h?row.h+'px':'auto';
  }
 }
 function makePane(root,side){
  const head=el('div','sheet-head'),label=el('strong'),counter=el('span','sheet-count');
  const list=el('ul','memo-list'),hidden=el('div','memo-cover');
  const toggle=()=>{
   pane.hidden=!pane.hidden;cancel();clearGlow();draw();fitSheets();
  };
  const reveal=button('eye','Mostrar lista',toggle);reveal.append('Mostrar lista');hidden.append(reveal);
  const eye=button('eye','Ocultar lista',toggle);
  const clear=button('trash','Limpar lista',()=>clearSide(side),'memo-clear');
  head.append(label,counter,el('span','space'),eye,clear);
  root.append(head,list,hidden);
  const pane={root,label,counter,eye,clear,list,cover:hidden,hidden:false,draft:null};
  list.onclick=e=>{if(e.target===list)pane.draft.field.focus()};
  list.onscroll=closeMenu;
  return pane;
 }
 sheets.querySelectorAll('.sheet').forEach((root,side)=>panes.push(makePane(root,side)));
 function draw(){
  const p=page(),rows=visibleRows(p,selected()),count=rows.length;
  $('#total').textContent=count;$('#badge').textContent=count;$('#badge').hidden=!count;
  name($('.memory-btn'),count?'Memória · '+count:'Memória e PDFs');
  if(active!==p){
   active=p;glow=null;cancel();closeMenu();cache.clear();concealed.clear();
   $('#board').classList.remove('from-memory');
   for(const pane of panes){pane.draft=null;pane.hidden=false;pane.list.replaceChildren()}
  }
  if(!enabled()){paint();return}
  const dual=p.memoryDual;
  if(lastDual!==dual){
   if(lastDual!==undefined&&dual&&width&&width<475)width=0;
   lastDual=dual;
   for(const pane of panes){pane.draft?.root.remove();pane.draft=null}
  }
  $('#divide').setAttribute('aria-pressed',dual);
  $('#divide span').textContent=dual?'Juntar':'Dividir';
  sheets.classList.toggle('dual',dual);
  panes[1].root.hidden=divider.hidden=!dual;
  const ids=new Set(rows.map(r=>r.id));
  for(const [id,a] of cache)if(!ids.has(id)){a.root.remove();cache.delete(id);concealed.delete(id)}
  if(glow&&!rows.some(r=>topicFor(r)===glow))glow=null;
  if(pending&&!note(pending))cancel();
  for(const [side,pane] of panes.entries()){
   if(!dual&&side===1)continue;
   const local=rows.filter(row=>inSheet(row,side));
   const {list,hidden,eye,clear}=pane;
   pane.label.textContent=dual?'Lista '+(side+1):'Anotações';
   pane.counter.textContent=dual?local.length:'';
   name(eye,(hidden?'Mostrar ':'Ocultar ')+caption(side));
   eye.innerHTML=icon(hidden?'hidden':'eye');eye.setAttribute('aria-pressed',String(hidden));
   name(clear,'Limpar '+caption(side));clear.disabled=!local.length||hidden;
   list.hidden=hidden;pane.cover.hidden=!hidden;
   let i=0;
   for(const row of local){
    let a=cache.get(row.id);
    if(!a||a.side!==side||(!row.flag&&a.row!==row)){
     a?.root.remove();a=makeItem(row,side);cache.set(row.id,a);
    }
    refreshItem(a,row,side);
    // Conservar o campo ativo durante zoom, redimensionamento e entrada de texto.
    if(list.children[i]!==a.root)list.insertBefore(a.root,list.children[i]||null);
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
 return {draw,close,light,connectTo,cancel,setSection,isPicking:()=>!!pending};
}

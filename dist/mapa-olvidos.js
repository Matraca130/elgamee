import {icon} from './mapa-icones.js';
import {rootOf,pontosRelacionados,tieneOlvido,setOlvido} from './mapa-modelo.js';

const $=s=>document.querySelector(s);
const label=(tag,text,cls='')=>{
 const el=document.createElement(tag);el.textContent=text;el.className=cls;return el;
};
export const accionOlvido=marked=>marked?'Ya lo recuerdo':'No me acuerdo';

// En el editor los cambios se aplican al guardar. Al explicar, se guardan al instante.
export function controlesOlvido(container,p,n,{toggle,expanded=false}){
 const points=n?pontosRelacionados(p,n):[];
 const button=(point,main)=>{
  const b=label('button','',main?'miss-pin':'miss-cue');
  b.type='button';
  b.dataset.point=point?.id||'new';
  const text=label('span','');
  const update=missed=>{
   const action=accionOlvido(missed);
   b.setAttribute('aria-pressed',String(missed));
   b.innerHTML=icon(missed&&main?'check':'doubt');
   text.textContent=main?action:point.title;
   b.append(text);
   b.title=action+(point?' · '+point.title:'');
   b.setAttribute('aria-label',b.title);
  };
  update(!!point&&tieneOlvido(p,point));
  b.onpointerdown=e=>{
   if(document.activeElement.matches('#speech,#note,#miss-text'))e.preventDefault();
  };
  b.onclick=()=>{
   const value=b.getAttribute('aria-pressed')!=='true';
   update(value);toggle(point,value);
  };
  return b;
 };
 const head=label('div','','miss-topic');
 const title=label('strong',container.id==='miss-target'?n.title:'Este punto');
 title.title=title.textContent;
 head.append(title,button(n,true));
 container.replaceChildren(head);
 if(!points.length)return;
 const details=document.createElement('details');
 details.open=expanded;
 const summary=label('summary','Puntos relacionados ('+points.length+')');
 const cues=label('div','','miss-cues');
 for(const point of points)cues.append(button(point,false));
 details.append(summary,cues);
 container.append(details);
}

export function olvidos({page,selected,notify,commit,choose,reverTermo}){
 const panel=$('#miss-target'),list=$('#miss-list'),badge=$('#miss-count');
 const field=$('#miss-text'),form=$('#miss-form'),speech=$('#speech'),pin=$('#pin-speech');
 const target=()=>selected()||rootOf(page());
 const drafts=new Map();
 let active='';
 function change(n,value,text=''){
  let changed=false;
  commit(()=>{changed=setOlvido(page(),n,value,text)},false);
  if(changed)notify((value?'Para repasar':'Ya lo recuerdo')+' · '+(text||n.title));
  else if(value)notify('Este punto ya está en Olvidos.');
  if(changed&&!value)reverTermo?.(text?{id:n.id,title:text,note:''}:n);
 }
 function drawList(p){
  const nodes=new Map(p.nodes.map(n=>[n.id,n]));
  const rows=[];
  for(const {topic,text} of p.olvidos||[]){
   const n=nodes.get(topic);
   if(!n)continue;
   const row=label('li','','miss-row');
   const link=label('button','','miss-name');
   const parent=text?n:nodes.get(n.parent);
   if(parent)link.append(label('small',parent.title));
   link.append(label('strong',text||n.title));
   link.title='Ver en el mapa · '+n.title;
   link.onclick=()=>choose(n);
   const done=label('button','','miss-done');
   done.innerHTML=icon('check');
   done.title='Ya lo recuerdo · '+(text||n.title);
   done.setAttribute('aria-label',done.title);
   done.onclick=()=>{
    const pos=rows.indexOf(row);
    change(n,false,text);
    (list.children[pos]||list.lastElementChild)?.querySelector('.miss-done')?.focus({preventScroll:true});
   };
   row.append(link,done);rows.push(row);
  }
  list.replaceChildren(...rows);
  $('#miss-empty').hidden=rows.length>0;
 }
 function draw(){
  const p=page(),count=p.olvidos?.length||0;
  badge.hidden=!count;badge.textContent=count;
  $('#miss-open').setAttribute('aria-label','Olvidos · '+count);
  $('#miss-total').textContent=count;
  if($('#recall').hidden||$('#miss-tools').hidden)return;
  const n=target(),key=p.id+':'+n.id;
  const same=active===key&&panel.dataset.mode===$('#explain').hidden.toString();
  const expanded=same?!!panel.querySelector('details[open]'):!$('#explain').hidden;
  const scroll=same?panel.scrollTop:0;
  const focused=panel.contains(document.activeElement)&&document.activeElement.dataset.point;
  if(active!==key){
   if(field.value)drafts.set(active,field.value);
   active=key;
   field.value=drafts.get(key)||'';
  }
  panel.dataset.mode=String($('#explain').hidden);
  controlesOlvido(panel,p,n,{toggle:change,expanded});
  panel.scrollTop=scroll;
  if(focused)panel.querySelector('[data-point="'+focused+'"]')?.focus({preventScroll:true});
  if(!$('#olvidos').hidden)drawList(p);
 }
 field.oninput=()=>{if(!field.value)drafts.delete(active)};
 form.onsubmit=e=>{
  e.preventDefault();
  const text=field.value.trim().replace(/\s+/g,' ');
  if(!text){field.focus();return}
  change(target(),true,text);field.value='';drafts.delete(active);field.focus();
 };
 const selectionChanged=()=>{pin.hidden=speech.selectionStart===speech.selectionEnd};
 for(const ev of ['selectionchange','input','select'])speech.addEventListener(ev,selectionChanged);
 pin.onpointerdown=e=>e.preventDefault();
 pin.onclick=()=>{
  const text=speech.value.slice(speech.selectionStart,speech.selectionEnd).replace(/\s+/g,' ').trim();
  if(!text||text.length>120){notify('Seleccioná hasta 120 caracteres.');return}
  change(target(),true,text);
 };
 return {draw,change};
}

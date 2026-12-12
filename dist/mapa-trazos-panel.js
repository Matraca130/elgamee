import {routePath,vertical,axes} from './mapa-trazos.js';
import {readRoute} from './mapa-modelo.js?v=flechas-1';

const exits=[['auto','Auto','M3 12h18M12 3v18M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3M12 3 9 6m3-3 3 3M12 21l-3-3m3 3 3-3'],
 ['top','Arriba','M12 21V3M5 10l7-7 7 7'],['bottom','Abajo','M12 3v18M5 14l7 7 7-7'],
 ['left','Izquierda','M21 12H3M10 5l-7 7 7 7'],['right','Derecha','M3 12h18M14 5l7 7-7 7']];
const styles=[['auto','Auto','M2 18h3q4 0 4-4V9q0-4 4-4h9'],['curve','Curva','M2 19C13 19 11 5 22 5'],['z','En Z','M2 19h10V5h10'],['straight','Recta','M2 19L22 5']];
const choices=(key,items)=>items.map(([value,label,d])=>
 `<button type="button" data-field="${key}" data-value="${value}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${label}</button>`).join('');

export function routeTargets(p,node,link){
 const byId=new Map(p.nodes.map(n=>[n.id,n]));
 const branches=p.nodes.filter(n=>n.parent===node.id);
 const options=[];
 if(branches.length>1)options.push({title:'Todas las ramas de '+node.title+' ('+branches.length+')',items:branches});
 for(const n of [...branches,...(node.parent?[node]:[])]){
  options.push({title:byId.get(n.parent).title+' → '+n.title,items:[n]});
 }
 for(const item of p.links)if(item.a===node.id||item.b===node.id){
  options.push({title:byId.get(item.a).title+' ⇢ '+byId.get(item.b).title,items:[item]});
 }
 const index=link?options.findIndex(o=>o.items.length===1&&o.items[0]===link):0;
 return {options,index:Math.max(0,index)};
}

export function openRoutes({p,node,link,modal,box,save}){
 const {options,index}=routeTargets(p,node,link);
 if(!options.length)return;
 let items,exit,style;
 modal('Trazado de ramas',`
  <div class="route-panel" lang="es">
   <label for="route-scope">Conexión</label><select id="route-scope"></select>
   <svg class="route-preview" aria-hidden="true" viewBox="0 0 320 100"></svg>
   <fieldset><legend>Salida desde el tema</legend><div>${choices('exit',exits)}</div></fieldset>
   <fieldset><legend>Forma de la línea</legend><div>${choices('style',styles)}</div></fieldset>
   <div class="route-bottom"><button type="button" id="route-reset">Restablecer</button><span id="route-hint" aria-live="polite"></span></div>
  </div>`,()=>{
   save(items.map(item=>[item,readRoute({exit:exit??item.route?.exit,style:style??item.route?.style,
    hidden:items.length>1&&item.route?.hidden})]));
  },'Aplicar');
 const panel=box.querySelector('.route-panel'),scope=panel.querySelector('select');
 box.querySelector('.actions [data-close]').textContent='Cancelar';
 for(const option of options)scope.add(new Option(option.title));
 scope.selectedIndex=index;
 const buttons=panel.querySelectorAll('[data-field]');
 function draw(){
  for(const b of buttons){
   const active=b.dataset.field==='exit'?exit:style;
   b.setAttribute('aria-pressed',String(active===b.dataset.value));
  }
  const side=axes[exit]?exit:'right',[dx,dy]=axes[side],v=vertical(side);
  const count=items.length>1?2:1;
  const origin=[160-dx*83,50-dy*33];
  const point=([x,y],r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const ends=(count===1?[1]:[-1,1]).map(k=>[160+dx*83+(v?k*55:0),50+dy*33+(v?0:k*25)]);
  const ajustable=exit==='auto'&&style==='auto';
  const directo=ajustable&&items.every(item=>!item.parent||item.dx||item.dy);
  panel.querySelector('.route-preview').innerHTML=ends.map(pt=>`<path d="${routePath(origin,pt,side,directo?'straight':style)}"/>${point(pt,5)}`).join('')+point(origin,8);
  panel.querySelector('#route-hint').textContent=items.length===1&&items[0].route?.hidden?'Línea oculta. Aplicar vuelve a mostrarla.':
   exit===null||style===null?'Varias opciones en uso':
   ajustable?'Al mover los temas, la línea busca un camino corto y libre.':
   exit==='auto'?'Salida automática':items[0].parent?'La rama se acomoda al lado elegido.':'Los temas conservan su posición.';
 }
 function select(){
  items=options[scope.selectedIndex].items;
  const field=k=>{
   const values=new Set(items.map(n=>n.route?.[k]||'auto'));
   return values.size>1?null:[...values][0];
  };
  exit=field('exit');style=field('style');draw();
 }
 scope.onchange=select;
 for(const b of buttons)b.onclick=()=>{
  if(b.dataset.field==='exit')exit=b.dataset.value;
  else style=b.dataset.value;
  draw();
 };
 panel.querySelector('#route-reset').onclick=()=>{exit=style='auto';draw()};
 select();
 scope.focus();
}

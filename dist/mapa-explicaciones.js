import {MAX_TEXTO} from './mapa-explicaciones-modelo.js?v=dictado-1';
import {icon} from './mapa-icones.js?v=raton-1';

// Se deriva la ruta al revisar, porque el nombre y el padre pueden cambiar.
export function partesExplicadas(p){
 const partes=[];
 if(p.explanation?.trim())partes.push({titulo:'Explicación general',texto:p.explanation});
 if(!p.explicaciones?.length)return partes;
 const nodos=new Map(p.nodes.map(n=>[n.id,n]));
 let punto=0;
 for(const e of p.explicaciones||[]){
  if(!e.texto.trim())continue;
  let titulo;
  if(e.nodo){
   const ruta=[],vistos=new Set();
   for(let n=nodos.get(e.nodo);n&&!vistos.has(n.id);n=nodos.get(n.parent)){
    vistos.add(n.id);
    if(n.parent||!ruta.length)ruta.push(n.title);
   }
   titulo=ruta.reverse().join(' › ')||'Palabra del mapa';
  }else titulo='Punto libre '+(++punto);
  partes.push({id:e.id,titulo,texto:e.texto});
 }
 return partes;
}
export function textoParaRevisar(p){
 const partes=partesExplicadas(p);
 if(!partes.length)return '';
 const tema=p.nodes.find(n=>!n.parent)?.title||'Mapa libre';
 return ['Tema del mapa: '+tema,...partes.map(({titulo,texto},i)=>(i+1)+'. '+titulo+'\n'+texto)].join('\n\n');
}

export function posicionEditor(x,y,w,h,ancho,alto,menu){
 const limitar=(v,max)=>Math.max(8,Math.min(v,max-8));
 const izq=menu?.left??x+14,der=menu?.right??x-14;
 const arriba=menu?Math.min(menu.top,y-6):y-6,abajo=menu?Math.max(menu.bottom,y+6):y+6;
 const sitios=[];
 for(const top of [abajo+8,arriba-h-8]){
  for(const left of [izq,der-w])sitios.push({top,left});
 }
 for(const left of [Math.max(der,x)+10,Math.min(izq,x)-w-10])sitios.push({top:y-h/2,left});
 const opciones=sitios.map(({top:t,left:l})=>{
  const top=limitar(t,alto-h),left=limitar(l,ancho-w),right=left+w,bottom=top+h;
  const solapa=menu&&left<menu.right&&right>menu.left&&top<menu.bottom&&bottom>menu.top;
  const tapa=x>left-6&&x<right+6&&y>top-6&&y<bottom+6;
  return {top,left,coste:Math.abs(top-t)+Math.abs(left-l)+(solapa?1e5:0)+(tapa?1e4:0)};
 });
 return opciones.sort((a,b)=>a.coste-b.coste)[0];
}

export function notasDelMapa({page,plane,uid,guardar,fallo,menu,finalizar,revisar,disponible}){
 const capa=document.createElement('div');
 capa.id='marcas-explicacion';plane.append(capa);
 const panel=document.createElement('section');
 panel.id='mi-explicacion';panel.hidden=true;panel.lang='es';
 panel.setAttribute('aria-label','Mi explicación');
 panel.innerHTML=`<div class="me-cab"><i>${icon('note')}</i><strong></strong><button type="button" aria-label="Cerrar explicación" title="Cerrar (Esc)">${icon('close')}</button></div>
  <textarea rows="4" aria-label="Mi explicación" placeholder="Dictá con tu transcriptor o pegá tu explicación acá…" maxlength="${MAX_TEXTO}"></textarea>
  <div class="me-pie"><small role="status"></small><button type="button" class="me-revisar">${icon('spark')}<span></span></button><button type="button" class="me-listo">Listo</button></div>`;
 document.body.append(panel);
 const campo=panel.querySelector('textarea'),estado=panel.querySelector('small'),rotulo=panel.querySelector('strong');
 const revisarTodo=panel.querySelector('.me-revisar'),global=document.getElementById('revisar-explicaciones');
 const selector=document.getElementById('elegir-explicacion');
 const marcas=new Map(),opciones=new Map();
 let actual=null;
 function ubicar(){
  if(!actual)return;
  const {left,top}=posicionEditor(actual.x,actual.y,panel.offsetWidth,panel.offsetHeight,innerWidth,innerHeight,menu());
  panel.style.left=left+'px';panel.style.top=top+'px';
 }
 function cerrar(){
  actual=null;panel.hidden=true;campo.value='';estado.textContent='';
 }
 function terminar(){cerrar();finalizar()}
 function contar(){
  const p=page(),n=(p.explicaciones?.length||0)+(p.explanation?.trim()?1:0);
  revisarTodo.disabled=!n;
  revisarTodo.querySelector('span').textContent='Revisar todo'+(n?' · '+n:'');
  global.hidden=!p.explicaciones?.length;
  global.querySelector('span').textContent='Revisar todo con IA · '+n;
  selector.hidden=global.hidden;
 }
 function estadoTexto(msg='',error=false){
  estado.classList.toggle('me-alerta',error);
  estado.textContent=msg;
  estado.title=msg;
 }
 function abrir(e,ancla){
  const p=page(),guardada=p.explicaciones?.find(a=>ancla.id?a.id===ancla.id:ancla.nodo&&a.nodo===ancla.nodo);
  if(ancla.id&&!guardada)return;
  const entrada=guardada||{...ancla,id:uid(),texto:''};
  actual={pagina:p.id,entrada,x:e.clientX,y:e.clientY,cambio:false};
  rotulo.textContent=p.nodes.find(n=>n.id===entrada.nodo)?.title||'Punto libre';
  rotulo.title=rotulo.textContent;
  campo.value=entrada.texto;panel.hidden=false;
  if(guardada&&fallo())estadoTexto('Sin guardar',true);
  else estadoTexto(guardada?'Guardada':'Mi explicación');
  contar();ubicar();
  campo.focus({preventScroll:true});campo.setSelectionRange(campo.value.length,campo.value.length);
 }
 function enviar(){
  terminar();
  const text=textoParaRevisar(page());
  if(text)revisar({text,explicaciones:true});
 }
 function situar(b,q){
  b.style.left=(q.x+q.w*.28)+'px';
  b.style.top=(q.y+q.h/2+7)+'px';
 }
 function mover(graph){
  for(const {id,nodo} of page().explicaciones||[]){
   const b=nodo&&marcas.get(id);
   if(b)situar(b,graph.map.get(nodo));
  }
 }
 function actualizar(graph,edicion){
  // Un dictado puede llegar palabra por palabra. No reconstruir el índice
  // mientras siguen presentes las mismas explicaciones y anclas.
  if(edicion?.texto.trim()&&opciones.has(edicion.id)){
   const {opcion,titulo}=opciones.get(edicion.id);
   opcion.textContent=titulo+' · '+edicion.texto.slice(0,45);
   return;
  }
  const p=page(),partes=partesExplicadas(p);
  const titulos=new Map(partes.map(a=>[a.id,a.titulo]));
  if(actual&&(actual.pagina!==p.id||actual.entrada.nodo&&!p.nodes.some(n=>n.id===actual.entrada.nodo)))cerrar();
  contar();
  opciones.clear();
  selector.replaceChildren(new Option('Abrir una explicación…',''));
  const vigentes=new Set();
  for(const a of p.explicaciones||[]){
   const titulo=titulos.get(a.id);
   const opcion=new Option(titulo+' · '+a.texto.slice(0,45),a.id);
   selector.add(opcion);opciones.set(a.id,{opcion,titulo});
   const q=a.nodo?graph.map.get(a.nodo):null;
   if(a.nodo&&!q?.el)continue;
   vigentes.add(a.id);
   let b=marcas.get(a.id);
   if(!b){
    b=document.createElement('button');b.type='button';b.innerHTML=icon('note');
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.onclick=b.oncontextmenu=e=>{
     e.preventDefault();e.stopPropagation();
     if(!disponible())return;
     const r=b.getBoundingClientRect();
     abrir({clientX:r.left+r.width/2,clientY:r.top+r.height/2},{id:a.id});
    };
    capa.append(b);marcas.set(a.id,b);
   }
   b.title='Abrir explicación · '+titulo;b.setAttribute('aria-label',b.title);
   if(q)situar(b,q);
   else{b.style.left=a.x+'px';b.style.top=a.y+'px'}
  }
  for(const [id,b] of marcas)if(!vigentes.has(id)){b.remove();marcas.delete(id)}
 }
 function limite(){estadoTexto('Máx. 16.000',true)}
 campo.addEventListener('paste',e=>{
  const texto=e.clipboardData?.getData('text/plain')?.replace(/\r\n?/g,'\n');
  if(texto&&campo.value.length+texto.length-(campo.selectionEnd-campo.selectionStart)>MAX_TEXTO){
   e.preventDefault();limite();estado.title='El texto supera los 16.000 caracteres. Pegalo en partes en distintos puntos del mapa.';
  }
 });
 campo.addEventListener('input',()=>{
  if(!actual||actual.pagina!==page().id)return;
  if(campo.value.length>MAX_TEXTO){limite();return}
  const entrada={...actual.entrada,texto:campo.value};
  if(guardar(entrada,!actual.cambio))actual.cambio=true;
  actual.entrada=entrada;
  if(fallo())estadoTexto('Sin guardar',true);
  else if(campo.value.length===MAX_TEXTO)limite();
  else estadoTexto(campo.value.trim()?'Guardada':actual.cambio?'Eliminada':'Sin texto');
 });
 panel.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey))){
   e.preventDefault();e.stopPropagation();terminar();
  }
 });
 panel.querySelector('.me-cab button').onclick=panel.querySelector('.me-listo').onclick=terminar;
 revisarTodo.onclick=global.onclick=enviar;
 selector.onchange=()=>{
  const id=selector.value;selector.value='';
  if(!id)return;
  const r=selector.getBoundingClientRect();finalizar();
  abrir({clientX:r.left-18,clientY:r.top},{id});
 };
 window.addEventListener('resize',ubicar);
 document.getElementById('speech').addEventListener('input',contar);
 return {abrir,cerrar,actualizar,mover,contiene:el=>panel.contains(el),abierta:()=>!!actual,
  conTexto:()=>!!actual&&(actual.cambio||!!actual.entrada.texto),
  zoom:z=>capa.style.setProperty('--me-escala',Math.min(2,1/z))};
}

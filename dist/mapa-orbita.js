import {icon} from './mapa-icones.js';
import {rutasOrbitales,elegirOrbita} from './mapa-orbita-modelo.js?v=orbita-1';

const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const boton=(accion,texto,ico='',extra='')=>'<button type="button" data-or="'+accion+'" '+extra+'>'+(ico?icon(ico):'')+texto+'</button>';
const rotulo=s=>'title="'+esc(s)+'" aria-label="'+esc(s)+'"';
const salidas=paso=>paso.enlaces.filter(e=>!e.principal);
const estado=r=>r.cerrada?'Ciclo cerrado':'Recorrido abierto';

// Las puntas se calculan sobre la elipse real. Una secuencia abierta conserva
// el hueco entre fin e inicio, incluso si tiene solamente dos nodos.
export function geometriaOrbita(total,cerrada,w,h){
 const estrecha=w<670;
 const ancho=estrecha?Math.min(150,w*(w<=520&&total>=4 ? .32 : .38)):192;
 const rx=(w-ancho-12)/2;
 const ry=h/2-(estrecha?40:48);
 const arco=2*Math.PI/total;
 const punto=a=>[w/2+rx*Math.cos(a),h/2+ry*Math.sin(a)];
 return Array.from({length:total},(_,i)=>{
  const a=i*arco-Math.PI/2,m=a+arco/2,p=punto(a);
  const salida=i+1<total||cerrada;
  return {x:p[0],y:p[1],linea:salida?'M'+p.join(' ')+' A '+rx+' '+ry+' 0 0 1 '+punto(a+arco).join(' '):'',
   giro:'translate('+punto(m).join(' ')+') rotate('+Math.atan2(ry*Math.cos(m),-rx*Math.sin(m))*180/Math.PI+')'};
 });
}

export function abrirOrbita({p,id,localizar,editar,configurar,alCerrar}){
 let rutas=rutasOrbitales(p);
 if(!rutas.length)return;
 let ruta=elegirOrbita(rutas,id),actual=-1,todo=false,reto=false,oculto=false,reloj=null;
 const historial=[],previa=!editar;
 const dialog=document.createElement('dialog');
 dialog.id='atlas-orbita';dialog.lang='es';dialog.setAttribute('aria-label','Ciclos y secuencias');
 dialog.innerHTML='<div class="or-contenido">'+
  '<div class="or-cab"><div class="or-titulo">'+icon('orbit')+'<span>'+esc(p.nodes[0].title)+'</span></div>'+
   (previa?'<span class="or-previa">Vista previa</span>':'')+
   boton('cerrar','','close',rotulo(previa?'Cerrar vista previa':'Volver al mapa'))+'</div>'+
  '<div class="or-linea"><div class="or-ruta"><select aria-label="Elegir recorrido"></select><span></span></div>'+
   boton('padre','Volver','undo')+boton('todo','Ver todo','pages')+'</div>'+
  '<div class="or-escena"><div class="or-planeta" aria-hidden="true"></div>'+
   '<div class="or-campo"><svg class="or-arcos" aria-hidden="true"></svg><div class="or-nodos"></div></div>'+
   '<div class="or-centro"><div class="or-detalle" aria-live="polite"></div><div class="or-pasos"></div></div></div>'+
  '<div class="or-lista" hidden></div><div class="or-pie">'+
   '<div>'+boton('auto','Reproducir','play')+boton('reto','Practicar','eye','aria-pressed="false"')+'</div>'+
   (previa?'':'<div>'+boton('editar','Editar','edit')+boton('ajustes','','more',rotulo('Nombre y cierre del recorrido'))+'</div>')+'</div>'+
   '<form class="or-ajustes" hidden><label>Nombre del recorrido<input name="nombre" maxlength="120" required></label>'+
   '<label><input name="cerrado" type="checkbox"> Volver al inicio después de la última etapa</label>'+
   '<div>'+boton('cancelar','Cancelar')+'<button type="submit">Guardar</button></div></form>'+
   '<div class="or-error" role="alert" hidden></div></div>';
 const $=s=>dialog.querySelector(s),act=s=>$('[data-or="'+s+'"]');
 const campo=$('.or-campo'),arcos=$('.or-arcos'),nodos=$('.or-nodos'),centro=$('.or-centro'),detalle=$('.or-detalle');
 const lista=$('.or-lista'),sel=$('select'),form=$('form'),error=$('.or-error');
 function frenar(){
  clearInterval(reloj);reloj=null;
  act('auto').innerHTML=icon('play')+'Reproducir';
  act('auto').setAttribute('aria-pressed','false');
 }
 function cabecera(){
  sel.replaceChildren(...rutas.map(r=>new Option((r.padre?'↳ ':'')+r.titulo,r.id)));
  sel.value=ruta.id;sel.title=ruta.titulo;sel.hidden=rutas.length===1;
  $('.or-ruta span').textContent=ruta.titulo;$('.or-ruta span').hidden=!sel.hidden;
  $('.or-ruta').classList.toggle('or-unica',sel.hidden);
  $('.or-ruta span').title=ruta.titulo;
  act('padre').hidden=!historial.length&&!ruta.padre;
  if(!previa)act('ajustes').hidden=ruta.tipo!=='secuencia';
 }
 function trazar(){
  if(!dialog.open||todo)return;
  const w=campo.clientWidth,h=campo.clientHeight;
  if(!w||!h)return;
  const posiciones=geometriaOrbita(ruta.etapas.length,ruta.cerrada,w,h);
  arcos.setAttribute('viewBox','0 0 '+w+' '+h);
  arcos.replaceChildren();
  for(const [i,{x,y,linea,giro}] of posiciones.entries()){
   const b=nodos.children[i];b.style.left=x+'px';b.style.top=y+'px';
   if(!linea)continue;
   const tramo=document.createElementNS(NS,'g');
   const curva=document.createElementNS(NS,'path'),punta=document.createElementNS(NS,'polygon');
   curva.setAttribute('d',linea);punta.setAttribute('points','7,0 -5,-5 -2,0 -5,5');punta.setAttribute('transform',giro);
   tramo.classList.toggle('or-vivo',actual===i||actual<0);
   tramo.append(curva,punta);arcos.append(tramo);
  }
 }
 const destino=(accion,id)=>'data-or="'+accion+'" data-id="'+esc(id)+'"';
 function palabra(n){
  const texto=esc(n.titulo);
  return (previa?'<strong>'+texto+'</strong>':'<button type="button" class="or-palabra" '+destino('nodo',n.id)+' '+rotulo('Ver en el mapa · '+n.titulo)+'>'+texto+'</button>')+
   (n.nota?'<details><summary>Nota</summary><p>'+esc(n.nota)+'</p></details>':'');
 }
 function cuerpo(et,completo){
  const sub=et.rutas.map(id=>rutas.find(r=>r.id===id)).filter(Boolean);
  const pasos=et.pasos.map(paso=>{
   const otras=salidas(paso).filter(e=>completo||e.texto||!sub.some(r=>r.etapas.some(t=>t.pasos.some(p=>p.id===e.id))));
   const siguiente=paso.enlaces.find(e=>e.principal);
   let html=palabra(paso);
   const marcas=[...paso.etiquetas];
   if(paso.compartido&&completo)marcas.push('Paso compartido');
   if(marcas.length)html+='<small>'+marcas.map(esc).join(' · ')+'</small>';
   if(paso.detalles.length)html+='<div class="or-hijos">'+paso.detalles.map(p=>'<div>'+palabra(p)+'</div>').join('')+'</div>';
   if(siguiente?.texto)html+='<small class="or-tramo">'+esc(siguiente.texto)+'</small>';
   if(otras.length)html+='<details'+(completo?' open':'')+'><summary>Conexiones ('+otras.length+')</summary>'+otras.map(e=>
    '<div>'+(e.dirigido?'→ ':'↔ ')+palabra(e)+(e.texto?' · '+esc(e.texto):'')+'</div>').join('')+'</details>';
   return '<li>'+html+'</li>';
  });
  const hijas=sub.filter(s=>s.ancla===et.id);
  const nombreSub=r=>r.padre===ruta.id&&hijas.length===1&&r.ancla===et.id?'Abrir subciclo':r.titulo;
  return (et.pasos.length>1&&et.titulo!==et.pasos[0].titulo?'<h3>'+esc(et.titulo)+'</h3>':'')+
   '<ol>'+pasos.join('')+'</ol>'+sub.map(r=>boton('ruta',esc(nombreSub(r)),r.padre===ruta.id?'orbit':'split','data-id="'+esc(r.id)+'"')).join('');
 }
 function pintar(){
  const etapas=ruta.etapas,et=etapas[actual];
  const activos=dialog.contains(document.activeElement)?document.activeElement?.dataset:null;
  form.hidden=error.hidden=true;
  $('.or-escena').hidden=todo;lista.hidden=!todo;
  act('todo').innerHTML=icon(todo?'orbit':'pages')+(todo?'Órbita':'Ver todo');
  act('reto').setAttribute('aria-pressed',String(reto));
  act('reto').innerHTML=icon(reto?'hidden':'eye')+(reto?'Terminar práctica':'Practicar');
  if(todo){
   lista.innerHTML='<small>'+estado(ruta)+' · '+etapas.length+' etapas</small>'+etapas.map((e,i)=>
    '<section><div>'+boton('etapa',String(i+1),'',rotulo('Ver etapa '+(i+1))+' data-i="'+i+'"')+'</div><div>'+cuerpo(e,true)+'</div></section>').join('');
   lista.scrollTop=0;return;
  }
  lista.replaceChildren();
  nodos.innerHTML=etapas.map((e,i)=>{
   const ocultar=reto&&(i>actual||i===actual&&oculto);
   const texto=ocultar?'…':e.titulo;
   const mas=!ocultar&&e.rutas.length?icon('split'):'';
   return boton('etapa','<b>'+(i+1)+'</b><span>'+esc(texto)+'</span>'+mas,'','data-i="'+i+'" aria-pressed="'+(i===actual)+'" '+rotulo('Etapa '+(i+1)+(ocultar?'':' · '+texto)));
  }).join('');
  centro.classList.toggle('or-inicio',!et);
  detalle.innerHTML=!et?'<h2>'+esc(estado(ruta))+'</h2><small>'+etapas.length+' etapas</small>':
   oculto?'<small>Etapa '+(actual+1)+' de '+etapas.length+'</small><h2>¿Qué sigue?</h2>':cuerpo(et,false);
  detalle.scrollTop=0;
  const fin=actual===etapas.length-1;
  $('.or-pasos').innerHTML=!et?boton('avanzar','Recorrer','play'):
   (actual>0?boton('anterior','Anterior'):'')+boton('resumen','Vista general')+
   (oculto?boton('mostrar','Revelar'):boton('avanzar',fin?'Reiniciar':'Siguiente'));
  trazar();
  if(activos?.or==='etapa')nodos.children[+activos.i]?.focus({preventScroll:true});
  else if(activos?.or&&!dialog.contains(document.activeElement)){
   const prox=act(activos.or)||act('mostrar')||act('avanzar')||act('todo');
   prox.focus({preventScroll:true});
  }
 }
 function cambiar(r,i=-1){
  frenar();ruta=r;actual=i;todo=reto=oculto=false;cabecera();pintar();
 }
 function avanzar(){
  if(oculto){oculto=false;pintar();return}
  actual=(actual+1)%ruta.etapas.length;oculto=reto&&actual>0;pintar();
 }
 function salir(fn){
  dialog.close();if(fn)fn();
 }
 sel.onchange=()=>{historial.length=0;cambiar(rutas.find(r=>r.id===sel.value))};
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button[data-or]');if(!b)return;
  const {or:k,id,i}=b.dataset;
  if(k==='auto'&&reloj){frenar();return}
  frenar();
  switch(k){
   case 'cerrar':salir();return;
   case 'editar':salir(()=>editar(ruta));return;
   case 'nodo':salir(()=>localizar(id));return;
   case 'padre':{
    const paso=historial.pop();
    cambiar(rutas.find(r=>r.id===(paso?.ruta||ruta.padre))||rutas[0],paso?.i??-1);return;
   }
   case 'ruta':
    historial.push({ruta:ruta.id,i:actual});cambiar(rutas.find(r=>r.id===id));return;
   case 'etapa':
    if(reto&&+i>actual){if(+i===actual+1&&!oculto)avanzar();return}
    actual=+i===actual&&!todo&&!reto?-1:+i;todo=oculto=false;break;
   case 'todo':todo=!todo;reto=oculto=false;break;
   case 'resumen':actual=-1;todo=reto=oculto=false;break;
   case 'anterior':actual=Math.max(0,actual-1);oculto=false;break;
   case 'mostrar':oculto=false;break;
   case 'avanzar':avanzar();return;
   case 'reto':reto=!reto;todo=oculto=false;actual=reto?0:-1;break;
   case 'auto':
    todo=reto=oculto=false;
    if(actual<0||actual===ruta.etapas.length-1)actual=0;
    reloj=setInterval(()=>{
     if(!dialog.open||document.hidden||actual>=ruta.etapas.length-1){frenar();return}
     avanzar();if(actual===ruta.etapas.length-1)frenar();
    },3500);
    act('auto').innerHTML=icon('pause')+'Pausar';act('auto').setAttribute('aria-pressed','true');break;
   case 'ajustes':
    form.hidden=!form.hidden;
    if(!form.hidden){
     form.elements.nombre.value=p.secuencias.find(s=>s.id===ruta.origen)?.nombre||ruta.titulo.slice(0,120);
     form.elements.cerrado.checked=ruta.cerrada;
     form.elements.nombre.focus();form.scrollIntoView({block:'nearest'});
    }
    return;
   case 'cancelar':form.hidden=true;return;
  }
  pintar();
 });
 form.onsubmit=e=>{
  e.preventDefault();
  try{
   configurar(ruta.origen,form.elements.nombre.value.trim(),form.elements.cerrado.checked);
   rutas=rutasOrbitales(p);cambiar(elegirOrbita(rutas,ruta.id),actual);
  }catch(err){error.hidden=false;error.textContent=err.message}
 };
 // El zoom cambia la cantidad de información, no el tamaño de la letra.
 let hasta=0;
 function nivel(delta,i){
  if(!form.hidden||reto||!delta)return;
  frenar();
  if(delta>0){
   if(todo)return;
   if(actual<0)actual=i===undefined?0:Number(i);else todo=true;
  }else if(todo)todo=false;
  else actual=-1;
  pintar();
 }
 let abertura=0;
 const distancia=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 campo.addEventListener('touchstart',e=>{
  abertura=e.touches.length===2?distancia(e.touches):0;
 },{passive:true});
 campo.addEventListener('touchmove',e=>{
  if(!abertura||e.touches.length!==2)return;
  const d=distancia(e.touches)-abertura;
  if(e.cancelable)e.preventDefault();
  if(Math.abs(d)>42){abertura=0;nivel(d,e.target.closest('[data-i]')?.dataset.i)}
 },{passive:false});
 campo.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<2||todo)return;
  e.preventDefault();
  if(Date.now()<hasta)return;
  hasta=Date.now()+460;nivel(-e.deltaY,e.target.closest('[data-i]')?.dataset.i);
 },{passive:false});
 dialog.addEventListener('keydown',e=>{
  if(e.target.matches('select,input,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'){e.preventDefault();frenar();if(!todo)avanzar()}
  if(e.key==='ArrowLeft'){e.preventDefault();frenar();if(!todo&&actual>0)act('anterior').click()}
  if(['+','=','-'].includes(e.key)){e.preventDefault();nivel(e.key==='-'?-1:1,e.target.dataset.i)}
 });
 const observador=new ResizeObserver(trazar);
 document.body.append(dialog);cabecera();pintar();dialog.showModal();trazar();observador.observe(campo);
 dialog.addEventListener('close',()=>{
  frenar();observador.disconnect();dialog.remove();alCerrar?.();
 },{once:true});
 return dialog;
}

import {icon} from './mapa-icones.js';

const primero=conjunto=>conjunto.values().next().value;

// La exploración y la práctica leen las mismas flechas. Nunca se deduce
// una dirección del orden de los hijos, de sus posiciones ni de links.
export function flechasDelMapa(pagina,visitar){
 for(const {ciclo} of pagina.nodes){
  if(!ciclo)continue;
  const etapas=new Set(ciclo.etapas.map(e=>e.id));
  for(const {de,a,texto} of ciclo.enlaces){
   if(etapas.has(de)&&etapas.has(a))visitar(de,a,'Ciclo',texto);
  }
 }
 for(const {ids} of pagina.secuencias??[]){
  for(let i=1;i<ids.length;i++)visitar(ids[i-1],ids[i],'Secuencia','',i,ids.length);
 }
}

// Una sesión guarda sus propios títulos y aristas, sin escribir en la ficha.
// Cada flecha se recorre una sola vez por vuelta aunque aparezca en dos capas.
export function crearRecorrido(pagina,id){
 const red=new Map(pagina.nodes.map(n=>[n.id,{id:n.id,nombre:n.title?.trim()||'Sin título',salidas:new Set(),entradas:new Set()}]));
 flechasDelMapa(pagina,(de,a)=>{
  if(!red.has(de)||!red.has(a)||de===a)return;
  red.get(de).salidas.add(red.get(a));
  red.get(a).entradas.add(red.get(de));
 });
 const inicio=red.get(id);
 if(!inicio?.salidas.size)return null;
 const camino=[inicio],visitados=new Set(camino),probadas=new Map();
 let vuelta=false;
 function actual(){return camino.at(-1)}
 function fin(){return vuelta||!actual().salidas.size}
 function bifurcacion(){
  for(let i=camino.length-2;i>=0;i--){
   const paso=camino[i];
   if(paso.salidas.size>1&&probadas.get(paso).size<paso.salidas.size)return i;
  }
  return -1;
 }
 function avanzar(destino){
  const paso=actual();
  if(fin()||!paso.salidas.has(destino))return false;
  if(paso.salidas.size>1){
   if(!probadas.has(paso))probadas.set(paso,new Set());
   probadas.get(paso).add(destino);
  }
  vuelta=visitados.has(destino);
  camino.push(destino);
  visitados.add(destino);
  return true;
 }
 function otraRama(){
  const i=bifurcacion();
  if(i<0)return false;
  camino.length=i+1;
  vuelta=false;
  visitados.clear();
  for(const paso of camino)visitados.add(paso);
  return true;
 }
 function reiniciar(){
  camino.length=1;
  visitados.clear();
  visitados.add(inicio);
  probadas.clear();
  vuelta=false;
 }
 function opciones(){
  const paso=actual(),lista=new Set(paso.salidas);
  // Los distractores también son pasos reales. Se evita presentar como
  // erróneo un nombre que coincide con el de un destino correcto.
  const nombres=new Set([...lista].map(n=>n.nombre));
  function ofrecer(n){
   if(n&&n!==paso&&lista.size<3&&!nombres.has(n.nombre)){
    nombres.add(n.nombre);
    lista.add(n);
   }
  }
  if(lista.size<3)for(const siguiente of paso.salidas)for(const n of siguiente.salidas)ofrecer(n);
  for(const anterior of paso.entradas)ofrecer(anterior);
  return [...lista].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
 }
 return {camino,actual,fin,avanzar,opciones,otraRama,bifurcacion,reiniciar,
  get vuelta(){return vuelta},probada:n=>probadas.get(actual())?.has(n)??false};
}

// Si todas las ramas desembocan en el mismo paso, se conserva el dibujo de
// la bifurcación hasta llegar a ese paso. No se inventa una unión entre rutas.
function union(n){
 if(n.salidas.size<2)return null;
 const destino=primero(primero(n.salidas).salidas);
 if(!destino)return null;
 for(const s of n.salidas)if(s.salidas.size!==1||!s.salidas.has(destino))return null;
 return destino;
}

export function tramoVisible(ruta,reto){
 const {camino}=ruta,ultimo=camino.length-1;
 let i=ultimo;
 if(ruta.fin()&&i>=2&&union(camino[i-2])===camino[i])i-=2;
 else if(i>0&&(ruta.fin()||!reto&&union(camino[i-1])))i--;
 const centro=camino[i],previo=camino[i-1]||(centro.entradas.size===1?primero(centro.entradas):null);
 const siguiente=camino[i+1],final=union(centro);
 return {previo,centro,siguiente,final,terminado:i+2===ultimo};
}

function elemento(tag,clase,texto){
 const el=document.createElement(tag);
 el.className=clase;
 if(texto)el.textContent=texto;
 return el;
}
function trazo(tag,atributos){
 const s=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(atributos))s.setAttribute(k,v);
 return s;
}

// Cada tarjeta usa el tamaño real del texto. Al rotar la pantalla, las
// flechas se vuelven a calcular sin adelantar ni reiniciar el recorrido.
function diagrama(panel){
 const svg=trazo('svg',{'aria-hidden':'true'});
 const luz=trazo('circle',{r:4.5,class:'xp-luz'});
 let enlaces=[],activo,longitud=0,progreso=0;
 function mover(t){
  progreso=t;
  if(!activo||!longitud||t>=1){if(luz.parentNode)luz.remove();return}
  const p=activo.getPointAtLength(t*longitud);
  luz.setAttribute('cx',p.x);
  luz.setAttribute('cy',p.y);
  if(!luz.parentNode)svg.append(luz);
 }
 function dibujar(){
  const marco=panel.getBoundingClientRect();
  const vertical=getComputedStyle(panel).flexDirection==='column';
  for(const {origen,destino,linea,punta} of enlaces){
   const a=origen.getBoundingClientRect(),b=destino.getBoundingClientRect();
   const x1=(vertical?a.left+a.width/2:a.right)-marco.left;
   const x2=(vertical?b.left+b.width/2:b.left-3)-marco.left;
   const y1=(vertical?a.bottom:a.top+a.height/2)-marco.top;
   const y2=(vertical?b.top-3:b.top+b.height/2)-marco.top;
   const x=(x1+x2)/2,y=(y1+y2)/2;
   const curva=vertical?[x1,y,x2,y]:[x,y1,x,y2];
   linea.setAttribute('d','M'+x1+' '+y1+' C'+curva.join(' ')+' '+x2+' '+y2);
   punta.setAttribute('d','M'+x2+' '+y2+(vertical?'l-4 -7h8Z':'l-7 -4v8Z'));
  }
  longitud=activo?.getTotalLength()||0;
  mover(progreso);
 }
 const observador=new ResizeObserver(dibujar);
 observador.observe(panel);
 function pintar(ruta,reto){
  const {previo,centro,siguiente,final,terminado}=tramoVisible(ruta,reto);
  const grupos=[];
  enlaces=[];activo=null;progreso=1;
  svg.replaceChildren();
  function grupo(){
   const el=elemento('div','xp-columna');
   grupos.push(el);return el;
  }
  function tarjeta(col,n,clase){
   const el=elemento('span','xp-paso '+clase,n?n.nombre:'?');
   if(n)el.title=n.nombre;
   col.append(el);return el;
  }
  function flecha(origen,destino,estado,ultima=false){
   const linea=trazo('path',{class:estado,fill:'none',stroke:'currentColor','stroke-width':2.3});
   const punta=trazo('path',{class:estado,fill:'currentColor'});
   enlaces.push({origen,destino,linea,punta});
   svg.append(linea,punta);
   if(ultima)activo=linea;
  }
  const a=previo&&tarjeta(grupo(),previo,'xp-hecho');
  const b=tarjeta(grupo(),centro,reto?'xp-actual':'xp-hecho');
  if(a)flecha(a,b,'xp-hecho',!siguiente);
  const salidas=grupo();
  const fin=final&&tarjeta(grupo(),terminado?final:null,terminado?'xp-hecho':'');
  // En cruces grandes se agrupan los destinos secundarios. Las opciones
  // de abajo siempre enumeran todas las respuestas disponibles.
  const muchas=centro.salidas.size>3;
  const visibles=muchas?(siguiente?[siguiente]:[]):centro.salidas;
  for(const n of visibles){
   const elegido=siguiente===n;
   const estado=elegido?'xp-hecho':siguiente?'xp-alterna':'';
   const casilla=tarjeta(salidas,siguiente?n:null,estado);
   flecha(b,casilla,estado,elegido&&!terminado);
   if(fin)flecha(casilla,fin,terminado&&elegido?'xp-hecho':'',terminado&&elegido);
  }
  if(muchas){
   const cantidad=centro.salidas.size-(siguiente?1:0);
   const resumen=tarjeta(salidas,{nombre:siguiente?cantidad+' ramas más':cantidad+' caminos'},siguiente?'xp-alterna':'');
   flecha(b,resumen,siguiente?'xp-alterna':'');
   if(fin)flecha(resumen,fin,'');
  }
  panel.replaceChildren(svg,...grupos);
  dibujar();
 }
 return {pintar,mover,cerrar:()=>observador.disconnect()};
}

export function practicarRuta({dialog,pagina,id,animar,anticipar,volver}){
 const ruta=crearRecorrido(pagina,id);
 if(!ruta)return;
 const seccion=elemento('section','xp-tour');
 // Los nombres y las notas del mapa nunca se insertan en la plantilla.
 seccion.innerHTML=`
  <div class="xp-barra">
   <button type="button" class="xp-regresar" aria-label="Volver a conexiones">${icon('undo')}Volver</button>
   <h2 id="xp-titulo-ruta" tabindex="-1">Recorrer y predecir</h2>
   <button type="button" class="xp-cerrar" aria-label="Cerrar recorrido y exploración">${icon('close')}</button>
  </div>
  <div class="xp-trayecto">
   <div class="xp-indice"><span></span><label><input type="checkbox">Predecir cada paso</label></div>
   <p class="xp-mensaje" role="status" aria-atomic="true"></p>
   <div class="xp-grafo" aria-hidden="true"></div>
   <div class="xp-opciones" role="group" aria-label="Próximo paso"></div>
   <details><summary>Ver camino recorrido</summary><ol></ol></details>
  </div>
  <div class="xp-pie">
   <button type="button" class="xp-pausa"></button>
   <button type="button" class="xp-avanzar">Siguiente ${icon('redo')}</button>
   <button type="button" class="xp-otra">${icon('flow')} Probar otra rama</button>
   <button type="button" class="xp-reiniciar">${icon('cycle')} Repetir</button>
  </div>`;
 dialog.append(seccion);
 dialog.classList.add('xp-practica');
 dialog.setAttribute('aria-labelledby','xp-titulo-ruta');
 const $=s=>seccion.querySelector(s),mensaje=$('.xp-mensaje'),opciones=$('.xp-opciones');
 const pausa=$('.xp-pausa'),paso=$('.xp-avanzar'),otra=$('.xp-otra'),cada=$('input');
 const repetir=$('.xp-reiniciar'),grafico=diagrama($('.xp-grafo'));
 const reducido=matchMedia('(prefers-reduced-motion: reduce)');
 const inmovil=()=>!animar||reducido.matches;
 cada.checked=anticipar;
 let pausado=false,frame=0,anterior=0,tiempo=0,reto=false;
 function parar(){if(frame)cancelAnimationFrame(frame);frame=0;anterior=0}
 function controles(){
  pausa.hidden=inmovil()||ruta.fin();
  pausa.innerHTML=pausado?icon('play')+'Continuar':icon('pause')+'Pausar';
  paso.hidden=ruta.fin()||reto;
  otra.hidden=!ruta.fin()||ruta.bifurcacion()<0;
  cada.parentNode.hidden=ruta.fin();
  if(!ruta.fin()&&!reto){
   const desde=ruta.camino.at(-2);
   const acierto=desde?.salidas.size>1?'¡Bien! Elegiste «'+ruta.actual().nombre+'». ':'Estás en «'+ruta.actual().nombre+'». ';
   mensaje.textContent=acierto+(inmovil()||pausado?'Tocá Siguiente para avanzar.':'Seguí la luz hasta la próxima etapa.');
  }
 }
 function avanzar(n){
  if(!ruta.avanzar(n)){
   const salto=[...ruta.actual().salidas].some(x=>x.salidas.has(n));
   mensaje.className='xp-mensaje xp-error';
   mensaje.textContent='«'+n.nombre+'» '+(salto?'viene más adelante.':'no es el paso siguiente.')+' Probá otra vez desde «'+ruta.actual().nombre+'».';
   return false;
  }
  pintar();
  return true;
 }
 function animacion(ahora){
  frame=0;
  if(anterior)tiempo+=Math.min(ahora-anterior,100);
  anterior=ahora;
  grafico.mover(Math.min(1,tiempo/750));
  if(tiempo>=750&&(reto||ruta.fin()))return;
  if(tiempo>=1650){avanzar(primero(ruta.actual().salidas));return}
  frame=requestAnimationFrame(animacion);
 }
 function reproducir(){
  parar();
  controles();
  if(inmovil())grafico.mover(1);
  else if(!pausado)frame=requestAnimationFrame(animacion);
 }
 function pintar(){
  parar();
  const actual=ruta.actual(),salidas=actual.salidas;
  reto=!ruta.fin()&&(salidas.size>1||cada.checked);
  tiempo=0;
  $('.xp-indice span').textContent='Paso '+ruta.camino.length;
  mensaje.className='xp-mensaje'+(ruta.fin()?' xp-exito':'');
  if(ruta.fin()){
   mensaje.textContent=(ruta.vuelta?'Cerraste una vuelta':'Completaste el recorrido')+' en «'+actual.nombre+'».';
   if(ruta.bifurcacion()>=0)mensaje.append(' Podés probar otra rama.');
  }else if(reto){
   mensaje.textContent='¿Qué viene después de «'+actual.nombre+'»? '+(salidas.size>1?'Elegí uno de los '+salidas.size+' caminos posibles.':'Elegí el paso siguiente.');
  }
  opciones.replaceChildren();
  if(reto)for(const opcion of ruta.opciones()){
   const boton=elemento('button','xp-respuesta',opcion.nombre);
   boton.type='button';
   if(ruta.probada(opcion))boton.append(elemento('small','','Ya recorrida'));
   boton.onclick=()=>{
    if(!avanzar(opcion))boton.classList.add('xp-fallo');
   };
   opciones.append(boton);
  }
  $('details').hidden=ruta.camino.length<2;
  if($('details').open)listar();
  grafico.pintar(ruta,reto);
  reproducir();
  if(document.activeElement===cada&&!ruta.fin())return;
  if(ruta.fin())(otra.hidden?repetir:otra).focus({preventScroll:true});
  else if(reto)opciones.firstElementChild.focus({preventScroll:true});
  else if(!seccion.contains(document.activeElement))paso.focus({preventScroll:true});
 }
 function listar(){
  $('ol').replaceChildren(...ruta.camino.map(n=>elemento('li','',n.nombre)));
 }
 $('details').ontoggle=()=>{if($('details').open)listar()};
 $('.xp-regresar').onclick=volver;
 $('.xp-cerrar').onclick=()=>dialog.close();
 pausa.onclick=()=>{pausado=!pausado;reproducir()};
 paso.onclick=()=>{if(!reto&&!ruta.fin())avanzar(primero(ruta.actual().salidas))};
 otra.onclick=()=>{if(ruta.otraRama())pintar()};
 repetir.onclick=()=>{ruta.reiniciar();pintar()};
 cada.onchange=pintar;
 reducido.addEventListener('change',reproducir);
 $('#xp-titulo-ruta').focus();
 pintar();
 return ()=>{
  parar();
  reducido.removeEventListener('change',reproducir);
  grafico.cerrar();
  seccion.remove();
  dialog.classList.remove('xp-practica');
  dialog.setAttribute('aria-labelledby','xp-titulo');
 };
}

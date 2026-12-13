import {icon} from './mapa-icones.js';
import {accionEsencial} from './mapa-tamano.js?v=essencial-1';
import {find,clamp} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js?v=ramas-1';

// La rama siempre sale de la palabra elegida. La etapa siguiente, en
// cambio, comparte el padre de la actual incluso si hay un subciclo.
export function destinoDelBoton(p,id,etapa,noGrupo=false){
 const n=find(p,id);
 if(!n)return;
 if(!etapa&&noGrupo)return {padre:n,noGrupo:true};
 const padre=find(p,n.parent),esEtapa=padre?.ciclo?.etapas.some(e=>e.id===id);
 if(!etapa)return esEtapa||esCiclo(n)?{padre:n,ramaLibre:true}:{padre:n};
 if(esEtapa)return {padre,desde:id};
 if(esCiclo(n))return {padre:n,desde:''};
}

// Medidas de pantalla. El botón conserva el tamaño incluso en un mapa alejado.
export function ubicarAtajos(rect,w,h,derecha,area,otros,ancla=rect,eje=h/2){
 const x=(ancla.left+ancla.right)/2,y=(ancla.top+ancla.bottom)/2;
 const izq=[rect.left-w-4,y-eje],der=[rect.right+4,y-eje];
 // Si la palabra está contra un borde, arriba y abajo suelen estar los
 // otros pasos. Usar también las esquinas antes de cubrir un título.
 const lados=derecha?[der,izq]:[izq,der],arriba=rect.top-h-5,abajo=rect.bottom+5;
 const lugares=[...lados,[x-w/2,abajo],[x-w/2,arriba]];
 for(const [a] of lados)lugares.push([a,abajo],[a,arriba]);
 let mejor,costo=Infinity;
 for(const [a,b] of lugares){
  const left=clamp(a,area.left,area.right-w),top=clamp(b,area.top,area.bottom-h);
  const cruce=r=>Math.max(0,Math.min(left+w,r.right)-Math.max(left,r.left))*
   Math.max(0,Math.min(top+h,r.bottom)-Math.max(top,r.top));
  const total=cruce(rect)*50+otros.reduce((sum,r)=>sum+cruce(r),0)+Math.abs(left-a)+Math.abs(top-b);
  if(total<costo){mejor={left,top};costo=total}
  if(!total)break;
 }
 return mejor;
}

// Solo se proponen acciones sobre una selección real. En intervalo, la
// numeración de las palabras que todavía no se confirmaron es provisoria.
export function opcionesCercanas(n,etapa,estado){
 if(!estado||estado.escribiendo)return [];
 const {modo,cantidad}=estado;
 if(modo==='tramo')return ['paso','reiniciar',...(estado.columna&&cantidad>1?['lista']:[]),'listo'];
 if(modo==='grupo')return ['nuevo','existente','intervalo'];
 if(modo==='multi')return ['secuencia',...(estado.agrupar?['agrupar']:[]),
  ...(estado.conectar?['conectar']:[]),'destacar','salir'];
 if(etapa)return ['ciclo','subciclo','secuencia'];
 if(!n.parent||esCiclo(n))return ['ciclo','secuencia'];
 return ['secuencia','agrupar'];
}

const acciones={
 rama:['plus','Rama','Agregar rama sin secuencia'],
 ciclo:['cycle','Ciclo','Abrir el ciclo'],
 subciclo:['orbit','Subciclo','Crear subciclo'],
 secuencia:['flow','Secuencia','Crear una secuencia'],
 agrupar:['folder','Agrupar','Agrupar palabras'],
 conectar:['link','Conectar','Conectar con flecha punteada en el orden de selección'],
 destacar:['star','','Destacar o quitar la estrella a la selección'],
 salir:['close','','Salir de la selección'],
 paso:['plus','Paso','Escribir otro paso'],
 reiniciar:['undo','','Quitar el último paso'],
 lista:['cycle','En columna','Ordenar en columna como ciclo'],
 listo:['check','Listo','Terminar la secuencia'],
 nuevo:['folder','Nuevo grupo','Preparar un grupo con la selección'],
 existente:['scope','Usar existente','Elegir un grupo en el mapa'],
 intervalo:['split','Intervalo','Seleccionar un intervalo']
};
function boton(clave,n,etapa){
 const [imagen,nombre,ayuda]=acciones[clave];
 const texto=clave==='subciclo'&&n.ciclo?'Abrir subciclo':ayuda;
 const rotulo=clave==='secuencia'&&etapa?'':nombre;
 return '<button type="button" data-atajo="'+clave+'" title="'+texto+'" aria-label="'+texto+'">'+
  icon(imagen)+(rotulo?'<span>'+rotulo+'</span>':'')+'</button>';
}

export function atajosDelMapa({board,barra,page,contexto,crear,seleccionar,obstaculos,destacar,ejecutar}){
 const mas=barra.querySelector('[data-atajo="palabra"]'),paso=barra.querySelector('[data-atajo="etapa"]');
 const estrella=barra.querySelector('[data-atajo="esencial"]'),asa=barra.querySelector('[data-atajo="mover"]');
 const base=barra.querySelector('.atajos-base'),opciones=barra.querySelector('.atajos-opciones');
 const varias=barra.querySelector('[data-atajo="varias"]');
 const doc=board.ownerDocument,ventana=doc.defaultView;
 let entrada,salida,anterior,origen;
 function ocultar(){
  clearTimeout(entrada);clearTimeout(salida);barra.hidden=true;
  delete barra.dataset.id;origen=anterior=null;
 }
 function datos(el){
  if(!el?.isConnected||el.classList.contains('draft'))return;
  const id=el.dataset.id,p=page(),n=find(p,id);
  if(!n)return;
  const estado=contexto(n,el);
  if(!estado)return;
  const destino=destinoDelBoton(p,id,true),detalle=!!destino&&destino.padre!==n;
  const grupo=el.classList.contains('gv-destino'),claves=opcionesCercanas(n,detalle,estado);
  // El + de la carpeta conserva su función aunque también tenga etapas.
  if(grupo&&destino&&estado.modo==='select'&&!estado.escribiendo)claves.unshift('rama');
  return {id,n,estado,destino,detalle,grupo,claves};
 }
 function mostrar(el){
  clearTimeout(entrada);clearTimeout(salida);
  const info=datos(el);
  if(!info)return ocultar();
  const {id,n,estado,destino,detalle,grupo,claves}=info;
  origen=el;barra.dataset.id=id;barra.dataset.modo=estado.modo;
  barra.setAttribute('aria-label',estado.cantidad?'Acciones de la selección · '+estado.cantidad:'Acciones de '+n.title);
  base.hidden=estado.modo!=='select';
  opciones.hidden=!claves.length;
  const cuenta=estado.cantidad?'<b class="atajos-total">'+estado.cantidad+'</b>':'';
  opciones.innerHTML=cuenta+claves.map(k=>boton(k,n,detalle&&estado.modo==='select')).join('');
  barra.classList.toggle('grupo',grupo);
  if(grupo)barra.style.setProperty('--gv-saida',el.style.getPropertyValue('--gv-saida'));
  else barra.style.removeProperty('--gv-saida');
  paso.hidden=!destino;
  const rama=!!destino&&!grupo;
  mas.classList.toggle('rama-libre',rama);
  mas.innerHTML=icon('plus')+(rama?'<span>Rama</span>':'');
  varias.hidden=estado.escribiendo||!n.parent;
  varias.querySelector('span').hidden=!!destino;
  const titulo=(b,texto)=>{
   b.title=texto;b.setAttribute('aria-label',texto+' · '+n.title);
  };
  estrella.hidden=estado.escribiendo;
  estrella.setAttribute('aria-pressed',String(!!n.pulse));
  estrella.classList.toggle('en-memoria',!!n.forgot);
  titulo(estrella,accionEsencial(n.pulse));
  titulo(asa,'Clic para seleccionar o arrastrá para mover');
  titulo(mas,grupo?'Adicionar palavra ao grupo':rama?acciones.rama[2]:'Agregar palabra clave');
  if(grupo)mas.title=mas.getAttribute('aria-label');
  titulo(paso,detalle?'Insertar etapa a continuación':n.ciclo?'Agregar etapa al final':'Crear primera etapa');
  barra.style.maxWidth=Math.max(0,board.clientWidth-10)+'px';
  barra.hidden=false;
  const area=board.getBoundingClientRect(),r=el.getBoundingClientRect();
  const rect={left:r.left,right:r.right,top:r.top,bottom:r.bottom};
  // Dejar libres los controles que sobresalen del nodo.
  for(const b of el.querySelectorAll('.fold,.flag,.miss-node,.wire-shortcut')){
   const t=b.getBoundingClientRect();
   if(!t.width&&!t.height)continue;
   rect.left=Math.min(rect.left,t.left);rect.right=Math.max(rect.right,t.right);
   if(grupo||b.classList.contains('wire-shortcut')){rect.top=Math.min(rect.top,t.top);rect.bottom=Math.max(rect.bottom,t.bottom)}
  }
  const ancla=grupo?el.querySelector('.gv-linha')?.getBoundingClientRect():r;
  const limites={left:area.left+4,top:area.top+4,right:area.right-4,bottom:area.bottom-4};
  const otros=obstaculos(id,area);
  const miniatura=board.parentElement?.querySelector('.mt-canto:not([hidden])');
  if(miniatura)otros.push(miniatura.getBoundingClientRect());
  const derecha=el.classList.contains('right')||!n.parent;
  const eje=grupo&&!base.hidden?base.offsetTop+base.offsetHeight/2:barra.offsetHeight/2;
  const {left,top}=ubicarAtajos(rect,barra.offsetWidth,barra.offsetHeight,
   grupo?!derecha:derecha,limites,otros,ancla,eje);
  barra.style.left=left-area.left+'px';barra.style.top=top-area.top+'px';
  barra.classList.toggle('antes',left<rect.left);
 }
 function salir(){
  clearTimeout(entrada);anterior=null;
  if(barra.hidden||barra.contains(doc.activeElement))return;
  clearTimeout(salida);salida=setTimeout(ocultar,320);
 }
 function esperar(el){
  if(barra.contains(doc.activeElement))return;
  // La banda de selección y el Tutor ya ofrecen acciones. Shift+F10 sigue disponible.
  if(!board.matches?.('.multi,.tr-activo')&&(el.classList.contains('selected')||doc.querySelector?.('#tutor-toggle[aria-pressed=true],.ma-menu:not([hidden])')))return ocultar();
  clearTimeout(salida);
  if(el===origen){clearTimeout(entrada);anterior=null;return}
  if(el===anterior)return;
  clearTimeout(entrada);anterior=el;
  entrada=setTimeout(()=>{anterior=null;mostrar(el)},260);
 }
 board.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||e.buttons)return;
  if(barra.contains(e.target)){clearTimeout(entrada);clearTimeout(salida);anterior=null;return}
  const el=e.target.closest('.node');
  if(el)esperar(el);else salir();
 });
 // También cubre los toques y la captura del puntero durante el arrastre de
 // secuencias. El último render puede haber sustituido la palabra original.
 doc.addEventListener('pointerup',e=>{
  if(e.button||!board.contains(e.target)||barra.contains(e.target))return;
  const {clientX,clientY,pointerType}=e;
  requestAnimationFrame(()=>{
   if(!board.matches('.multi,.tr-activo')||!barra.hidden)return;
   const el=doc.elementFromPoint(clientX,clientY)?.closest('.node');
   if(el&&board.contains(el)){
    if(pointerType==='touch')mostrar(el);else esperar(el);
   }
  });
 },true);
 doc.addEventListener('pointerdown',e=>{if(!barra.contains(e.target))ocultar();else clearTimeout(salida)},true);
 board.addEventListener('pointerleave',salir);
 barra.addEventListener('pointerleave',salir);
 barra.addEventListener('focusout',e=>{if(!barra.contains(e.relatedTarget))ocultar()});
 ventana.addEventListener('blur',ocultar);
 ventana.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!barra.hidden&&barra.contains(e.target)){
   e.preventDefault();e.stopPropagation();
   const volver=origen;ocultar();volver?.focus({preventScroll:true});return;
  }
  if(e.key==='Escape'&&!barra.hidden)ocultar();
  if(!e.shiftKey||e.key!=='F10'||!e.target.matches('.node')||!board.contains(e.target))return;
  mostrar(e.target);
  if(barra.hidden)return;
  e.preventDefault();e.stopPropagation();
  barra.querySelector('div:not([hidden]) button:not([hidden])')?.focus({preventScroll:true});
 },true);
 barra.addEventListener('click',e=>{
  const b=e.target.closest('[data-atajo]');
  if(!b||barra.hidden||b.hidden)return;
  const info=datos(origen);
  if(!info||info.estado.modo!==barra.dataset.modo)return ocultar();
  const {id,n,estado,claves}=info,clave=b.dataset.atajo;
  if(b===asa){if(!e.detail){ocultar();seleccionar(id)}return}
  if(b===estrella){ocultar();if(!estado.escribiendo)destacar(n);return}
  if(b!==paso&&b!==mas&&!(clave==='rama'&&claves.includes(clave))){
   ocultar();
   if(claves.includes(clave)||b===varias&&!estado.escribiendo)ejecutar(clave,n);
   return;
  }
  const destino=destinoDelBoton(page(),id,b===paso,b===mas&&info.grupo);
  ocultar();
  if(destino)crear(destino);
 });
 return {ocultar};
}

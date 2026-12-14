import {uid,camposSecuencia} from './mapa-modelo.js?v=lienzo-1';
import {detectarTramo} from './mapa-tramo.js';
import {faixaGrupo} from './mapa-grupo-faixa.js';
import {punta} from './mapa-ciclo-flechas.js?v=libres-1';

// Una columna sigue su orden visual. Entre temas distintos nunca se inventan
// pasos intermedios ni se toca el padre de una palabra.
export function intervaloLibre(p,indice,grafo,de,a){
 const nodos=new Map(p.nodes.map(n=>[n.id,n]));
 const inicio=nodos.get(de),fin=nodos.get(a);
 if(!inicio||!fin||de===a)return [];
 let pasos;
 if(inicio.parent===fin.parent){
  const grupo=indice.membros.get(de);
  if(grupo!==indice.membros.get(a))return [de,a];
  const ciclo=nodos.get(inicio.parent)?.ciclo;
  if(ciclo?.etapas.some(e=>e.id===de||e.id===a)){
   const orden=ciclo.etapas.map(e=>e.id);
   if(!orden.includes(de)||!orden.includes(a))return [de,a];
   pasos=detectarTramo(p,de,a).ids;
  }else{
   pasos=faixaGrupo(p,grafo,de,a);
   if(!pasos.length)return [de,a];
  }
  pasos=pasos.filter(id=>indice.membros.get(id)===grupo);
 }else{
  for(const [ultimo,primero] of [[fin,inicio],[inicio,fin]]){
   const camino=[];
   for(let n=ultimo;n;n=nodos.get(n.parent)){
    camino.push(n.id);
    if(n===primero){pasos=camino;break}
   }
   if(pasos)break;
  }
 }
 if(!pasos)return [de,a];
 return pasos[0]===de?pasos:pasos.reverse();
}

export function guardarSecuencia(p,id,ids,opciones={}){
 const nodos=new Set(p.nodes.map(n=>n.id));
 if(ids.some(key=>!nodos.has(key))||new Set(ids).size!==ids.length)
  throw Error('El mapa cambió. Revisá las palabras de la secuencia.');
 const rutas=p.secuencias??[],i=rutas.findIndex(r=>r.id===id);
 if(!ids.length){
  if(i>=0)rutas.splice(i,1);
  if(!rutas.length)delete p.secuencias;
  return;
 }
 // El editor de pasos y la reconexión de puntas no tienen por qué conocer
 // los datos de la órbita. Una ruta reducida a un solo paso queda abierta.
 const anterior=rutas[i];
 const {nombre=anterior?.nombre,cerrado=anterior?.cerrado&&ids.length>1}=opciones;
 const campos=camposSecuencia({nombre,cerrado},ids.length);
 if(!campos)throw Error('Revisá el nombre y el cierre de la secuencia.');
 const ruta={id:id||uid(),ids:[...ids],...campos};
 if(i<0)rutas.push(ruta);else rutas[i]=ruta;
 p.secuencias=rutas;
 return ruta.id;
}

export function cambiarCierreSecuencia(p,id,cerrado){
 const ruta=p.secuencias?.find(s=>s.id===id);
 if(!ruta)throw Error('La secuencia cambió. Volvé a elegirla.');
 if(typeof cerrado!=='boolean'||cerrado&&ruta.ids.length<2)throw Error('Para cerrar el ciclo elegí al menos dos etapas.');
 if(ruta.cerrado===cerrado)return false;
 guardarSecuencia(p,id,ruta.ids,{cerrado});
 return true;
}

// Quitar una flecha mantiene los demás tramos y nunca une los dos lados.
export function cortarSecuencia(p,ruta,desde){
 const i=ruta.ids.indexOf(desde)+1;
 if(i<=0||!p.secuencias?.includes(ruta))return false;
 // Quitar sólo la vuelta abre la ruta sin dividirla ni borrar pasos.
 if(i===ruta.ids.length)return !!ruta.cerrado&&cambiarCierreSecuencia(p,ruta.id,false);
 const izquierda=ruta.ids.slice(0,i),derecha=ruta.ids.slice(i);
 const datos={nombre:ruta.nombre,cerrado:ruta.cerrado===undefined?undefined:false};
 guardarSecuencia(p,ruta.id,izquierda.length>1?izquierda:[],datos);
 if(derecha.length>1)guardarSecuencia(p,null,derecha,datos);
 return true;
}

const colores=['#80eed2','#ffbf79','#b9acff','#7dd5ff','#ff99c5','#cce68a'];
// Resolver una sola vez qué flechas se verán, antes de reservar espacio para
// las ramas. Si se pliega el paso anterior, la palabra recupera su entrada.
export function prepararSecuencias(p,graph,activa){
 const rutas=p.secuencias??[],numeros=new Map(),tramos=new Map(),sustituidas=new Set();
 const orden=[...rutas.entries()];
 const elegida=orden.findIndex(([,r])=>r.id===activa);
 if(elegida>0)orden.unshift(...orden.splice(elegida,1));
 for(const [i,ruta] of orden){
  const color=colores[i%colores.length];
  for(const [j,id] of ruta.ids.entries()){
   const m=graph.map.get(id);
   if(!m?.box)continue;
   const previo=numeros.get(id);
   if(!previo||ruta.id===activa)numeros.set(id,{texto:String(j+1),color});
   else if(!activa&&previo.texto!==String(j+1))previo.texto=previo.texto.split('·')[0]+'·+';
   const vuelta=j===ruta.ids.length-1;
   if(vuelta&&!ruta.cerrado)continue;
   const a=vuelta?ruta.ids[0]:ruta.ids[j+1],q=graph.map.get(a);
   if(!q?.box)continue;
   const par=id+'>'+a;
   // Conservar la entrada al primer paso. Sólo se sustituye si la
   // vuelta ya ocupa el mismo enlace entre padre e hijo.
   if(!vuelta||m.n.parent===a||q.n.parent===id)sustituidas.add(m.n.parent===a?id:a);
   if(tramos.has(par))continue;
   const opacidad=!activa||ruta.id===activa?1:.38;
   tramos.set(par,{m,q,color,opacidad,secuencia:ruta.id,vuelta});
  }
 }
 return {numeros,tramos,sustituidas};
}

export function dibujarSecuencias({p,graph,compact,plan,trazos,target,activa,vista=prepararSecuencias(p,graph,activa)}){
 const {numeros,tramos}=vista;
 // Reservar primero las idas. El trazador busca otro carril para
 // el regreso incluso con sólo dos pasos y al mover una palabra.
 for(const regreso of [false,true])for(const {m,q,color,opacidad,secuencia,vuelta} of tramos.values()){
  if(vuelta!==regreso)continue;
  const {d,puntos}=plan.enlace(m.box,q.box,true,true);
  const flecha=punta(puntos,compact);
  trazos.lineaRama(d,color,2.8,opacidad,'tr-linea');
  trazos.lineaRama(flecha,color,3.4,opacidad,'se-punta');
  target(d,m.n.id,{secuencia,a:q.n.id},color,flecha);
 }
 for(const {el,n} of graph.visible){
  const paso=numeros.get(n.id);
  if(paso){
   el.dataset.secuencia=paso.texto;
   el.style.setProperty('--tr-color',paso.color);
  }else if(el.dataset.secuencia){
   delete el.dataset.secuencia;el.style.removeProperty('--tr-color');
  }
 }
}

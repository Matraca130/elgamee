import {uid} from './mapa-modelo.js';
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

export function guardarSecuencia(p,id,ids){
 const nodos=new Set(p.nodes.map(n=>n.id));
 if(ids.some(key=>!nodos.has(key))||new Set(ids).size!==ids.length)
  throw Error('El mapa cambió. Revisá las palabras de la secuencia.');
 const rutas=p.secuencias??[],i=rutas.findIndex(r=>r.id===id);
 if(!ids.length){
  if(i>=0)rutas.splice(i,1);
  if(!rutas.length)delete p.secuencias;
  return;
 }
 const ruta={id:id||uid(),ids:[...ids]};
 if(i<0)rutas.push(ruta);else rutas[i]=ruta;
 p.secuencias=rutas;
 return ruta.id;
}

// Quitar una flecha mantiene los demás tramos y nunca une los dos lados.
export function cortarSecuencia(p,ruta,desde){
 const i=ruta.ids.indexOf(desde)+1;
 if(i<=0||i===ruta.ids.length||!p.secuencias?.includes(ruta))return false;
 const izquierda=ruta.ids.slice(0,i),derecha=ruta.ids.slice(i);
 guardarSecuencia(p,ruta.id,izquierda.length>1?izquierda:[]);
 if(derecha.length>1)guardarSecuencia(p,null,derecha);
 return true;
}

const colores=['#80eed2','#ffbf79','#b9acff','#7dd5ff','#ff99c5','#cce68a'];
export function dibujarSecuencias({p,graph,compact,plan,trazos,target,activa}){
 const rutas=p.secuencias??[],numeros=new Map(),vistos=new Set();
 const orden=[...rutas.entries()];
 const elegida=orden.findIndex(([,r])=>r.id===activa);
 if(elegida>0)orden.unshift(...orden.splice(elegida,1));
 for(const [i,ruta] of orden){
  const color=colores[i%colores.length];
  for(const [j,id] of ruta.ids.entries()){
   const q=graph.map.get(id);
   if(!q?.box)continue;
   const previo=numeros.get(id);
   if(!previo||ruta.id===activa)numeros.set(id,{texto:String(j+1),color});
   else if(!activa&&previo.texto!==String(j+1))previo.texto=previo.texto.split('·')[0]+'·+';
   if(!j)continue;
   const de=ruta.ids[j-1],m=graph.map.get(de);
   if(!m?.box)continue;
   const par=de+'>'+id;
   if(vistos.has(par))continue;
   vistos.add(par);
   const {d,puntos}=plan.enlace(m.box,q.box,true,true);
   const flecha=punta(puntos,compact);
   const opacidad=!activa||ruta.id===activa?1:.38;
   trazos.lineaRama(d,color,2.8,opacidad,'tr-linea');
   trazos.lineaRama(flecha,color,3.4,opacidad,'se-punta');
   target(d,de,{secuencia:ruta.id,a:id},color,flecha);
  }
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

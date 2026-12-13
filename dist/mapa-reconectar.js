import {find,impedimentoFlecha} from './mapa-modelo.js?v=laminas-1';
import {identificarFlecha} from './mapa-flecha.js?v=libres-1';
import {guardarSecuencia} from './mapa-secuencias-libres.js';
import {reagrupar} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {gruposVisuais} from './mapa-grupo-visual.js';

function extremos(info){
 if(!info)return [];
 const {manual,ancla,secuencia,origen,destino}=info;
 if(manual||ancla)return ['destino','origen'];
 // Un paso intermedio también cambiaría la flecha vecina.
 if(secuencia){
  const opciones=[];
  if(destino.id===secuencia.ids.at(-1))opciones.push('destino');
  if(origen.id===secuencia.ids[0])opciones.push('origen');
  return opciones;
 }
 // La entrada de un ciclo depende de su primera etapa.
 if(origen.ciclo?.etapas.some(e=>e.id===destino.id))return [];
 return ['origen'];
}

export function opcionesCambio(p,edge){
 return extremos(edge&&identificarFlecha(p,edge));
}

const repetida='Ya hay una conexión entre estas palabras.';
function cambiarCiclo(p,info,origen,destino){
 const {etapas,enlaces}=info.ancla.ciclo;
 if(!etapas.some(e=>e.id===origen)||!etapas.some(e=>e.id===destino))
  return {error:'Elegí otra etapa del mismo ciclo.'};
 // Un ciclo sí permite ida y vuelta. No ocultar una flecha manual ni
 // superponer la nueva flecha con la de una secuencia libre.
 const par=(x,y)=>x===origen&&y===destino||x===destino&&y===origen;
 if(enlaces.some(e=>e.de===origen&&e.a===destino)||p.links.some(l=>par(l.a,l.b))||
    p.secuencias?.some(s=>s.ids.some((id,i)=>i&&par(s.ids[i-1],id))))return {error:repetida};
 const enlace=enlaces.find(e=>e.de===info.origen.id&&e.a===info.destino.id);
 return {origen,destino,aplicar(){
  enlace.de=origen;enlace.a=destino;
 }};
}

function cambiarRama(p,hijo,origen){
 const destino=hijo.id;
 // Probar sobre la estructura mínima, sin copiar apuntes ni imágenes.
 // Así se verifican descendientes, etapas y profundidad con las mismas
 // reglas del arrastre, antes de tocar el libro o su historial.
 const nodes=p.nodes.map(({id,parent,ciclo})=>({id,parent,ciclo}));
 try{reagrupar({nodes,links:[]},[destino],{destino:origen})}
 catch(e){return {error:e.message}}
 return {origen,destino,aplicar(){
  const grupo=gruposVisuais(p.nodes).destinos.get(origen),ruta=hijo.route;
  reagrupar(p,[destino],{destino:origen});
  if(ruta)hijo.route=ruta;
  if(grupo){
   // Incluir también los miembros implícitos de los antiguos «Grupo N».
   for(const miembro of grupo.ramos)miembro.agrupado=true;
   hijo.agrupado=true;
  }
 }};
}

// Consultar al apuntar y volver a resolver al soltar, justo antes de commit.
export function resolverCambio(p,edge,extremo,id){
 const info=edge&&identificarFlecha(p,edge);
 if(!info)return {error:'La conexión cambió. Volvé a seleccionarla.'};
 if(!extremos(info).includes(extremo))return {error:'Ese extremo no se puede cambiar por separado.'};
 if(!id||!find(p,id))return {error:'Elegí una palabra de este mapa.'};
 if(id===info[extremo].id)return {error:'Elegí otra palabra para cambiar la conexión.'};
 const origen=extremo==='origen'?id:info.origen.id,destino=extremo==='destino'?id:info.destino.id;
 if(origen===destino)return {error:'Elegí dos palabras distintas.'};
 if(info.ancla)return cambiarCiclo(p,info,origen,destino);
 if(impedimentoFlecha(p,origen,destino))return {error:repetida};
 if(!info.manual&&!info.secuencia)return cambiarRama(p,info.destino,origen);
 const a=find(p,origen),b=find(p,destino);
 if(a.parent===destino&&!a.route?.hidden||b.parent===origen&&!b.route?.hidden)return {error:repetida};
 if(info.secuencia){
  const {ids,id:ruta}=info.secuencia;
  if(ids.includes(id))return {error:'Esa palabra ya forma parte de la secuencia.'};
  const pasos=[...ids];
  pasos[extremo==='origen'?0:pasos.length-1]=id;
  return {origen,destino,aplicar(){guardarSecuencia(p,ruta,pasos)}};
 }
 return {origen,destino,aplicar(){
  info.manual[extremo==='origen'?'a':'b']=id;
 }};
}

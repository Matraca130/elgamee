import {find,readRoute} from './mapa-modelo.js?v=lienzo-1';
import {cortarSecuencia} from './mapa-secuencias-libres.js?v=mapa-1';
import {desconectarEtapas} from './mapa-ciclo-modelo.js';

// Resolver la línea contra la página actual. Un enlace manual no se identifica
// solo por sus extremos, porque puede coexistir con una secuencia entre ellos.
export function identificarFlecha(p,{node,item}){
 let origen=find(p,node),destino;
 if(!origen||!item)return;
 if(item.secuencia){
  const secuencia=p.secuencias?.find(r=>r.id===item.secuencia);
  const i=secuencia?.ids.indexOf(node);
  destino=find(p,item.a);
  if(i>=0&&destino){
   const siguiente=secuencia.ids[i+1]??(secuencia.cerrado?secuencia.ids[0]:null);
   if(siguiente===item.a)return {origen,destino,secuencia};
  }
  return;
 }
 if(item.ciclo){
  const ancla=find(p,item.ciclo);
  if(!ancla?.ciclo||origen.parent!==ancla.id)return;
  if('de' in item||'a' in item){
   destino=find(p,item.a);
   if(item.de!==node||destino?.parent!==ancla.id||
    !ancla.ciclo.enlaces.some(e=>e.de===node&&e.a===item.a))return;
   return {origen,destino,ancla};
  }
  // El trazo hasta el primer paso no es una flecha de la secuencia.
  if(ancla.ciclo.etapas[0]?.id!==node)return;
  destino=origen;origen=ancla;
 }else if(typeof item==='string'){
  destino=find(p,item);
  if(destino?.parent!==node||origen.ciclo?.etapas.some(e=>e.id===item))return;
 }else{
  destino=find(p,item.b);
  if(destino&&item.a===node&&p.links.includes(item))return {origen,destino,manual:item};
  return;
 }
 if(!destino.route?.hidden)return {origen,destino};
}

export function quitarFlecha(p,edge){
 const flecha=identificarFlecha(p,edge);
 if(!flecha)return false;
 const {origen,destino,ancla,manual,secuencia}=flecha;
 if(secuencia)return cortarSecuencia(p,secuencia,origen.id);
 if(ancla)desconectarEtapas(ancla,origen.id,destino.id);
 else if(manual)p.links.splice(p.links.indexOf(manual),1);
 else destino.route=readRoute({...destino.route,hidden:true});
 return true;
}

export function mostrarRama(n){
 const route=readRoute({...n.route,hidden:false});
 if(route)n.route=route;else delete n.route;
}

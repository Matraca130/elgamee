import {find} from './mapa-modelo.js';
import {agregarEtapas} from './mapa-ciclo-modelo.js';

function validarAncla(p,ancla){
 if(!Array.isArray(p?.nodes)||!ancla||find(p,ancla.id)!==ancla)throw Error('Elegí un tema de esta página.');
}

function alinear(n){
 n.dx=n.dy=0;
 delete n.route;
}

// Sólo las flechas consecutivas y la vuelta siguen el nuevo orden.
// Las bifurcaciones conservan sus dos extremos, incluso si se mueve el inicio.
export function ordenarSecuencia(p,ancla,ids,cerrar=false){
 validarAncla(p,ancla);
 if(!Array.isArray(ids)||!ids.length)throw Error('Elegí al menos una etapa.');
 if(typeof cerrar!=='boolean'||cerrar&&ids.length<2)throw Error('Para cerrar el ciclo elegí al menos dos etapas.');
 const hijos=new Map(p.nodes.filter(n=>n.parent===ancla.id).map(n=>[n.id,n]));
 const seleccion=new Set(ids);
 if(seleccion.size!==ids.length||[...seleccion].some(id=>!hijos.has(id)))throw Error('Elegí ramas distintas del mismo tema.');
 const anterior=ancla.ciclo??{etapas:[],enlaces:[]};
 const previas=new Map(anterior.etapas.map(et=>[et.id,et]));
 if(anterior.etapas.some(e=>!seleccion.has(e.id)))throw Error('Incluí todas las etapas del ciclo actual.');

 const siguiente=new Map(anterior.etapas.map(({id},i)=>[id,anterior.etapas[(i+1)%anterior.etapas.length].id]));
 const salidas=new Map(),ramas=new Map();
 for(const e of anterior.enlaces){
  if(siguiente.get(e.de)===e.a)salidas.set(e.de,e.texto);
  else ramas.set(e.de+'>'+e.a,e);
 }
 const fin=ids.at(-1);
 if(!cerrar&&salidas.get(fin)?.trim()){
  throw Error('«'+hijos.get(fin).title+'» tiene texto en su flecha de salida. Cerrá el ciclo o elegí otra etapa como última para conservarlo.');
 }

 const etapas=ids.map(id=>previas.get(id)??{id,lugar:'',hospedador:'',infectante:false,diagnostica:false});
 const enlaces=[];
 for(let i=0;i<ids.length-1+Number(cerrar);i++){
  const de=ids[i],a=ids[(i+1)%ids.length],par=de+'>'+a;
  enlaces.push({de,a,texto:salidas.get(de)||ramas.get(par)?.texto||''});
  ramas.delete(par);
 }
 enlaces.push(...ramas.values());

 // Hasta aquí se trabaja sobre la propuesta. No cambiar la página si se rechaza.
 for(const id of ids)alinear(hijos.get(id));
 ancla.collapsed=false;
 ancla.ciclo={etapas,enlaces};
 return ancla.ciclo;
}

// El nodo ya se guardó en la página. Reutilizar su ID y partir el enlace
// de salida evita duplicar palabras al seguir escribiendo en el mapa.
export function continuarSecuencia(p,ancla,nuevo,desde=''){
 validarAncla(p,ancla);
 if(!nuevo||find(p,nuevo.id)!==nuevo||nuevo.parent!==ancla.id)throw Error('Elegí un subtema de esta página.');
 agregarEtapas(p,ancla,[{id:nuevo.id}],desde);
 alinear(nuevo);
 ancla.collapsed=false;
 return ancla.ciclo;
}

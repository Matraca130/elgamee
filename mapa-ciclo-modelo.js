import {find,makeNode,removeBranch} from './mapa-modelo.js?v=dictado-1';

function validarAncla(p,ancla){
 if(!Array.isArray(p?.nodes)||!ancla||find(p,ancla.id)!==ancla)throw Error('Elegí un tema de esta página.');
}
export function validarNivel(p,origen){
 // El lector del mapa admite hasta 150 niveles bajo el tema raíz.
 let nivel=0;
 for(let nodo=origen;nodo?.parent;nodo=find(p,nodo.parent)){
  if(++nivel>=150)throw Error('Elegí un tema menos profundo del mapa.');
 }
}
function campo(valor=''){
 if(typeof valor!=='string'||valor.length>120)throw Error('Usá hasta 120 caracteres por campo.');
 return valor.trim();
}
function marca(valor=false){
 if(typeof valor!=='boolean')throw Error('Revisá las marcas de la etapa.');
 return valor;
}
function posicion(ancla,id){
 const i=ancla?.ciclo?.etapas.findIndex(e=>e.id===id)??-1;
 if(i<0)throw Error('Elegí una etapa del ciclo.');
 return i;
}
function validarPar(ancla,de,a){
 posicion(ancla,de);
 posicion(ancla,a);
 if(de===a)throw Error('Elegí dos etapas distintas.');
}
const enlace=(ciclo,de,a)=>ciclo.enlaces.find(e=>e.de===de&&e.a===a);

export function conectarEtapas(ancla,de,a,texto=''){
 validarPar(ancla,de,a);
 const etiqueta=campo(texto);
 const actual=enlace(ancla.ciclo,de,a);
 if(actual)actual.texto=etiqueta;
 else ancla.ciclo.enlaces.push({de,a,texto:etiqueta});
}

export function desconectarEtapas(ancla,de,a){
 validarPar(ancla,de,a);
 const lista=ancla.ciclo.enlaces;
 const i=lista.findIndex(e=>e.de===de&&e.a===a);
 if(i<0)throw Error('Esa flecha ya no existe.');
 lista.splice(i,1);
}

// Los hijos libres no participan en el orden, los eventos ni el cierre.
// Validar el lote entero antes de añadir el primer hijo al mapa.
export function agregarRamasLibres(p,origen,titulos){
 validarAncla(p,origen);
 validarNivel(p,origen);
 const nombres=Array.from(titulos,campo);
 if(!nombres.length||nombres.some(t=>!t))throw Error('Escribí un nombre para cada rama.');
 return nombres.map(t=>makeNode(p,origen,t));
}

// Las etapas se dibujan en el orden del ciclo. El orden del árbol original se conserva.
// Cada fila describe el evento de salida, incluso cuando se intercala en una flecha.
export function agregarEtapas(p,ancla,filas,desde='',modo='insertar'){
 validarAncla(p,ancla);
 if(!Array.isArray(filas)||!filas.length)throw Error('Escribí al menos una etapa.');
 if(!['insertar','rama','cerrado'].includes(modo))throw Error('Elegí cómo sumar las etapas.');
 const ciclo=ancla.ciclo??{etapas:[],enlaces:[]};
 const n=ciclo.etapas.length;
 if(modo==='cerrado'&&(n||filas.length<2))throw Error('Para empezar un ciclo cerrado se necesitan al menos dos etapas y un ciclo vacío.');
 if(modo==='rama'&&!n)throw Error('Primero creá una etapa para ramificar.');
 const i=desde===''?n-1:posicion(ancla,desde);
 const origen=ciclo.etapas[i]?.id;
 const siguiente=n?ciclo.etapas[(i+1)%n].id:null;
 const puente=modo==='insertar'&&n?enlace(ciclo,origen,siguiente):null;

 validarNivel(p,ancla);
 // Validar el lote completo antes de crear subtemas.
 const usados=new Set(ciclo.etapas.map(e=>e.id));
 const nuevas=Array.from(filas,fila=>{
  if(!fila||typeof fila!=='object'||Array.isArray(fila))throw Error('Revisá la etapa.');
  const {id}=fila;
  if(id!==undefined){
   if(find(p,id)?.parent!==ancla.id)throw Error('Elegí un subtema directo de este tema.');
   if(usados.has(id))throw Error('Este subtema ya forma parte del ciclo.');
   usados.add(id);
  }
  const titulo=campo(fila.titulo);
  if(id===undefined&&!titulo)throw Error('Escribí el nombre de la etapa.');
  return {titulo,texto:campo(fila.texto),etapa:{id,lugar:campo(fila.lugar),hospedador:campo(fila.hospedador),
   infectante:marca(fila.infectante),diagnostica:marca(fila.diagnostica)}};
 });
 for(const {etapa,titulo} of nuevas)etapa.id??=makeNode(p,ancla,titulo).id;
 const ids=nuevas.map(f=>f.etapa.id);
 ciclo.etapas.splice(modo==='rama'?n:i+1,0,...nuevas.map(f=>f.etapa));
 if(puente)puente.a=ids[0];
 else if(origen)ciclo.enlaces.push({de:origen,a:ids[0],texto:''});
 for(const [j,de] of ids.entries()){
  const a=ids[j+1]??(puente?siguiente:modo==='cerrado'?ids[0]:null);
  if(a)ciclo.enlaces.push({de,a,texto:nuevas[j].texto});
 }
 ancla.ciclo=ciclo;
 return ids;
}

// Retirar del ciclo conserva el subtema y sus apuntes. Borrar la rama es explícito.
export function quitarEtapa(p,ancla,id,borrar=false){
 validarAncla(p,ancla);
 const i=posicion(ancla,id);
 if(typeof borrar!=='boolean'||find(p,id)?.parent!==ancla.id)throw Error('Revisá la etapa que querés quitar.');
 const ciclo=ancla.ciclo,{etapas}=ciclo,n=etapas.length;
 const anterior=etapas[(i+n-1)%n].id,siguiente=etapas[(i+1)%n].id;
 const entrada=enlace(ciclo,anterior,id);
 if(n>2&&entrada&&enlace(ciclo,id,siguiente)&&!enlace(ciclo,anterior,siguiente))entrada.a=siguiente;
 ciclo.enlaces=ciclo.enlaces.filter(e=>e.de!==id&&e.a!==id);
 etapas.splice(i,1);
 if(!etapas.length)delete ancla.ciclo;
 if(borrar)removeBranch(p,id);
}

// Una vuelta debe regresar al inicio. Un bucle dentro de una rama no alcanza.
export function cicloCerrado(ancla){
 const ciclo=ancla?.ciclo;
 if(!ciclo||ciclo.etapas.length<2)return false;
 const inicio=ciclo.etapas[0].id;
 const salidas=new Map(ciclo.etapas.map(({id})=>[id,[]]));
 for(const {de,a} of ciclo.enlaces)salidas.get(de).push(a);
 const pendientes=[inicio],vistos=new Set(pendientes);
 while(pendientes.length){
  for(const a of salidas.get(pendientes.pop())){
   if(a===inicio)return true;
   if(!vistos.has(a)){vistos.add(a);pendientes.push(a)}
  }
 }
 return false;
}

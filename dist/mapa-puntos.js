import {pares} from './mapa-pares.js';

export const temaDe=fila=>fila.flag?fila.id:fila.topic;

// Los huecos de la vista dividida son borradores. No crean datos hasta escribir.
export function coordinar(filas,centro){
 const indice=new Map(filas.map(f=>[f.id,f])),vinculos=pares(filas);
 const pareja=f=>indice.get(vinculos.get(f.id));
 const destino=f=>{
  const otra=pareja(f);
  if(!otra)return temaDe(f);
  const [izq,der]=f.side?[otra,f]:[f,otra];
  return temaDe(izq)||temaDe(der)||centro;
 };
 const lineas=[],vistos=new Set();
 for(const f of filas){
  if(vistos.has(f.id))continue;
  const otra=pareja(f);
  if(otra)vistos.add(otra.id);
  lineas.push(f.side?[otra,f]:[f,otra]);
 }
 return {pareja,destino,lineas,indice};
}

// La etiqueta del mapa es una vista de la nota. Nunca se agrega un nodo
// al libro ni se copia el texto de una explicación sobre la palabra original.
export function puntosVisibles(filas,centro,ocultos=new Set()){
 const {lineas,destino}=coordinar(filas,centro);
 const temas=new Set(filas.filter(f=>!f.side).map(temaDe).filter(Boolean));
 const mapa=new Map();
 for(const [izq,der] of lineas){
  if(!der||ocultos.has(der.id)||(!izq&&!temas.has(temaDe(der))))continue;
  const titulo=(der.flag?der.title:der.text).trim();
  if(!titulo&&!der.image)continue;
  const tema=destino(der);
  if(!mapa.has(tema))mapa.set(tema,[]);
  mapa.get(tema).push({id:der.id,titulo,imagen:der.image,marca:der.flag&&tema===der.id});
 }
 return mapa;
}

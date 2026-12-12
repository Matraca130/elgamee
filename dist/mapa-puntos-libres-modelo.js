// Los puntos libres pertenecen a la página. No son nodos ni filas de Memoria.
export const LIMITE=5,MAX_PALABRA=120,MAX_SIGNIFICADO=16000;
const fraccion=n=>Math.max(0,Math.min(1,n));

export function normalizarPuntos(lista=[]){
 const invalido=()=>{throw Error('Arquivo de mapa inválido.')};
 // Una copia con más de cinco puntos no debe perder contenido al importarla.
 if(!Array.isArray(lista)||lista.length>LIMITE)invalido();
 const vistos=new Set();
 return Array.from(lista,item=>{
  const {id,palabra='',significado='',x,y}=item??{};
  if(typeof id!=='string'||!/^[a-z0-9_-]{1,64}$/i.test(id)||vistos.has(id)||
     typeof palabra!=='string'||palabra.length>MAX_PALABRA||
     typeof significado!=='string'||significado.length>MAX_SIGNIFICADO||
     !(palabra.trim()||significado.trim()))invalido();
  vistos.add(id);
  const punto={id,palabra:palabra.trim(),significado:significado.trim()};
  // Sin un par válido, el punto vuelve a la columna automática de la derecha.
  if(Number.isFinite(x)&&Number.isFinite(y)){
   punto.x=fraccion(x);punto.y=fraccion(y);
  }
  return punto;
 });
}

// Una explicación sigue a la palabra o queda en una posición del mapa,
// independiente del zoom, de la vista y de las notas del tema.
export const MAX_TEXTO=16000;
const invalido=()=>{throw Error('Arquivo de mapa inválido.')};
const coordenada=v=>Number.isFinite(v)&&Math.abs(v)<=1e6;

function leerEntrada(item){
 const {id,texto,nodo,x,y}=item??{};
 if(typeof id!=='string'||!/^[a-z0-9_-]{1,64}$/i.test(id)||
    typeof texto!=='string'||texto.length>MAX_TEXTO)invalido();
 if(Object.hasOwn(item,'nodo')){
  if(typeof nodo!=='string'||Object.hasOwn(item,'x')||Object.hasOwn(item,'y'))invalido();
  return {id,texto,nodo};
 }
 if(!coordenada(x)||!coordenada(y))invalido();
 return {id,texto,x,y};
}

export function normalizarExplicaciones(items=[],nodes){
 if(!Array.isArray(items))invalido();
 if(!items.length)return [];
 const libres=new Set(nodes.map(n=>n.id)),vistos=new Set();
 return Array.from(items,item=>{
  const entrada=leerEntrada(item);
  if(!entrada.texto.trim()||vistos.has(entrada.id))invalido();
  if(entrada.nodo!==undefined&&!libres.delete(entrada.nodo))invalido();
  vistos.add(entrada.id);
  return entrada;
 });
}

export function guardarExplicacion(p,entrada){
 const nueva=leerEntrada(entrada),lista=p.explicaciones??[];
 const i=lista.findIndex(e=>e.id===nueva.id);
 if(nueva.nodo!==undefined&&(!p.nodes.some(n=>n.id===nueva.nodo)||
     lista.some((e,j)=>j!==i&&e.nodo===nueva.nodo)))invalido();
 if(!nueva.texto.trim()){
  if(i<0)return false;
  lista.splice(i,1);
  if(!lista.length)delete p.explicaciones;
 }else if(i<0)(p.explicaciones??=[]).push(nueva);
 else{
  const anterior=lista[i];
  if(anterior.texto===nueva.texto&&anterior.nodo===nueva.nodo&&
     anterior.x===nueva.x&&anterior.y===nueva.y)return false;
  lista[i]=nueva;
 }
 return true;
}

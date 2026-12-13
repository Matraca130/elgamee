// Una marca por consigna, aunque aparezca en varias fichas o exámenes.
// Los borradores quedan fuera de los mapas, los respaldos y la cuenta.
const temporal=new Map();
export function registroPreguntas(almacen,fallo=()=>{}){
 const prefijo='atlas-preguntas-v1:';
 const cache=new Map();
 function leer(id){
  if(!cache.has(id)){
   let valor;
   try{valor=JSON.parse(almacen.getItem(prefijo+id)||'null')}catch{fallo()}
   const obj=temporal.get(id)||valor||{};
   cache.set(id,{texto:typeof obj.texto==='string'?obj.texto:'',estado:['hecha','repasar'].includes(obj.estado)?obj.estado:''});
  }
  return cache.get(id);
 }
 function guardar(id,datos){
  const valor={...leer(id),...datos};
  cache.set(id,valor);
  try{
   if(!valor.texto&&!valor.estado)almacen.removeItem(prefijo+id);
   else almacen.setItem(prefijo+id,JSON.stringify(valor));
   temporal.delete(id);
  }catch{temporal.set(id,valor);fallo()}
 }
 return {leer,guardar,marca:id=>leer(id).estado};
}

export const claveSimulacro=t=>'simulacro-'+t.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-');
export const claveCaso=caso=>'caso-'+caso.clave;
export const claveAula=(id,i)=>'aula-'+id+'-'+i;

// Cambiar la condición de un caso no cuenta como respuesta. Sólo se llama
// al elegir una opción o confirmar los criterios de una pregunta del parcial.
export function registrarIntento(id,acierto){
 let local;
 try{local=globalThis.localStorage}catch{}
 registroPreguntas(local).guardar(id,{estado:acierto?'hecha':'repasar'});
}

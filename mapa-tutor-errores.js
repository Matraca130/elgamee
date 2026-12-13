// Sólo se conserva la parte evaluada. El diálogo, las pistas, los extractos
// del PDF y las propuestas de nodos no forman parte de la ficha de Memoria.
const limites={pregunta:2000,intento:650,correccion:1200,falta:120};
const estadoValido=estado=>estado==='incorrecta'||estado==='incompleta';
const limpio=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
const mismoTexto=(a,b)=>a.normalize().replace(/\s+/g,' ')===b.normalize().replace(/\s+/g,' ');

export function registrarErrorTutor(p,dato){
 if(!dato||!estadoValido(dato.estado)||dato.pagina!==p.id||!p.nodes.some(n=>n.id===dato.topic))return;
 const {topic,estado}=dato;
 const texto=Object.fromEntries(Object.entries(limites).map(([k,max])=>[k,limpio(dato[k],max)]));
 if(!texto.pregunta||!texto.intento||!texto.correccion)return;
 const lista=p.erroresTutor??=[];
 // Una respuesta diferente puede tener otro error aun en la misma consigna.
 // No igualar mayúsculas ni signos que cambian el sentido de una sigla.
 const indice=lista.findIndex(e=>e.topic===topic&&e.estado===estado&&
  mismoTexto(e.pregunta,texto.pregunta)&&mismoTexto(e.intento,texto.intento));
 const anterior=indice<0?null:lista.splice(indice,1)[0];
 const ficha={id:anterior?.id??crypto.randomUUID(),topic,estado,...texto,
  veces:Math.min(Number.MAX_SAFE_INTEGER,(anterior?.veces||0)+1),repasado:false,fecha:Date.now()};
 lista.unshift(ficha);
 return ficha;
}

export function leerErroresTutor(datos,nodos){
 if(datos===undefined)return [];
 const invalido=()=>{throw Error('Registro de errores del Tutor inválido.')};
 if(!Array.isArray(datos))invalido();
 const ids=new Set();
 return datos.map(e=>{
  if(!e||typeof e.id!=='string'||!/^[a-z0-9_-]{1,64}$/i.test(e.id)||ids.has(e.id)||
    !estadoValido(e.estado)||!Number.isSafeInteger(e.veces)||e.veces<1||
    !Number.isSafeInteger(e.fecha)||e.fecha<0||typeof e.repasado!=='boolean')invalido();
  ids.add(e.id);
  const texto={};
  for(const [k,max] of Object.entries(limites)){
   if(typeof e[k]!=='string'||e[k].length>max||k!=='falta'&&!e[k].trim())invalido();
   texto[k]=e[k];
  }
  return {id:e.id,topic:nodos.has(e.topic)?e.topic:null,estado:e.estado,...texto,
   veces:e.veces,repasado:e.repasado,fecha:e.fecha};
 });
}

const limites={title:120,note:16000};
function valido(campo,valor){
 return typeof campo==='string'&&Object.hasOwn(limites,campo)&&typeof valor==='string'&&valor.length<=limites[campo]&&!!valor.trim();
}

// El valor actual sigue en el título o en la nota. Solo la primera respuesta
// se guarda aparte, incluso si todavía está pendiente la corrección.
export function leerErrorInicial(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
 const datos={};
 for(const campo of Object.keys(limites)){
  if(valido(campo,raw[campo]))datos[campo]=raw[campo];
 }
 if(datos.title||datos.note)return datos;
}

export function guardarError(n,campo,correcto,original=n?.errorInicial?.[campo]??n?.[campo]){
 if(!n||typeof n[campo]!=='string'||!valido(campo,original)||!valido(campo,correcto)){
  throw Error('Revisá la respuesta inicial y la corrección.');
 }
 const errores=leerErrorInicial(n.errorInicial)??{};
 errores[campo]??=original;
 n.errorInicial=errores;
 n[campo]=correcto;
 if(campo==='title')delete n.correccionId;
}

// El título es una copia de lo que se eligió en ese momento. El enlace
// permite volver a la palabra sin depender de sus cambios posteriores.
export function vincularCorreccion(n,destino){
 if(!n?.id||typeof destino?.id!=='string'||!/^[a-z0-9_-]{1,64}$/i.test(destino.id)||n.id===destino.id){
  throw Error('Elegí otra palabra del mapa.');
 }
 if(!valido('title',destino.title)||destino.title===destino.errorInicial?.title){
  throw Error('Elegí una palabra que no esté pendiente de corrección.');
 }
 if(destino.title.trim()===(n.errorInicial?.title??n.title)?.trim()){
  throw Error('Elegí una palabra distinta de tu primer intento.');
 }
 guardarError(n,'title',destino.title);
 n.correccionId=destino.id;
 return true;
}

export function quitarError(n,campo){
 if(!Object.hasOwn(limites,campo)||!n?.errorInicial?.[campo])return false;
 delete n.errorInicial[campo];
 if(campo==='title')delete n.correccionId;
 if(!n.errorInicial.title&&!n.errorInicial.note)delete n.errorInicial;
 return true;
}

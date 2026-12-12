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
}

export function quitarError(n,campo){
 if(!Object.hasOwn(limites,campo)||!n?.errorInicial?.[campo])return false;
 delete n.errorInicial[campo];
 if(!n.errorInicial.title&&!n.errorInicial.note)delete n.errorInicial;
 return true;
}

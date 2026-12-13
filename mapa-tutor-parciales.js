import {normalizar,temaValido} from './mapa-preguntas-indice.js';

// Un recorrido es independiente del estado global «La sé» y de la lista de
// nodos. Se guardan sólo IDs, nunca el diálogo, el texto del mapa o el PDF.
function almacenamiento(){
 try{return window.localStorage}catch{return null}
}
export function registroParciales(local=almacenamiento()){
 const temporal=new Map();
 const clave=(pagina,tema)=>'atlas.tutor.parciales.1:'+JSON.stringify([pagina,tema]);
 function leer(pagina,tema){
  const k=clave(pagina,tema);
  if(temporal.has(k))return temporal.get(k);
  try{
   const v=JSON.parse(local?.getItem(k)||'null');
   if(v&&Array.isArray(v.hechas)&&Array.isArray(v.cola))return v;
  }catch{}
  return {hechas:[],cola:[],activo:false};
 }
 function guardar(pagina,tema,valor){
  const k=clave(pagina,tema);
  try{
   local.setItem(k,JSON.stringify(valor));
   temporal.delete(k);
   return true;
  }catch{temporal.set(k,valor);return false}
 }
 function abrir(pagina,datos,reiniciar=false){
  const {tema,preguntas}=datos;
  const porId=new Map(preguntas.map(q=>[q.id,q]));
  if(!porId.size)return null;
  const antes=leer(pagina,tema);
  // Reconciliar las preguntas que entraron o salieron del banco entre
  // sesiones. Lo aplazado vuelve al final incluso después de cerrar la pestaña.
  const hechas=new Set(reiniciar?[]:antes.hechas.filter(id=>porId.has(id)));
  const cola=[...new Set([...(reiniciar?[]:antes.cola),...porId.keys()])]
   .filter(id=>porId.has(id)&&!hechas.has(id));
  let activo=cola.length>0,guardado;
  function persistir(){
   guardado=guardar(pagina,tema,{activo,hechas:[...hechas],cola});
  }
  function estado(){
   return {actual:porId.get(cola[0]),siguiente:porId.get(cola[1]),hechas:hechas.size,total:porId.size,
    pendientes:cola.length,completo:!cola.length,activo,guardado};
  }
  function avanzar(id,respondida){
   if(!activo||!id||cola[0]!==id)return false;
   if(!respondida&&cola.length===1)return false;
   cola.shift();
   if(respondida)hechas.add(id);else cola.push(id);
   activo=cola.length>0;
   persistir();
   return true;
  }
  persistir();
  return {pagina,tema,datos,estado,contestar:id=>avanzar(id,true),aplazar:id=>avanzar(id,false),
   pausar(){activo=false;persistir()}};
 }
 // Recordar el tema elegido para el repaso de un mapa libre sin cambiar
 // la detección de tema del tutor habitual ni compartirlo entre mapas.
 function elegido(pagina,base,tema){
  const k=clave(pagina,'@'+base);
  if(tema){
   try{local.setItem(k,tema);temporal.delete(k)}catch{temporal.set(k,tema)}
  }
  let valor=temporal.get(k);
  if(!valor)try{valor=local?.getItem(k)}catch{}
  return valor&&temaValido(valor)?valor:base;
 }
 return {abrir,leer,elegido};
}

export function textoParcial(q){
 return [q.pregunta,...(q.opciones||[]).map((op,i)=>String.fromCharCode(65+i)+') '+op)].join('\n');
}

export function pedidoParciales(valor){
 const s=normalizar(valor);
 if(/^(?:pausar?|salir de|detener|dejar)(?: (?:los|el))? (?:repaso|parciales)(?: de parciales)?$/.test(s))return 'pausar';
 if(!/^(?:(?:ahora|por favor|quiero|vamos a|podes|podemos|me|que|quero|vamos) )*(?:repaso|repasar|repasemos|empezar|empecemos|arrancar|reiniciar|volver a empezar|tomame|preguntame|haceme|revisar|revisemos|retomar|continuar|seguir|practicar|practiquemos|todas las preguntas|parciales|repasse|pergunte)\b/.test(s))return '';
 if(/\b(?:desde cero|do zero|de cero)\b/.test(s))return 'reiniciar';
 if(/\b(?:parciales|parcial|preguntas que (?:ya )?cayeron|todas las preguntas|provas)\b/.test(s))return 'retomar';
 return '';
}

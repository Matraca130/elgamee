import {ordenFamilia} from './mapa-tutor-familias.js?v=orden-4';
import {normalizar,temaValido} from './mapa-preguntas-indice.js';
import {nombreObjetivo} from './mapa-tutor-objetivo.js';

// Los aciertos son propios de cada recorrido. Del error se guarda el motivo
// breve de la corrección. Las respuestas, el diálogo y el PDF quedan fuera.
function almacenamiento(){
 try{return window.localStorage}catch{return null}
}
const cantidad=n=>Number.isSafeInteger(n)&&n>0?n:0;
const ids=lista=>Array.isArray(lista)?lista.filter(id=>typeof id==='string'&&id):[];
function refuerzo(dato,intentos){
 if(!['incorrecta','incompleta'].includes(dato?.estado))return null;
 const falta=typeof dato.falta==='string'?dato.falta.replace(/\s+/g,' ').trim().slice(0,140).replace(/[\uD800-\uDBFF]$/,''):'';
 return {estado:dato.estado,falta,intentos:intentos||1};
}
function recuperar(datos,cola){
 const revisiones=new Map();
 for(const id of cola){
  const dato=datos?.[id],r=refuerzo(dato,cantidad(dato?.intentos));
  if(r)revisiones.set(id,r);
 }
 return revisiones;
}
function ordenar(guardadas,banco){
 return [...new Set([...ids(guardadas),...banco.keys()])].filter(id=>banco.has(id));
}

export function registroParciales(local=almacenamiento()){
 const temporal=new Map();
 const clave=(pagina,tema,version=2)=>'atlas.tutor.parciales.'+version+':'+JSON.stringify([pagina,tema]);
 function leer(pagina,tema){
  const k=clave(pagina,tema);
  let v=temporal.get(k);
  if(!v)try{v=JSON.parse(local?.getItem(k)||'null')}catch{}
  if(!Array.isArray(v?.hechas)||!Array.isArray(v?.cola)){
   // La versión anterior contaba intentos. Primero recuperamos la pregunta
   // pendiente y después las ya vistas, sin inferir aciertos ni errores.
   let antes;
   try{antes=JSON.parse(local?.getItem(clave(pagina,tema,1))||'null')}catch{}
   v={activo:antes?.activo===true,hechas:[],cola:[...new Set([...ids(antes?.cola),...ids(antes?.hechas)])]};
  }
  const hechas=ids(v.hechas),cola=ids(v.cola),continuo=!cola.length&&hechas.length>0;
  const rotacion=ids(v.rotacion),refuerzos=Object.fromEntries(recuperar(v.refuerzos,rotacion));
  const extra=cantidad(v.extra);
  const intentos=Math.max(cantidad(v.intentos),hechas.length+extra);
  return {hechas,cola,activo:v.activo===true,continuo,extra,rotacion,refuerzos,intentos,
   aplazadas:ids(v.aplazadas),ampliadas:ids(v.ampliadas),
   revisiones:continuo?refuerzos:Object.fromEntries(recuperar(v.revisiones,cola))};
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
  const {tema,preguntas,practica=[],historicas=[],afines=[]}=datos;
  const ordenInicial=ordenFamilia(tema);
  // La cola ya guardada mantiene intactos los reintentos y los saltos.
  const iniciales=[...preguntas].sort((a,b)=>ordenInicial(a)-ordenInicial(b));
  const originales=new Map(iniciales.map(q=>[q.id,q]));
  if(!originales.size)return null;

  const antes=reiniciar?{}:leer(pagina,tema);
  const hechas=new Set(ids(antes.hechas).filter(id=>originales.has(id)));
  const cola=ordenar(antes.cola,originales).filter(id=>!hechas.has(id));
  const revisiones=recuperar(antes.continuo?null:antes.revisiones,cola);
  // La práctica continúa en otra cola. Un parcial nuevo vuelve a tener
  // prioridad sin borrar la posición ni los errores de esta segunda vuelta.
  // Las históricas afines se ofrecen una sola vez y conservan su propia
  // referencia. No modifican la lista de originales ni sus aciertos.
  const ampliadas=new Set(ids(antes.ampliadas));
  const nuevas=afines.filter(q=>!originales.has(q.id)&&!ampliadas.has(q.id));
  const todas=new Map([...nuevas,...practica,...historicas,...preguntas].map(q=>[q.id,q]));
  const previas=new Set(ids(antes.rotacion));
  const rotacion=ordenar([...nuevas.filter(q=>!previas.has(q.id)).map(q=>q.id),...previas],todas);
  const aplazadas=new Set(ids(antes.aplazadas).filter(id=>todas.has(id)));
  let intentos=cantidad(antes.intentos);
  const refuerzos=recuperar(antes.refuerzos,rotacion);
  // Los documentos por sí solos no incluyen todos los ejercicios del juego.
  // Reservar los refuerzos ausentes hasta que vuelva a abrirse el banco entero.
  const faltantes=['local','reconstruido'].includes(datos.fuente)?ids(antes.rotacion).filter(id=>!todas.has(id)):[];
  const reservados=recuperar(antes.refuerzos,faltantes);
  let activo=true,guardado,extra=cantidad(antes.extra);
  function persistir(){
   const guardarRotacion=!cola.length||antes.rotacion?.length;
   guardado=guardar(pagina,tema,{activo,intentos,ampliadas:[...ampliadas],aplazadas:[...aplazadas],hechas:[...hechas],cola:[...cola],revisiones:Object.fromEntries(revisiones),
    extra,rotacion:guardarRotacion?[...rotacion,...faltantes]:[],refuerzos:Object.fromEntries([...refuerzos,...reservados])});
  }
  const orden=()=>cola.length?cola:rotacion;
  const errores=()=>cola.length?revisiones:refuerzos;
  function revision(id){
   const r=errores().get(id);
   return r?{...r}:null;
  }
  function estado(){
   const [id,despues]=orden(),continuo=!cola.length;
   return {actual:todas.get(id),siguiente:todas.get(despues),hechas:hechas.size,total:originales.size,
    pendientes:orden().length,completo:continuo,continuo,extra,intentos,activo,guardado,
    errores:errores().size,revision:revision(id)};
  }
  function priorizar(id){
   const lista=orden(),i=lista.indexOf(id);
   if(!activo||i<0)return false;
   if(i>0){
    lista.splice(i,1);
    lista.unshift(id);
    persistir();
   }
   return true;
  }
  function avanzar(id,accion,dato){
   const lista=orden(),fallos=errores();
   if(!activo||!id||lista[0]!==id)return false;
   if(accion==='aplazar'){
    if(lista.length===1)return false;
    aplazadas.add(id);
    lista.push(lista.shift());
   }else{
    if(accion==='reintentar'){
     const r=refuerzo(dato,(fallos.get(id)?.intentos||0)+1);
     if(!r)return false;
     fallos.set(id,r);
     lista.shift();
     // Dejar tres consignas intermedias si las hay. Intercalar una nueva
     // entre refuerzos evita que varios errores seguidos monopolicen la cola.
     const ultimo=lista.findLastIndex(q=>fallos.has(q));
     lista.splice(Math.max(3,ultimo+2),0,id);
    }else{
     lista.shift();
     fallos.delete(id);
     if(lista===rotacion&&todas.get(id).temaFuente)ampliadas.add(id);
     else if(lista===rotacion)lista.push(id);
     else{
      hechas.add(id);
      if(!cola.length&&rotacion[0]===id&&rotacion.length>1)rotacion.push(rotacion.shift());
     }
    }
    aplazadas.delete(id);
    intentos++;
    if(lista===rotacion)extra++;
   }
   persistir();
   return true;
  }
  persistir();
  return {pagina,tema,datos,estado,priorizar,revision,pendientes:()=>orden().map(id=>todas.get(id)),
   aplazada:id=>aplazadas.has(id),
   intercalar(){if(!activo)return false;intentos++;persistir();return true},
   contestar:id=>avanzar(id,'correcta'),aplazar:id=>avanzar(id,'aplazar'),
   reintentar:(id,dato)=>avanzar(id,'reintentar',dato),
   pausar(){activo=false;persistir()}};
 }
 // Recordar el tema elegido para el repaso de un mapa libre sin cambiar
 // la detección de tema del tutor habitual ni compartirlo entre mapas.
 function elegido(pagina,base,tema){
  const k=clave(pagina,'@'+base,1);
  if(tema){
   try{local.setItem(k,tema);temporal.delete(k)}catch{temporal.set(k,tema)}
  }
  let valor=temporal.get(k);
  if(!valor)try{valor=local?.getItem(k)}catch{}
  return valor&&(temaValido(valor)||nombreObjetivo(valor))?valor:base;
 }
 return {abrir,leer,elegido};
}

export function textoParcial(q){
 return [q.pregunta,...(q.opciones||[]).map((op,i)=>String.fromCharCode(65+i)+') '+op)].join('\n');
}

export function pedidoParciales(valor){
 const s=normalizar(valor);
 if(/^(?:pausar?|salir de|detener|dejar)(?: (?:los|el))? (?:repaso|parciales)(?: de parciales)?$/.test(s))return 'pausar';
 if(!/^(?:(?:ahora|por favor|quiero|vamos a|podes|podemos|me|que|quero|vamos) )*(?:repaso|repasar|repasemos|empezar|empecemos|arrancar|reiniciar|volver a empezar|tomame|preguntame|haceme|hazme|revisar|revisemos|retomar|continuar|seguir|estudiar|estudar|practicar|practiquemos|(?:todas )?las preguntas|parciales|repasse|pergunte)\b/.test(s))return '';
 if(/\b(?:desde cero|do zero|de cero)\b/.test(s))return 'reiniciar';
 if(/\b(?:parciales|parcial|(?:preguntas|lo) que (?:ya )?(?:cayeron|cayo|tomaron|preguntaron|(?:se )?hicieron|fueron hechas)|preguntas (?:anteriores|del pasado)|todas las preguntas|provas)\b/.test(s))return 'retomar';
 return '';
}

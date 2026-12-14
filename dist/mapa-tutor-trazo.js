import {assinaturaEdicaoTutor,proporEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';
import {indicioRelacion,relacionLocal,comparacionLocal} from './mapa-tutor-relaciones.js?v=pdf-voz-1';
import {inferirRelacion} from './mapa-tutor-inferencia.js?v=pdf-temas-2';
import {dibujarRelacion} from './mapa-tutor-trazo-visual.js?v=orden-4';

// Un enlace requiere sus dos extremos. Al excluir un padre también se
// desmarcan los hijos. Una corrección nunca toca las etiquetas guardadas.
export function seleccionRelacion(acciones){
 const refs=new Map(),activas=acciones.map(()=>true);
 const requiere=acciones.map((a,i)=>{
  const ids=a.op==='criar'?[a.pai]:[a.de,a.para];
  const deps=ids.filter(k=>refs.has(k)).map(k=>refs.get(k));
  if(a.ref)refs.set(a.ref,i);
  return deps;
 });
 function incluir(i){if(!activas[i]){activas[i]=true;requiere[i].forEach(incluir)}}
 return {marcada:i=>activas[i],elegidas:()=>acciones.filter((_,i)=>activas[i]),
  alternar(i){
   if(!activas[i])incluir(i);
   else{
    activas[i]=false;
    for(let j=i+1;j<acciones.length;j++)if(requiere[j].some(k=>!activas[k]))activas[j]=false;
   }
  }};
}

// El borrador, una consulta pendiente y sus ajustes viven sólo mientras
// siguen vigentes la página, el texto y la rama que los originaron.
export function trazoTutor({page,board,caixa,vista,estado,contexto,aplicar,refrescar,notificar,
 compararTemas,crearVista=dibujarRelacion,consultarIA=inferirRelacion}){
 let actual,timer,visual;
 function cancelar(){
  if(!actual)return;
  clearTimeout(timer);
  actual?.job?.abort();
  actual=null;
  visual?.ocultar();
 }
 function vigente(s){
  return s===actual&&page().id===s.pagina&&estado().activo&&s.vigente()&&
   page().nodes.some(n=>n.id===s.focoId);
 }
 function validar(s){
  if(vigente(s)&&assinaturaEdicaoTutor(page())===s.firma)return true;
  if(actual===s){cancelar();refrescar()}
  return false;
 }
 function descartar(s){
  if(s!==actual)return;
  cancelar();s.volver?.();refrescar();
 }
 function aceptar(s){
  if(s!==actual||s.job||!s.seleccion)return;
  if(!validar(s)){notificar('La rama cambió. Volvé a revisar la sugerencia.');return}
  const elegidas=s.seleccion.elegidas();
  if(!elegidas.length)return;
  const plan=proporEdicaoTutor(page(),elegidas);
  if(plan.error){visual.aviso(plan.error);return}
  cancelar();
  try{aplicar(plan,s);notificar('Cambios guardados. Ctrl+Z para deshacer.')}
  catch(e){notificar(e.message)}
  finally{cancelarEdicaoTutor(plan);refrescar()}
 }
 function mostrar(s,resultado,origen,editar=false){
  if(!validar(s))return;
  if(resultado){
   s.propuesta=resultado;s.origen=origen;
   s.seleccion=seleccionRelacion(resultado.acciones);
  }
  visual??=crearVista({board,caixa,page,vista});
  visual.mostrar(s,{
   aceptar:()=>aceptar(s),descartar:()=>descartar(s),
   ajuste:valor=>{if(s===actual&&valor.trim()&&!s.job)consultar(s,valor.trim())},
   conectado:!!estado().plan,editar
  });
  refrescar();
 }
 async function consultar(s,ajuste){
  if(!validar(s))return;
  const {plan,completo,ocupado}=estado();
  if(ocupado){
   if(ajuste)visual.aviso('Esperá a que termine la respuesta del Tutor.');
   else timer=setTimeout(()=>consultar(s),350);
   return;
  }
  const comparar=!ajuste&&comparacionLocal(page(),s.focoId,s.texto);
  if(!plan&&!comparar){
   if(ajuste)visual.aviso('ChatGPT está desconectado. Podés editar los títulos acá.');
   else descartar(s);
   return;
  }
  const job=s.job=new AbortController();
  if(!comparar)mostrar(s,null,'ChatGPT');
  try{
   const turno=await contexto({...s,ajuste},job.signal);
   if(job.signal.aborted||!validar(s))return;
   if(comparar){
    const local=relacionLocal(page(),s.focoId,s.texto,turno?.fonte);
    if(local){s.job=null;mostrar(s,local,'Atlas');return}
    if(!plan){cancelar();refrescar();return}
    mostrar(s,null,'ChatGPT');
   }
   const anterior=s.propuesta?{mensaje:s.propuesta.mensaje,acciones:s.seleccion.elegidas()}:undefined;
   const resultado=await consultarIA({p:page(),focoId:s.focoId,texto:s.texto,turno,completo,
    ajuste,anterior,consultar:plan,signal:job.signal});
   if(job.signal.aborted||!validar(s))return;
   s.job=null;
   if(!resultado.acciones.length&&anterior){
    mostrar(s,null,s.origen,true);visual.aviso(resultado.mensaje);return;
   }
   mostrar(s,resultado,'ChatGPT',!resultado.acciones.length);
  }catch(e){
   if(job.signal.aborted||!validar(s))return;
   s.job=null;
   mostrar(s,null,s.origen,true);
   visual.aviso(e.name==='TimeoutError'?'ChatGPT tardó demasiado. Probá otro ajuste.':
    'No pude preparar el cambio. Revisá la conexión o ajustá el pedido.');
  }
 }
 function iniciar(op){
  cancelar();
  if(!op||!estado().activo||!op.temas&&!indicioRelacion(op.texto))return false;
  const p=page();
  const s=actual={...op,pagina:p.id};
  const preparar=()=>{
   if(!vigente(s)){if(actual===s)cancelar();return false}
   // Pedir la relación entre agentes merece una explicación con sus PDF
   // aunque ya existan ambos títulos. Conectar nodos sigue siendo local.
   const comparar=!op.temas&&estado().plan&&compararTemas&&/relaci|relaç|compar|diferen/i.test(s.texto)&&
    compararTemas(p.nodes.find(n=>n.id===s.focoId),s.texto);
   const local=op.temas?op.temas():comparar?null:relacionLocal(page(),s.focoId,s.texto);
   if(!local&&!estado().plan&&!comparacionLocal(page(),s.focoId,s.texto)){cancelar();return false}
   s.firma=assinaturaEdicaoTutor(page());
   if(local)mostrar(s,local,'Atlas');
   else if(op.escribiendo)timer=setTimeout(()=>consultar(s),740);
   else consultar(s);
   return true;
  };
  if(!op.escribiendo)return preparar();
  // No recorrer el mapa, buscar PDF ni consultar el plan por cada tecla.
  timer=setTimeout(preparar,360);
  return true;
 }
 function posicionar(continua){
  if(!actual)return;
  if(!vigente(actual)){cancelar();return}
  visual?.posicionar(continua);
 }
 return {iniciar,cancelar,posicionar,activa:()=>!!actual,enNodo:id=>actual?.focoId===id,visible:()=>!!actual&&!!(actual.job||actual.propuesta||visual?.visible())};
}

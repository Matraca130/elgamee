import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {focoDelCamino} from './mapa-tutor-foco.js?v=pdf-voz-1';
import {lecturaTutor,temaTutor} from './mapa-tutor-estudo.js?v=pdf-voz-1';
import {objetivo} from './mapa-tutor-rotacao.js?v=centro-1';
import {querExplicacao} from './mapa-tutor-resposta.js?v=centro-1';

// Las marcas sobreviven al cierre de la pestaña. No incluyen títulos, textos,
// respuestas, material del PDF ni siquiera los identificadores originales.
const marcas='atlas-tutor-recorrido-v1',dialogo='atlas-tutor-puente-v1';
const limite=1024,porMapa=512,porNodo=32,progresos=8192,temporales=32,vigencia=30*60*1000;
const breve=(s,n)=>typeof s==='string'?s.trim().slice(0,n).replace(/[\uD800-\uDBFF]$/,''):'';
function huella(s){
 let a=2166136261,b=5381;
 for(let i=0;i<s.length;i++){
  const c=s.charCodeAt(i);
  a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;
 }
 return (a>>>0).toString(36)+'.'+(b>>>0).toString(36);
}
const valida=s=>typeof s==='string'&&/^[a-z0-9]{1,7}\.[a-z0-9]{1,7}$/.test(s);
function almacen(tipo){
 try{return globalThis[tipo]}catch{return null}
}
function leer(storage,clave,max){
 try{
  const lista=JSON.parse(storage?.getItem(clave)||'[]');
  if(Array.isArray(lista))return lista.slice(-max);
 }catch{}
 return [];
}
function escribir(storage,clave,lista){
 try{
  if(lista.length)storage?.setItem(clave,JSON.stringify(lista));
  else storage?.removeItem(clave);
 }catch{
  try{storage?.removeItem(clave)}catch{}
 }
}

// La posición, el zoom y la incorporación de hijos no cambian la identidad.
// Cambiar el contenido, trasladar la rama o reutilizar un id sí la invalida.
function indice(p){
 const mapa=huella(p.id),raiz=p.nodes[0],porId=new Map(),porMarca=new Map(),cache=new Map();
 for(const n of p.nodes){porId.set(n.id,n);porMarca.set(huella(n.id),n)}
 function ubicar(n){
  if(!n||porId.get(n.id)?.title!==n.title)return;
  if(cache.has(n.id))return cache.get(n.id);
  const ruta=[];
  for(let x=porId.get(n.id);x&&ruta.length<=150;x=porId.get(x.parent)){
   ruta.push(x);
   if(x!==raiz)continue;
   const firma=huella(JSON.stringify([ruta.map(v=>[v.id,v.title]),ruta[0].note]));
   // Calcular el concepto únicamente para comparar preguntas. La lectura
   // del avance no necesita analizar el vocabulario del mapa entero.
   let concepto;
   const lugar={mapa,nodo:huella(n.id),firma,no:n,get concepto(){
    if(concepto)return concepto;
    const camino=ruta.slice().reverse(),foco=focoDelCamino(camino,false);
    // Una sigla y su nombre completo comparten intención. «Diagnóstico»
    // y sus detalles se distinguen según la enfermedad a la que pertenecen.
    const temas=camino.slice(1,-1).filter(v=>!v.ejeEstudio&&!categoriaTitulo(v.title));
    return concepto=[...temas.map(v=>normalizar(v.title)),foco.clave||foco.eje||normalizar(n.title)].join('|');
   }};
   cache.set(n.id,lugar);
   return lugar;
  }
 }
 function vigente(r){
  if(r.mapa!==mapa)return;
  const lugar=ubicar(porMarca.get(r.nodo));
  if(lugar?.firma===r.firma)return lugar;
 }
 return {mapa,porId,ubicar,vigente};
}

function intercambio(t){
 const mensajes=t.falas||[],ultimo=mensajes.at(-1);
 const alumno=breve(mensajes.findLast(m=>m.de==='Vos')?.texto,350);
 const tutor=ultimo?.de==='ChatGPT'?breve(ultimo.texto,420):'';
 const visible=breve(t.perguntaVisivel||t.pergunta,240);
 const explicado=t.acao==='explicar'&&!!tutor;
 const directa=explicado&&alumno&&(t.manual||alumno===visible||!querExplicacao(alumno));
 const pregunta=directa?breve(alumno,240):visible;
 if(!pregunta||t.manual&&!directa)return;
 const generada=t.origemPasso==='ChatGPT'||mensajes.some(m=>m.de==='ChatGPT'&&m.texto===pregunta);
 const autorPregunta=directa?'Vos':generada?'ChatGPT':'Atlas';
 const datos={pregunta,autorPregunta};
 if(t.respondido&&!t.pendenteIA){
  if(explicado)Object.assign(datos,{respuesta:tutor,autorRespuesta:'ChatGPT'});
  if(t.acao==='resposta'&&alumno)Object.assign(datos,{respuesta:alumno,autorRespuesta:'Vos',...(tutor?{correccion:tutor}:{})});
 }
 return datos;
}

export function memoriaMapa(local=almacen('localStorage'),sesion=almacen('sessionStorage')){
 // El recorrido usa una marca por nodo, independiente de la rotación de
 // preguntas. Repetir un ejercicio no borra el progreso de las otras ramas.
 const estados=new Map();
 let lista=[],pares=[],reloj;
 for(const fila of leer(local,marcas,limite+progresos)){
  if(!Array.isArray(fila))continue;
  const [mapa,nodo,firma,q,o,origen]=fila;
  if(![mapa,nodo,firma].every(valida))continue;
  if(typeof q==='boolean')estados.set(mapa+'|'+nodo,{mapa,nodo,firma,r:q});
  else if(lista.length<limite&&valida(q)&&(!o||valida(o)))lista.push({mapa,nodo,firma,q,o:o||'',origen:valida(origen)?origen:''});
 }
 function guardar(){
  const avance=[...estados.values()].slice(-progresos).map(r=>[r.mapa,r.nodo,r.firma,r.r]);
  escribir(local,marcas,avance.concat(lista.map(r=>[r.mapa,r.nodo,r.firma,r.q,r.o,r.origen])));
 }
 for(const r of leer(sesion,dialogo,temporales)){
  if(!r||![r.mapa,r.nodo,r.firma,r.q].every(valida)||!Number.isFinite(r.fecha))continue;
  const pregunta=breve(r.pregunta,240),respuesta=breve(r.respuesta,420),correccion=breve(r.correccion,420);
  if(!pregunta||!['Atlas','ChatGPT','Vos'].includes(r.autorPregunta))continue;
  const {mapa,nodo,firma,q,fecha,autorPregunta,autorRespuesta}=r;
  const par={mapa,nodo,firma,q,fecha,pregunta,autorPregunta};
  if(respuesta&&['Vos','ChatGPT'].includes(autorRespuesta))Object.assign(par,{respuesta,autorRespuesta,...(correccion?{correccion}:{})});
  pares.push(par);
 }
 function caducar(guardar=false){
  const ahora=Date.now(),antes=pares.length;
  pares=pares.filter(r=>r.fecha<=ahora&&ahora-r.fecha<vigencia);
  if(guardar||antes!==pares.length)escribir(sesion,dialogo,pares);
  clearTimeout(reloj);
  if(pares.length){
   reloj=setTimeout(()=>caducar(),Math.max(1,Math.min(...pares.map(r=>r.fecha))+vigencia-ahora));
   reloj.unref?.();
  }
 }
 caducar();
 function marcar(lugar,respondida=true){
  const {mapa,nodo,firma}=lugar;
  const clave=mapa+'|'+nodo,anterior=estados.get(clave);
  estados.delete(clave);
  estados.set(clave,{mapa,nodo,firma,r:respondida||!!(anterior?.firma===firma&&anterior.r)});
 }
 function anotar({mapa,nodo,firma,no},q,o,origen=''){
  let cuenta=0,total=0;
  lista=lista.filter(r=>{
   if(r.mapa!==mapa)return true;
   if(r.nodo===nodo){
    if(r.firma!==firma)return false;
    if(r.q===q)return false;
    cuenta++;
   }
   total++;
   return true;
  });
  if(no.parent&&cuenta>=porNodo)lista.splice(lista.findIndex(r=>r.mapa===mapa&&r.nodo===nodo),1);
  else if(total>=porMapa)lista.splice(lista.findIndex(r=>r.mapa===mapa),1);
  lista.push({mapa,nodo,firma,q,o,origen});
  if(lista.length>limite)lista.shift();
 }
 function registrar(p,t){
  if(!t?.no||t.esgotado||t.rotulo==='Conexión'||t.pagina&&t.pagina!==p.id||t.titulo&&t.titulo!==t.no.title)return;
  const datos=intercambio(t);
  if(!datos)return;
  const i=indice(p);
  if(!i.ubicar(t.no))return;
  const lugar=i.ubicar(t.noDaPergunta?i.porId.get(t.noDaPergunta):t.no);
  if(!lugar)return;
  // Una consulta sin rama propia nunca da por trabajado el nodo de
  // anclaje. Sólo evitar la repetición literal en otra práctica explícita.
  const externo=t.pedidoFoco&&lecturaTutor(p,t.no,t.pedidoFoco).virtual||
   t.pedidoVacunal&&temaTutor(p,t.no)!=='vacunas';
  const {mapa,nodo,firma}=lugar,texto=normalizar(datos.pregunta);
  if(externo){
   anotar(lugar,huella('pedido:'+texto),'');guardar();return;
  }
  const q=huella(texto),tarea=!t.vacunas&&objetivo(datos.pregunta);
  // La reformulación de ChatGPT y el original comparten una huella.
  const origen=t.q?.id&&datos.autorPregunta!=='Vos'?huella(t.q.id):'';
  anotar(lugar,q,tarea?huella(tarea):'',origen);
  marcar(lugar,!!datos.respuesta);
  guardar();
  const previo=pares.find(r=>r.mapa===mapa&&r.nodo===nodo&&r.firma===firma&&r.q===q);
  if(previo?.respuesta&&!datos.respuesta)return;
  pares=pares.filter(r=>r!==previo).slice(1-temporales);
  pares.push({mapa,nodo,firma,q,fecha:Date.now(),...datos});
  caducar(true);
 }
 function concluir(p,ids){
  const i=indice(p);
  for(const id of new Set(ids)){
   const lugar=i.ubicar(i.porId.get(id));
   if(lugar)marcar(lugar);
  }
  guardar();
 }
 function filtro(p,no,estrito=true){
  const i=indice(p),actual=i.ubicar(no),preguntas=new Set(),tareas=new Set(),origenes=new Set();
  if(!actual)return ()=>false;
  for(const r of lista){
   const lugar=i.vigente(r);
   if(!lugar||!r.q)continue;
   preguntas.add(r.q);
   if(r.origen)origenes.add(r.origen);
   if(estrito&&r.o&&lugar.concepto===actual.concepto)tareas.add(r.o);
  }
  return (s,id)=>{
   if(typeof id==='string'&&origenes.has(huella(id)))return true;
   const texto=normalizar(breve(s,240));
   return preguntas.has(huella(texto))||!estrito&&preguntas.has(huella('pedido:'+texto))||
    tareas.size>0&&tareas.has(huella(objetivo(s)||''));
  };
 }
 function avance(p,respondidas){
  const i=indice(p),ids=new Set();
  for(const r of estados.values()){
   if(respondidas&&!r.r)continue;
   const lugar=i.vigente(r);
   if(lugar)ids.add(lugar.no.id);
  }
  return ids;
 }
 function contexto(p,no){
  caducar();
  const i=indice(p);
  if(no&&!i.ubicar(no))return;
  const par=pares.findLast(r=>{
   const lugar=r.respuesta&&i.vigente(r);
   return lugar&&lugar.no.id!==no?.id;
  });
  if(!par)return;
  const {pregunta,autorPregunta,respuesta,autorRespuesta,correccion}=par;
  return {nodo:breve(i.vigente(par).no.title,120),pregunta,autorPregunta,respuesta,autorRespuesta,...(correccion?{correccion}:{})};
 }
 function recentes(p,no){
  caducar();
  const i=indice(p),actual=i.ubicar(no);
  return pares.filter(r=>{
   const lugar=i.vigente(r);
   return lugar&&(!no||actual?.concepto===lugar.concepto);
  }).slice(-16).map(r=>({pergunta:r.pregunta,objetivo:objetivo(r.pregunta)||''}));
 }
 function limparSessao(){pares=[];caducar(true)}
 function limpar(p,no){
  const mapa=p&&huella(p.id),nodo=no&&huella(no.id);
  const conservar=r=>!!mapa&&(r.mapa!==mapa||!!nodo&&r.nodo!==nodo);
  for(const [clave,r] of estados)if(!conservar(r))estados.delete(clave);
  lista=lista.filter(conservar);pares=pares.filter(conservar);
  guardar();caducar(true);
 }
 return {registrar,concluir,filtro,repetida:(p,no,s,estrito)=>filtro(p,no,estrito)(s),contexto,recentes,
  vistos:p=>avance(p,false),respondidos:p=>avance(p,true),limpar,limparSessao};
}

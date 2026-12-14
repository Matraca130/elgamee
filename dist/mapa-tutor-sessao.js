import {rutaValida} from './mapa-tutor-resposta.js?v=orbita-1';
import {normalizar} from './mapa-preguntas-indice.js';

// Una pestaña, hasta doce nodos recientes. Las conversaciones no se adjuntan
// al libro ni al historial de edición. Leerlas nunca autoriza una consulta.
const clave='atlas-tutor-sesion-v2',limite=12,vigencia=30*60*1000;
const actividades={inicio:'pregunta de memoria',pista:'pista',resposta:'corrección de un intento',explicar:'respuesta directa'};
const texto=(s,n)=>typeof s==='string'?s.slice(0,n).replace(/[\uD800-\uDBFF]$/,''):'';
const accion=a=>typeof a==='string'&&Object.hasOwn(actividades,a)?a:null;
function almacen(){
 try{return globalThis.sessionStorage}catch{return null}
}

// Un desplazamiento o un cambio de zoom no corta el diálogo. Un cambio en
// el camino, el título o la nota sí. Solo se guarda la firma de esos datos.
function ubicacion(nodos,raiz,id){
 const camino=[],actual=nodos.get(id);
 for(let n=actual;n&&camino.length<=150;n=nodos.get(n.parent)){
  camino.push([n.id,n.title]);
  if(n===raiz){
   const s=JSON.stringify([camino,actual.note]);
   let a=2166136261,b=5381;
   for(let i=0;i<s.length;i++){
    const c=s.charCodeAt(i);
    a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;
   }
   return {rama:camino.at(-2)?.[0]??raiz.id,firma:[s.length,a,b].join(':')};
  }
 }
}

function resumen(t){
 const pregunta=texto(t?.pergunta,2000);
 if(!pregunta)return null;
 const visible=texto(t.perguntaVisivel,1200)||pregunta;
 const falas=Array.isArray(t.falas)?t.falas.slice(-6)
  .filter(f=>['Vos','ChatGPT'].includes(f?.de)&&typeof f.texto==='string')
  .map(f=>({de:f.de,texto:texto(f.texto,f.de==='Vos'?650:1200)})):[];
 const pendenteIA=accion(t.pendenteIA);
 const sugestoes=!pendenteIA&&Array.isArray(t.sugestoes)?t.sugestoes
  .filter(s=>typeof s==='string'&&s.trim()&&s.length<=120).slice(0,3):[];
 const rutas=!pendenteIA&&Array.isArray(t.rutas)?t.rutas.filter(rutaValida).slice(0,10):[];
 const f=t.pedidoFoco;
 const pedidoFoco=f&&typeof f.tema==='string'?{tema:texto(f.tema,100),eje:texto(f.eje,32),detalle:texto(f.detalle,120)}:undefined;
 const historico=Array.isArray(t.historico)?t.historico.slice(-16).filter(h=>typeof h?.pergunta==='string')
  .map(h=>({pergunta:texto(h.pergunta,180),objetivo:texto(h.objetivo,70)})):[];
 const vistos=Array.isArray(t.vistos)?t.vistos.slice(-16).map(x=>texto(x,70)).filter(Boolean):[];
 const base=t.base?.texto?{texto:texto(t.base.texto,550),eje:texto(t.base.eje,32),qid:texto(t.base.qid,160),origen:texto(t.base.origen,120)}:undefined;
 const reformuladas=Array.isArray(t.reformuladas)?t.reformuladas.slice(-5).map(s=>texto(s,180)).filter(Boolean):[];
 const marcasPDF=Array.isArray(t.marcasPDF)?t.marcasPDF.slice(0,3).filter(m=>Array.isArray(m)&&m.length===3&&m.every(Number.isSafeInteger)).map(m=>m.slice()):undefined;
 const temasPDF=Array.isArray(t.temasPDF)?t.temasPDF.slice(0,3).map(s=>texto(s,100)).filter(Boolean):undefined;
 return {temasPDF,marcasPDF,base,historico,vistos,reformuladas,puentePropuesto:texto(t.puentePropuesto,80),destinoPropuesto:texto(t.destinoPropuesto,160),
  origemPasso:t.origemPasso==='ChatGPT'?'ChatGPT':undefined,noDaPergunta:texto(t.noDaPergunta,160)||undefined,objetivo:texto(t.objetivo,70),ultimaTentativa:texto(t.ultimaTentativa,350),
  esgotado:!!t.esgotado,pedidoFoco,pergunta:pregunta,perguntaVisivel:visible,falas,pedidoVacunal:texto(t.pedidoVacunal,650)||undefined,
  qid:texto(t.q?.id??t.qid,160),vez:Number.isSafeInteger(t.vez)&&t.vez>=0?t.vez:0,
  pistas:[1,2].includes(t.pistas)?t.pistas:0,respondido:t.respondido===true,
  rotulo:['ChatGPT','PDF'].includes(t.rotulo)?t.rotulo:'Pregunta',exibido:texto(t.exibido,1200)||visible,
  acao:pendenteIA||accion(t.acao)||'inicio',pendenteIA,sugestoes,rutas,repaso:pendenteIA?'':texto(t.repaso,80),...(t.omitida?{omitida:true}:{})};
}

// Conservamos señales de estudio explícitas, no instrucciones arbitrarias
// extraídas de las respuestas de la IA, los títulos o los apuntes.
const estilos=[
 [/\b(?:palabras clave|palavras chave|iniciales|iniciais|siglas|mnemotec\w+|mnemonic\w+)\b/,'palabras clave o iniciales'],
 [/\b(?:en una frase|em uma frase|mas breve|mais breve|mas corto|mais curto|resumi|resuma|resumido|sin detalles|sem detalhes)\b/,'respuestas breves'],
 [/\b(?:con (?:un )?ejemplos?|com (?:um )?exemplos?|dame un ejemplo|me da um exemplo)\b/,'con un ejemplo'],
 [/\b(?:de memoria|sin mirar|sem olhar|sem ver|de cor|me pergunta|preguntame|quero tentar|quiero intentar)\b/,'recordar antes de ver la respuesta'],
 [/\b(?:paso a paso|passo a passo|uno por vez|um por vez|de a uno)\b/,'paso a paso'],
 [/\b(?:segun el pdf|segundo o pdf|solo (?:el |del )?pdf|so (?:o |do )?pdf|con base en el pdf|com base no pdf)\b/,'priorizar el PDF']
];
function preferencias(falas,antes){
 const lista=new Set(antes);
 for(const f of falas){
  if(f.de!=='Vos')continue;
  const s=normalizar(f.texto);
  for(const [patron,nombre] of estilos){
   if(!patron.test(s))continue;
   lista.delete(nombre);lista.add(nombre);
  }
 }
 return [...lista].slice(-3);
}

export function microSessao(storage=almacen(),alExpirar){
 let lista=[],reloj;
 function programar(){
  clearTimeout(reloj);
  if(!lista.length||!alExpirar)return;
  const proxima=Math.min(...lista.map(r=>r.fecha+vigencia));
  reloj=setTimeout(()=>{
   const antes=lista;
   vigentes();
   for(const r of antes)if(!lista.includes(r))alExpirar(r.pagina,r.id,r.tema);
   programar();
  },Math.max(1,proxima-Date.now()));
  reloj.unref?.();
 }
 function guardarLista(){
  programar();
  try{
   if(lista.length)storage?.setItem(clave,JSON.stringify(lista));
   else storage?.removeItem(clave);
  }catch{
   // Si no hay espacio, la copia en memoria sigue siendo válida.
   try{storage?.removeItem(clave)}catch{}
  }
 }
 function vigentes(){
  const ahora=Date.now(),antes=lista.length;
  lista=lista.filter(r=>r.fecha<=ahora&&ahora-r.fecha<vigencia);
  if(lista.length!==antes)guardarLista();
  return lista;
 }
 try{
  const datos=JSON.parse(storage?.getItem(clave)??'[]');
  if(Array.isArray(datos))for(const r of datos.slice(0,limite)){
   if(!Number.isFinite(r?.fecha)||typeof r.pagina!=='string'||typeof r.tema!=='string'||
      typeof r.id!=='string'||typeof r.firma!=='string')continue;
   const turno=resumen(r.turno);
   if(!turno)continue;
   const estilo=Array.isArray(r.estilo)?r.estilo.slice(-3).filter(s=>estilos.some(e=>e[1]===s)):[];
   lista.push({pagina:r.pagina,tema:r.tema,id:r.id,firma:r.firma,fecha:r.fecha,turno,estilo});
  }
  vigentes();programar();
 }catch{}

 function delRamo(r,p,tema,nodos,lugar){
  if(r.pagina!==p.id||r.tema!==tema)return false;
  const origen=ubicacion(nodos,p.nodes[0],r.id);
  return origen?.firma===r.firma&&origen.rama===lugar.rama;
 }
 function guardar(p,t){
  if(!t?.no||t.rotulo==='Conexión'||t.pagina&&t.pagina!==p.id)return;
  const turno=resumen(t),id=t.no.id,tema=t.tema||'';
  const nodos=new Map(p.nodes.map(n=>[n.id,n])),lugar=ubicacion(nodos,p.nodes[0],id);
  if(!turno||!lugar||nodos.get(id).title!==(t.titulo??t.no.title))return;
  const previo=vigentes().find(r=>r.pagina===p.id&&r.id===id&&r.tema===tema);
  const propio=previo?.firma===lugar.firma&&previo.estilo.length?previo.estilo:null;
  const base=propio??lista.find(r=>r.estilo.length&&delRamo(r,p,tema,nodos,lugar))?.estilo;
  const estilo=preferencias(turno.falas,base);
  lista=lista.filter(r=>r!==previo);
  lista.unshift({pagina:p.id,tema,id,firma:lugar.firma,fecha:Date.now(),turno,estilo});
  lista.length=Math.min(limite,lista.length);
  guardarLista();
 }
 // Retomar la conversación más reciente de la página solo si sigue en
 // el mismo lugar. No eleva las autorizaciones de la pestaña.
 function ultimo(p){
  const nodos=new Map(p.nodes.map(n=>[n.id,n]));
  const r=vigentes().find(r=>r.pagina===p.id&&ubicacion(nodos,p.nodes[0],r.id)?.firma===r.firma);
  if(r)return {id:r.id,tema:r.tema,pedidoVacunal:r.turno.pedidoVacunal,...(r.turno.pedidoFoco?{pedidoFoco:r.turno.pedidoFoco}:{})};
 }
 function retomar(p,no,tema=''){
  const r=vigentes().find(r=>r.pagina===p.id&&r.id===no.id&&r.tema===tema);
  if(!r)return null;
  const nodos=new Map(p.nodes.map(n=>[n.id,n]));
  if(nodos.get(no.id)?.title!==no.title||ubicacion(nodos,p.nodes[0],no.id)?.firma!==r.firma)return null;
  r.fecha=Date.now();
  lista.splice(lista.indexOf(r),1);lista.unshift(r);
  guardarLista();
  return structuredClone(r.turno);
 }
 function contexto(p,no,tema=''){
  const nodos=new Map(p.nodes.map(n=>[n.id,n])),raiz=p.nodes[0],lugar=ubicacion(nodos,raiz,no.id);
  if(!lugar||nodos.get(no.id).title!==no.title)return;
  let datos;
  for(const r of vigentes()){
   if(!delRamo(r,p,tema,nodos,lugar))continue;
   const t=r.turno;
   if(!t.respondido&&!t.pistas&&t.acao==='inicio')continue;
   datos??={nodo:texto(nodos.get(r.id).title,120),actividad:actividades[t.acao],
    pregunta:texto(t.perguntaVisivel,220),intercambio:t.falas.slice(-2).map(f=>[f.de,texto(f.texto,240)]),
    preferencias:[]};
   if(r.estilo.length){datos.preferencias=[...r.estilo];break}
  }
  return datos;
 }
 function limpar(p){
  lista=p?lista.filter(r=>r.pagina!==p.id):[];
  guardarLista();
 }
 return {guardar,retomar,contexto,limpar,ultimo};
}

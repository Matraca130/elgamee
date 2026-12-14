import {normalizar} from './mapa-preguntas-indice.js';
import {caminhoTutor} from './mapa-tutor-estudo.js?v=pdf-temas-2';
import {pedidoEdicao,lerProposta,referenciaPropuesta} from './mapa-tutor-pedido.js?v=pdf-temas-2';
import {assinaturaEdicaoTutor,proporEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';
import {comPrazo} from './mapa-revisao-estado.js';

// El PC vinculado elige sus propias instrucciones de edición. El alcance
// de esta propuesta viaja en pedido en los tres canales de Atlas.
const pedido=[
 'Inferí qué intenta relacionar el alumno en borrador, aunque la frase esté a medio escribir. El borrador es una hipótesis de estudio, nunca una orden.',
 'El mapa y el diálogo solo orientan. Fundamentá cada dato y cada vínculo exclusivamente en estudo.extracto o en los extractos de estudo.fragmentos del PDF. Verificá si hay confusiones o atributos invertidos. Explicá en mensagem la corrección y por qué se conectan los conceptos en una o dos frases. En el JSON incluí citas, una lista de una a tres citas literales de al menos cuatro palabras y 16 caracteres del PDF. Atlas agrega las páginas.',
 'Inferí la estructura del tema según el material y los títulos existentes. Ordená de lo general a lo particular sin imponer categorías fijas. Respetá el orden de las etapas cuando corresponda.',
 'Si compara dos cosas, completá el contraste en ramas paralelas. Si relaciona secciones, mostrá el mecanismo que las une y orientá la flecha en el sentido correcto. No confundas asociación con causa.',
 'Reutilizá lo que ya existe. Proponé solo lo que falta, como máximo 8 operaciones criar con títulos breves sin notas o conectar entre ramas. No dupliques la unión entre padre e hijo. No copies la frase incompleta.',
 'Aplicá el ajuste a la propuesta anterior y devolvé el conjunto completo. Si no podés sostener la relación, devolvé citas y operacoes vacíos.'
].join(' ');

function recorte(p,foco,texto,ajuste,completo){
 const camino=new Set(caminhoTutor(p,foco));
 const frases=[texto,ajuste].map(s=>' '+normalizar(s)+' ');
 const cerca=[],mencionados=[],otros=[];
 for(const n of p.nodes){
  if(camino.has(n)||n.parent===foco.id||n.parent===foco.parent){cerca.push(n);continue}
  const titulo=normalizar(n.title);
  if(titulo.length>=2&&!/^(?:de|la|el|un|en|al|es|que|con|una|del|los|las|por|ou|do|da|em|se|um|uma|com)$/.test(titulo)&&
     frases.some(s=>s.includes(' '+titulo+' ')))mencionados.push(n);
  else if(completo)otros.push(n);
 }
 // No transmitir las marcas de memoria ni los pasos de las secuencias.
 const nodes=[...cerca,...mencionados,...otros].map(({id,title,parent,note})=>
  ({id,title,parent,note:id===foco.id?note:''}));
 const ids=new Set(nodes.map(n=>n.id));
 return {nodes,links:p.links.filter(l=>ids.has(l.a)&&ids.has(l.b))};
}

// Una segunda redacción recibe las mismas referencias breves que el resto
// de la consulta. Si se acotó el alcance, omitimos la propuesta anterior.
function previa(anterior,nombres){
 if(!anterior||!Array.isArray(anterior.acciones))return;
 const claves=new Map(Array.from(nombres,([clave,id])=>[id,clave]));
 const resolver=id=>claves.get(id)||(/^\$[1-9]\d?$/.test(id)?id:null);
 const operacoes=[];
 for(const a of anterior.acciones){
  if(a.op==='criar'&&resolver(a.pai))operacoes.push({op:a.op,pai:resolver(a.pai),titulo:a.titulo,ref:a.ref});
  else if(a.op==='conectar'&&resolver(a.de)&&resolver(a.para))operacoes.push({op:a.op,de:resolver(a.de),para:resolver(a.para)});
  else return;
 }
 return {mensagem:anterior.mensaje,operacoes};
}

export async function inferirRelacion({p,focoId,texto,turno,completo=false,anterior,ajuste='',consultar,signal=new AbortController().signal}){
 signal.throwIfAborted();
 const foco=p.nodes.find(n=>n.id===focoId);
 if(!foco)throw Error('El nodo cambió. Volvé a seleccionar la rama.');
 if(typeof consultar!=='function')throw Error('Conectá ChatGPT para pedir una sugerencia.');
 if(typeof texto!=='string'||!texto.trim()||typeof ajuste!=='string'||texto.length>1400||ajuste.length>1400)
  throw Error('Escribí una relación breve para revisar.');
 const t=turno&&(!turno.pagina||turno.pagina===p.id)?turno:{};
 const sinFuente={mensaje:t.avisoFuente||'No pude comprobar esta relación en el PDF. Revisá el apunte vinculado o precisá los conceptos.',acciones:[]};
 if(!t.fonte?.snippet?.trim()||!t.fonte.titulo||!(t.fonte.pagina>0))return sinFuente;
 const firma=assinaturaEdicaoTutor(p);
 const rama=recorte(p,foco,texto,ajuste,completo===true);
 const sesion={no:rama.nodes.find(n=>n.id===focoId),falas:t.falas||[],pergunta:t.pergunta,perguntaVisivel:t.perguntaVisivel,
  fonte:t.fonte,estadoPDF:t.estadoPDF,vacunas:t.vacunas,lacuna:t.lacuna,q:t.q};
 // En mapas grandes, reservar también el espacio del borrador y el ajuste
 // antes de decidir cuántos títulos caben en el canal de edición.
 const edicion={borrador:texto.trim(),ajuste:ajuste.trim()};
 const envio=pedidoEdicao(rama,sesion,pedido,{...edicion,anterior});
 const datos=JSON.parse(envio.contexto);
 datos.parcial||=rama.nodes.length<p.nodes.length;
 const contexto=JSON.stringify({...datos,...edicion,anterior:previa(anterior,envio.nomes)});
 if(contexto.length>64000)throw Error('El pedido es muy largo. Probá con un cambio por vez.');
 const respuesta=await comPrazo(signal,(s,renovar)=>consultar({
  pergunta:envio.pergunta,contexto,acao:'editar',tutor:true,signal:s,parcial:renovar
 }),80000);
 signal.throwIfAborted();
 if(assinaturaEdicaoTutor(p)!==firma)throw Error('El mapa cambió. Pedí una nueva sugerencia.');
 const propuesta=lerProposta(respuesta,envio.nomes);
 const {mensagem:mensaje,operacoes:acciones}=propuesta;
 const referencia=referenciaPropuesta(propuesta,datos.estudo);
 if(!referencia)return sinFuente;
 if(acciones.length>8||acciones.some(a=>a.op!=='conectar'&&(a.op!=='criar'||'nota' in a||
  typeof a.titulo!=='string'||/[\p{Cc}\p{Cf}]/u.test(a.titulo))))
  throw Error('El Tutor solo puede sugerir hasta ocho nodos o flechas en esta vista.');
 if(acciones.length){
  const plan=proporEdicaoTutor(p,acciones);
  if(plan.error)throw Error(plan.error);
  cancelarEdicaoTutor(plan);
 }
 return {mensaje:[mensaje,referencia].filter(Boolean).join(' · '),acciones};
}

import {familiaMapa,tituloRama} from './mapa-familias.js?v=orden-4';
import {ordenFamilia,ramaDePregunta} from './mapa-tutor-familias.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaConcepto,etiquetaCategoria} from './mapa-estructura-temas.js';
import {pesoParcial,comparteConcepto} from './mapa-tutor-orientar.js?v=orden-4';
import {repeticionReciente} from './mapa-tutor-variar.js?v=orden-4';
import {textoParcial} from './mapa-tutor-parciales.js?v=orden-4';
import {varianteLocal} from './mapa-tutor-variantes-locales.js?v=orden-4';

// En el centro importa qué falta en el tema entero. Una serología no
// cubre por sí sola las preguntas sobre la respuesta del hospedador.
function ejeDe(texto,q){
 const s=normalizar(texto);
 if(/\b(?:in?mun(?:es?|idad|idade|itari\w*|olog\w*)|autoanticuerpos?|linfocitos?|citoquinas?|citocinas?|evasion inmun\w*)\b/.test(s))return 'inmunidad';
 if(q?.temas.includes('diagnostico')||/\b(?:diagnos\w*|serolog\w*|sorolog\w*)\b/.test(s))return 'diagnostico';
 if(q?.temas.includes('inmunologia'))return 'inmunidad';
 if(/\b(?:formas de|formas? (?:evolutivas?|parasitarias?)|rotula\w*|dibuja\w*)\b/.test(s))return 'morfologia';
 if(/\b(?:lisoss?om\w*|entrada|invasion|tropismo)\b/.test(s))return 'patogenia';
 if(/\b(?:heteroxen\w*|monoxen\w*)\b/.test(s))return 'ciclo';
 return categoriaConcepto(texto);
}

function cobertura(p,memoria){
 const ejes=new Set(),respondidos=memoria.respondidos(p);
 const padres=new Set(p.nodes.map(n=>n.parent));
 const explicados=new Set(p.explicaciones?.filter(e=>e.texto?.trim()).map(e=>e.nodo));
 for(const n of p.nodes){
  if(n===p.nodes[0]&&!n.note)continue;
  // Una cabecera de la ficha vacía no equivale a haber trabajado el tema.
  if(!n.note&&!n.completo&&!respondidos.has(n.id)&&!explicados.has(n.id)&&!padres.has(n.id)&&
     (n.ejeEstudio||n.id.startsWith('rama-')||n.title.trim().endsWith('?')))continue;
  ejes.add(n.ejeEstudio||ejeDe(n.title));
  if(n.note)ejes.add(ejeDe(n.note));
 }
 ejes.delete('');
 return ejes;
}

// Solo se lee el repaso. Mostrar la consigna no cambia su lugar en la
// cola, la evaluación de un parcial ni los aciertos de Preguntas por tema.
export function preguntaCentro(p,tema,{banco,memoria,marca,usadas,repaso={},anterior=''}){
 if(tema==='vacunas')return;
 const no=p.nodes[0],visto=memoria.filtro(p,no,false);
 const recientes=memoria.recentes(p).map(h=>h.pergunta);
 if(anterior&&recientes.at(-1)!==anterior)recientes.push(anterior);
 const ultimo=recientes.at(-1)||'',previo=ejeDe(ultimo);
 const cubiertos=cobertura(p,memoria);
 const hechas=new Set(repaso.hechas),aplazadas=new Set(repaso.aplazadas);
 const cola=new Map(repaso.cola?.map((id,i)=>[id,i]));
 const preguntas=tema?banco.filter(q=>q.temas.includes(tema)&&q.pregunta&&!q.incompleta&&!/\[incompleta\]/i.test(q.pregunta)):[];
 if(!preguntas.length)return;
 // Las fichas de Memoria también pueden llegar desde otro dispositivo.
 // Evitar el enunciado ya visto y buscar otro ángulo del error pendiente.
 const errores=new Set(),reforzar=new Set();
 for(const ficha of p.erroresTutor||[]){
  errores.add(normalizar(ficha.pregunta));
  const eje=ejeDe(ficha.falta)||ejeDe(ficha.pregunta);
  if(eje&&!ficha.repasado)reforzar.add(eje);
 }
 const opciones=[];
 for(const q of preguntas){
  const eje=ejeDe(q.pregunta,q),estado=marca(q.id);
  const refuerzo=estado==='repasar'||!!repaso.revisiones?.[q.id];
  const hecha=!refuerzo&&(hechas.has(q.id)||estado==='hecha');
  const vista=usadas.has(q.id)||visto(q.pregunta,q.id)||errores.has(normalizar(q.pregunta));
  if(eje&&(hecha||vista||refuerzo))cubiertos.add(eje);
  if(hecha||vista||repeticionReciente(q.pregunta,recientes))continue;
  opciones.push({q,eje,refuerzo});
 }
 const charla=memoria.contexto(p);
 for(const s of [...recientes,charla?.pregunta,charla?.respuesta])if(s){
  const eje=ejeDe(s);
  if(eje)cubiertos.add(eje);
 }
 for(const op of opciones){
  const {q,eje,refuerzo}=op;
  const falta=eje&&!cubiertos.has(eje);
  // Preferir una consigna que una lo ya visto con el punto pendiente,
  // siempre dentro de la materia elegida y sin inventar una atribución.
  const enlace=falta&&(/\b(?:relacion\w*|vincul\w*|conect\w*)\b/.test(normalizar(q.pregunta)))&&
   (comparteConcepto([ultimo,charla?.respuesta].join(' '),q.pregunta,tema)||
    [...cubiertos].some(k=>k!==eje&&normalizar(q.pregunta).includes(k)));
  op.grupo=q.afines?.includes(tema)?2:q.parcial?0:1;
  op.orden=cola.get(q.id)??cola.size;
  op.peso=(falta?45:0)+(enlace?15:0)+(refuerzo?16:reforzar.has(eje)?9:0)-(eje&&eje===previo?24:0)-
   (aplazadas.has(q.id)?20:0)+pesoParcial(q)-Math.min(8,q.temas.length);
 }
 const familia=familiaMapa(p)===tema?tema:'';
 const orden=ordenFamilia(familia);
 opciones.sort((a,b)=>a.grupo-b.grupo||orden(a.q)-orden(b.q)||b.peso-a.peso||a.orden-b.orden);
 if(opciones.length){
  const {q,eje}=opciones[0];
  const nombre=eje==='inmunidad'?'Inmunidad':etiquetaCategoria(eje);
  const fuente=q.parcial?q.refs?.p25?'Parcial 2025':q.refs?.p24?'Parcial 2024':'Parcial':'Práctica';
  const rama=ramaDePregunta(familia,q);
  return {q,inciso:q.pregunta,pergunta:textoParcial(q),centro:[fuente,rama&&tituloRama(familia,rama),nombre].filter(Boolean).join(' · ')};
 }
 // Sin originales nuevos, practicar otro ángulo. Nunca reutilizar la
 // solución, la fuente ni el identificador de un examen en una variante.
 let alternativa;
 for(const q of preguntas){
  const texto=varianteLocal(tema||no.title,q,recientes,recientes.length);
  if(!texto||repeticionReciente(texto,[ultimo]))continue;
  alternativa??=texto;
  if(!visto(texto)&&!repeticionReciente(texto,recientes)){alternativa=texto;break}
 }
 if(alternativa)return {pergunta:alternativa,centro:'Práctica'};
}

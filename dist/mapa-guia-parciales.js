import {cargarPreguntas,filtrarPreguntas,fuentes,generales,nombreTema,normalizar} from './mapa-preguntas-indice.js';
import {pideInventario} from './mapa-guia-acervo.js?v=guia-acervo-1';
import {temasPDF} from './mapa-temas-pdf.js?v=pdf-temas-2';
import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {textoParcial} from './mapa-tutor-parciales.js?v=objetivos-2';

// Se guarda sólo una referencia del banco y el filtro. El enunciado se
// recupera al consultar, sin llevar claves ni tocar el progreso del alumno.
const referencias=q=>q.refs.p25.split(', ');
const orden=new Intl.Collator('es',{numeric:true});
const menciona=(s,t)=>(' '+s+' ').includes(' '+normalizar(t)+' ');
function filtro(s){
 const [tema]=temasPDF({actual:s});
 if(tema==='Parásitos'||tema==='Parasitología')return 'parásitos';
 if(tema==='Virología')return 'virus';
 if(tema)return tema;
 if(/\b(?:vacun\w*|vacin\w*|inmunoprofilaxis)\b/.test(s))return generales.vacunas;
 if(/\b(?:parasitos|parasitas|parasitologia)\b/.test(s))return 'parásitos';
 if(/\b(?:virus|virologia)\b/.test(s)&&!s.includes('respiratorios'))return 'virus';
 return Object.entries(generales).find(([k,t])=>menciona(s,t)||menciona(s,k))?.[1]||'';
}
function enTema(q,tema){
 if(!tema)return true;
 if(tema==='parásitos')return q.temas.some(t=>['parasitologia','helmintos','protozoos','ectoparasitos'].includes(t));
 if(tema==='virus')return q.temas.some(t=>['virologia','herpes','hepatitis','vih','arbovirus','influenza','respiratorios','virus-andes'].includes(t));
 const unidad=identificar(tema);
 if(unidad&&/^(?:Parásitos |Virus (?:respiratorios|zoonóticos))/.test(tema)){
  const libros=[...unidad.faixas.keys()].filter(id=>id!=='gp-cursada');
  if(q.temas.some(t=>!q.afines.includes(t)&&libros.some(id=>identificar(nombreTema(t)||'')?.faixas.has(id))))return true;
 }
 return q.temas.some(t=>nombreTema(t)===tema&&!q.afines.includes(t))||menciona(normalizar(q.pregunta),tema);
}
function consultaPDF(q,consigna){
 const menciones=temasPDF({actual:consigna});
 // Si el agente está implícito, usar sus etiquetas originales. Para las
 // preguntas abiertas con varios ejemplos, buscar hasta dos capítulos.
 const candidatos=q.temas.filter(t=>!q.afines.includes(t)&&!Object.hasOwn(generales,t)).map(nombreTema);
 const temas=menciones.length?menciones:q.temas.includes('vacunas')?[generales.vacunas]:
  candidatos.length?candidatos.slice(0,2):[nombreTema(q.temas[0])];
 return temas.join(' y ')+' · '+consigna;
}

const acceso=/\b(?:acceso|acessar|(?:donde esta|puedo ver) (?:el |los |mis )?pdfs?)\b/;
const salir=/\b(?:pausa\w*|sali\w*|dejar|detene\w*|cambi\w* de tema|otro tema|mapa|nodos?|ramas?|hablemos|volvamos a|ahora (?:quiero|vamos|solo|explica\w*))\b/;
const avanzar=/^(?:(?:dale|vamos|ahora|la|a|pasemos a|dame|otra|el|y|por favor) )*(?:siguiente|otra|otra pregunta|proxima|segui|seguimos|sigamos|continuemos|continua|avanza|proximo|prossima)(?: pregunta| consigna| por favor)?$/;
const responder=/\b(?:respond\w*|contest\w*|resolve\w*|resolv\w*|resuelv\w*|explica\w*|respuestas?|respostas?|solucion|no (?:me acuerdo|se|recuerdo))\b/;
const practicar=/\b(?:preguntame|tomame|(?:quiero|voy a|quero) (?:responder|contestar)|repasar|repasemos|practicar|pergunte|sin (?:la |las )?respuestas?|no me (?:digas|des))\b/;

export async function consignaGuia(texto,anterior=null){
 const s=normalizar(texto||''),previo=anterior?.cursor||anterior;
 if(!s||pideInventario(s)||acceso.test(s)||/\b(?:20(?!25)\d\d|no quiero|nao quero)\b/.test(s))return null;
 const pedido=/\bp25\b/.test(s)||/\b2025\b/.test(s)&&/\b(?:parcial(?:es)?|examen(?:es)?|provas?|preguntas?|consignas?|questoes)\b/.test(s);
 if(!pedido&&(!previo?.ref||salir.test(s)))return null;
 // El número del examen no es el índice visual de «Preguntas por tema».
 // Un intento numérico aislado tampoco cambia la pregunta en curso.
 const numero=s.match(/\b(?:pregunta|consigna|numero|nro|la|p25|parcial(?: del?)? 2025) (?:n |nro |numero )?(\d{1,3}(?: ?[ab])?)\b/)?.[1].replace(' ','');
 const siguiente=!pedido&&avanzar.test(s);
 const tema=pedido?(numero?'':filtro(s)):previo.tema;
 if(pedido&&!numero&&!tema&&/\bsobre (?!todos|todas|los parciales|el parcial)/.test(s))return null;
 const lista=filtrarPreguntas(await cargarPreguntas(),{origen:'p25'}).filter(q=>enTema(q,tema));
 // Un ejemplo tangencial de una especie queda detrás de sus consignas específicas.
 const directa=q=>{
  if(tema===generales.vacunas)return q.temas[0]==='vacunas';
  if(temasPDF({actual:q.pregunta}).includes(tema))return true;
  if(!/^(?:Parásitos |Virus (?:respiratorios|zoonóticos))/.test(tema))return false;
  const principal=identificar(nombreTema(q.temas[0])||'');
  return principal&&[...principal.faixas.keys()].some(id=>id!=='gp-cursada'&&identificar(tema).faixas.has(id))||false;
 };
 lista.sort((a,b)=>(tema&&Number(directa(b))-Number(directa(a)))||orden.compare(a.refs.p25,b.refs.p25));
 const inicio=pedido||numero;
 let actual,ref;
 if(numero){
  actual=lista.find(q=>referencias(q).includes(numero));
  if(actual)ref=numero;
  else actual=lista.find(q=>referencias(q).includes(numero+'a'));
 }else if(pedido){
  actual=lista.find(q=>s.includes(normalizar(q.pregunta)))||lista[0];
 }else{
  const pos=lista.findIndex(q=>referencias(q).includes(previo.ref));
  if(pos<0)return null;
  actual=lista[pos+Number(siguiente)];
  if(!siguiente)ref=previo.ref;
 }
 if(!actual)return null;
 ref??=referencias(actual)[0];
 const directo=responder.test(s)&&!practicar.test(s);
 const modoInicial=inicio?(directo?'respuesta':'pregunta'):previo.modo;
 let modo=modoInicial;
 if(!inicio&&!siguiente){
  const intento=/^(?:mi respuesta|la respuesta es|creo|diria|pienso|seria|respondo|me parece|puede ser|es|son|la familia)\b/.test(s);
  const pista=/\b(?:pista|ayuda|dica|repeti\w*|reformula\w*)\b/.test(s);
  const nuevo=filtro(s);
  const otraConsulta=/^(?:(?:y|ahora|entonces|por favor) )*(?:que|cual|cuales|como|cuando|donde|quien|pasemos a|explicame (?:el|la|los|las)|quiero estudiar)\b/.test(s);
  if(!intento&&!pista&&(nuevo&&!enTema(actual,nuevo)||otraConsulta&&!/\b(?:respuesta|resolucion|consigna|pregunta|aca|esto|eso)\b/.test(s)))return null;
  modo=intento?'intento':pista?'pregunta':directo?'respuesta':'intento';
 }
 const consigna=textoParcial(actual);
 return {consulta:consultaPDF(actual,consigna),consigna,referencia:fuentes.p25+' · '+ref,modo,cursor:{ref,tema,modo:modoInicial}};
}

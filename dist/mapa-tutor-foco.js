// El mismo recorte rige para la consigna local, el fragmento y la pregunta
// del plan. Un rótulo desconocido conserva su texto en un mapa libre.
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaTitulo,categoriaConcepto,etiquetaCategoria} from './mapa-estructura-temas.js';

const equivalentes=[
 ['lisosomas',/\blisoss?om[ao]s?\b/g],['latencia',/\blatentes?\b/g],
 ['neuraminidasa',/\b(?:na|neuraminidase)\b/g],['hemaglutinina',/\bha\b/g],
 ['gen',/\bgenes\b/g],['proglotides',/\bprogl(?:otides?|otes?)\b/g],['serologia',/\b(?:sorologia|serologic[oa]s?)\b/g],
 ['anticuerpo',/\b(?:anticorpos?|anticuerpos)\b/g],['vector',/\bvetor\b/g],
 ['transmision',/\btransmissao\b/g],['prevencion',/\bprevencao\b/g],
 ['huevo',/\b(?:ovos?|huevos)\b/g],['arn',/\brna\b/g],['adn',/\bdna\b/g]
];
function clave(texto){
 let s=normalizar(texto);
 for(const [k,re] of equivalentes)s=s.replace(re,k);
 return s;
}
const incluye=(s,k)=>!!k&&(' '+s+' ').includes(' '+k+' ');
const explicitos={
 diagnostico:/\b(?:diagn\w*|detect\w*|confirm\w*|estudios? (?:solicitar\w*|pedir\w*)|serolog\w*|pcr|igm|igg|elisa|muestras?|amostras?|laboratorio|avidez|test|antigeno ns1|tamizaje|pruebas?)\b/,
 morfologia:/\b(?:morf\w*|dibuja\w*|rotula\w*|estructur\w*|formas evolutivas|cinetoplasto|flagelo|ganchos|ventosas|capside|envoltura|tamano)\b/,
 transmision:/\b(?:transmi\w*|contagio|via de entrada|v[ií]a oral|fecal oral|infecta al|vectorial|transplacentaria|aerosoles)\b/,
 ciclo:/\b(?:ciclo\w*|etapas?|estadi\w*|replic\w*|eclosion|migracion|evolucionan?|multiplica\w*|mudas?)\b/,
 clinica:/\b(?:clinic\w*|sintom\w*|manifest\w*|signos?|sindrom\w*|complica\w*)\b/,
 patogenia:/\b(?:patog\w*|mecanismo de dano|tropism\w*|lesion\w*|dano|invasion|fisiopatolog\w*)\b/,
 prevencion:/\b(?:preven\w*|profil\w*|evitar|medidas de control)\b/,
 genoma:/\b(?:genom\w*|proteinas?|gen|genes|arn|adn|gag|pol|env|p24|neuraminidasa|hemaglutinina)\b/,
 habitat:/\b(?:habitat|localiza\w*|donde habita\w*|sitio anatomico)\b/,
 agentes:/\b(?:agentes?|patogenos?|enfermedades?) (?:que )?transmi\w*\b/
};
const orientaciones={
 morfologia:'estructura o rasgo para reconocerla',diagnostico:'qué detectar, con qué método o en qué momento',
 ciclo:'una etapa, forma o cambio de hospedador',transmision:'vía, fuente o forma infectante',
 patogenia:'un mecanismo que explique el daño',clinica:'un signo o síntoma distintivo',
 genoma:'material genético o función de un producto',prevencion:'una medida y qué evita',
 epidemiologia:'distribución o población expuesta',hospedadores:'papel de un hospedador',
 habitat:'sitio donde se encuentra',agentes:'agente transmitido',tratamiento:'objetivo de la intervención'
};
// Reconocer el cambio escrito por el estudiante, sin completar el
// recorrido ni tomar como correcta la relación que propone.
function cambioDeForma(detalle){
 const m=detalle.match(/^(?:se )?(?:transforma|transformacion|transformación|transformação|passa|pasa|cambia) de ([\p{L}\d-]{2,25}) (?:a|en|para|em) ([\p{L}\d-]{2,25})$/iu);
 return m?m[1]+' a '+m[2]:'';
}
export const precisos=/\b(?:ns1|p24|gp120|gp41|gag|pol|env|igm|igg|avidez|pcr|elisa|hbsag|anti hbs|anti hbc|serologia|sorologia|latencia|proglotides|cinetoplasto|hemaglutinina|neuraminidasa)\b/;

// Una frase en un nodo es una hipótesis del alumno. Conservarla en el
// mapa, pero no exigir que el PDF o la próxima pregunta la repitan entera.
function conceptoDeFrase(titulo){
 const s=normalizar(titulo);
 if(!/\b(?:es|son|esta|tiene|tienen|produce|codifica\w*|sirve|permite|se|forma parte|funciona|causa|creo|pienso|recuerdo|usaria|buscaria|pediria|elegiria|detecta\w*|estoy|explicame|acho|lembro|tem|fica)\b/.test(s))return '';
 const claves=[...s.matchAll(new RegExp(precisos,'g'))];
 const sigla=claves.find(m=>!['serologia','sorologia'].includes(m[0]))||claves[0];
 if(sigla){
  const original=titulo.match(new RegExp('\\b'+sigla[0].replace(' ','[ -]+')+'\\b','iu'));
  return original?.[0]||sigla[0];
 }
 // También admitir materias libres sin un diccionario propio.
 const sujeto=titulo.trim().match(/^(?:(?:el|la|los|las|o|a|os|as|un|una)\s+)?([\p{L}\d-]+(?:\s+[\p{L}\d-]+){0,3}?)\s+(?:es|son|está|tiene|tienen|produce|permite|causa|sirve|codifica|funciona|forma parte|é|tem|fica)\s+/iu)?.[1];
 if(sujeto&&!/\b(?:que|yo|creo|pienso|esto|eso|como|cual|porque|acho|no|nao)\b/.test(normalizar(sujeto)))return sujeto;
 return titulo.match(/\b(?:[A-Z][A-Z0-9-]{2,}|[a-zA-Z]+\d+[a-zA-Z]*)\b/)?.[0]||'';
}
export function focoDelCamino(camino,esTema){
 const ultimo=camino.at(-1);
 const eje=[...camino].slice(1).reverse().map(n=>categoriaTitulo(n.title)||n.ejeEstudio).find(Boolean)||'';
 const titulo=camino.length>1&&!categoriaTitulo(ultimo.title)&&!ultimo.ejeEstudio&&!esTema?ultimo.title.trim().slice(0,120):'';
 const cambio=(!eje||eje==='ciclo')&&cambioDeForma(titulo);
 const concepto=!cambio&&conceptoDeFrase(titulo);
 const detalle=concepto||titulo;
 const categoria=eje||(cambio?'ciclo':categoriaConcepto(detalle));
 const etiqueta=etiquetaCategoria(categoria);
 return {eje:cambio?'ciclo':eje,detalle,etiqueta,...(concepto?{frase:titulo}:{}),...(cambio?{cambio}:{}),orientacion:orientaciones[categoria],clave:clave(detalle)};
}
export function menciona(foco,texto){
 if(!foco.clave)return false;
 if(foco.clave==='neuraminidasa'&&!/\bNA\b/u.test(texto)&&!/neuraminidas[ae]/i.test(texto))return false;
 const s=clave(texto);
 if(incluye(s,foco.clave)||foco.cambio&&incluye(s,clave(foco.cambio)))return true;
 const palabras=foco.clave.split(' ').filter(t=>t.length>=3&&!/^(los|las|del|dos|das|una|con|por|para|como)$/.test(t));
 return palabras.length>1&&palabras.every(t=>incluye(s,t));
}
export function delEje(eje,texto){
 if(!eje)return true;
 const s=clave(texto).replace(/\bfiebre amarilla\b/g,'');
 return explicitos[eje]?.test(s)||categoriaConcepto(s)===eje;
}
export function primerEje(texto){
 const s=clave(texto);
 let primero='',pos=Infinity;
 for(const [eje,re] of Object.entries(explicitos)){
  const i=s.search(re);
  if(i>=0&&i<pos){primero=eje;pos=i}
 }
 return primero;
}
const unSoloPunto=s=>!/\b(?:y|e|ademas) (?:como|cuando|donde|por que|que|cual|explica|nombra|describi|enumera|justifica)\b/.test(normalizar(s))&&(s.match(/\?/g)||[]).length<=1;
function explicitamenteAjeno(f,primero,texto){
 return !!(f.eje&&primero&&primero!==f.eje&&explicitos[f.eje]&&
  (!explicitos[f.eje].test(clave(texto))||/^(?:que|cual|como|donde|describi|relaciona|arma|defini|explica|indica)\b/.test(clave(texto))));
}
// Distinguir lo que el examen pide de un dato que sólo contextualiza el caso.
// «Según los días de evolución de los síntomas» no pide describir la clínica.
// En cambio, un segundo verbo puede introducir otro inciso del mismo parcial.
export function parcialEnFoco(f,texto){
 if(!f.eje)return true;
 if(!delEje(f.eje,texto))return false;
 const primero=primerEje(texto);
 if(!primero||primero===f.eje)return true;
 const partes=clave(texto).split(/\b(?=(?:describi|indica|explica|diferencia|compara|nombra|menciona|identifica|relaciona|clasifica|desarrolla)\b)/);
 return partes.some(s=>primerEje(s)===f.eje);
}
// Un parcial puede reunir varios incisos y varios agentes. Se conserva la
// referencia original, pero sólo el inciso compatible guía la intervención.
export function inciso(foco,texto){
 if(!foco.eje&&!foco.detalle)return {texto,peso:0};
 const partes=texto.split(/(?<=[.?!;])\s+(?=[¿A-ZÁÉÍÓÚÑ])/u);
 const distintas=partes.filter(s=>foco.detalle?menciona(foco,s):delEje(foco.eje,s));
 if(!distintas.length)return;
 const parte=distintas.length===partes.length&&!foco.detalle?texto:distintas.find(s=>delEje(foco.eje,s))||distintas[0];
 const ajustado=foco.eje&&delEje(foco.eje,parte);
 const primera=primerEje(parte);
 const explicito=foco.eje&&explicitos[foco.eje]?.test(clave(parte));
 const pesoEje=explicitamenteAjeno(foco,primera,parte)?-28:explicito?(foco.detalle?32:18):0;
 const directo=parte.startsWith('¿')&&parte.length<=82;
 return {texto:parte,peso:pesoEje+(ajustado&&foco.detalle?24:0)+(directo&&unSoloPunto(parte)?12:0)-Math.min(6,partes.length-1)};
}

const guias={
 diagnostico:['¿Qué método de diagnóstico elegirías?','¿Qué buscarías en la muestra?','¿Cuándo usarías esa prueba?'],
 transmision:['¿Cuál es la vía de transmisión?','¿Cuál es la fuente de exposición?','¿Cómo llega al hospedador?'],
 morfologia:['¿Qué rasgo morfológico permite reconocerlo?','¿Qué estructura marcarías en un dibujo?'],
 patogenia:['¿Qué mecanismo explica el daño?','¿Cuál es el primer cambio que produce?'],
 clinica:['¿Qué signo o síntoma destacarías?','¿Qué manifestación orienta más en este cuadro?'],
 ciclo:['¿Cuál es la primera etapa del ciclo?','¿Qué cambia en la siguiente etapa del ciclo?'],
 genoma:['¿Cómo es el genoma?','¿Qué proteína destacarías por su función?'],
 prevencion:['¿Qué medida de prevención indicarías?','¿Qué evita esa medida?'],
 hospedadores:['¿Qué hospedador interviene?','¿Qué papel cumple ese hospedador?'],
 tratamiento:['¿Cuál es el objetivo del tratamiento?'],epidemiologia:['¿Qué población está más expuesta?'],
 agentes:['¿Qué agente transmite?'],habitat:['¿Cuál es su hábitat?']
};
export function preguntaEnFoco(t){
 const f=t.foco;
 if(!f)return;
 const s=t.inciso?.trim()||'';
 if(t.paso?.pendiente)return t.paso.pregunta;
 if(f.frase){
  if(f.clave==='ns1'&&(!f.eje||f.eje==='diagnostico'))return '¿Qué cambia al interpretar NS1 según el día de evolución?';
  if(/^(?:gag|pol|env)$/.test(f.clave)&&(!f.eje||f.eje==='genoma')){
   const producto=f.frase.match(/\b(?:gp|p)\d+\b/i)?.[0];
   return producto?'¿Qué función le atribuís a '+producto+' en tu explicación de '+f.detalle+'?':'¿Qué función cumple un producto de '+f.detalle+'?';
  }
  if(!f.eje&&!categoriaConcepto(f.detalle))return '¿Qué dato de '+f.detalle+' te permite justificar esa idea?';
 }
 if(!f.frase&&unSoloPunto(s)&&!explicitamenteAjeno(f,primerEje(s),s)&&/^¿[^¿?]{9,79}\?$/.test(s)&&!/\b(?:esto|este|esta|ese|esa|anterior|caso|paciente|estos|esas)\b/i.test(s))return s;
 const vez=t.vez||0;
 if(f.cambio)return '¿En qué parte del ciclo ubicarías el paso de '+f.cambio+'?';
 if(f.detalle){
  const k=f.detalle.length>36?f.detalle.slice(0,35)+'…':f.detalle;
  const eje=f.eje||categoriaConcepto(k);
  if(f.clave==='latencia')return vez%2?'¿Qué significa que el virus permanezca latente?':'¿Dónde se establece la latencia?';
  if(f.clave==='neuraminidasa'||f.clave==='hemaglutinina')return '¿Qué función cumple “'+k+'”?';
  if(f.clave==='avidez')return vez%2?'¿Qué cambia si la avidez es baja?':'¿Qué sugiere una avidez alta de IgG?';
  if(f.clave==='ns1'&&(!f.eje||f.eje==='diagnostico'))return vez%2?'¿Qué detecta la prueba de NS1?':'¿En qué momento buscarías NS1?';
  if(/^(?:gag|pol|env)$/.test(f.clave)&&(!f.eje||f.eje==='genoma'))return vez%2?'¿Qué función cumple un producto de “'+k+'”?':'¿Qué proteínas codifica el gen “'+k+'”?';
  const guia={
   diagnostico:['¿Cómo interpretarías el resultado de “'+k+'”?','¿Cuándo aporta información “'+k+'”?'],
   morfologia:['¿Cómo reconocerías “'+k+'” en un dibujo?','¿Qué rasgo distingue a “'+k+'”?'],
   genoma:['¿Qué función cumple “'+k+'”?','¿Cómo se relaciona “'+k+'” con el genoma?'],
   ciclo:['¿En qué etapa del ciclo ubicás “'+k+'”?','¿Qué sucede después de “'+k+'”?'],
   transmision:['¿Qué papel tiene “'+k+'” en la transmisión?'],
   patogenia:['¿Cómo se relaciona “'+k+'” con el daño?'],
   clinica:['¿Cómo se manifiesta “'+k+'”?']
  }[eje]||['¿Cómo explicarías “'+k+'” en una frase?','¿Qué dato te ayuda a reconocer “'+k+'”?'];
  return guia[vez%guia.length];
 }
 if(t.paso)return t.paso.pregunta;
 if(!f.eje&&t.q){
  const gen=s.match(/\bgen (gag|pol|env)\b/i)?.[1];
  if(gen)return '¿Qué proteínas codifica el gen “'+gen+'”?';
  const eje=primerEje(s);
  const opciones=guias[eje];
  if(opciones)return opciones[vez%opciones.length];
 }
 const opciones=guias[f.eje];
 return opciones?.[vez%opciones.length];
}
export function preguntaPertinente(t,texto){
 const f=t.foco;
 if(!/^¿[^¿?\n]{3,98}\?$/.test(texto))return false;
 if(t.q?.parcial&&!t.vacunas){
  const referencia=t.inciso||t.q.pregunta;
  const eje=primerEje(texto);
  if(eje&&!delEje(eje,referencia))return false;
  // Un dato que sólo figura en el PDF no cambia la población, las cifras
  // ni el marcador de una consigna histórica.
  const datos=s=>clave(s).match(/\b(?:\d+|mayores?|menores?|adultos?|neonatos?|embarazadas?|positiv[oa]s?|negativ[oa]s?|igg|igm|ns1|gag|pol|env|gp\d+|p\d+|hbsag|pcr|elisa)\b/g)||[];
  const base=new Set(datos(referencia)),propuesta=new Set(datos(texto));
  const aporte=new Set(datos(t.aporte||''));
  if([...propuesta].some(k=>!base.has(k)&&!aporte.has(k))||[...base].some(k=>!propuesta.has(k)))return false;
 }
 if(!f)return true;
 if(!unSoloPunto(texto)||explicitamenteAjeno(f,primerEje(texto),texto))return false;
 if(!f.eje&&!f.detalle&&t.tema&&t.inciso){
  const eje=primerEje(texto);
  if(eje&&!delEje(eje,t.inciso)&&!delEje(eje,t.fonte?.snippet||''))return false;
 }
 if(f.detalle&&(t.tema||f.eje||t.q||t.fonte)&&!menciona(f,texto))return false;
 if(!f.eje)return true;
 const eje=categoriaConcepto(texto);
 return delEje(f.eje,texto)||!!f.detalle&&!eje;
}

// En un encabezado amplio, buscar un punto de la consigna que aún no
// figure en esa rama. No inferir un error por la ausencia de un rótulo.
const pasos={
 diagnostico:[
  ['muestra',/\b(?:muestras?|amostras?)\b/,'¿Qué muestra elegirías para el diagnóstico?'],
  ['método',/\b(?:metodos?|pruebas?|test|pcr|elisa|diagnostico directo)\b/,'¿Qué método de diagnóstico elegirías?'],
  ['momento',/\b(?:dias?|cu[aá]ndo|fase|momento|ventana|semanas?)\b/,'¿Cuándo conviene hacer la prueba?'],
  ['interpretación',/\b(?:interpret\w*|positivo|reactiv\w*|igg|igm|serologia|avidez)\b/,'¿Cómo interpretarías el resultado de la prueba?']
 ],
 transmision:[
  ['vía de transmisión',/\b(?:vias?|transmi\w*|contagio)\b/,'¿Cuál es la vía de transmisión?'],
  ['vector',/\b(?:vector\w*|triatomin\w*|vinchuca)\b/,'¿Qué papel cumple el vector en la transmisión?']
 ],
 ciclo:[
  ['hospedador',/\b(?:hospeda\w*|huesped\w*|hospedeir\w*)\b/,'¿Qué hospedador interviene en esta etapa del ciclo?'],
  ['forma infectante',/\b(?:infectante|infectiva)\b/,'¿Cuál es la forma infectante del ciclo?'],
  ['etapas',/\b(?:muda\w*|etapas?|estadios?)\b/,'¿En qué orden ocurren las etapas del ciclo?']
 ],
 genoma:[
  ['material genético',/\b(?:genoma|adn|arn|material genetico)\b/,'¿Qué tipo de material genético tiene?'],
  ['proteínas',/\b(?:proteinas?|productos|genes?)\b/,'¿Qué función cumple uno de los productos del genoma?']
 ]
};
export function proximoPunto(foco,inciso,escrito,vistos=[]){
 if(foco.detalle||!pasos[foco.eje])return;
 const s=clave(inciso),ya=clave(escrito);
 const opciones=pasos[foco.eje].filter(([,re])=>re.test(s));
 const pendiente=opciones.find(([nombre,re])=>!vistos.includes(nombre)&&!re.test(ya)&&!incluye(ya,clave(nombre)));
 const [nombre,,pregunta]=pendiente||opciones[0]||[];
 if(nombre)return {nombre,pregunta,pendiente:!!pendiente};
}

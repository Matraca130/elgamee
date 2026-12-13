import {normalizar,nombreTema,temaSolicitado} from './mapa-preguntas-indice.js';
import {categoriaConcepto} from './mapa-estructura-temas.js';
import {delEje} from './mapa-tutor-foco.js?v=pdf-voz-1';

// En «Responder», mencionar un concepto no equivale a pedir otra pregunta.
// Una idea escrita en el mapa se puede orientar sin este prefijo.
export function pedidoOrientacion(texto){
 const s=normalizar(texto||'').replace(/^(?:(?:ahora|agora|bueno|bien|por favor|entonces) )+/,'');
 if(!s||/\b(?:mi respuesta|minha resposta|esta bien|esta correcto|esta certo|corregime|me corrige|dame una pista)\b/.test(s))return false;
 return /^(?:(?:quiero|quero|vamos a|podemos|podes|me gustaria|gostaria de) )?(?:repasar|repasemos|revisar|revisemos|estudiar|estudar|practicar|practiquemos|treinar|preguntame|pergunte|empezar por|empecemos por|comencemos por|comecar por|pasemos a|seguir con|sigamos con|continuar con|continuar com|cambiemos|cambiar de|cambiar a|mudar de|vamos falar de|hablemos de)\b/.test(s)||
  /^(?:(?:nuevo|otro|proximo|siguiente|novo|outro) (?:tema|punto|asunto|assunto|caso|escenario|cenario)|(?:tema|escenario|cenario|caso clinico) (?:nuevo|siguiente|novo)|(?:te |les )?(?:planteo|propongo|traigo|tengo|imagino|presento|proponho|trouxe|tenho) (?:un|um|otro|outro|este|el siguiente) (?:caso|escenario|cenario)|supongamos que|imagina que|pensemos en|lo primero que (?:me acuerdo|recuerdo|se me ocurre)|la primera cosa (?:de la )?que (?:me acuerdo|recuerdo)|o primeiro que (?:eu )?(?:lembro|me vem)|a primeira coisa (?:de )?que (?:eu )?(?:me )?lembro)\b/.test(s)||
  /^(?:tema|escenario|cenario|caso(?: clinico)?|idea|ideia)\s*:/iu.test(String(texto).normalize('NFD').replace(/\p{M}/gu,'').trim());
}

// Equivalencias útiles al pasar del dictado o del título de una rama a las
// palabras de una consigna. Los números se conservan para distinguir casos.
const variantes=[
 [/\b(?:recem nascid[oa]s?|recien nacid[oa]s?|rn|neonat[oa]s?|nascimento|nacimiento)\b/g,'neonato'],
 [/\b(?:gravid(?:a|ez)|gestantes?|gestacion|gestacao|embarazad[ao]s?)\b/g,'embarazo'],
 [/\b(?:sorologi\w*|serologic\w*)\b/g,'serologia'],
 [/\b(?:ig|imunoglobulina|inmunoglobulina) ([amge])\b/g,'ig$1'],
 [/\b(gp|cd|ns|p) (\d+)\b/g,'$1$2'],
 [/\b(?:hiv|vih)\b/g,'vih'],
 [/\b(?:hospedeiros?|hospederos?|huesped(?:es)?|hospedadores)\b/g,'hospedador'],
 [/\b(?:triatomin\w*|barbeiros?|vinchucas?|triatomas?)\b/g,'triatomino'],
 [/\b(?:anticorpos?|anticuerpos)\b/g,'anticuerpo'],
 [/\blisoss?om[ao]s?\b/g,'lisosoma'],
 [/\b(?:oocistos?|ooquistes)\b/g,'ooquiste'],
 [/\b(?:transmissao|contagio)\b/g,'transmision'],
 [/\b(?:prevencao|profilaxi[as])\b/g,'prevencion'],
 [/\b(?:vacin\w*|vacunacion)\b/g,'vacuna'],
 [/\b(?:manifestaco\w*|manifestacion\w*|sintom\w*|sinais|signos|clinic[oa]s?)\b/g,'clinica'],
 [/\b(?:patogenes\w*|fisiopatogen\w*|fisiopatologia)\b/g,'patogenia'],
 [/\b(?:morfo|morfologic\w*|estrutura\w*)\b/g,'morfologia'],
 [/\b(?:dx|diagnos\w*)\b/g,'diagnostico'],
 [/\b(?:replicacao|replicativ\w*)\b/g,'replicacion'],
 [/\b(?:genes|gene)\b/g,'gen'],
 [/\b(?:rna|dna)\b/g,x=>x==='rna'?'arn':'adn'],
 [/\b(?:positiv|negativ|agud|cronic|congenit|reativ|reactiv)[oa]s?\b/g,x=>x.replace(/as?$|os?$/,'o').replace('reativo','reactivo')],
 [/\b(?:amostras?|muestras)\b/g,'muestra'],
 [/\b(?:febre|diarreia|mae|filho|meses|dias|anos|menores|mayores)\b/g,x=>({febre:'fiebre',diarreia:'diarrea',mae:'madre',filho:'hijo',meses:'mes',dias:'dia',anos:'ano',menores:'menor',mayores:'mayor'})[x]]
];
function clave(texto){
 let s=normalizar(texto||'');
 for(const [re,palabra] of variantes)s=s.replace(re,palabra);
 return s;
}
const descartar=new Set([
 'del las los una uno unos para por que como cuando donde cual cuales con sin este esta estas estos eso ese esa sus muy mas son pero hay',
 'tengo tiene puede dos tres cuatro cinco cada otro otra mismo ahora pasar quiero sobre forma dato datos tema caso paciente persona ejemplo',
 'recuerdo primero cosa acuerdo escenario siguiente pregunta respuesta parcial explicar explica explicame describi indica menciona nombra',
 'bicho enfermedad infeccion ser das uma nao com pelo quero agora sao meu vou entre pessoa punto rama ramo idea nueva nuevo otro'
].join(' ').split(' '));
function palabras(s,ignorar){
 return new Set(s.split(' ').filter(k=>(k.length>=3||/^\d+$/.test(k))&&!descartar.has(k))
  .map(k=>k.length>4?k.replace(/([ao])s$/,'$1'):k).filter(k=>!ignorar?.has(k)));
}
// Una misma consigna puede figurar también en un simulacro. Sólo suman
// las referencias históricas, sin interpretar cada mención como otra mesa.
export function pesoParcial(q){
 if(!q?.parcial)return 0;
 const refs=q.refs||{};
 const citas=['p25','p24','anteriores','memoria','testimonios']
  .flatMap(k=>refs[k]?.split(', ')||[]).filter(Boolean);
 return 19+(refs.p25||refs.p24?3:0)+Math.min(4,2*Math.max(0,citas.length-1));
}

function delTema(tema){
 const nombre=tema&&nombreTema(temaSolicitado(tema));
 // El sufijo de una ficha puede ser justamente el concepto buscado
 // (p. ej., «taquizoíto» en la ficha de Toxoplasma gondii).
 return palabras(clave([nombre,tema&&!tema.includes('-')?tema:''].filter(Boolean).join(' ')));
}
// Una coincidencia con el nombre del tema, un verbo o una edad aislada
// no alcanza para que una propuesta desplace a una pregunta de parcial.
const genericas=new Set(('segun sirve funcion cumple papel rol entre relacion relaciona relacionas cambia '+
 'cambian cambiaria dia mes ano momento persona consulta virus parasito nombre respuesta seria pregunta '+
 'bien correcto importante importancia relacionarias puede podes podria podrias ejemplo explicar indica').split(' '));
export function comparteConcepto(texto,referencia,tema){
 const claves=palabras(clave(texto),delTema(tema));
 const base=palabras(clave(referencia));
 return [...claves].some(k=>!genericas.has(k)&&!/^(\d+|relacion\w*|explic\w*)$/.test(k)&&base.has(k));
}

function eje(texto){
 return categoriaConcepto(texto)||categoriaConcepto(clave(texto));
}

// Sólo elige entre pendientes. El camino desempata coincidencias, nunca
// arrastra al alumno al ramo anterior si pide otro punto explícitamente.
export function orientarParcial(texto,pendientes,{actual,tema,camino=[]}={}){
 if(!pendientes?.length)return null;
 const ignorar=delTema(tema);
 const entrada=clave(texto),claves=palabras(entrada,ignorar);
 // Una enumeración de genes apunta al conjunto, no al primer gen aislado.
 if(['gag','pol','env'].filter(x=>claves.has(x)).length>=2){
  for(const x of ['gag','pol','env'])claves.delete(x);
  claves.add('gen');claves.add('principal');
 }
 const caso=/\b(?:caso|escenario|cenario)\b/.test(entrada);
 const directo=eje(texto)||(caso?'clinica':'');
 const ramo=[...camino].reverse().map(eje).find(Boolean);
 const usarRamo=!entrada||/^(?:este|esta|ese|esa|este mismo) (?:rama|ramo|nodo|punto|tema)$/.test(entrada);
 const enfoque=directo||(usarRamo?ramo:'');
 if(!claves.size&&!enfoque)return null;
 const cantidades=new Map(),fichas=[];
 for(const q of pendientes){
  if(!q?.pregunta)continue;
  const tokens=palabras(clave(q.pregunta),ignorar);
  for(const k of tokens)cantidades.set(k,(cantidades.get(k)||0)+1);
  fichas.push({q,tokens});
 }
 let mejor=null,max=0;
 for(const {q,tokens} of fichas){
  let puntos=0,terminos=0;
  for(const k of claves){
   if(!tokens.has(k))continue;
   puntos+=2+Math.log2((fichas.length+1)/(cantidades.get(k)+1));
   if(!/^\d+$/.test(k))terminos++;
  }
  const situacion=(caso||enfoque==='clinica')&&/\b(?:caso|sospecha|paciente|presenta|consulta|refiere)\b/.test(normalizar(q.pregunta));
  const coincide=enfoque&&delEje(enfoque,q.pregunta);
  if(!terminos&&!coincide&&!situacion)continue;
  if(coincide)puntos+=2;
  if(situacion)puntos+=caso?4:3;
  if(ramo&&ramo!==enfoque&&delEje(ramo,q.pregunta))puntos+=0.4;
  // La fuente desempata coincidencias cercanas, nunca un pedido más preciso.
  if(q.parcial)puntos+=q.incompleta?-1:1;
  if(actual&&actual.id===q.id)puntos+=0.6;
  if(puntos>max){max=puntos;mejor=q}
 }
 return mejor;
}

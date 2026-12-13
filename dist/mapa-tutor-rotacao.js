import {normalizar} from './mapa-preguntas-indice.js';
import {perguntaDoNo} from './mapa-tutor-nos.js?v=percurso-1';
import {alternativasTutor} from './mapa-tutor-alternativas.js?v=percurso-1';

// El ID del parcial no identifica lo que hay que recordar. En un mismo
// concepto, «qué papel cumple» y «para qué sirve» piden el mismo dato.
// Los modelos del globo y los incisos del parcial pueden invertir el
// orden de sujeto y verbo. Reconocer primero la tarea y luego el tema.
const intenciones=[
 ['cambio inicial',/\b(?:(?:primer|primera) (?:cambio|alteracion|lesion|efecto|modificacion)|(?:alteracion|cambio|lesion|efecto|modificacion).{0,32}(?:primero|inicial)|que (?:ocurre|sucede|pasa) primero|que cambia primero)\b/],
 ['mecanismo de daño',/\b(?:que mecanismo.{0,32}(?:lesion|dano)|como (?:se )?(?:explica\w*|produce\w*|causa\w*|provoca\w*|genera\w*).{0,32}(?:lesion|dano))\b/],
 ['inicio del ciclo',/\b(?:primera etapa|primer (?:paso|estadio)|(?:como|con que|que etapa).{0,12}(?:inicia|comienza|empieza).{0,18}(?:ciclo|secuencia))\b/],
 ['cambio de etapa',/\b(?:que cambia|que cambio|que diferencia).{0,40}etapa\w*\b/],
 ['detección',/\b(?:que (?:se )?(?:detect\w*|busca\w*|identifica\w*|mide)|cual es el blanco)\b/],
 ['reconocimiento',/\b(?:que (?:rasgo|detalle).{0,30}(?:reconoc\w*|disting\w*|identific\w*)|como (?:reconocer\w*|identificarias|distinguirias))\b/],
 ['estructuras',/\b(?:que estructuras?|rotula\w*|que (?:parte|elemento).{0,20}(?:dibujo|esquema))\b/],
 ['puerta de entrada',/\b(?:puerta de entrada|via de entrada|como (?:llega|ingresa|entra) al hospedador)\b/],
 ['manifestación',/\b(?:que signo o sintoma|que manifestacion|que hallazgo|que signo ayuda\w*)\b/],
 ['comparación',/\b(?:diferenc\w*|disting\w*|compar\w*|confund\w*)\b/],
 ['etapa anterior',/\b(?:preced\w*|antes de|etapa anterior|paso anterior)\b/],
 ['etapa siguiente',/\b(?:sigue|siguiente|despues de|proxima etapa|continua el ciclo)\b/],
 ['limitación',/\b(?:limitacion\w*|fals[oa]s?|enganos\w*|descartar)\b/],
 ['interpretación',/\b(?:interpret\w*|sugiere|indicaria|resultado|positiv\w*|reactiv\w*)\b/],
 ['momento',/\b(?:cuando|en que (?:momento|fase|etapa|dia|periodo|semana)|a que edad|ventana)\b/],
 ['sitio',/\b(?:donde|en que (?:lugar|parte|sitio|celula|tejido|organo)|ubicacion|localizacion)\b/],
 ['muestra',/\b(?:muestra|muestras|material para el diagnostico)\b/],
 ['método',/\b(?:que|cual) (?:metodo|prueba|tecnica|estudio|test)|\bcomo (?:se )?(?:confirm|diagnostic|establece el diagnostico)/],
 ['consecuencia',/\b(?:consecuencia\w*|que (?:sucederia|pasaria|ocurriria|efecto)|si falt\w*)\b/],
 ['desencadenante',/\b(?:desencadena\w*|que provoca|que inicia|que induce)\b/],
 ['función',/\b(?:funcion\w*|papel|rol|para que|sirve\w*|importancia|important\w*|finalidad|proposito|particip\w*|contribuy\w*|ayud\w*|intervien\w*|que (?:hace|hacen))\b/],
 ['definición',/\b(?:que (?:es|son|significa)|defini\w*|como explicarias)\b/],
 ['ejemplo',/\bejemplos?\b/],
 ['vía de transmisión',/\b(?:via de transmision|como se (?:transmit\w*|contagia\w*))\b/],
 ['productos',/\b(?:codifica\w*|que productos?)\b/],
 ['tamaño',/\b(?:tamano|cuanto mide\w*)\b/],
 ['forma',/\bque forma\b/]
];
export function objetivo(s){
 const texto=normalizar(s);
 return intenciones.find(([,re])=>re.test(texto))?.[0];
}
const palabras=s=>new Set(normalizar(s).split(' ').filter(x=>x.length>3&&!/^(?:cual|cuales|como|para|tiene|cumple|sobre|este|esta|cada|segun|tendria|puede|podria|podrias|harias)$/.test(x)));

// Sólo comparar intenciones dentro del mismo foco. No confundir un cambio
// de concepto con una repetición, ni equiparar dos edades del calendario.
export function repetida(pergunta,historico=[],estricto=true){
 if(!historico.length)return false;
 const tarea=objetivo(pergunta),a=palabras(pergunta);
 return historico.some(h=>{
  if(normalizar(h.pergunta)===normalizar(pergunta))return true;
  if(!estricto)return false;
  const previa=objetivo(h.pergunta)||h.objetivo;
  if(tarea&&previa)return tarea===previa;
  const b=palabras(h.pergunta);
  return a.size>1&&[...a].filter(k=>b.has(k)).length>=.8*Math.max(a.size,b.size);
 });
}

export function siguienteTurno(t){
 const pergunta=t.perguntaVisivel||t.pergunta;
 const historico=[...(t.historico||[])];
 if(!t.manual&&pergunta){
  historico.push({pergunta:pergunta.slice(0,180),objetivo:t.objetivo||t.paso?.nombre||objetivo(pergunta)||''});
 }
 const intento=t.falas.findLast(f=>f.de==='Vos')?.texto;
 const ultimaTentativa=(t.acao==='resposta'&&intento||t.ultimaTentativa||'').slice(0,350);
 return {historico:historico.slice(-16),ultimaTentativa,base:t.base,
  vistos:[...new Set([...(t.vistos||[]),t.paso?.nombre,t.objetivo].filter(Boolean))].slice(-16)};
}

export function preguntaBancoNueva(params,candidato){
 const {historico,no,tema,vez}=params;
 const s=perguntaDoNo({...candidato,no,tema,vez,titulo:no.title,pergunta:candidato.q.pregunta});
 return !repetida(s,historico);
}

export function pediuReformular(s){
 return /^(?:(?:por favor|podes|puedes|pode|me|voce) )*(?:(?:reformul(?:a|ame|ar|e)|replantea|reescrev[ae]|reescribi)(?: (?:la |a |esta |essa |esa )?(?:pregunta|pergunta|questao|consigna|isso|eso))?|(?:faz|faca|hace|haceme|pregunta|preguntame|pergunte|pergunta)(?: (?:a|la|essa|esta|la misma|a mesma) (?:pregunta|pergunta))? (?:de otra (?:forma|manera)|de outra forma|de outro jeito|com outras palavras|con otras palabras|diferente))(?: por favor)?$/.test(normalizar(s));
}
export function reformulacionValida(t,s){
 const anterior=t.perguntaVisivel;
 if([anterior,t.base?.texto,...(t.reformuladas||[])].some(v=>v&&normalizar(v)===normalizar(s)))return false;
 const a=objetivo(anterior),b=objetivo(s);
 return !a||!b||a===b;
}

// Si se agotaron las consignas compatibles, el siguiente ángulo es del
// mapa. Nunca atribuir esa pregunta o su solución a un parcial distinto.
export function variarPergunta(p,no,t,yaVista=()=>false){
 const base=perguntaDoNo(t);
 if(!t.historico?.length&&!yaVista(base))return base;
 if(t.vacunas){
  if(!yaVista(base)&&!repetida(base,t.historico,false))return base;
  t.esgotado=true;
  return 'Ya vimos estas preguntas. Elegí otra vacuna o tocá «Repasar».';
 }
 if(t.q&&!yaVista(base))return base;
 const otra=alternativasTutor(p,no,t).find(a=>!t.vistos?.includes(a.objetivo)&&!yaVista(a.pergunta)&&!repetida(a.pergunta,t.historico));
 if(otra){
  t.objetivo=otra.objetivo;
  return otra.pergunta;
 }
 t.esgotado=true;
 return 'Ya vimos estos puntos. Elegí otro nodo o tocá «Repasar».';
}

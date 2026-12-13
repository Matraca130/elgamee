import {normalizar} from './mapa-preguntas-indice.js';
import {perguntaDoNo} from './mapa-tutor-nos.js?v=rotacao-1';
import {alternativasTutor} from './mapa-tutor-alternativas.js?v=rotacao-1';

// El ID del parcial no identifica lo que hay que recordar. En un mismo
// concepto, «qué papel cumple» y «para qué sirve» piden el mismo dato.
const intenciones=[
 ['comparación',/\b(?:diferenc\w*|disting\w*|compar\w*|confund\w*)\b/],
 ['etapa anterior',/\b(?:preced\w*|antes de|etapa anterior|paso anterior)\b/],
 ['etapa siguiente',/\b(?:sigue|siguiente|despues de|proxima etapa|continua el ciclo)\b/],
 ['limitación',/\b(?:limitacion\w*|fals[oa]s?|enganos\w*|descartar)\b/],
 ['interpretación',/\b(?:interpret\w*|sugiere|indicaria|resultado|positiv\w*|reactiv\w*)\b/],
 ['momento',/\b(?:cuando|en que (?:momento|fase|etapa|dia|periodo|semana)|a que edad|ventana)\b/],
 ['sitio',/\b(?:donde|en que (?:lugar|parte|sitio|celula|tejido|organo)|ubicacion|localizacion)\b/],
 ['muestra',/\b(?:muestra|muestras|material para el diagnostico)\b/],
 ['método',/\b(?:que|cual) (?:metodo|prueba|tecnica|estudio|test)|\bcomo (?:se )?(?:confirm|diagnostic|establece el diagnostico)/],
 ['detección',/\b(?:que (?:se )?(?:detect\w*|busca\w*|identifica\w*|mide)|cual es el blanco)\b/],
 ['consecuencia',/\b(?:consecuencia\w*|que (?:sucederia|pasaria|ocurriria|efecto)|si falt\w*)\b/],
 ['desencadenante',/\b(?:desencadena\w*|que provoca|que inicia|que induce)\b/],
 ['función',/\b(?:funcion\w*|papel|rol|para que|sirve\w*|importancia|important\w*|finalidad|proposito|particip\w*|contribuy\w*|ayud\w*|intervien\w*|que (?:hace|hacen))\b/],
 ['definición',/\b(?:que (?:es|son|significa)|defini\w*|como explicarias)\b/],
 ['ejemplo',/\bejemplos?\b/],
 ['vía de transmisión',/\b(?:via de transmision|como se (?:transmit\w*|contagia\w*))\b/],
 ['productos',/\b(?:codifica\w*|que productos?)\b/],
 ['tamaño',/\b(?:tamano|cuanto mide\w*)\b/],
 ['forma',/\bque forma\b/],
 ['estructuras',/\b(?:que estructuras?|rotula\w*)\b/]
];
const objetivo=s=>intenciones.find(([,re])=>re.test(normalizar(s)))?.[0];
const palabras=s=>new Set(normalizar(s).split(' ').filter(x=>x.length>3&&!/^(?:cual|cuales|como|para|tiene|cumple|sobre|este|esta|cada|segun|tendria|puede|podria|podrias|harias)$/.test(x)));

// Sólo comparar intenciones dentro del mismo foco. No confundir un cambio
// de concepto con una repetición, ni equiparar dos edades del calendario.
export function repetida(pergunta,historico=[],estricto=true){
 if(!historico.length)return false;
 const tarea=objetivo(pergunta),a=palabras(pergunta);
 return historico.some(h=>{
  if(normalizar(h.pergunta)===normalizar(pergunta))return true;
  if(!estricto)return false;
  const previa=objetivo(h.pergunta);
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
 return !repetida(s,historico,!!(candidato.foco?.eje||candidato.foco?.detalle));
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
export function variarPergunta(p,no,t){
 const base=perguntaDoNo(t);
 if(!t.historico?.length)return base;
 if(t.vacunas){
  if(!repetida(base,t.historico,false))return base;
  t.esgotado=true;
  return 'Ya vimos estas preguntas. Elegí otra vacuna o tocá «Repasar».';
 }
 if(t.q)return base;
 const otra=alternativasTutor(p,no,t).find(a=>!t.vistos?.includes(a.objetivo)&&!repetida(a.pergunta,t.historico));
 if(otra){
  t.objetivo=otra.objetivo;
  return otra.pergunta;
 }
 t.esgotado=true;
 return 'Ya vimos estos puntos. Elegí otro nodo o tocá «Repasar».';
}

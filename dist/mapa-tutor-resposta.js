// A intenção vem da fala do aluno. A pergunta, os nomes dos nós e o PDF
// são referências e nunca acionam o pedido de uma solução por conta própria.
import {normalizar} from './mapa-preguntas-indice.js';

// Uma tentativa em forma de pergunta ("é X, está certo?") ainda é uma
// tentativa. Pedir só uma pista tem precedência sobre "não lembro".
export function intencaoTutor(texto){
 const s=normalizar(texto);
 const evitarPista=/\b(?:sin|sem|no quiero|nao quero) (?:una |uma |la |a )?(?:pista|dica)\b/.test(s);
 const soPista=/\b(?:pista|dica|ayudita)\b/.test(s)&&(/^(?:otra |outra )?(?:pista|dica|ayudita)\b/.test(s)||
  /\b(?:quiero|quero|solo|apenas|somente|so|dame|me da|das|pedir|uma|una)\b/.test(s));
 const semResposta=/\b(?:sem|sin|no me des|nao me de|no me digas|nao me diga|no quiero|nao quero) (?:darme |dar |decirme |dizer )?(?:la |a )?(?:respuesta|resposta|solucion|solucao|gabarito)\b/.test(s);
 if(!evitarPista&&(soPista||semResposta))return 'pista';
 if(querExplicacao(texto))return 'explicar';
 if(/\b(?:esta bien|ta certo|esta certo|ta correto|esta correto|es correcto|acertei|acerte|me corregis|corrigeme|corregime|me corrige|corrija|me equivoque|errei|mi respuesta|minha resposta)\b/.test(s))return 'resposta';
 if(/[¿?]/.test(texto)||/^(?:por que|porque sera|como (?:se|funciona|ocurre|acontece|es|e)|cual(?:es)?|qual|quais|cuando|quando|onde|donde|que (?:es|hace|significa|son)|o que|explica(?:me)?|decime|dime|diz me)\b/.test(s))return 'explicar';
 return 'resposta';
}

// Detectar una copia aun con una confirmación o una muletilla. Conservar
// negaciones, cantidades y el orden cuando invertirlo cambia el significado.
function contenido(s){
 return normalizar(s||'')
  .replace(/^(?:(?:muy bien|bien|si|claro|exactamente|exact[oa]|correct[oa]|perfect[oa]|asi es|tal cual|es correcto|es cierto que|como (?:vos )?(?:dijiste|decis|mencionaste)|(?:vos )?(?:dijiste|mencionaste|decis) que|yo diria que|creo que|pienso que|me parece que|mi respuesta es|yo|acho que|eu)\b *)+/,'')
  .replace(/\b(?:es correcto|esta bien|verdad|cierto|no es asi)$/,'')
  .replace(/\b(?:el|la|las|los|un|una|es|son|que|se|de|del|a|al|en|y|e)\b/g,' ')
  .replace(/\s+/g,' ').trim();
}
export function esEco(texto,intento){
 if(!texto||!intento)return false;
 const a=contenido(intento),b=contenido(texto);
 if(!a||!b)return normalizar(texto)===normalizar(intento);
 if(a===b)return true;
 if(/\b(?:no|nunca|sin|antes|despues|menos|mas|solo|nao)\b/.test(a+' '+b))return false;
 const palabras=a.split(' '),respuesta=b.split(' ');
 return palabras.length>=3&&palabras.length===respuesta.length&&
  palabras.sort().join(' ')===respuesta.sort().join(' ');
}
export function preguntaEco(s,intento){
 if(!intento||!s)return false;
 // «¿Por qué ...?» sí pide un razonamiento nuevo.
 if(esEco(s,intento))return true;
 if(/^(?:por que|para que|cuando|donde|cual|que pasaria|que cambiaria)\b/.test(normalizar(s)))return false;
 return esEco(s.replace(/^¿(?:[Cc]ómo )?(?:pod[eé]s |podr[ií]as )?(?:explicar(?:me|ías)?|repetir|describir|recordar|decir(?:me)?)\s+(?:que\s+)?/iu,''),intento);
}

// A primeira linha é a única fala. O complemento facultativo contém só
// rótulos. Nunca mostrar o formato de transporte, nem em um delta parcial.
export function rutaValida(s){
 if(typeof s!=='string'||s.length>260||!s.includes('›'))return false;
 const partes=s.split('›').map(v=>v.trim());
 return partes.length<=5&&partes.every(v=>v.length<=80&&/[\p{L}\d]/u.test(v)&&
  !/[<>¿?{}[\]\p{Cc}\p{Cf}]|^(?:[$#]\d|(?:NODOS|REPASO)\s*[:=])/iu.test(v));
}
export function separarRetorno(texto,acao,final=false){
 const s=String(texto??'').trim();
 const marca=s.search(/(?:^|\s)NODOS\s*[:=]/i);
 const lineas=(marca<0?s:s.slice(0,marca)).split(/\r?\n/);
 // En streaming la siguiente línea podría ser un marcador aún incompleto.
 // Al cerrar, conservar la explicación en prosa que sigue a la confirmación.
 const agrupada=lineas.some(s=>/^\s*(?:[-*•–]|\d{1,3}[.)])\s+|→|⇒|⟶|->/u.test(s));
 let corpo=lineas[0].trim();
 if(final&&['resposta','explicar'].includes(acao)){
  for(const linea of lineas.slice(1)){
   if(/^\s*(?:[{\[<\x60]|[A-Z_ÁÉÍÓÚÑ]+\s*=|NODOS\b|REPASO\b|EVALUACI[OÓ]N\b)/u.test(linea))break;
   if(linea.trim())corpo+=agrupada?'\n'+linea.trimEnd():' '+linea.trim();
  }
 }
 if(agrupada)corpo=corpo.replace(/ +> +/gu,' › ');
 const fala=acao==='inicio'?corpo.replace(/\?.*$/u,'?'):corpo;
 // Una ruta puede ocupar varias líneas. Un corte a mitad de un nombre
 // no debe transformarse en un paso válido en la vista previa.
 const esProceso=final&&['resposta','explicar'].includes(acao)&&/(?:→|⇒|⟶|->|^\s*\d{1,3}[.)]\s)/mu.test(fala);
 const resultado={fala:esProceso?fala:fala.slice(0,1200),titulos:[]};
 if(!fala||!['resposta','explicar'].includes(acao)||marca<0||s.length>3000)return resultado;
 const metadados=s.slice(marca).trim().match(/^NODOS\s*[:=]\s*(\[[\s\S]*\])$/i);
 if(!metadados)return resultado;
 try{
  const datos=JSON.parse(metadados[1]);
  if(!Array.isArray(datos)||datos.length>11||datos.some(t=>typeof t!=='string'))return resultado;
  const lista=datos.map(t=>t.replace(/ +> +/gu,' › '));
  const rutas=lista.filter(t=>t.includes('›')),planos=lista.filter(t=>!t.includes('›'));
  if(planos.length>3||planos.some(t=>t.length>80||/[\r\n<>]/.test(t)))return resultado;
  if(rutas.length){
   if(rutas.length>10||!rutas.every(rutaValida))return resultado;
   resultado.rutas=rutas;
  }
  resultado.titulos=planos;
 }catch{} // Se a lista chegou truncada, a resposta continua legível.
 return resultado;
}

export function querExplicacao(texto){
 const s=normalizar(texto??'');
 if(!s)return false;
 if(/\b(?:sem|sin) (?:(?:dar|darme|decirme|dizer|mostrar|revelar) )?(?:a |la |o |el )?(?:resposta|respuesta|solucao|solucion|gabarito)\b/.test(s)||
    /\b(?:so|apenas|solo|solamente|somente) (?:(?:me da|dame) )?(?:uma |una )?(?:pista|dica|ayudita)\b/.test(s)||
    /\b(?:n|nao|no) (?:me )?(?:mostre|mostra|muestres|digas|diga|de|des|revele|reveles|quero|quiero|explique|expliques)\b/.test(s))return false;
 if(/\b(?:nao|n|naum) (?:me )?(?:sei|lembro|recordo|entendi|entendo|faco ideia|consigo lembrar|consigo recordar)\b/.test(s))return true;
 // "No se transmite" é uma afirmação, "no sé" é um pedido de ajuda.
 if(/\bno (?:(?:me |lo )?(?:acuerdo|recuerdo|entiendo|entendi)|tengo idea|lo se|se(?:$| (?:que|cual|cuales|como|si|por|donde|cuando|nada|responder|contestar|decirlo|explicarlo|la respuesta)))\b/.test(s))return true;
 if(/\b(?:esqueci|me olvide|se me olvido|ni idea|deu branco|deu um branco|me perdi|como assim|nao consegui responder)\b/.test(s))return true;
 if(/\b(?:qual seria|quais seriam|cual seria|cuales serian|qual era|cual era|qual a resposta|cual la respuesta|qual e a resposta|cual es la respuesta)\b/.test(s))return true;
 if(/\b(?:me explica|me explique|me (?:lo )?explicas|explicame|explicamelo|explica me|me ajuda|me ajude|me ayudas|ayudame|preciso de ajuda|necesito ayuda|pode explicar|podes explicar|puedes explicar|poderia explicar|podrias explicar)\b/.test(s))return true;
 if(/^(?:por favor )?(?:me )?da (?:a |la )?(?:resposta|respuesta|solucao|solucion|gabarito)\b/.test(s))return true;
 if(/\b(?:mostrar?|mostre|revelar?|revele|me da|dar|dame|me de|diga|dime|decime|decir|dizer|mostrame|muestrame|ver|saber|quero|quiero|diz|desvendar) (?:me )?(?:a |la |o |el |uma |una )?(?:resposta|respuesta|solucao|solucion|gabarito|explicacao|explicacion)\b/.test(s))return true;
 return /^(?:ajuda|ayuda|ns|n sei|resposta|respuesta|gabarito|qual e|cual es|explique|explica|explicar|como seria)(?: por favor| pfv| pf| porfa)?$/.test(s);
}

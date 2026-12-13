import {pedidoNodos} from './mapa-chat-ramas.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';

// Solo se interpreta la orden completa escrita o dictada por el alumno.
// Los títulos literales, los pedidos compuestos y los destinos explícitos
// siguen el camino de edición habitual.
export function pideNodosRespuesta(texto){
 if(typeof texto!=='string'||/["“”«»'‘’\n]/u.test(texto))return false;
 const alta=pedidoNodos(texto);
 if(alta?.anterior||alta?.sinTitulos&&!alta.cantidad)return true;
 const s=normalizar(texto)
  .replace(/^(?:(?:ahora|agora|por favor|porfa|para|pra|me|(?:quiero|quisiera|quero)(?: que)?|voce|pode|poderia|podes|puedes|podrias) )+/,'')
  .replace(/ (?:por favor|porfa|pfv)$/,'');
 const orden=s.match(/^(?:agreg(?:ar?|ues?)|adicion(?:ar?|es?)|anad(?:e|ir?|as)|sum(?:ar?|es)|cre(?:ar?|es?)|cri(?:ar?|e)|arm(?:ar?|es)|haz|hace|pon(?:e|er)?|colocar?|guardar?|pasar?|convert(?:i|ir)|convierte|transform(?:ar?|e))((?:me)?(?:lo|la|los|las)?) (.+)$/);
 if(!orden)return false;
 const destino=/(?:^| )(?:al mapa|en el mapa|a mi mapa|en mi mapa|no mapa|ao mapa|neste nodo|en este nodo|en esta rama|a esta rama|en nodos|como nodos|em nos|como nos|en ramas|como ramas)$/;
 const objeto=orden[2].replace(destino,'').replace(/^(?:al mapa|en el mapa|no mapa|ao mapa) /,'');
 if(!objeto)return /(?:lo|la|los|las)$/.test(orden[1]);
 const nodos=objeto.match(/^(?:(?:el|la|los|las|esos|estos|un|una|o|a|os|as|um|uma) )?(?:nodos?|nos|ram[ao]s?|conceptos?|conceitos?|palabras clave|palavras chave)(?: (?:correspondientes?|correspondentes?|referentes?|relacionados?|sugeridos?))?(?: (.*))?$/);
 if(nodos&&!nodos[1])return /\b(?:los|las|estos|esos|os|as|correspondientes?|correspondentes?|sugeridos?)\b/.test(objeto);
 const referencia=nodos?nodos[1].replace(/^(?:a partir de|a partir da|en base a|con base en|com base na|basados en|de|da|do|a|con|com|sobre) /,''):objeto;
 return /^(?:(?:la|tu|esa|esta|mi|su|a|sua|essa|dessa|desta|minha) )?(?:ultima |anterior )?(?:respuesta|resposta|explicacion|explicacao|correccion|correcao)(?: anterior| previa| que me (?:diste|acabas de dar|deu))?(?: (?:a|de|da|para) (?:la |mi |minha |a )?(?:ultima )?(?:pregunta|pergunta))?$/.test(referencia)||
  /^(?:eso|esto|eso mismo|isso|isto|lo que (?:me )?(?:respondiste|dijiste|explicaste|contestaste|acabas de responder)|o que (?:voce )?(?:me )?(?:respondeu|explicou))$/.test(referencia);
}

// Solo separar enumeraciones sencillas. Sin una lista clara se conserva la
// frase completa, con sus negaciones, condiciones y unidades.
export function listaDeRespuesta(texto){
 if(!texto||/[¿?{}<>\n]/u.test(texto))return [];
 const frase=texto.trim().replace(/[.!]+$/u,'');
 if(/[.!;]|\b(?:no|ni|sin|excepto|pero|salvo|entre|hasta|desde|si|cuando|aunque|puede|podría)\b/iu.test(frase))return [];
 const lista=frase.replace(/^.*?(?:\b(?:son|incluyen?|comprenden?|contienen?|protegen? contra|previenen?|consisten? en|se componen? de)\b\s*:?|:)\s+/iu,'');
 if(!lista.includes(',')&&!/ (?:y|e) /iu.test(lista))return [];
 const partes=lista.split(/,\s+(?:(?:y|e) )?| (?:y|e) /iu);
 if(partes.length<2||partes.length>10||partes.length===2&&!/ (?:y|e) /iu.test(lista))return [];
 if(lista===frase&&partes.length===2&&partes.some(x=>x.replace(/^(?:el|la|los|las) /iu,'').includes(' ')))return [];
 if(!partes.every(x=>/^[\p{L}\d][\p{L}\p{M}\d /()+−-]{0,54}$/u.test(x)&&x.split(' ').length<=5&&
    !/\b(?:es|son|se|tiene|que|para|por|del|al|debe|en|con|dosis|meses|años|días|horas)\b/iu.test(x)&&!/^\d/.test(x)))return [];
 return partes.map(x=>x.trim().replace(/^(?:el|la|los|las) /iu,''));
}

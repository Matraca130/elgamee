// A intenção vem da fala do aluno. A pergunta, os nomes dos nós e o PDF
// são referências e nunca acionam o pedido de uma solução por conta própria.
import {normalizar} from './mapa-preguntas-indice.js';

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

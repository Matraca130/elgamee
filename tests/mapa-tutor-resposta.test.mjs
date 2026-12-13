import test from 'node:test';
import assert from 'node:assert/strict';
import {querExplicacao} from '../dist/mapa-tutor-resposta.js';

test('reconhece o pedido de explicação com abreviações, acentos e alternância entre ES e PT',()=>{
 for(const s of ['qual seria n lembro','qual seria? ñ lembro','não sei','n sei','não me lembro','esqueci',
  'me explica','pode explicar?','me dá a resposta','Mostrar resposta','Ver gabarito','Me ajuda, por favor',
  'no me acuerdo','no sé','no lo sé','no recuerdo','No sé cuál sería','¿cuál sería?','dame la respuesta',
  'decime la respuesta','mostrame la respuesta','¿me lo explicás?','explicame','ni idea','ayúdame']){
  assert.equal(querExplicacao(s),true,s);
 }
});
test('não solicita uma explicação direta para afirmações ou pedidos apenas de pista',()=>{
 for(const s of ['','Ayudar a la entrada','estes são os nomes','No se transmite','no se observa el anillo',
  'A importância da resposta','No quiero la respuesta','Não sei, só uma pista','No me des la respuesta',
  'Não me diga o gabarito','não sei, só me dá uma dica','No sé, sin darme la respuesta',
  'uma dica, sem a resposta','um círculo','precisa de ajuda externa']){
  assert.equal(querExplicacao(s),false,s);
 }
});

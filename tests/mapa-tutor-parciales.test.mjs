import test from 'node:test';
import assert from 'node:assert/strict';
import {registroParciales,textoParcial,pedidoParciales} from '../dist/mapa-tutor-parciales.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
const local=()=>{const m=new Map();return {setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)}};
const banco=(...ids)=>({tema:'tema',preguntas:ids.map(id=>({id}))});

test('al posponer vuelve después de las demás y el progreso es independiente por mapa y tema',()=>{
 const l=local(),r=registroParciales(l),b=banco('a','b','c');
 const ronda=r.abrir('p',b);
 assert.equal(ronda.aplazar('a'),true);
 assert.equal(ronda.estado().hechas,0);
 assert.equal(ronda.contestar('a'),false);
 assert.equal(ronda.contestar('b'),true);
 assert.equal(ronda.contestar('b'),false);
 ronda.pausar();
 assert.equal(ronda.contestar('c'),false);
 assert.equal(r.leer('p','tema').activo,false);
 const otra=registroParciales(l);
 assert.equal(otra.abrir('p2',b).estado().hechas,0);
 assert.equal(otra.abrir('p',{...b,tema:'otro'}).estado().hechas,0);
 const vuelta=otra.abrir('p',b);
 assert.equal(vuelta.estado().actual.id,'c');
 assert.equal(vuelta.estado().siguiente.id,'a');
 assert.equal(vuelta.contestar('c'),true);
 assert.equal(vuelta.aplazar('a'),false);
 assert.equal(vuelta.estado().completo,false);
 assert.equal(vuelta.contestar('a'),true);
 assert.equal(vuelta.estado().completo,true);
 assert.equal(otra.abrir('p',banco('a','b','d')).estado().actual.id,'d');
 assert.equal(otra.abrir('p',b,true).estado().hechas,0);
});

test('sin banco no hay cierre falso y un error de escritura deja avanzar en memoria',()=>{
 const r=registroParciales({getItem(){throw Error()},setItem(){throw Error()}});
 assert.equal(r.abrir('p',banco()),null);
 const ronda=r.abrir('p',banco('a','b'));
 assert.equal(ronda.estado().guardado,false);
 ronda.contestar('a');
 assert.equal(r.abrir('p',banco('a','b')).estado().actual.id,'b');
});

test('la cola acepta las 309 consignas sin límite de memoria ni pérdida de incisos u opciones',async()=>{
 const preguntas=(await cargarPreguntas()).filter(q=>q.parcial);
 const r=registroParciales(local()).abrir('p',{tema:'prueba',preguntas});
 assert.ok(preguntas.length>=309);
 for(const q of preguntas){
  assert.equal(textoParcial(r.estado().actual),q.pregunta);
  assert.equal(r.estado().completo,false);
  r.contestar(q.id);
 }
 assert.equal(r.estado().completo,true);
 assert.equal(textoParcial({pregunta:'¿Cuál?',opciones:['Una','Otra']}),'¿Cuál?\nA) Una\nB) Otra');
});
test('reconoce pedidos explícitos de repaso y conserva dudas y respuestas',()=>{
 for(const s of ['Repasemos este bicho desde cero','Quiero repasar VIH desde cero','Empecemos de cero'])assert.equal(pedidoParciales(s),'reiniciar');
 for(const s of ['Preguntame todas las preguntas que ya cayeron','Tomame parciales','Retomar el repaso de parciales'])assert.equal(pedidoParciales(s),'retomar');
 assert.equal(pedidoParciales('Pausar el repaso'),'pausar');
 for(const s of ['¿Esa cayó en el parcial?','ARN parcialmente doble','Preguntame sobre morfología','¿Por qué empezar desde cero?'])assert.equal(pedidoParciales(s),'');
});

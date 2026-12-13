import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {pedidoTemas,temasSugeridos} from '../dist/mapa-tutor-temas.js';

test('pedidos de temas en ambos idiomas sin interceptar una respuesta, una pista o una orden de edición',()=>{
 for(const s of ['Sugerime temas','¿Me sugerís otros temas relacionados?','Sugerir temas de morfología',
  'Quiero que me sugieras temas para repasar','¿Qué tema me sugerís?','¿Qué más puedo relacionar?',
  'Sugiéreme ideas', 'Dame temas que cayeron','Quero sugestões de temas','Me sugere assuntos','Sugira tópicos',
  '¿Qué otros temas puedo estudiar?', 'Proponeme subtemas','¿Con qué más lo puedo relacionar?'])assert.equal(pedidoTemas(s),true,s);
 for(const s of ['No me sugieras temas','Não quero sugestões de temas','Agregá nodos de tu respuesta','Repasemos VIH desde cero',
  'Sugerime una pista','Dame una pista para este tema','Estos datos sugieren una infección','¿Qué relación tiene con este tema?',
  'La clínica sugiere otro diagnóstico','Relacioná anemia con morfología','La anemia se debe a la pérdida de sangre'])assert.equal(pedidoTemas(s),false,s);
});

test('combina la rama clínica y la comparación de la captura sin repetir la pregunta visible',async()=>{
 const p=mapaLibre('Uncinarias'),anemia=makeNode(p,p.nodes[0],'Anemia ferropénica');
 const no=makeNode(p,anemia,'En morfología, Necator americanus tiene pares de dientes y el otro tiene el');
 const {tema,historicas:pendientes,practica}=await bancoTutor('uncinarias');
 const actual=pendientes[0],pedido='Sugerime temas';
 const opciones=temasSugeridos({p,no,tema,pendientes,practica,actual,pedido,visible:actual.pregunta});
 assert.match(opciones[0].texto,/dientes|láminas cortantes/i);
 assert.ok(!opciones[0].q.parcial);
 assert.ok(opciones.some(op=>op.q.parcial&&/anemia/i.test(op.texto)));
 assert.ok(opciones.every(op=>op.q.id!==actual.id));
 assert.equal(new Set(opciones.map(op=>op.eje)).size,opciones.length);
});

test('las prácticas afines no desplazan todas las pendientes del parcial al elegir una rama',async()=>{
 const p=mapaLibre('Toxoplasma gondii'),no=makeNode(p,p.nodes[0],'Hospedadores');
 const {tema,historicas:pendientes,practica}=await bancoTutor('toxoplasma-gondii-taquizoito');
 const actual=pendientes.find(q=>q.pregunta.startsWith('Diferenciá ooquiste'));
 const opciones=temasSugeridos({p,no,tema,pendientes,practica,actual,visible:actual.pregunta});
 assert.equal(opciones.filter(op=>op.q.parcial).length,2);
 assert.ok(opciones.some(op=>!op.q.parcial&&op.eje==='hospedadores'));
 assert.ok(opciones.every(op=>op.q.id!==actual.id));
 const libres=temasSugeridos({p,no,tema,pendientes:[],practica});
 assert.equal(libres.length,3);
 assert.ok(libres.every(op=>!op.q.parcial));
});

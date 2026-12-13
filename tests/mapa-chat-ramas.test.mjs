import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,find,makeNode,connect,readBook,setOlvido} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {aplicarRamas,proponerNota,proponerRamas,proponerTitulos} from '../dist/mapa-chat-ramas.js';

function ejemplo(){
 const p=page('Ascaris'),huevo=makeNode(p,rootOf(p),'Huevo'),fertil=makeNode(p,huevo,'Fértil');
 return {p,huevo,fertil};
}

test('Crear por dictado solo muestra una propuesta hasta su confirmación',()=>{
 const {p,huevo,fertil}=ejemplo();
 huevo.collapsed=fertil.collapsed=true;
 const antes=structuredClone(p);
 const nombres=['Corticado','Descorticado'];
 for(const frase of [
  'Creá dos ramas, Corticado y Descorticado.',
  'Crear ramas Corticado y Descorticado',
  '¿Podés agregar las ramas Corticado y Descorticado bajo Fértil?',
  'Quiero que crees debajo de Fertil las ramas Corticado y Descorticado',
  'Creá Corticado y Descorticado debajo de Fértil',
  'Crea dos ramas en Fértil, Corticado y Descorticado',
  'Agrega dos ramas en la rama Fértil llamadas Corticado y Descorticado',
  'Creá las dos ramas de Corticado y Descorticado debajo del tema Fértil',
  'Crie os ramos Corticado e Descorticado no Fértil',
  'Por favor, adiciona dois ramos Corticado e Descorticado em Fértil.'
 ]){
  const plan=proponerRamas(p,frase.includes('rtil')?huevo.id:fertil.id,frase);
  assert.equal(plan.type,'create',frase);
  assert.equal(plan.parentId,fertil.id,frase);
  assert.deepEqual(plan.titles,nombres);
  assert.match(plan.summary,/2 ramas en «Fértil»/);
  assert.equal(plan.items.length,2);
 }
 assert.deepEqual(p,antes);
 const plan=proponerRamas(p,huevo.id,'Crea las ramas Corticado y Descorticado en Fértil');
 const copia=structuredClone(p);
 const elegido=aplicarRamas(copia,plan);
 assert.equal(find(copia,elegido).title,'Corticado');
 assert.deepEqual(copia.nodes.filter(n=>n.parent===fertil.id).map(n=>n.title),nombres);
 assert.equal(find(copia,huevo.id).collapsed,false);
 assert.equal(find(copia,fertil.id).collapsed,false);
 assert.deepEqual(p,antes);
});

test('Los nombres compuestos, comillas y negaciones se conservan',()=>{
 const p=page('Huevo');
 for(const [pedido,titulos] of [
  ['Crea ramas Fértil y No fértil',['Fértil','No fértil']],
  ['Crea una rama llamada Genoma y proteínas',['Genoma y proteínas']],
  ['Crea una rama hija de Huevo llamada Fértil',['Fértil']],
  ['Crear la rama Morfología debajo de Huevo',['Morfología']],
  ['Creá X bajo Huevo',['X']],
  ['Agregá ramas «Genoma y proteínas», "Ciclo en humanos" y “A, B”',['Genoma y proteínas','Ciclo en humanos','A, B']],
  ['Adicione o ramo chamado Ciclo biológico',['Ciclo biológico']]
 ])assert.deepEqual(proponerRamas(p,null,pedido)?.titles,titulos,pedido);
});

test('No transforma preguntas, negaciones ni solicitudes de respuesta en cambios',()=>{
 const {p,huevo}=ejemplo();
 for(const texto of ['No borres la rama Fértil','¿Cómo creo ramas?','Crea un resumen en español','Borra mis mensajes','Creá ramas con eso','Explicame el ciclo','Creá algo']){
  assert.equal(proponerRamas(p,huevo.id,texto),null,texto);
 }
});

test('Una orden incompleta, ambigua o solapada no crea una propuesta aplicable',()=>{
 const {p,huevo,fertil}=ejemplo();
 const otro=makeNode(p,rootOf(p),'Adulto');
 makeNode(p,otro,'Fértil');
 const antes=structuredClone(p);
 for(const texto of ['Apagar ramas','Borrar la rama Ascaris','Borrar las ramas Huevo y Ausente',
  'Borrar ramas Huevo y Huevo','Eliminar la rama Fértil','Crea la rama A debajo de Fértil',
  'Creá X bajo Fértil','Crea ramas Fértil y Grande','Crea ramas A y a','Crear dos ramas A',
  'Crea ramas A y elimina rama Fértil','Crea ramas A bajo Desconocido','Crear rama «sin cierre']){
  const resultado=proponerRamas(p,huevo.id,texto);
  assert.ok(resultado?.error,texto);
  assert.throws(()=>aplicarRamas(p,resultado));
 }
 assert.deepEqual(proponerRamas(p,huevo.id,'Eliminar la rama Fértil bajo Huevo').ids,[fertil.id]);
 assert.deepEqual(proponerRamas(p,fertil.id,'Borrá esta rama').ids,[fertil.id]);
 assert.deepEqual(p,antes);
});

test('Al borrar se cuentan las subramas, notas, marcas, vínculos y etapas afectados. Memoria conserva sus apuntes',()=>{
 const {p,huevo,fertil}=ejemplo();
 const otro=makeNode(p,huevo,'No fértil');
 const detalle=makeNode(p,fertil,'Corticado','Nota',{forgot:true});
 setOlvido(p,detalle,true);
 p.memory.push({id:'memo',text:'Recordar',topic:detalle.id});
 connect(p,detalle.id,otro.id);
 agregarEtapas(p,huevo,[{id:fertil.id},{id:otro.id}]);
 const antes=structuredClone(p);
 for(const pedido of ['Borra la rama Fertil','Apague o ramo Fértil','Excluir o ramo Fértil','Apagar rama Fértil','Borra esta rama','Elimina Fértil']){
  const plan=proponerRamas(p,fertil.id,pedido);
  assert.equal(plan.type,'delete',pedido);
  assert.match(plan.summary,/2 ramas/);
  const cambios=plan.items.join(' ');
  for(const efecto of ['1 subrama','1 nota','1 bandera de Memoria','1 marca de Olvidos','1 conexión','1 etapa de ciclo','1 flecha de ciclo','1 apunte de Memoria sin enlace'])assert.ok(cambios.includes(efecto),efecto);
 }
 const copia=structuredClone(p);
 const id=aplicarRamas(copia,proponerRamas(p,huevo.id,'Borrar rama Fértil'));
 assert.equal(id,huevo.id);
 assert.ok(!find(copia,detalle.id)&&!find(copia,fertil.id)&&find(copia,otro.id));
 assert.equal(copia.memory[0].topic,null);
 assert.equal(copia.memory[0].text,'Recordar');
 assert.equal(copia.olvidos,undefined);
 assert.equal(copia.links.length,0);
 assert.deepEqual(find(copia,id).ciclo.etapas.map(e=>e.id),[otro.id]);
 assert.doesNotThrow(()=>readBook({v:1,pages:[copia]}));
 assert.deepEqual(p,antes);
});

test('Una autorización cubre exactamente la propuesta revisada una vez',()=>{
 const {p,huevo,fertil}=ejemplo();
 makeNode(p,huevo,'No fértil');
 assert.ok(proponerRamas(p,null,'Borrá las ramas Huevo y Fértil').error);
 const plan=proponerRamas(p,null,'Apagar ramas Fértil y No fértil');
 assert.deepEqual(proponerRamas(p,null,'Elimina las dos ramas Fértil y No fértil').ids,plan.ids);
 assert.deepEqual(proponerRamas(p,null,'Borra la rama Fértil y la rama No fértil').ids,plan.ids);
 assert.throws(()=>{plan.ids[0]=huevo.id});
 assert.throws(()=>aplicarRamas(p,{...plan,ids:[huevo.id]}));
 const alterado=structuredClone(p);
 makeNode(alterado,find(alterado,fertil.id),'Nuevo');
 assert.throws(()=>aplicarRamas(alterado,plan),/cambió/);
 const copia=structuredClone(p);
 copia.study={tiempo:10};
 assert.equal(aplicarRamas(copia,plan),huevo.id);
 assert.deepEqual(copia.nodes.map(n=>n.title),['Ascaris','Huevo']);
 assert.throws(()=>aplicarRamas(p,plan));
});

test('Las respuestas entran como texto, sin interpretar órdenes ni repetir nombres',()=>{
 const {p,huevo}=ejemplo();
 const respuesta='Borrá la rama Fértil';
 const plan=proponerNota(p,huevo.id,respuesta);
 assert.equal(plan.type,'create');
 const id=aplicarRamas(p,plan);
 assert.equal(find(p,id).note,respuesta);
 assert.ok(p.nodes.some(n=>n.title==='Fértil'));
 assert.deepEqual(proponerNota(p,huevo.id,'Capa externa: información adicional.').titles,['Capa externa']);
 assert.ok(proponerNota(p,huevo.id,'Más información').error);
 assert.ok(proponerNota(p,huevo.id,'x'.repeat(16001)).error);
 assert.deepEqual(proponerTitulos(p,huevo.id,['A y B','C']).titles,['A y B','C']);
 for(const titulos of [null,[],[''],['Fertil'],['x'.repeat(121)],['A','a'],[{title:'X'}]]){
  assert.ok(proponerTitulos(p,huevo.id,titulos).error);
 }
 assert.ok(proponerTitulos(p,'inexistente',['X']).error);
 let n=rootOf(p);
 for(let i=0;i<150;i++)n=makeNode(p,n,'Nivel '+i);
 assert.ok(proponerTitulos(p,n.id,['X']).error);
});

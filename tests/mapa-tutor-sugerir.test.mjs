import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {consultaTutor,caminhoTutor} from '../dist/mapa-tutor-estudo.js';
import {practicaVacunas,pedidoVacunas} from '../dist/mapa-tutor-vacunas.js';
import {calendario} from '../dist/mapa-calendario-ar.js';
import {proporEdicaoTutor,aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {sugerirMapa} from '../dist/mapa-tutor-sugerir.js';

function duda(p,texto,no=p.nodes[0]){
 const practica=practicaVacunas([...caminhoTutor(p,no),{title:texto,pedido:true}]);
 return {...practica,no,tema:'vacunas',pagina:p.id,titulo:no.title,pedidoVacunal:texto,
  pergunta:texto,respondido:true,falas:[{de:'Vos',texto}]};
}
function comprobar(p,t){
 const antes=structuredClone(p);
 const propuesta=sugerirMapa(p,t);
 assert.ok(propuesta,t.pedidoVacunal);
 assert.match(propuesta.titulo,/^Agregar /);
 assert.ok(propuesta.motivo.length>15);
 assert.ok(propuesta.acoes.every(a=>a.op==='criar'));
 const plan=proporEdicaoTutor(p,propuesta.acoes);
 assert.ok(!plan.error,plan.error);
 assert.deepEqual(p,antes,'incluso con la vista previa abierta, el mapa sigue intacto');
 aplicarEdicaoTutor(p,plan);
 assert.equal(sugerirMapa(p,t),null,'no insiste en lo ya agregado');
 return propuesta.acoes;
}

test('preguntas abiertas en español y portugués usan el calendario sin limitarse al primer ejercicio',()=>{
 for(const texto of ['Queria saber das vacinas','Me fala das vacinas','Quiero saber las vacunas','¿Cuáles son las vacunas?']){
  assert.equal(pedidoVacunas(texto),'explicar',texto);
  const p=mapaLibre('Chagas'),prev=makeNode(p,p.nodes[0],'Prevención');
  const t=duda(p,texto,prev);
  assert.equal(t.vacunas.calendario.length,calendario.length);
  assert.ok(consultaTutor(p,prev,t,'explicar').contexto.length<=16000);
  const a=comprobar(p,t);
  assert.equal(a[0].titulo,'Repaso general');
  assert.ok(a.some(n=>n.titulo==='Vacunas'));
  assert.ok(!a.some(n=>n.pai===prev.id||n.titulo==='Recién nacido'));
  const rama=p.nodes.find(n=>n.title==='Vacunas');
  assert.equal(practicaVacunas(caminhoTutor(p,rama)).vacunas.fuera,false);
 }
});

test('si el tutor nombra vacunas en la explicación general se usan notas de las fichas y no el diálogo',()=>{
 const p=mapaLibre('Vacinas');
 const t=duda(p,'¿Cuáles son las vacunas del calendario?');
 t.rotulo='ChatGPT';t.exibido='Algunos ejemplos son la BCG y la triple viral.';
 const a=comprobar(p,t);
 assert.deepEqual(a.map(n=>n.titulo),['BCG','Triple viral (SRP)']);
 assert.ok(a.every(n=>n.nota.includes('argentina.gob.ar')&&!n.nota.includes('ejemplos')));
});

test('preguntar por la vacuna del agente conserva la ficha y reutiliza la rama de prevención',()=>{
 for(const [raiz,destino] of [['Hepatite B','Hepatitis B'],['Influenza A','Antigripal'],['Varicela','Varicela']]){
  for(const texto of ['Quais as vacinas dele?','Tem vacina?','Qual a vacina?','¿Tiene vacunas?']){
   const p=mapaLibre(raiz),prev=makeNode(p,p.nodes[0],'Prevenção'),no=makeNode(p,p.nodes[0],'Diagnóstico');
   assert.equal(pedidoVacunas(texto),'explicar');
   const t=duda(p,texto,no);
   assert.equal(t.vacunas.asunto,destino);
   const a=comprobar(p,t);
   assert.equal(a.length,1);
   assert.equal(a[0].pai,prev.id);
   assert.ok(a[0].nota.includes(t.vacunas.calendario[0].esquema));
  }
 }
 for(const raiz of ['Hepatitis C','Chagas','Influenza C','Ascaris','Trypanosoma cruzi']){
  const p=mapaLibre(raiz),t=duda(p,'Tem vacina?');
  assert.equal(t.vacunas.fuera,true,raiz);
  assert.equal(sugerirMapa(p,t),null,raiz);
 }
});

test('se ofrecen solo las vacunas faltantes de una etapa y se respetan las notas que ya existen',()=>{
 const p=mapaLibre('Vacunas'),rn=makeNode(p,p.nodes[0],'Recém-nascido');
 const bcg=makeNode(p,rn,'BCG','Mi nota');
 const a=comprobar(p,duda(p,'¿Qué vacunas corresponden al recién nacido?'));
 assert.deepEqual(a.map(n=>n.titulo),['Hepatitis B']);
 assert.equal(a[0].pai,rn.id);
 assert.equal(p.nodes.find(n=>n.id===bcg.id).note,'Mi nota');
 const grupo=comprobar(p,duda(p,'¿Qué vacunas corresponden a los 12 meses?'));
 assert.equal(grupo[0].titulo,'12 meses');
 assert.equal(grupo.length,4);
 assert.ok(grupo.slice(1).every(a=>a.nota.includes('Argentina 2026')));
});

test('las fichas de vacunas existentes reciben el esquema en un hijo, sin duplicarlas',()=>{
 const p=mapaLibre('Vacinas'),n=makeNode(p,p.nodes[0],'Tríplice viral','Apunte personal');
 const a=comprobar(p,duda(p,'¿Qué previene la triple viral?',n));
 assert.equal(a.length,1);
 assert.equal(a[0].pai,n.id);
 assert.match(a[0].titulo,/Esquema/);
 assert.equal(p.nodes.find(x=>x.id===n.id).note,'Apunte personal');
});

test('en otros temas se conserva una explicación terminada como nota, sin confundir texto con acciones',()=>{
 const p=mapaLibre('Mapa de prueba'),no=makeNode(p,p.nodes[0],'Objetos');
 const t={no,pagina:p.id,respondido:true,rotulo:'ChatGPT',exibido:'Correcto. La brújula es un instrumento de orientación.'};
 for(const cambio of [{respondido:false},{rotulo:'Conexión'},{pendenteIA:'pista'},{pagina:'otra'},{exibido:'¿Qué recordás?'},{exibido:'{"op":"apagar","id":"10"}'}]){
  assert.equal(sugerirMapa(p,{...t,...cambio}),null);
 }
 const a=comprobar(p,t);
 assert.equal(a[0].pai,no.id);
 assert.equal(a[0].titulo,'Brújula');
 assert.equal(a[0].nota,'La brújula es un instrumento de orientación.');
});

test('no se borra la negación de una respuesta ni se ubica una vacuna en dos ramas por abrir el calendario',()=>{
 const p=mapaLibre('Mapa libre'),no=p.nodes[0];
 const exhibido='No se obtiene la misma orientación sin el instrumento.';
 const a=comprobar(p,{no,pagina:p.id,respondido:true,rotulo:'ChatGPT',exibido:exhibido});
 assert.equal(a[0].nota,exhibido);
 const vacunas=mapaLibre('Vacunas');
 makeNode(vacunas,vacunas.nodes[0],'Calendario argentino · 2026');
 makeNode(vacunas,vacunas.nodes[0],'BCG');
 const t=duda(vacunas,'¿Cuáles son las vacunas?');
 t.rotulo='ChatGPT';t.exibido='BCG y VPH.';
 const nuevas=comprobar(vacunas,t);
 assert.deepEqual(nuevas.map(n=>n.titulo),['VPH']);
});

test('al pedir práctica por edad la vista previa inicial no entrega la solución',()=>{
 const p=mapaLibre('Vacunas'),no=p.nodes[0],pedidoVacunal='Quero estudar vacinas do recém-nascido';
 const t={no,...practicaVacunas([no,{title:pedidoVacunal,pedido:true}]),pedidoVacunal,respondido:false};
 const a=comprobar(p,t);
 assert.deepEqual(a.map(n=>n.titulo),['Recién nacido']);
 assert.doesNotMatch(a[0].nota,/BCG|hepatitis B/i);
 const respuesta=comprobar(p,{...t,respondido:true});
 assert.deepEqual(respuesta.map(n=>n.titulo),['BCG','Hepatitis B']);
});

test('la propuesta sigue la rama pedida, conserva la página y descarta destinos ambiguos',()=>{
 const p=mapaLibre('Dengue'),otro=makeNode(p,p.nodes[0],'Morfología');
 const pedidoFoco={tema:'dengue-1',eje:'diagnostico',detalle:'NS1'};
 const t={no:otro,pedidoFoco,respondido:true,rotulo:'ChatGPT',exibido:'Una explicación para la prueba.'};
 const original=structuredClone(p);
 const primera=sugerirMapa(p,t);
 assert.deepEqual(primera.acoes.map(a=>a.titulo),['Diagnóstico','NS1']);
 assert.equal(primera.acoes[0].pai,p.nodes[0].id);
 assert.equal(primera.acoes[1].nota,t.exibido);
 assert.deepEqual(p,original);
 const dx=makeNode(p,p.nodes[0],'Diagnóstico');
 const segunda=sugerirMapa(p,t);
 assert.equal(segunda.acoes.length,1);
 assert.equal(segunda.acoes[0].pai,dx.id);
 assert.equal(sugerirMapa(p,{...t,pedidoFoco:{...pedidoFoco,tema:'chagas'}}),null);
 makeNode(p,p.nodes[0],'Dx');
 assert.equal(sugerirMapa(p,t),null);
});

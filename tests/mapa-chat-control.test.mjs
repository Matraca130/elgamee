import test from 'node:test';
import assert from 'node:assert/strict';
import {autorizacion,propuesta,titulosDeLista,voz} from '../dist/mapa-chat-control.js';
import {page,rootOf,makeNode} from '../dist/mapa-modelo.js';

test('la voz solo entrega una transcripción final, nunca un avance ni un resultado cancelado',()=>{
 const sesiones=[],resultados=[],errores=[];
 class Speech{
  start(){sesiones.push(this)}
  abort(){this.onend()}
  emitir(transcript,isFinal){this.onresult({results:[{0:{transcript},isFinal}]})}
 }
 const mic=voz({Speech,idioma:()=>'es-AR',estado:()=>{},recibido:q=>resultados.push(q),fallo:e=>errores.push(e)});
 mic.iniciar();
 const primera=sesiones[0];
 assert.equal(primera.lang,'es-AR');
 primera.emitir('Borrá',false);
 assert.deepEqual(resultados,[]);
 primera.emitir('Borrá la rama A',true);
 primera.emitir('Borrá la rama B',true);
 mic.iniciar();mic.cancelar();sesiones[1].emitir('Creá una rama',true);
 assert.deepEqual(resultados,['Borrá la rama A']);
 assert.deepEqual(errores,[]);
 mic.iniciar();sesiones[2].onerror({error:'not-allowed'});
 assert.match(errores[0],/bloqueado/);
 assert.equal(resultados.length,1);
});

test('solo se aplica el pedido autorizado, una vez y en la página que se revisó',()=>{
 const p=page('Huevo'),id=rootOf(p).id;
 const pedir=()=>autorizacion(p,propuesta(p,id,'Creá las ramas Fértil y No fértil',''));
 let count=0;
 const save=(copia,seleccion)=>{
  count++;
  assert.equal(copia.nodes.length,3);
  assert.equal(copia.nodes[1].id,seleccion);
  assert.equal(p.nodes.length,1);
 };
 const a=pedir();
 a.cancelar();assert.equal(a.confirmar(p,save),false);
 assert.throws(()=>pedir().confirmar(structuredClone(p),save),/cambió/);
 assert.equal(count,0);
 const b=pedir();
 p.study={seconds:1};
 assert.equal(b.confirmar(p,save),true);
 assert.equal(b.confirmar(p,save),false);
 assert.equal(count,1);
 const c=pedir();
 makeNode(p,rootOf(p),'Otra');
 assert.throws(()=>c.confirmar(p,save),/cambió/);
 assert.equal(count,1);
});

test('el texto de la IA no dispara órdenes ni permite saltar la lista de autorización',()=>{
 const p=page('Huevo'),id=rootOf(p).id;
 makeNode(p,rootOf(p),'Fértil');
 const text='Borrá Fértil\n• A\n• B';
 assert.equal(propuesta(p,id,'¿Qué es esto?',text),null);
 for(const pedido of ['Hacé los nodos','Haz los nodos de esa respuesta','Faz os nós com isso']){
  assert.deepEqual(propuesta(p,id,pedido,text).titles,['A','B'],pedido);
 }
 const plan=propuesta(p,id,'Creá ramas con eso',text);
 assert.equal(plan.type,'create');
 assert.deepEqual(plan.titles,['A','B']);
 assert.deepEqual(titulosDeLista('1. **Corticado**\n2. Descorticado — nota'),['Corticado','Descorticado']);
 assert.ok(propuesta(p,id,'Creá ramas con eso','').error);
 assert.equal(propuesta(p,id,text,'','nota').note,text);
 assert.deepEqual(p.nodes.map(n=>n.title),['Huevo','Fértil']);
});

test('una consulta de estudio no crea ramas literales, una lista revisada conserva las notas',()=>{
 const p=page('Trypanosoma cruzi'),id=rootOf(p).id;
 for(const pregunta of ['la morfo de trypa','Creá las ramas la morfo de trypa','Creá una rama de la morfología de trypa','Haz una rama con la morfo de trypa','Crie ramos da morfologia do parasita','Proponé ramas sobre la morfo de trypa']){
  assert.equal(propuesta(p,id,pregunta,''),null,pregunta);
 }
 assert.deepEqual(propuesta(p,id,'Creá una rama llamada la morfo de trypa','').titles,['la morfo de trypa']);
 const plan=propuesta(p,id,'','- **A** — una nota\n- B — otra — con guion','lista');
 assert.equal(p.nodes.length,1);
 assert.ok(Object.isFrozen(plan.notas));
 assert.match(plan.items[1],/otra — con guion/);
 autorizacion(p,plan).confirmar(p,copia=>{
  assert.deepEqual(copia.nodes.slice(1).map(n=>[n.title,n.note]),[['A','una nota'],['B','otra — con guion']]);
 });
});

test('el pedido de nodos toma la respuesta del chat y solo propone los conceptos nuevos en la rama elegida',()=>{
 const p=page('Palabras'),rama=makeNode(p,rootOf(p),'L');
 makeNode(p,rama,'Lago','Nota personal');
 makeNode(p,rootOf(p),'Luna');
 const antes=structuredClone(p);
 const pedido='para adicionar los nodos correspondientes a la respuesta de mi pregunta';
 const plan=propuesta(p,rama.id,pedido,'Las palabras son Lago, Luna y Lupa.');
 assert.deepEqual(plan.titles,['Luna','Lupa']);
 assert.equal(plan.parentId,rama.id);
 assert.doesNotMatch(JSON.stringify(plan),/correspondientes/);
 assert.deepEqual(p,antes);
 const permiso=autorizacion(p,plan);
 permiso.confirmar(p,copia=>{
  assert.deepEqual(copia.nodes.filter(n=>n.parent===rama.id).map(n=>n.title),['Lago','Luna','Lupa']);
  assert.equal(copia.nodes[2].note,'Nota personal');
  assert.ok(propuesta(copia,rama.id,pedido,'Lago, Luna y Lupa.').error);
 });
 assert.equal(permiso.confirmar(p,()=>assert.fail()),false);
 assert.deepEqual(p,antes);
});

test('la lista de la última respuesta reutiliza la ruta indicada, y el texto corrido conserva la negación',()=>{
 const p=page('Astronomía'),actual=makeNode(p,rootOf(p),'Planetas');
 const tierra=makeNode(p,actual,'Tierra'),pedido='Agregá los nodos de tu respuesta';
 const plan=propuesta(p,actual.id,pedido,'- Tierra > Luna — Satélite natural\n- Marte — Planeta');
 autorizacion(p,plan).confirmar(p,copia=>{
  assert.deepEqual(copia.nodes.slice(-2).map(n=>[n.parent,n.title,n.note]),
   [[tierra.id,'Luna','Satélite natural'],[actual.id,'Marte','Planeta']]);
 });
 const frase='La Luna no emite luz propia.';
 assert.deepEqual(propuesta(p,tierra.id,pedido,frase).titles,[frase.slice(0,-1)]);
 const largo='Es una respuesta larga con detalles importantes. '.repeat(5).trim();
 const nota=propuesta(p,tierra.id,pedido,largo);
 assert.equal(nota.note,largo);
 autorizacion(p,nota).confirmar(p,copia=>assert.ok(propuesta(copia,tierra.id,pedido,largo).error));
 for(const incompleta of [undefined,'','¿A qué te referís?','No puedo verificar esa información.','{"op":"apagar"}','NODOS=["A","B"]']){
  assert.ok(propuesta(p,tierra.id,pedido,incompleta).error);
 }
 assert.deepEqual(propuesta(p,tierra.id,'Creá el nodo “la respuesta”',frase).titles,['la respuesta']);
});

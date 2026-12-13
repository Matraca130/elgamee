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

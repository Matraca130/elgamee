import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readBook} from '../dist/mapa-modelo.js';

const carpeta=await mkdtemp(join(tmpdir(),'axon-sim-'));
process.env.AXON_SIM_ARCHIVO=join(carpeta,'estado.json');
const {atenderAxonSimulado,TEMA_DEMO}=await import('../scripts/axon-simulado.mjs');
const A=await import('../dist/mapa-axon-adaptador.js');

const servidor=createServer(async (req,res)=>{
 if(!await atenderAxonSimulado(req,res)){res.writeHead(404);res.end()}
});
await new Promise(r=>servidor.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+servidor.address().port+'/axon-sim';
const t=A.transporteSimulado({base});
test.after(async()=>{servidor.close();await rm(carpeta,{recursive:true,force:true})});

async function armar(){
 const datos=await A.leerTemaAxon(t,TEMA_DEMO);
 const doc=datos.guardado?.doc;
 const r=A.libroDesdeAxon(datos,{libro:doc?.libro,espejo:structuredClone(doc?.espejo??{})});
 const ctx={topicId:TEMA_DEMO,axonIds:r.axonIds,enlacesAxon:r.enlacesAxon,padresAxon:A.origenAxon(datos).padres,
  espejo:r.espejo,revision:datos.guardado?.revision??0};
 return {datos,libro:readBook(r.libro),ctx};
}
const nodo=(libro,titulo)=>libro.pages[0].nodes.find(n=>n.title===titulo);

test('sin los dos tokens de Axon el backend simulado responde 401',async()=>{
 const r=await fetch(base+'/topic-progress?topic_id='+TEMA_DEMO);
 assert.equal(r.status,401);
});

test('arma un libro válido del juego desde los datos de Axon',async()=>{
 await t.post('/sim/reset',{});
 const {datos,libro}=await armar();
 const p=libro.pages[0];
 assert.equal(p.id,'axon-'+TEMA_DEMO);
 assert.equal(p.nodes[0].id,TEMA_DEMO);
 assert.equal(p.nodes.length,1+datos.summaries.length+datos.keywords.length+datos.subtopics.length);
 assert.equal(p.links.length,datos.conexiones.length);
 assert.ok(p.links.every(l=>l.arrow));
 // Taquizoíto: subtemas .55 y .40 → 48 %, rojo (débil) como en el mapa de Axon.
 const taq=nodo(libro,'Taquizoíto');
 assert.equal(taq.color,2);
 assert.match(taq.note,/^Axon · 48% · Débil · 4 flashcards/);
 assert.match(taq.note,/→ Toxoplasmosis congénita: atraviesa la placenta/);
 // Sin subtemas no hay datos de dominio (centinela -1 de Axon).
 assert.match(nodo(libro,'Espiramicina').note,/^Axon · Sin datos · 1 flashcard/);
 assert.equal(nodo(libro,'Bradizoíto').collapsed,true);
});

test('lo que agrega el estudiante se guarda como nodos y aristas propios de Axon',async()=>{
 await t.post('/sim/reset',{});
 let {libro,ctx}=await armar();
 const p=libro.pages[0],oo=nodo(libro,'Ooquiste'),gato=nodo(libro,'Gato (hospedador definitivo)');
 const nuevo={id:crypto.randomUUID(),parent:oo.id,title:'Esporula en 1 a 5 días',note:'mi apunte',color:6,side:oo.side,memorySide:0};
 p.nodes.push(nuevo);p.links.push({a:nuevo.id,b:gato.id,arrow:true});
 libro=readBook(libro);
 let r=await A.guardarEnAxon(t,libro,ctx);
 assert.equal(r.cambios,3);
 let nodos=(await t.get('/student-custom-nodes?topic_id='+TEMA_DEMO)).items;
 let aristas=(await t.get('/student-custom-edges?topic_id='+TEMA_DEMO)).items;
 assert.deepEqual(nodos.map(n=>[n.label,n.definition]),[['Esporula en 1 a 5 días','mi apunte']]);
 const id=nodos[0].id;
 assert.deepEqual(aristas.map(a=>[a.connection_type,a.source_node_id,a.target_node_id,a.directed]).sort(),[
  ['enlace',id,gato.id,true],['rama',oo.id,id,true]]);
 // Las flechas del profesor nunca se copian como aristas del estudiante.
 assert.ok(aristas.every(a=>a.connection_type!=='causa'));
 ctx={...ctx,espejo:r.espejo,revision:r.revision};
 // Renombrar y luego borrar.
 libro.pages[0].nodes.find(n=>n.id===nuevo.id).title='Esporula en el ambiente';
 r=await A.guardarEnAxon(t,libro,ctx);
 assert.equal((await t.get('/student-custom-nodes?topic_id='+TEMA_DEMO)).items[0].label,'Esporula en el ambiente');
 ctx={...ctx,espejo:r.espejo,revision:r.revision};
 libro.pages[0].nodes=libro.pages[0].nodes.filter(n=>n.id!==nuevo.id);
 libro.pages[0].links=libro.pages[0].links.filter(l=>l.a!==nuevo.id);
 await A.guardarEnAxon(t,libro,ctx);
 assert.equal((await t.get('/student-custom-nodes?topic_id='+TEMA_DEMO)).items.length,0);
 assert.equal((await t.get('/student-custom-edges?topic_id='+TEMA_DEMO)).items.length,0);
});

test('al recargar respeta lo que el estudiante cambió y actualiza el dominio',async()=>{
 await t.post('/sim/reset',{});
 let {libro,ctx}=await armar();
 const p=libro.pages[0],esp=nodo(libro,'Espiramicina');
 esp.title='Espiramicina (embarazo)';esp.dx=120;
 // Como el editor: borrar una palabra clave borra también sus subtemas.
 const avidez=nodo(libro,'Avidez de IgG').id;
 p.nodes=p.nodes.filter(n=>n.id!==avidez&&n.parent!==avidez);
 p.links=p.links.filter(l=>p.nodes.some(n=>n.id===l.a)&&p.nodes.some(n=>n.id===l.b));
 libro=readBook(libro);
 await A.guardarEnAxon(t,libro,ctx);
 const vuelta=await armar();
 assert.equal(vuelta.libro.pages[0].nodes.length,p.nodes.length);
 assert.equal(nodo(vuelta.libro,'Avidez de IgG'),undefined);
 const e=nodo(vuelta.libro,'Espiramicina (embarazo)');
 assert.equal(e.dx,120);
 assert.match(e.note,/^Axon · Sin datos/);
 assert.equal(vuelta.ctx.revision,1);
});

test('un guardado con una revisión vieja se rechaza',async()=>{
 await t.post('/sim/reset',{});
 const {libro,ctx}=await armar();
 await A.guardarEnAxon(t,libro,ctx);
 await assert.rejects(A.guardarEnAxon(t,libro,ctx),e=>e.status===409);
});

test('el mapa del juego usa la clave de la página de prueba si existe',async()=>{
 const {readFile}=await import('node:fs/promises');
 const fuente=await readFile(new URL('../dist/mapa-mental.js',import.meta.url),'utf8');
 assert.match(fuente,/const KEY=globalThis\.ATLAS_MAPA_CLAVE\|\|'atlas-viral-mapas-1';/);
 const html=await readFile(new URL('../dist/mapa-axon.html',import.meta.url),'utf8');
 assert.match(html,/<meta name="atlas-progresso-local">/);
 assert.match(html,/src="\.\/mapa-axon\.js/);
 assert.doesNotMatch(html,/src="\.\/mapa-mental\.js/);
});

test('el backend simulado también corre dentro del navegador, sin servidor',async()=>{
 const {transporteNavegador}=await import('../dist/mapa-axon-navegador.js');
 const datos=new Map(),almacen={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)};
 const tn=transporteNavegador(almacen);
 const leido=await A.leerTemaAxon(tn,TEMA_DEMO);
 const r=A.libroDesdeAxon(leido,{});
 const libro=readBook(r.libro);
 const ctx={topicId:TEMA_DEMO,axonIds:r.axonIds,enlacesAxon:r.enlacesAxon,padresAxon:A.origenAxon(leido).padres,espejo:r.espejo,revision:0};
 const raiz=libro.pages[0].nodes[0];
 libro.pages[0].nodes.push({id:crypto.randomUUID(),parent:raiz.id,title:'Mi idea',note:'',color:6,side:1,memorySide:0});
 await A.guardarEnAxon(tn,readBook(libro),ctx);
 // Otra pestaña (otro transporte sobre el mismo almacén) ve lo guardado.
 const otra=await A.leerTemaAxon(transporteNavegador(almacen),TEMA_DEMO);
 assert.deepEqual(otra.nodosPropios.map(n=>n.label),['Mi idea']);
 assert.equal(otra.guardado.revision,1);
 await assert.rejects(transporteNavegador(almacen).get('/topic-progress?topic_id=x'),e=>e.status===400);
});

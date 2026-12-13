import test from 'node:test';
import assert from 'node:assert/strict';
import {copyBranch,copyPage,makeNode,outline,page,readBook,removeBranch,rootOf} from '../dist/mapa-modelo.js';
import {guardarExplicacion,normalizarExplicaciones} from '../dist/mapa-explicaciones-modelo.js';
import {controleAbas} from '../dist/mapa-abas.js';
import {guardadoLocal,leerTrabajo} from '../dist/mapa-versoes.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {aplicarRamas,proponerRamas} from '../dist/mapa-chat-ramas.js';
import {agregarEtapas,quitarEtapa} from '../dist/mapa-ciclo-modelo.js';

const libro=p=>readBook({v:1,pages:[p]});
const punto={id:'p',texto:'  Transcripción\ncon dos líneas. ',x:-457.5,y:0};
function mapa(){
 const p=page('Centro'),r=rootOf(p),a=makeNode(p,r,'Rama','Nota original');
 const b=makeNode(p,a,'Palabra');
 p.explanation='Explicación general';
 const rama={id:'a',texto:'Mi razonamiento',nodo:a.id};
 const palabra={id:'b',texto:'Lo que recuerdo',nodo:b.id};
 return {p,r,a,b,rama,palabra};
}

test('el formato anterior se conserva y la lectura rechaza anclas ambiguas, duplicadas o inexistentes',()=>{
 const {p,rama}=mapa();
 assert.deepEqual(normalizarExplicaciones(),[]);
 for(const q of [p,{...p,explicaciones:[]}]){
  assert.ok(!Object.hasOwn(libro(q).pages[0],'explicaciones'));
 }
 for(const explicaciones of [null,{},[null],[punto,punto],[rama,{...rama,id:'otra'}],
  [{...punto,id:''}],[{...punto,id:'<b>'}],[{...punto,id:'x'.repeat(65)}],
  [{...rama,nodo:'ausente'}],[{...rama,x:0}],[{...rama,y:0}],[{...punto,nodo:rama.nodo}],
  [{id:'sin',texto:'Sin ancla'}],[{...punto,x:NaN}],[{...punto,y:Infinity}],
  [{...punto,x:'0'}],[{...punto,y:1e6+1}],[{...punto,texto:123}],
  [{...punto,texto:' \n '}],[{...punto,texto:'a'.repeat(16001)}]]){
  assert.throws(()=>libro({...p,explicaciones}),/inválido/);
 }
 const max={...punto,texto:'a'.repeat(16000)};
 assert.deepEqual(normalizarExplicaciones([{...max,extra:'ignorar'},rama],p.nodes),[max,rama]);
});

test('guardar valida antes de cambiar, mantiene el orden y descarta una explicación al vaciarla',()=>{
 const {p,rama}=mapa();
 assert.equal(guardarExplicacion(p,{...rama,texto:' '}),false);
 assert.ok(!Object.hasOwn(p,'explicaciones'));
 assert.equal(guardarExplicacion(p,rama),true);
 assert.equal(guardarExplicacion(p,punto),true);
 assert.equal(guardarExplicacion(p,rama),false);
 const anterior=structuredClone(p);
 for(const entrada of [{...rama,id:'duplicada'},{...rama,nodo:'ausente'},
  {...punto,texto:'a'.repeat(16001)},{...punto,texto:'',x:null}]){
  assert.throws(()=>guardarExplicacion(p,entrada),/inválido/);
  assert.deepEqual(p,anterior);
 }
 const editada={...rama,texto:'Un detalle más '};
 assert.equal(guardarExplicacion(p,editada),true);
 assert.deepEqual(p.explicaciones,[editada,punto]);
 assert.notEqual(p.explicaciones[0],editada);
 assert.equal(guardarExplicacion(p,{...rama,texto:''}),true);
 assert.deepEqual(p.explicaciones,[punto]);
 assert.equal(guardarExplicacion(p,{...punto,texto:'\n\t'}),true);
 assert.ok(!Object.hasOwn(p,'explicaciones'));
});

test('reabrir e importar mantiene el dictado separado de las notas y del texto normal del mapa',()=>{
 const {p,r,rama,palabra}=mapa(),antes=libro(p);
 const texto=outline(p,r.id);
 for(const e of [palabra,punto,rama])guardarExplicacion(p,e);
 let valor;
 const storage={getItem:()=>valor,setItem:(_,v)=>valor=v};
 const abrir=()=>controleAbas({storage,key:'prueba'});
 abrir().save(guardadoLocal(libro(p)));
 const leido=abrir().read(),[q]=leerTrabajo(JSON.parse(valor)).pages;
 assert.deepEqual(q,leido.pages[0]);
 assert.deepEqual(q,{...antes.pages[0],explicaciones:[palabra,punto,rama]});
 assert.equal(outline(q,r.id),texto);
 const copia=JSON.parse(JSON.stringify(studyBackup(leido)));
 const {novas}=importarPaginas(antes,copia);
 assert.deepEqual(novas[0].explicaciones,q.explicaciones);
});

test('duplicar una página cambia los identificadores y conserva las posiciones, las plantillas quedan limpias',()=>{
 const {p,palabra,rama}=mapa();
 p.explicaciones=[palabra,punto,rama];
 const [q]=libro(copyPage(p,'Duplicado','all')).pages;
 const [b,lugar,a]=q.explicaciones;
 assert.equal(new Set([...p.explicaciones,...q.explicaciones].map(e=>e.id)).size,6);
 assert.deepEqual({...b,id:'b'},{...palabra,nodo:q.nodes[2].id});
 assert.deepEqual({...lugar,id:'p'},punto);
 assert.deepEqual({...a,id:'a'},{...rama,nodo:q.nodes[1].id});
 for(const modo of ['template','empty'])assert.ok(!copyPage(p,'Nuevo',modo).explicaciones);
});

test('copiar y borrar una rama sólo afecta a las explicaciones de sus palabras, también en la misma página',()=>{
 const {p,r,a,palabra,rama}=mapa(),otro=page('Destino');
 p.explicaciones=[palabra,punto,rama];
 const primero=copyBranch(p,a.id,otro,rootOf(otro));
 const segundo=copyBranch(p,a.id,p,r);
 for(const [q,n] of [[otro,primero],[p,segundo]]){
  const lista=libro(q).pages[0].explicaciones;
  const [hijo,padre]=lista.slice(-2);
  assert.equal(hijo.nodo,q.nodes.find(e=>e.parent===n.id).id);
  assert.equal(padre.nodo,n.id);
  assert.deepEqual([hijo.texto,padre.texto],[palabra.texto,rama.texto]);
  assert.notEqual(hijo.id,palabra.id);
  assert.notEqual(padre.id,rama.id);
  removeBranch(q,n.id);
 }
 assert.ok(!Object.hasOwn(otro,'explicaciones'));
 assert.deepEqual(p.explicaciones,[palabra,punto,rama]);
 removeBranch(p,a.id);
 assert.deepEqual(libro(p).pages[0].explicaciones,[punto]);
});

test('el asistente avisa cuántas explicaciones se perderían y vuelve a pedir permiso si el texto cambió',()=>{
 const {p,a,palabra,rama}=mapa();
 p.explicaciones=[palabra,punto,rama];
 const pedir=()=>proponerRamas(p,a.id,'Borrar esta rama');
 const propuesta=pedir(),efectos=propuesta.items.join(' ');
 assert.match(efectos,/2 explicaciones/);
 assert.doesNotMatch(efectos,/Transcripción|Lo que recuerdo|Mi razonamiento/);
 guardarExplicacion(p,{...rama,texto:'Actualizada'});
 assert.throws(()=>aplicarRamas(p,propuesta),/cambió/);
 aplicarRamas(p,pedir());
 assert.deepEqual(libro(p).pages[0].explicaciones,[punto]);
});

test('retirar una etapa conserva el dictado hasta que se borre la rama',()=>{
 const {p,r,a,palabra,rama}=mapa();
 p.explicaciones=[palabra,punto,rama];
 agregarEtapas(p,r,[{id:a.id}]);
 quitarEtapa(p,r,a.id);
 assert.deepEqual(libro(p).pages[0].explicaciones,[palabra,punto,rama]);
 agregarEtapas(p,r,[{id:a.id}]);
 quitarEtapa(p,r,a.id,true);
 assert.deepEqual(libro(p).pages[0].explicaciones,[punto]);
});

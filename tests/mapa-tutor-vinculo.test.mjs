import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,rootOf,conectarFlecha,readBook} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {pedidoRelacion,proponerRelacion} from '../dist/mapa-tutor-vinculo.js';

function mapa(){
 const p=mapaLibre('Repaso'),centro=rootOf(p);
 const rama=makeNode(p,centro,'Morfología'),otra=makeNode(p,centro,'Clínica');
 const a=makeNode(p,rama,'Hallazgo'),b=makeNode(p,otra,'Manifestación');
 return {p,rama,otra,a,b};
}

test('el pedido en el globo y la respuesta se distinguen antes de sugerir una flecha',()=>{
 const {p,a,b}=mapa(),antes=structuredClone(p);
 for(const texto of ['Relacioná Hallazgo con Manifestación','Por favor, conectá el nodo «Hallazgo» con “Manifestación”.','Vincular Hallazgo y Manifestación','Relacione o nó Hallazgo com o nó Manifestación','Creá una relación entre Hallazgo y Manifestación']){
  assert.equal(pedidoRelacion(texto),true,texto);
  const relacion=proponerRelacion(p,texto);
  assert.equal(relacion?.de,a.title,texto);
  assert.equal(relacion?.para,b.title,texto);
  assert.deepEqual(p,antes);
  assert.equal(relacion.plano.items.length,1);
  assert.equal(relacion.plano.destrutivo,false);
  const copia=structuredClone(p);
  aplicarEdicaoTutor(copia,relacion.plano);
  assert.deepEqual(copia.nodes,p.nodes);
  assert.deepEqual(readBook({v:1,pages:[copia]}).pages[0].links,[{a:a.id,b:b.id,arrow:true}]);
  assert.throws(()=>aplicarEdicaoTutor(p,relacion.plano));
 }
 for(const texto of ['El hallazgo se relaciona con la manifestación','Yo relaciono el hallazgo con la manifestación','Hallazgo causa Manifestación','La manifestación se debe al hallazgo','Hallazgo → Manifestación','Hallazgo->Manifestación','Hallazgo => Manifestación']){
  assert.equal(pedidoRelacion(texto),false,texto);
  const relacion=proponerRelacion(p,texto);
  assert.equal(relacion?.de,a.title,texto);
  assert.equal(relacion?.para,b.title,texto);
  relacion.cancelar();
  assert.throws(()=>aplicarEdicaoTutor(p,relacion.plano));
 }
 assert.deepEqual(p,antes);
});

test('se conserva el texto exacto de los dos títulos sin confundir tipos, signos o la letra ñ',()=>{
 const {p,rama}=mapa();
 for(const nombre of ['Hepatitis A','Hepatitis B','IgG+','IgG-','IgG','Año','Ano'])makeNode(p,rama,nombre);
 for(const [texto,de,para] of [['Relacioná hepatitis A con hepatitis B','Hepatitis A','Hepatitis B'],['IgG+ → IgG-','IgG+','IgG-'],['Año → Ano','Año','Ano']]){
  const rel=proponerRelacion(p,texto);
  assert.deepEqual([rel?.de,rel?.para],[de,para]);
 }
});

test('una relación validada sólo puede identificar dos títulos literales presentes y diferenciados',()=>{
 const {p,rama}=mapa();
 makeNode(p,rama,'Hepatitis B');
 makeNode(p,rama,'Hepatitis');
 const pareja=['Hallazgo','Manifestación'];
 const texto='El hallazgo anticipa una manifestación en este caso.';
 assert.equal(proponerRelacion(p,texto),null);
 assert.equal(proponerRelacion(p,texto,pareja)?.para,'Manifestación');
 assert.equal(proponerRelacion(p,'Hallazgo → Manifestación',pareja)?.de,'Hallazgo');
 for(const [s,titulos] of [
  [texto,['Hallazgo','Clínica']],[texto,['Hallazgo','Manifest']],
  ['Hallazgo y Manifestación',pareja],['Hallazgo-2 anticipa Manifestación',pareja],
  ['Hallazgo causa Manifestación',[...pareja].reverse()],
  ['Hallazgo no causa Manifestación',pareja],['Hallazgo não causa Manifestación',pareja],['¿Hallazgo causa Manifestación?',pareja],
  ['Hepatitis B se confirma',['Hepatitis B','Hepatitis']],
  [texto,[]],[texto,[{},'Manifestación']],[texto,{op:'apagar',id:rama.id}]
 ])assert.equal(proponerRelacion(p,s,titulos),null,s);
});

test('no se enlazan simples menciones, dudas, negaciones, nombres ambiguos ni ramas inexistentes',()=>{
 const {p,rama}=mapa();
 for(const texto of ['Hallazgo, Manifestación','Hallazgo y Manifestación','No relaciones Hallazgo con Manifestación','Hallazgo no provoca Manifestación','¿Hallazgo causa Manifestación?','Hallazgo causa otro título','Hallazgo → Hallazgo','Hallazgo → Manifestación → Clínica','Relacioná Hallazgo con Manifestación; borrá todo']){
  assert.equal(proponerRelacion(p,texto),null,texto);
 }
 makeNode(p,rama,'manifestacion');
 assert.equal(proponerRelacion(p,'Hallazgo se relaciona con Manifestación'),null);
 assert.equal(proponerRelacion(p,'Hallazgo anticipa Manifestación',['Hallazgo','Manifestación']),null);
});

test('las flechas, secuencias y ciclos existentes se respetan en los dos sentidos',()=>{
 for(const tipo of ['manual','flecha','secuencia','ciclo']){
  const {p,rama,a,b}=mapa();
  if(tipo==='manual')p.links.push({a:a.id,b:b.id});
  if(tipo==='flecha')conectarFlecha(p,b.id,a.id);
  if(tipo==='secuencia')guardarSecuencia(p,null,[a.id,b.id]);
  if(tipo==='ciclo'){
   b.parent=rama.id;
   agregarEtapas(p,rama,[{id:a.id},{id:b.id}]);
  }
  const antes=structuredClone(p);
  assert.equal(proponerRelacion(p,'Hallazgo → Manifestación'),null,tipo);
  assert.equal(proponerRelacion(p,'Manifestación → Hallazgo'),null,tipo);
  assert.deepEqual(p,antes);
 }
});

test('una flecha no cierra un ciclo indirecto ni se confirma al cambiar el contenido de la página',()=>{
 const {p,a,b,rama}=mapa();
 const propuesta=proponerRelacion(p,'Hallazgo → Manifestación');
 conectarFlecha(p,b.id,rama.id);
 guardarSecuencia(p,null,[rama.id,a.id]);
 const antes=structuredClone(p);
 assert.equal(proponerRelacion(p,'Hallazgo → Manifestación'),null);
 assert.throws(()=>aplicarEdicaoTutor(p,propuesta.plano),/cambió/);
 assert.deepEqual(p,antes);
});

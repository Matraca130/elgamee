import test from 'node:test';
import assert from 'node:assert/strict';
import {copyBranch,copyPage,find,makeNode,page,readBook,rootOf} from '../dist/mapa-modelo.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {aplicarTramo} from '../dist/mapa-tramo.js';

const libro=p=>({v:1,current:p.id,pages:[p]});
const recargar=p=>readBook(JSON.parse(JSON.stringify(libro(p)))).pages[0];

test('La marca se conserva al reabrir e importar, solo en miembros válidos del grupo',()=>{
 const p=page('Morfología'),r=rootOf(p),grupo=makeNode(p,r,'Huevo');
 const a=makeNode(p,grupo,'Corticado'),b=makeNode(p,grupo,'Descorticado');
 const otro=makeNode(p,grupo,'Otro');
 r.agrupado=true;a.agrupado=true;b.agrupado=true;otro.agrupado='true';
 const [importada]=importarPaginas(libro(page('Destino')),libro(p)).novas;
 for(const ficha of [recargar(p),importada]){
  assert.deepEqual(ficha.nodes.filter(n=>Object.hasOwn(n,'agrupado')).map(n=>n.id),[a.id,b.id]);
  assert.ok(find(ficha,a.id).agrupado&&find(ficha,b.id).agrupado);
 }
});

test('Una copia conserva los grupos internos sin agrupar la raíz copiada en su nuevo destino',()=>{
 const p=page('Mapa'),grupo=makeNode(p,rootOf(p),'Grupo','',{agrupado:true});
 makeNode(p,grupo,'Palabra','',{agrupado:true});
 const copia=recargar(copyPage(p,'Copia','all'));
 assert.deepEqual(copia.nodes.slice(1).map(n=>n.agrupado),[true,true]);
 assert.equal(copia.nodes[2].parent,copia.nodes[1].id);
 const destino=page('Destino');
 copyBranch(p,grupo.id,destino,rootOf(destino));
 const rama=recargar(destino);
 assert.equal(rama.nodes[1].agrupado,undefined);
 assert.equal(rama.nodes[2].agrupado,true);
 assert.equal(rama.nodes[2].parent,rama.nodes[1].id);
});

test('Una secuencia quita la marca al cambiar de padre y mantiene la de las relaciones intactas',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Trayecto');
 const a=makeNode(p,tema,'A','',{agrupado:true}),b=makeNode(p,a,'B','',{agrupado:true});
 const hijo=makeNode(p,b,'Detalle','',{agrupado:true});
 aplicarTramo(p,a.id,b.id);
 const copia=recargar(p);
 assert.equal(find(copia,a.id).agrupado,true);
 assert.equal(find(copia,b.id).parent,tema.id);
 assert.equal(find(copia,b.id).agrupado,undefined);
 assert.equal(find(copia,hijo.id).agrupado,true);
});

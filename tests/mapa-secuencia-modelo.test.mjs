import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,page,rootOf,find,readBook,setOlvido,connect,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas,cicloCerrado,conectarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {ordenarSecuencia,continuarSecuencia} from '../dist/mapa-secuencia-modelo.js';

function ejemplo(){
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Recorrido');
 return {p,tema};
}
const pares=ciclo=>ciclo.enlaces.map(({de,a})=>[de,a]);
const orden=ciclo=>ciclo.etapas.map(e=>e.id);
function sinCambios(p,fn,patron){
 const antes=structuredClone(p);
 assert.throws(fn,patron);
 assert.deepEqual(p,antes);
}

test('Convierte hermanos en una secuencia abierta, sin copiar nodos ni alterar las otras ramas',()=>{
 const {p,tema}=ejemplo();
 const a=makeNode(p,tema,'Huevo','Apunte',{dx:6,dy:-1,route:{exit:'left',style:'z'},forgot:true});
 const b=makeNode(p,tema,'Boca'),c=makeNode(p,tema,'Intestino');
 const nota=makeNode(p,tema,'Nota','',{dx:73,dy:29,route:{exit:'top',style:'curve'}});
 const detalle=makeNode(p,a,'Detalle','',{dx:21});
 p.memory.push({id:uid(),topic:a.id,text:'Recordar'});
 setOlvido(p,b,true);
 connect(p,a.id,b.id);
 connect(p,a.id,nota.id);
 tema.collapsed=true;
 const antes=structuredClone(p);
 const ciclo=ordenarSecuencia(p,tema,[a.id,b.id,c.id]);
 assert.deepEqual(pares(ciclo),[[a.id,b.id],[b.id,c.id]]);
 assert.equal(cicloCerrado(tema),false);
 assert.equal(tema.collapsed,false);
 assert.deepEqual(p.nodes.map(n=>n.id),antes.nodes.map(n=>n.id));
 assert.deepEqual(nota,find(antes,nota.id));
 assert.deepEqual(detalle,find(antes,detalle.id));
 assert.equal(a.note,'Apunte');
 assert.ok(a.forgot);
 assert.equal(a.route,undefined);
 assert.equal(a.dx,0);
 assert.equal(a.dy,0);
 for(const key of ['links','memory','olvidos'])assert.deepEqual(p[key],antes[key]);
 const copia=readBook({v:1,pages:[p]}).pages[0];
 assert.deepEqual(find(copia,tema.id).ciclo,ciclo);
});

test('Reordenar conserva marcas, eventos por origen y bifurcaciones que saltan una etapa',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c]=agregarEtapas(p,tema,[
  {titulo:'A',infectante:true,lugar:'A1',texto:'Desde A'},
  {titulo:'B',hospedador:'B1',texto:'Desde B'},
  {titulo:'C',diagnostica:true,texto:'Desde C'}
 ],'','cerrado');
 conectarEtapas(tema,a,c,'Alternativa');
 const d=makeNode(p,tema,'D').id;
 const antes=structuredClone(tema.ciclo.etapas);
 const ciclo=ordenarSecuencia(p,tema,[b,a,d,c],true);
 assert.deepEqual(orden(ciclo),[b,a,d,c]);
 assert.deepEqual(ciclo.etapas.filter(e=>e.id!==d),[antes[1],antes[0],antes[2]]);
 assert.deepEqual(pares(ciclo),[[b,a],[a,d],[d,c],[c,b],[a,c]]);
 assert.deepEqual(ciclo.enlaces.map(e=>e.texto),['Desde B','Desde A','','Desde C','Alternativa']);
 assert.equal(cicloCerrado(tema),true);
 assert.deepEqual(ordenarSecuencia(p,tema,[b,a,d,c],true),ciclo);
});

test('Si un desvío pasa a formar parte del recorrido, la flecha aparece una sola vez',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c]=agregarEtapas(p,tema,['A','B','C'].map(titulo=>({titulo})));
 conectarEtapas(tema,a,c,'Camino alternativo');
 const ciclo=ordenarSecuencia(p,tema,[a,c,b]);
 assert.deepEqual(pares(ciclo),[[a,c],[c,b]]);
 assert.equal(ciclo.enlaces[0].texto,'Camino alternativo');
 assert.deepEqual(pares(ordenarSecuencia(p,tema,[a,c,b],true)),[[a,c],[c,b],[b,a]]);
 assert.deepEqual(pares(ordenarSecuencia(p,tema,[a,c,b])),[[a,c],[c,b]]);
});

test('Continuar añade e intercala con el ID existente y conserva el cierre, los textos y las bifurcaciones',()=>{
 const {p,tema}=ejemplo();
 const crear=nombre=>makeNode(p,tema,nombre,'Nota',{dx:12,dy:-8,route:{exit:'bottom',style:'z'}});
 const a=crear('A'),b=crear('B');
 assert.deepEqual(pares(continuarSecuencia(p,tema,a)),[]);
 assert.deepEqual(pares(continuarSecuencia(p,tema,b)),[[a.id,b.id]]);
 conectarEtapas(tema,b.id,a.id,'Volver');
 const c=crear('C');
 continuarSecuencia(p,tema,c);
 conectarEtapas(tema,a.id,c.id,'Rama');
 const d=crear('D');
 tema.collapsed=true;
 const ciclo=continuarSecuencia(p,tema,d,a.id);
 assert.deepEqual(orden(ciclo),[a.id,d.id,b.id,c.id]);
 assert.deepEqual(pares(ciclo),[[a.id,d.id],[b.id,c.id],[c.id,a.id],[a.id,c.id],[d.id,b.id]]);
 assert.deepEqual(ciclo.enlaces.map(e=>e.texto),['','Volver','','Rama','']);
 assert.equal(cicloCerrado(tema),true);
 assert.equal(tema.collapsed,false);
 assert.equal(p.nodes.length,6);
 assert.deepEqual([d.note,d.dx,d.dy,d.route],['Nota',0,0,undefined]);
});

test('No se pierde una anotación de transición al abrir o reordenar un ciclo',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B',texto:'Antes de C'},{titulo:'C',texto:'Vuelta'}],'','cerrado');
 tema.collapsed=true;
 sinCambios(p,()=>ordenarSecuencia(p,tema,[a,b,c]),/«C».*texto/);
 sinCambios(p,()=>ordenarSecuencia(p,tema,[a,c,b]),/«B».*texto/);
});

test('Rechaza entradas inválidas sin cambiar datos, trazados ni plegados',()=>{
 const {p,tema}=ejemplo();
 const a=makeNode(p,tema,'A','',{dx:18}),b=makeNode(p,tema,'B');
 const otro=makeNode(p,a,'Hijo');
 tema.collapsed=true;
 for(const ids of [null,{},[],[a.id,a.id],[tema.id],[a.id,otro.id],[b.id,'ausente'],[a.id,,b.id]]){
  sinCambios(p,()=>ordenarSecuencia(p,tema,ids));
 }
 sinCambios(p,()=>ordenarSecuencia(p,{...tema},[a.id]));
 sinCambios(p,()=>ordenarSecuencia(p,tema,[a.id],true));
 sinCambios(p,()=>ordenarSecuencia(p,tema,[a.id,b.id],1));
 sinCambios(p,()=>continuarSecuencia(p,tema,otro));
 sinCambios(p,()=>continuarSecuencia(p,tema,{...a}));
 sinCambios(p,()=>continuarSecuencia(p,tema,a,'ausente'));
 ordenarSecuencia(p,tema,[a.id]);
 tema.collapsed=true;
 sinCambios(p,()=>ordenarSecuencia(p,tema,[b.id]),/todas/);
 sinCambios(p,()=>continuarSecuencia(p,tema,a));
});

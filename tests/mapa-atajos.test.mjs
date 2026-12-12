import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,find,makeNode,readBook} from '../dist/mapa-modelo.js';
import {destinoDelBoton,ubicarAtajos} from '../dist/mapa-atajos.js';
import {iniciarRascunho,confirmarRascunho,respaldoEtapa} from '../dist/mapa-rascunho.js';
import {organizarClaves} from '../dist/mapa-claves.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';

const recargar=p=>readBook(JSON.parse(JSON.stringify({v:1,pages:[p],current:p.id}))).pages[0];
function crear(p,n,titulo,etapa=false){
 const {padre,desde}=destinoDelBoton(p,n.id,etapa);
 return confirmarRascunho(p,iniciarRascunho(p,padre,null,desde),titulo);
}
test('El + crea directamente en la palabra indicada sin usar la selección antigua',()=>{
 const p=page('Ficha'),a=crear(p,rootOf(p),'Tema A'),b=crear(p,rootOf(p),'Tema B');
 a.collapsed=true;
 const c=crear(p,a,'Nuevo');
 assert.equal(c.parent,a.id);
 assert.equal(a.collapsed,false);
 assert.equal(b.ciclo,undefined);
 assert.equal(destinoDelBoton(p,'inexistente',false),undefined);
 assert.equal(destinoDelBoton(p,a.id,true),undefined);
 assert.equal(crear(p,a,'  '),null);
});
test('Los botones de etapa y detalle no confunden el orden tras guardar y reabrir',()=>{
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo');
 const a=crear(p,tema,'A',true),c=crear(p,tema,'C',true);
 tema.ciclo.enlaces[0].texto='Primera transición';
 const b=crear(p,a,'B',true),detalle=crear(p,b,'Detalle');
 const libro=recargar(p),ciclo=find(libro,tema.id).ciclo;
 assert.deepEqual(ciclo.etapas.map(e=>e.id),[a.id,b.id,c.id]);
 assert.deepEqual(ciclo.enlaces,[{de:a.id,a:b.id,texto:'Primera transición'},{de:b.id,a:c.id,texto:''}]);
 assert.equal(find(libro,detalle.id).parent,b.id);
 assert.equal(find(libro,b.id).ciclo,undefined);
});
test('Palabras conserva la secuencia al añadir en lote y respeta la vuelta',()=>{
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo biológico');
 const agregar=texto=>organizarClaves(p,texto,'',tema.id);
 const [a,b]=agregar('A,B').added;
 ordenarSecuencia(p,tema,[a.id,b.id],true);
 const {added:[c,d],duplicates}=agregar('B,C,D,C');
 assert.equal(duplicates,2);
 const ciclo=find(recargar(p),tema.id).ciclo;
 assert.deepEqual(ciclo.etapas.map(t=>t.id),[a.id,b.id,c.id,d.id]);
 assert.deepEqual(ciclo.enlaces.map(t=>[t.de,t.a]),[[a.id,b.id],[b.id,c.id],[c.id,d.id],[d.id,a.id]]);
});
test('Un ciclo antiguo con hijos sin ordenar no cambia de formato por un lote',()=>{
 const p=page('Ficha'),tema=makeNode(p,rootOf(p),'Ciclo');
 makeNode(p,tema,'Antes');
 organizarClaves(p,'Ahora','',tema.id);
 assert.equal(tema.ciclo,undefined);
 assert.equal(destinoDelBoton(p,tema.id,true),undefined);
});
test('Los accesos cambian de lado junto al borde o cuando otra palabra ocuparía su sitio',()=>{
 const area={left:0,right:800,top:0,bottom:600},rect={left:40,right:100,top:280,bottom:320};
 assert.equal(ubicarAtajos(rect,70,40,false,area,[]).left,104);
 const otra={left:110,right:220,top:280,bottom:320};
 const lugar=ubicarAtajos(rect,70,40,true,area,[otra]);
 assert.ok(lugar.top>=320||lugar.top+40<=280);
 assert.equal(ubicarAtajos({...rect,left:685,right:781},70,40,true,area,[]).left,611);
});

test('El último texto sobrevive a una interrupción sin insertar dos veces ni restaurar una ficha vieja',()=>{
 const datos=new Map(),storage={setItem:(k,v)=>datos.set(k,v),getItem:k=>datos.get(k),removeItem:k=>datos.delete(k)};
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo'),a=crear(p,tema,'A',true);
 const draft=iniciarRascunho(p,tema,null,a.id);
 const {guardar}=respaldoEtapa(storage);
 guardar(draft,'Bo');draft.node.forgot=true;guardar(draft,'Borrador');
 const nuevo=recargar(p),{recuperar}=respaldoEtapa(storage);
 const recuperado=recuperar(nuevo);
 assert.equal(recuperado.texto,'Borrador');
 assert.equal(recuperado.padre,find(nuevo,tema.id));
 assert.equal(recuperado.desde,a.id);
 assert.equal(recuperado.forgot,true);
 assert.equal(recuperar(page('Otra')),undefined);
 assert.equal(tema.ciclo.etapas.length,1);
 confirmarRascunho(p,draft,'Borrador');
 assert.equal(recuperar(recargar(p)),undefined);
 guardar(draft,'');
 assert.equal(recuperar(nuevo),undefined);
});

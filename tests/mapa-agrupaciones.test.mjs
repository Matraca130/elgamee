import test from 'node:test';
import assert from 'node:assert/strict';
import {planDeEstudio} from '../dist/mapa-cursada.js';
import {crearSesion,colocar,corregir} from '../dist/mapa-agrupaciones.js';

const sesion=(filtro='extras',repaso={},repetir=null)=>crearSesion(planDeEstudio([],repaso),filtro,()=>.37,repetir);
const grupos=s=>s.rondas.flatMap(r=>r.grupos);
const ids=s=>grupos(s).map(g=>g.id).sort();
const validas=g=>g.nombres.map(n=>n.id);
const extras=['apicomplejos','cestodos','libres','trematodos'];

test('Extras incluye las cuatro consignas aunque ya se conozcan los nombres',()=>{
 const plan=planDeEstudio([]);
 assert.deepEqual(ids(crearSesion(plan)),extras);
 const sabe=Object.fromEntries(plan.consignas.flatMap(g=>validas(g).map(id=>[id,true])));
 assert.equal(planDeEstudio([],sabe).pendientes.length,0);
 assert.deepEqual(ids(sesion('extras',sabe)),extras);
});

test('Los filtros respetan las consignas desactivadas y los triatominos opcionales',()=>{
 const virus=['flavivirus','hanta','lenti','oculares'];
 assert.deepEqual(ids(sesion('virus')),virus);
 assert.equal(ids(sesion('parasitos')).length,10);
 assert.deepEqual(ids(sesion('todas')),[...ids(sesion('parasitos')),...virus].sort());
 const repaso={'incluir-triatominos':true,'incluir-libres':false};
 assert.deepEqual(ids(sesion('extras',repaso)),['apicomplejos','cestodos','trematodos','triatominos']);
 assert.ok(ids(sesion('parasitos',repaso)).includes('triatominos'));
 assert.deepEqual(ids(sesion('virus',repaso)),virus);
});

test('El reintento filtra por consigna y admite una sesión vacía',()=>{
 assert.deepEqual(ids(sesion('todas',{},['loffler','libres'])),['libres','loffler']);
 assert.deepEqual(sesion('extras',{},['loffler']).rondas,[]);
 const excluidas=Object.fromEntries(extras.map(id=>['incluir-'+id,false]));
 assert.deepEqual(sesion('extras',excluidas).rondas,[]);
});

test('Cada ronda contiene alternativas completas, sin repetir tarjetas ni superponer grupos',()=>{
 const plan=planDeEstudio([],{'incluir-triatominos':true});
 for(const azar of [()=>.03,()=>.65,()=>.97]){
  const s=crearSesion(plan,'todas',azar);
  assert.deepEqual(ids(s),plan.consignas.map(g=>g.id).sort());
  for(const r of s.rondas){
   assert.ok(r.grupos.length===1||r.grupos.length===2);
   assert.ok(r.grupos.some(g=>g.id===r.activa));
   assert.equal(r.resultado,null);
   const tarjetas=new Set(r.tarjetas.map(t=>t.id)),usadas=new Set();
   assert.equal(tarjetas.size,r.tarjetas.length);
   for(const g of r.grupos){
    assert.deepEqual(r.respuestas[g.id],[]);
    const original=plan.consignas.find(p=>p.id===g.id);
    assert.equal(g.cantidad,original.cantidad);
    assert.deepEqual(validas(g).sort(),validas(original).sort());
    for(const id of validas(g)){
     assert.ok(tarjetas.has(id),id);
     assert.ok(!usadas.has(id),id);
     usadas.add(id);
    }
   }
  }
 }
});

test('Una tarjeta se mueve de un grupo a otro y puede volver al banco sin duplicarse',()=>{
 const r=sesion().rondas.find(r=>r.grupos.length===2);
 const [a,b]=r.grupos,id=validas(a)[0];
 assert.equal(colocar(r,id,a.id),true);
 assert.equal(colocar(r,id,b.id),true);
 assert.deepEqual(r.respuestas[a.id],[]);
 assert.deepEqual(r.respuestas[b.id],[id]);
 assert.equal(colocar(r,id,null),true);
 assert.deepEqual(r.respuestas[b.id],[]);
 for(const x of validas(a).slice(0,a.cantidad))assert.equal(colocar(r,x,a.id),true);
 assert.equal(colocar(r,validas(b)[0],a.id),false);
 assert.equal(r.respuestas[a.id].length,a.cantidad);
});

test('Vale cualquier combinación correcta, incluso con géneros alternativos fuera de la cola',()=>{
 const [r]=sesion('extras',{},['cestodos']).rondas;
 const g=r.grupos[0],elegidas=validas(g).filter(id=>id!=='genero-dipylidium');
 assert.ok(elegidas.includes('genero-diphyllobothrium'));
 for(const id of elegidas)assert.equal(colocar(r,id,g.id),true);
 const resultado=corregir(r);
 assert.deepEqual(resultado,r.resultado);
 assert.equal(resultado[0].acierto,true);
 assert.deepEqual(new Set(resultado[0].bien),new Set(elegidas));
 assert.deepEqual(resultado[0].mal,[]);
 assert.deepEqual(resultado[0].faltan,[]);
});

test('Solo revelar permite corregir una respuesta incompleta',()=>{
 const [r]=sesion('parasitos',{},['loffler']).rondas;
 const g=r.grupos[0],[primera,...otras]=validas(g);
 colocar(r,primera,g.id);
 assert.equal(corregir(r),null);
 assert.equal(r.resultado,null);
 const [resultado]=corregir(r,true);
 assert.equal(resultado.acierto,false);
 assert.deepEqual(resultado.bien,[primera]);
 assert.deepEqual(new Set(resultado.faltan),new Set(otras));
});

test('Un error se atribuye a su grupo sin quitar el acierto del otro ni modificar el repaso',()=>{
 const plan=planDeEstudio([]),antes=structuredClone(plan);
 const r=crearSesion(plan,'extras',()=>.46).rondas.find(r=>r.grupos.length===2);
 const [a,b]=r.grupos[1].id==='trematodos'?[...r.grupos].reverse():r.grupos;
 const propias=validas(a),ajenas=validas(b),erronea=ajenas[b.cantidad];
 const bien=propias.slice(0,a.cantidad-1);
 for(const id of bien)colocar(r,id,a.id);
 colocar(r,erronea,a.id);
 for(const id of ajenas.slice(0,b.cantidad))colocar(r,id,b.id);
 const resultado=corregir(r),fallo=resultado.find(x=>x.id===a.id);
 assert.equal(resultado.find(x=>x.id===b.id).acierto,true);
 assert.equal(fallo.acierto,false);
 assert.deepEqual(fallo.mal,[erronea]);
 assert.deepEqual(new Set(fallo.bien),new Set(bien));
 assert.deepEqual(new Set(fallo.faltan),new Set(propias.slice(bien.length)));
 assert.deepEqual(plan,antes);
});

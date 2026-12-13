import test from 'node:test';
import assert from 'node:assert/strict';
import {planDeEstudio} from '../dist/mapa-cursada.js';
import {fichaNueva,marcar,personajes} from '../dist/mapa-estudio.js';
import {readBook,rootOf} from '../dist/mapa-modelo.js';

const consigna=(plan,id)=>plan.consignas.find(p=>p.id===id);
const extras=(plan,id)=>plan.pendientes.filter(x=>x.consigna===id).map(x=>x.nombre);
const completa=id=>{
 const ficha=fichaNueva(id);
 marcar(ficha,rootOf(ficha));
 return ficha;
};

test('La cursada agrupa estadios y serotipos, mantiene los alias ES/PT y abre la ficha existente',()=>{
 const quiste=fichaNueva('giardia-intestinalis-quiste');
 const {clases}=planDeEstudio([quiste]);
 assert.equal(new Set(clases.map(c=>c.nombre)).size,clases.length);
 const formas=clases.flatMap(c=>c.formas.map(f=>f.id));
 assert.equal(new Set(formas).size,formas.length);
 assert.ok(formas.length<personajes.size);
 const clase=id=>clases.find(c=>c.formas.some(f=>f.id===id));
 const giardia=clase('giardia-intestinalis-trofozoito');
 assert.equal(giardia.ficha,quiste.personaje);
 assert.equal(giardia.sabe,false);
 assert.equal(clase('toxoplasma-gondii-taquizoito').formas.length,3);
 assert.equal(clase('dengue-4').formas.length,4);
 assert.equal(clase('parainfluenza-2').formas.length,4);
 assert.equal(clase('taenia-saginata'),undefined);
 for(const [id,alias] of [['vih-1',[/VIH-1/i,/HIV-1/i]],['triatoma-infestans',[/vinchuca/i,/barbeiro/i]]]){
  const texto=clase(id).formas.map(f=>f.busqueda).join(' ');
  for(const palabra of alias)assert.match(texto,palabra);
 }
});

test('El nivel se elige por nombre y solo la comprensión completa suma en Parciales',()=>{
 const id='ascaris-lumbricoides-adulto';
 const ficha=completa('ascaris-lumbricoides-huevo'),antes=structuredClone(ficha);
 const clase=plan=>plan.clases.find(c=>c.id===id);
 assert.equal(clase(planDeEstudio([])).nivel,0);
 assert.equal(clase(planDeEstudio([ficha])).nivel,3);
 for(const [nivel,marca] of [false,1,2,true].entries()){
  for(const paginas of [[],[ficha]]){
   const plan=planDeEstudio(paginas,{[id]:marca});
   assert.equal(clase(plan).nivel,nivel);
   assert.equal(clase(plan).sabe,nivel===3);
   for(const pregunta of ['geohelmintos','loffler','monoxenos']){
    assert.equal(consigna(plan,pregunta).hechos,nivel===3?1:0);
   }
  }
 }
 assert.deepEqual(ficha,antes);
});

test('Solo las consignas activas con déficit agregan nombres a la cola',()=>{
 const plan=planDeEstudio([]);
 const faltan={cestodos:2,trematodos:2,apicomplejos:3,libres:2};
 for(const p of plan.consignas){
  assert.ok(p.fuente&&p.cantidad>0,p.id);
  assert.equal(p.hechos,0);
  assert.equal(extras(plan,p.id).length,faltan[p.id]??0,p.id);
  assert.equal(new Set(p.opciones.map(x=>x.nombre)).size,p.opciones.length);
  assert.ok(p.opciones.length>=p.cantidad,p.id);
 }
 assert.equal(new Set(plan.pendientes.map(x=>x.id)).size,plan.pendientes.length);
 assert.ok(plan.pendientes.every(x=>!x.enClase&&!x.sabe));
 const marcas=Object.fromEntries(plan.pendientes.map(x=>[x.id,true]));
 assert.equal(planDeEstudio([],marcas).pendientes.length,0);
 assert.equal(consigna(planDeEstudio([],marcas),'geohelmintos').completa,false);
});

test('Dos especies de Taenia valen un género y el género por sí solo no acredita la especie',()=>{
 const paginas=['taenia-solium-adulto','taenia-solium-cisticerco','taenia-saginata'].map(completa);
 const plan=planDeEstudio(paginas);
 assert.equal(consigna(plan,'cestodos').hechos,1);
 assert.equal(consigna(plan,'heteroxenos').hechos,1);
 const repaso={'genero-taenia':true,'genero-echinococcus':true,'genero-hymenolepis':true};
 const sinFichas=planDeEstudio([],repaso);
 assert.equal(consigna(sinFichas,'heteroxenos').hechos,0);
 assert.equal(consigna(sinFichas,'cestodos').hechos,3);
 assert.deepEqual(extras(sinFichas,'cestodos'),['Dipylidium']);
 repaso['genero-dipylidium']=true;
 assert.equal(consigna(planDeEstudio([],repaso),'cestodos').completa,true);
});

test('Una alternativa ya completada desplaza un extra y desactivar la consigna conserva el avance',()=>{
 const fichas=[completa('diphyllobothrium-latum')];
 const plan=planDeEstudio(fichas);
 assert.equal(extras(plan,'cestodos').length,1);
 assert.ok(consigna(plan,'cestodos').opciones.some(x=>x.sabe&&x.nombre==='Diphyllobothrium'));
 const repaso={'incluir-cestodos':false};
 assert.deepEqual(extras(planDeEstudio(fichas,repaso),'cestodos'),[]);
 repaso['incluir-cestodos']=true;
 assert.equal(consigna(planDeEstudio(fichas,repaso),'cestodos').hechos,1);
 repaso['genero-diphyllobothrium']=false;
 assert.equal(extras(planDeEstudio(fichas,repaso),'cestodos').length,2);
});

test('Las marcas se comparten entre consignas y los créditos se limitan a la cantidad pedida',()=>{
 const fichas=['ascaris-lumbricoides-huevo','ascaris-lumbricoides-adulto','dengue-3','dengue-2'].map(completa);
 const repaso={'ancylostoma-duodenale':true,'necator-americanus':true,'strongyloides-stercoralis':true,'trichuris-trichiura-adulto':true};
 const plan=planDeEstudio(fichas,repaso);
 for(const [id,cantidad] of [['geohelmintos',4],['loffler',3],['monoxenos',2]]){
  const p=consigna(plan,id);
  assert.equal(p.hechos,cantidad);
  assert.equal(p.completa,true);
 }
 assert.equal(consigna(plan,'flavivirus').hechos,1);
 assert.equal(consigna(planDeEstudio(fichas,{'dengue-1':false}),'flavivirus').hechos,0);
 assert.equal(consigna(planDeEstudio([],{ixodidae:true,argasidae:true}),'ectos').hechos,0);
});

test('Los triatominos se activan a pedido y el respaldo admite todas las marcas',()=>{
 const plan=planDeEstudio([]);
 assert.equal(consigna(plan,'triatominos').activa,false);
 const repaso={'incluir-triatominos':true,'triatoma-infestans':true};
 const activo=planDeEstudio([],repaso);
 assert.equal(consigna(activo,'triatominos').hechos,1);
 assert.deepEqual(extras(activo,'triatominos').sort(),['Panstrongylus','Rhodnius']);
 const ids=[...activo.clases.map(x=>x.id),...activo.consignas.flatMap(p=>['incluir-'+p.id,...p.opciones.map(x=>x.id)])];
 const marcas=Object.fromEntries(ids.map(id=>[id,true]));
 const libro=readBook({v:1,pages:[fichaNueva('triatoma-infestans')],repaso:marcas});
 assert.deepEqual(libro.repaso,marcas);
 assert.ok(planDeEstudio([],libro.repaso).consignas.every(p=>p.completa));
});

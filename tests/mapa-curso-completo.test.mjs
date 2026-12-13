import test from 'node:test';
import assert from 'node:assert/strict';
import {cursada} from '../dist/mapa-cursada.js';
import {bloquesDeCursada} from '../dist/mapa-bloques.js';
import {entradas,cargarTema,cargarFirma,temaPersonaje,temaEnlace,destacados} from '../dist/mapa-curso-indice.js';
import {repasos} from '../dist/mapa-repaso-datos.js';
import {sistemas,resolverCaso} from '../dist/mapa-simular-datos.js';
import {personajes} from '../dist/mapa-estudio.js';

test('Cursada cubre las nueve unidades, con acceso desde las 61 formas y los alias de estudio',()=>{
 const grupos=bloquesDeCursada(cursada);
 assert.equal(grupos.length,9);
 assert.equal(grupos.flatMap(g=>g.clases).length,46);
 assert.equal(entradas.size,46);
 const ids=new Set();
 for(const {id,formas} of cursada){
  const tema=temaPersonaje(id),meta=entradas.get(tema);
  assert.equal(meta.portada,id);
  assert.ok(meta.banco&&meta.guia);
  for(const f of formas){
   assert.ok(personajes.has(f.id));assert.equal(temaEnlace(f.id),tema);ids.add(f.id);
  }
 }
 assert.equal(ids.size,61);
 assert.equal(temaEnlace('VHB'),'hepatitis-b');
 assert.equal(temaEnlace('Áscaris'),'ascaris-lumbricoides-adulto');
 assert.equal(temaEnlace('vinchuca'),'triatoma-infestans');
 assert.equal(temaEnlace('chagas'),'chagas');
 assert.equal(temaEnlace('constructor'),undefined);
 assert.deepEqual(destacados.map(t=>t[2]),[7,6,5,4,4,4,3,3]);
 for(const [id] of destacados)assert.ok(entradas.has(id));
});

test('Cada caso admite tres hipótesis, con una solución y una explicación para cada elección',async()=>{
 const claves=new Set();
 let orales=0,decisiones=0;
 for(const [tema,meta] of entradas){
  const d=repasos[tema]||await cargarTema(tema);
  const grupos=sistemas[tema]||d.grupos;
  if(d.grupos)assert.equal(typeof (await cargarFirma(meta.paquete)).firma,'function');
  assert.equal(grupos.length,3);assert.equal(d.escenas.length,4);
  assert.ok(d.fuentes.length>0);
  const enlaces=new Set();
  for(const [nombre,url] of d.fuentes){
   assert.ok(nombre);assert.equal(new URL(url).protocol,'https:');
   assert.ok(!enlaces.has(url),tema);enlaces.add(url);
  }
  assert.equal(new Set(d.escenas.map(e=>e.pregunta)).size,4,tema);
  for(const e of d.escenas){
   for(const dato of [e.nombre,e.titulo,e.pregunta,e.respuesta,e.texto])assert.ok(dato.trim(),tema);
   orales++;
  }
  for(const g of grupos){
   assert.equal(new Set(g.opciones).size,3);assert.equal(g.opciones.length,3);
   assert.equal(g.casos.length,3);
   assert.ok(new Set(g.casos.map(c=>c.correcta)).size>=2,tema);
   for(const [i,c] of g.casos.entries()){
    assert.ok(c.pista&&c.razon&&c.medio&&c.salida&&c.entrada,tema);
    assert.ok(!claves.has(c.clave),tema);claves.add(c.clave);
    const opciones=g.opciones.map((_,j)=>resolverCaso(g,i,j));
    assert.equal(opciones.filter(x=>x.acierto).length,1);
    for(const r of opciones){
     assert.deepEqual(r.ruta,[c.entrada,c.medio,c.salida]);assert.ok(r.detalle.includes(c.razon));
     assert.doesNotMatch(r.detalle,/undefined|null/);decisiones++;
    }
   }
  }
 }
 assert.equal(claves.size,414);assert.equal(decisiones,1242);assert.equal(orales,184);
});

test('La viñeta sigue la exposición y el estadio real en los casos de comparación',async()=>{
 async function comprobar(tema,nombre,esperada,lado='destino'){
  const datos=await cargarTema(tema);
  const caso=datos.grupos.flatMap(g=>g.casos).find(k=>k.entrada===nombre);
  assert.equal(caso[lado],esperada,tema+' · '+nombre);
 }
 await comprobar('toxoplasma-gondii-taquizoito','Carne poco cocida','carne','origen');
 await comprobar('trichinella-spiralis','Brote familiar','chacinados','origen');
 await comprobar('ascaris-lumbricoides-adulto','Verdura con tierra','verduras','origen');
 await comprobar('trichuris-trichiura-adulto','Asimetría','huevoPlano');
 await comprobar('trichuris-trichiura-adulto','Relieve externo','huevoMamelonado');
 await comprobar('enterobius-vermicularis','Huevo en barril','huevoBipolar');
 await comprobar('ancylostoma-duodenale','Borde de la boca','placas');
 await comprobar('aedes-aegypti','Antes del vuelo','pupaAedes');
 const vinchuca=await cargarTema('triatoma-infestans');
 for(const [nombre,forma] of [['Miocardio','amastigota'],['Intestino medio','epimastigota'],['Sangre ingerida','tripomastigota']]){
  await comprobar('triatoma-infestans',nombre,forma);
  assert.ok(vinchuca.imagenes.includes('trypanosoma-cruzi-'+forma));
  assert.equal(temaPersonaje('trypanosoma-cruzi-'+forma),'chagas');
 }
 assert.equal(temaPersonaje('triatoma-infestans'),'triatoma-infestans');
});

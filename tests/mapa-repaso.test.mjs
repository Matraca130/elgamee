import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {temaPersonaje} from '../dist/mapa-curso-indice.js';
import {repasos,temaDeFicha,esRepaso} from '../dist/mapa-repaso-datos.js';
import {accesosParciales,botonRepaso,duracion,posicion,escenasDelCaso} from '../dist/mapa-repaso.js';
import {cuadro} from '../dist/mapa-repaso-arte.js';
import {sistemas} from '../dist/mapa-simular-datos.js';
import {personajes,fichaNueva} from '../dist/mapa-estudio.js';
import {initial} from '../dist/mapa-exemplos.js';
import {gerarPublicacao} from '../scripts/publicacao-atlas.mjs';
import {fileURLToPath} from 'node:url';

test('Auditoría del catálogo de parasitología y sus vectores',async()=>{
 const grupos={},nombres=new Set(),hashes=new Set();
 for(const f of personajes.values()){
  if(f.grupo==='Virus')continue;
  grupos[f.grupo]=(grupos[f.grupo]||0)+1;
  if(f.grupo!=='Vectores')nombres.add(f.nombre);
  assert.equal(f.imagen,'personajes-estudio/'+f.id+'.webp');
  const b=await readFile(new URL('../dist/'+f.imagen,import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');
  const hash=createHash('sha256').update(b).digest('hex');
  assert.ok(!hashes.has(hash),f.id);
  hashes.add(hash);
 }
 assert.deepEqual(grupos,{Protozoos:28,Helmintos:23,'Ectoparásitos':6,Vectores:4});
 assert.equal(nombres.size,47);
});

test('Una misma animación en cada forma, sin editar fichas ni confundir al vector',()=>{
 for(const [k,d] of Object.entries(repasos)){
  assert.equal(d.escenas.length,4);assert.ok(d.imagenes.includes(d.portada));
  for(const s of d.escenas)for(const key of ['nombre','titulo','texto','pregunta','respuesta'])assert.ok(s[key]);
  for(const id of d.imagenes){
   const f=fichaNueva(id),antes=structuredClone(f);
   const esperado=id==='triatoma-infestans'?id:k;
   assert.equal(temaDeFicha(f),esperado);assert.equal(temaPersonaje(id),esperado);
   assert.ok(botonRepaso(f).includes('data-repaso="'+esperado+'"'));
   assert.deepEqual(f,antes);
  }
 }
 assert.equal(temaDeFicha(initial().pages[0]),'chagas');
 assert.match(botonRepaso(fichaNueva('taenia-solium-adulto')),/data-repaso="taenia-solium-adulto"/);
 assert.match(botonRepaso(fichaNueva('aedes-aegypti')),/data-repaso="aedes-aegypti"/);
 assert.equal(botonRepaso(fichaNueva('taenia-saginata')),'');
 assert.equal(esRepaso('__proto__'),false);assert.equal(esRepaso('constructor'),false);
 assert.equal((accesosParciales('','').match(/data-repaso=/g)||[]).length,8);
 assert.ok(accesosParciales('HIDATIDOSIS','Helmintos').includes('data-repaso="hidatidosis"'));
 assert.equal(accesosParciales('Chagas','Virus'),'');
});
test('El reloj se detiene en el cuadro final y permite cambiar de etapa sin salteos',()=>{
 for(let i=0;i<4;i++){
  assert.deepEqual(posicion(i*duracion),{indice:i,t:0});
  assert.deepEqual(posicion((i+.5)*duracion),{indice:i,t:.5});
 }
 assert.deepEqual(posicion(-1),{indice:0,t:0});
 assert.deepEqual(posicion(32),{indice:3,t:1});
 assert.deepEqual(posicion(50),{indice:3,t:1});
});
test('Las 18 variantes conservan rótulos y foco entre Simular, Animación y Comparar',t=>{
 // Registrar las órdenes de texto y encuadre sin depender de fuentes ni de
 // una biblioteca de lienzo en el empaquetado del juego.
 const original=globalThis.Path2D;
 t.after(()=>{if(original)globalThis.Path2D=original;else delete globalThis.Path2D});
 const vacio=()=>{};
 globalThis.Path2D=class{constructor(){return new Proxy({},{get:()=>vacio})}};
 const gradiente=()=>({addColorStop:vacio});
 function vista(tema,i,clave,escenas){
  const rotulos=[],focos=[];
  const ctx=new Proxy({
   globalAlpha:1,createLinearGradient:gradiente,createRadialGradient:gradiente,
   fillText:txt=>rotulos.push(txt),arc:(x,y,r)=>{if(r>10)focos.push([x,y,r])}
  },{get:(obj,k)=>obj[k]??vacio});
  cuadro(ctx,tema,i,.97,{},clave,{escenas});
  return {rotulos,focos};
 }
 const finales=new Set();
 for(const [tema,grupos] of Object.entries(sistemas)){
  const d=repasos[tema];
  for(const [eje,g] of grupos.entries())for(const [caso,c] of g.casos.entries()){
   const elegido=escenasDelCaso(d,{eje,caso});
   const otro=escenasDelCaso(d,{eje,caso:(caso+1)%g.casos.length});
   const simular=vista(tema,c.escena,c.clave,d.escenas);
   assert.deepEqual(vista(tema,c.escena,'',elegido),simular,c.clave);
   assert.deepEqual(vista(tema,c.escena,c.clave,otro),simular,c.clave);
   if(['sana','ojo','barrera'].includes(c.clave)){
    assert.ok(simular.rotulos.includes(c.entrada));
    assert.ok(!vista(tema,c.escena,'',d.escenas).rotulos.includes(c.entrada));
   }
   finales.add(JSON.stringify(simular));
  }
 }
 assert.equal(finales.size,18);
});
test('El mapa para el PC incluye ambos dibujos animados y las imágenes de estudio',async()=>{
 const {assets,plan}=await gerarPublicacao(fileURLToPath(new URL('../dist',import.meta.url)));
 const archivos=['mapa-repaso.js','mapa-repaso-arte.js','mapa-repaso-datos.js','mapa-repaso.css',
  'mapa-simular.js','mapa-simular-datos.js','mapa-simular-arte.js','mapa-simular-huesped.js','mapa-simular.css','mapa-explorar.js','mapa-explorar.css'];
 for(const [k,d] of Object.entries(repasos)){
  archivos.push('mapa-repaso-'+k+'.js',...d.imagenes.map(id=>personajes.get(id).imagen));
 }
 for(const ruta of archivos){assert.ok(plan.web[ruta],ruta);assert.ok(assets['/'+ruta],ruta)}
});

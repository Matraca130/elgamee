import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas,cargarTema} from '../dist/mapa-curso-indice.js';
import {prepararTrazo} from '../dist/mapa-digitar-arte.js';
import {detalleVirus} from '../dist/mapa-firma-pistas.js';

test('Cada virus presenta nueve pistas visuales distintas sin usar el resultado',async()=>{
 let total=0;
 for(const [id,meta] of entradas){
  if(meta.grupo!=='Virus')continue;
  const {grupos,escenas}=await cargarTema(id),vistas=new Set();
  for(const caso of grupos.flatMap(g=>g.casos)){
   const {entrada,origen}=caso;
   const detalle=detalleVirus(id,{entrada,origen});
   assert.deepEqual(detalle,detalleVirus(id,caso));
   vistas.add(JSON.stringify(detalle));
   total++;
  }
  assert.equal(vistas.size,9,id);
  assert.equal(detalleVirus(id,escenas[3].caso),undefined);
 }
 assert.equal(total,234);
});

test('Los signos de hepatitis B y sus filas activas corresponden a las consignas',async()=>{
 const id='hepatitis-b',{grupos}=await cargarTema(id);
 const paneles=grupos[0].casos.map(c=>detalleVirus(id,c).panel);
 assert.deepEqual(paneles.map(p=>p.signos),['-+-','-++','---']);
 assert.deepEqual(paneles.map(p=>p.rotulos[p.foco]),['anti-HBs','anti-HBc total',undefined]);
 const fases=grupos[1].casos.map(c=>detalleVirus(id,c).panel);
 assert.deepEqual(fases.map(p=>p.signos),['++','-+','+-']);
});

test('Cada hito de dengue y de citomegalovirus conserva el día indicado',async()=>{
 for(const [id,valores] of [['dengue-1',[2,5,7]],['citomegalovirus',[8,12,40]]]){
  const {grupos}=await cargarTema(id);
  for(const [i,c] of grupos[0].casos.entries()){
   const {dias,indice}=detalleVirus(id,c);
   assert.equal(dias[indice],valores[i]);
   assert.ok(c.entrada.endsWith(' '+valores[i]));
  }
 }
});

test('Las nueve figuras de cada uno de los 46 temas se distinguen en pausa sin el aro, los textos ni el color',async t=>{
 // Se captura la geometría del dibujo central, sin el aro que depende del
 // texto escrito. La prueba funciona también en Node sin un lienzo nativo.
 const previo=globalThis.Path2D;
 t.after(()=>{if(previo)globalThis.Path2D=previo;else delete globalThis.Path2D});
 globalThis.Path2D=class{
  constructor(d){this.d=d}
  moveTo(...args){this.d=[["M",...args]]}
  lineTo(...args){this.d.push(["L",...args])}
  ellipse(...args){this.d=['ellipse',...args]}
  arc(...args){this.d=['arc',...args]}
 };
 const gradiente=()=>({addColorStop(){}});
 let total=0;
 for(const tema of entradas.keys()){
  const figuras=new Set();
  for(let eje=0;eje<3;eje++)for(let caso=0;caso<3;caso++){
   const trazo=await prepararTrazo('',{tema,eje,caso});
   const ordenes=[];
   const c=new Proxy({globalAlpha:1,createRadialGradient:gradiente,createLinearGradient:gradiente,fillText(){}},
    {get:(obj,k)=>obj[k]??((...args)=>ordenes.push([k,...args]))});
   trazo.firma(c,1);
   figuras.add(JSON.stringify(ordenes));
  }
  assert.equal(figuras.size,9,tema);
  total+=figuras.size;
 }
 assert.equal(total,414);
});

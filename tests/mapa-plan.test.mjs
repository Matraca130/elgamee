import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {leerRespuesta} from '../dist/mapa-plan.js';
import {zipPlan} from '../dist/mapa-plan-zip.js';
import {paquetePlan} from '../scripts/atlas-plan-paquete.mjs';

function stream(lineas){
 const bytes=new TextEncoder().encode(lineas.map(item=>JSON.stringify(item)+'\n').join(''));
 return new ReadableStream({start(c){
  for(const byte of bytes)c.enqueue(Uint8Array.of(byte));
  c.close();
 }});
}

test('el mapa muestra la respuesta por tramos incluso si el corte divide una tilde',async()=>{
 const textos=[];
 const fin=await leerRespuesta(stream([{delta:'Rama '},{delta:'fértil 🌱'},{texto:'Rama fértil 🌱'}]),s=>textos.push(s));
 assert.deepEqual(textos,['Rama ','Rama fértil 🌱']);
 assert.equal(fin,textos.at(-1));
});
test('un límite del plan o un corte nunca valida la respuesta parcial',async()=>{
 await assert.rejects(leerRespuesta(stream([{delta:'texto'}]),()=>{}),/se cortó/);
 await assert.rejects(leerRespuesta(stream([{delta:'texto'},{error:'Límite',limit:true}]),()=>{}),{message:'Límite',limit:true});
});

test('el ZIP público solo incluye el mapa y el lanzador, con permisos locales y sin apuntes',async()=>{
 const asset=data=>({base64:Buffer.from(data).toString('base64')});
 const assets={'/mapa-mental.html':asset('<head></head>'),'/mapa-chat.js':asset('moduloDelMapa'),
  '/personajes-estudio/uno.webp':asset('imagenDelMapa'),'/mis-mapas.json':asset('datosQueNoVan'),
  '/sesion.json':asset('datosQueNoVan'),'/index.html':asset('datosQueNoVan')};
 const spec=await paquetePlan(assets);
 const paquete=Buffer.concat(spec.partes.map(p=>Buffer.from(typeof p==='string'?p:assets[p.ruta].base64,'base64')));
 assert.equal(paquete.length,spec.length);
 assert.ok(paquete.includes('atlas-plan-local')&&paquete.includes('atlas-progresso-local'));
 assert.ok(paquete.includes('moduloDelMapa')&&paquete.includes('imagenDelMapa'));
 assert.ok(!paquete.includes('datosQueNoVan'));
 const readme=await readFile(new URL('../local/atlas-plan/LEEME.txt',import.meta.url));
 assert.ok(paquete.includes(readme));
 assert.ok(!paquete.includes('Atlas-Plan/mis-mapas.json'));
 assert.deepEqual(Buffer.from(zipPlan([],paquete)),paquete);
 const conCopia=zipPlan([['Atlas-Plan/mis-mapas.json',Buffer.from('soloEnElNavegador')]],paquete);
 assert.ok(Buffer.from(conCopia).includes('soloEnElNavegador'));
 assert.ok(!paquete.includes('soloEnElNavegador'));
});

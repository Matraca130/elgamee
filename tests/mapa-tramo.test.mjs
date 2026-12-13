import test from 'node:test';
import assert from 'node:assert/strict';
import {connect,find,makeNode,page,readBook,rootOf,setOlvido,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas,conectarEtapas,desconectarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {aplicarTramo,detectarTramo} from '../dist/mapa-tramo.js';

function comprobarTramo(p,tema,etapas,alReves){
 const ids=etapas.map(n=>n.id),antes=structuredClone(p);
 const extremos=alReves?[ids.at(-1),ids[0]]:[ids[0],ids.at(-1)];
 const propuesta=detectarTramo(p,...extremos);
 assert.equal(propuesta.ancla.id,tema.id);
 assert.deepEqual(propuesta.ids,ids);
 assert.deepEqual(p,antes);
 const resultado=aplicarTramo(p,...extremos);
 assert.equal(resultado.ancla.id,tema.id);
 assert.deepEqual(resultado.ids,ids);
 assert.deepEqual(p.nodes.map(n=>n.id),antes.nodes.map(n=>n.id));
 for(const campo of ['links','memory','olvidos'])assert.deepEqual(p[campo],antes[campo]);
 const copia=readBook({v:1,pages:[p]}).pages[0];
 for(const mapa of [p,copia]){
  const ciclo=find(mapa,tema.id).ciclo;
  assert.deepEqual(ciclo.etapas.map(e=>e.id),ids);
  assert.deepEqual(ciclo.enlaces.map(e=>[e.de,e.a]),ids.slice(1).map((id,i)=>[ids[i],id]));
  for(const id of ids)assert.equal(find(mapa,id).parent,tema.id);
 }
 return copia;
}

for(const alReves of [false,true]){
 test('Ascaris conserva el orden de escritura entre dos extremos elegidos '+(alReves?'al revés':'en orden'),()=>{
  const p=page('Ascaris lumbricoides'),c=makeNode(p,rootOf(p),'Ciclo biológico');
  const otro=makeNode(p,rootOf(p),'Morfología');
  const previo=makeNode(p,c,'Antes del tramo');
  const etapas=[makeNode(p,c,'atravessar mucosa','',{dy:175})];
  const detalle=makeNode(p,etapas[0],'Apunte de la primera etapa');
  const paralelo=makeNode(p,otro,'pulmão');
  for(const nombre of ['corrente sanguínea','fígado','coração','drenante','pulmão',
   'distribuição alveolar','entrada da boca'])etapas.push(makeNode(p,c,nombre));
  const posterior=makeNode(p,c,'Después del tramo');
  const antes=structuredClone(p);
  comprobarTramo(p,c,etapas,alReves);
  for(const n of [previo,posterior,detalle,paralelo,otro])assert.deepEqual(find(p,n.id),find(antes,n.id));
 });
}

test('Una cadena anidada conserva los desvíos, apuntes, enlaces y marcas al guardar y volver a abrir',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Recorrido');
 const a=makeNode(p,tema,'A'),b=makeNode(p,a,'B','Nota de B');
 const desvio=makeNode(p,b,'Otra vía'),detalle=makeNode(p,desvio,'Detalle');
 const c=makeNode(p,b,'C'),d=makeNode(p,c,'D');
 const nota=makeNode(p,d,'Nota final');
 p.memory.push({id:uid(),topic:b.id,text:'Recordar B'});
 setOlvido(p,c,true,'Revisar C');
 connect(p,detalle.id,d.id);
 const copia=comprobarTramo(p,tema,[a,b,c,d],true);
 assert.equal(find(copia,desvio.id).parent,b.id);
 assert.equal(find(copia,detalle.id).parent,desvio.id);
 assert.equal(find(copia,nota.id).parent,d.id);
 assert.equal(find(copia,b.id).note,'Nota de B');
 assert.equal(copia.memory[0].topic,b.id);
 assert.deepEqual(copia.olvidos,p.olvidos);
 assert.deepEqual(copia.links,p.links);
});

test('Extremos idénticos, ausentes o de ramas distintas no cambian el mapa',()=>{
 const p=page('Mapa'),izq=makeNode(p,rootOf(p),'Uno'),der=makeNode(p,rootOf(p),'Dos');
 const a=makeNode(p,izq,'A'),b=makeNode(p,der,'B');
 const antes=structuredClone(p);
 for(const fn of [detectarTramo,aplicarTramo]){
  for(const [inicio,fin] of [[a.id,a.id],[a.id,b.id],['ausente',b.id],[a.id,'ausente']]){
   assert.throws(()=>fn(p,inicio,fin));
   assert.deepEqual(p,antes);
  }
 }
});

test('El tramo A–B incluye la etapa intercalada D sin perder marcas, bifurcaciones ni la vuelta',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Ciclo biológico');
 const [a,b,c]=agregarEtapas(p,tema,[
  {titulo:'A',infectante:true,texto:'Salida'},
  {titulo:'B',texto:'Siguiente'},
  {titulo:'C',diagnostica:true,texto:'Vuelta'}
 ],'','cerrado');
 const [d]=agregarEtapas(p,tema,[{titulo:'D',lugar:'Lugar D'}],a);
 conectarEtapas(tema,a,c,'Alternativa');
 desconectarEtapas(tema,d,b);
 const antes=structuredClone(tema.ciclo);
 assert.deepEqual(detectarTramo(p,b,a).ids,[a,d,b]);
 aplicarTramo(p,b,a);
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),[a,d,b,c]);
 assert.deepEqual(tema.ciclo.etapas,antes.etapas);
 assert.deepEqual(tema.ciclo.enlaces.filter(e=>e.de!==d),antes.enlaces);
 assert.deepEqual(tema.ciclo.enlaces.filter(e=>e.de===d),[{de:d,a:b,texto:''}]);
});

test('Extender una secuencia previa integra solo los pasos hasta el nuevo extremo',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Secuencia');
 const [a,b]=agregarEtapas(p,tema,[{titulo:'A',texto:'Salida'},{titulo:'B'}]);
 const c=makeNode(p,tema,'C'),d=makeNode(p,tema,'D');
 makeNode(p,tema,'Después');
 assert.deepEqual(aplicarTramo(p,d.id,b).ids,[b,c.id,d.id]);
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),[a,b,c.id,d.id]);
 assert.deepEqual(tema.ciclo.enlaces,[
  {de:a,a:b,texto:'Salida'},{de:b,a:c.id,texto:''},{de:c.id,a:d.id,texto:''}
 ]);
});

test('Al extender A D B C hasta E, la etapa intercalada D no vuelve a entrar entre C y E',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Secuencia');
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B'},{titulo:'C'}]);
 const [d]=agregarEtapas(p,tema,[{titulo:'D',texto:'Hacia B'}],a);
 const e=makeNode(p,tema,'E').id;
 const antes=structuredClone(tema.ciclo.enlaces);
 assert.deepEqual(detectarTramo(p,c,e).ids,[c,e]);
 assert.deepEqual(aplicarTramo(p,e,c).ids,[c,e]);
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),[a,d,b,c,e]);
 assert.deepEqual(tema.ciclo.enlaces,[...antes,{de:c,a:e,texto:''}]);
});

test('Al extender desde el principio se incluyen también los pasos ya intercalados',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Recorrido');
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B'},{titulo:'C'}]);
 const [d]=agregarEtapas(p,tema,[{titulo:'D'}],a);
 const e=makeNode(p,tema,'E').id;
 assert.deepEqual(aplicarTramo(p,a,e).ids,[a,d,b,c,e]);
 assert.deepEqual(tema.ciclo.etapas.map(et=>et.id),[a,d,b,c,e]);
 assert.equal(tema.ciclo.enlaces.length,4);
});

test('Una cadena que atraviesa otro ciclo se rechaza sin desarmarlo',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Recorrido');
 const a=makeNode(p,tema,'Paso A'),b=makeNode(p,a,'Paso B');
 const [c,d]=agregarEtapas(p,b,[{titulo:'C'},{titulo:'D'}]);
 const antes=structuredClone(p);
 assert.throws(()=>aplicarTramo(p,a.id,d),/otro ciclo/);
 assert.deepEqual(p,antes);
 assert.deepEqual(detectarTramo(p,c,d).ids,[c,d]);
});

test('Reparar un tramo conserva la entrada del ciclo si el usuario la ocultó',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Ciclo');
 const [a,b]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B'}]);
 const ruta={hidden:true,exit:'auto',style:'auto'};
 find(p,a).route={...ruta};
 desconectarEtapas(tema,a,b);
 aplicarTramo(p,a,b);
 assert.deepEqual(find(p,a).route,ruta);
 assert.deepEqual(tema.ciclo.enlaces,[{de:a,a:b,texto:''}]);
});

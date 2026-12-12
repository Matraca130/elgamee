import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,readBook,rootOf,find} from '../dist/mapa-modelo.js';
import {fichaNueva,progreso} from '../dist/mapa-estudio.js';
import {agregarEtapas,cicloCerrado} from '../dist/mapa-ciclo-modelo.js';
import {plantillas,ejemplo,plantillaDe,ramaCiclo,leerSecuencia} from '../dist/mapa-ciclo-plantillas.js';
import {ubicaciones,dibujar} from '../dist/mapa-ciclo-vista.js';
import {centrarEtapa} from '../dist/mapa-vista.js';
import {prepararRevisao} from '../dist/mapa-revisao.js';

test('Ver en mapa centra una etapa sin reducir todo el ciclo a una miniatura',()=>{
 for(const [w,h] of [[390,720],[960,420],[1440,900]]){
  const frame={w,h,top:60,bottom:90,cx:w/2,cy:(h-30)/2};
  for(const y of [-3000,0,3000]){
   const etapa={x:450,y,w:250,h:104};
   for(const z of [.26,1,1.22]){
    const v=centrarEtapa({x:0,y:0,z},etapa,frame);
    assert.equal(v.z,Math.max(1,z));
    assert.ok(Math.abs(v.x+etapa.x*v.z-frame.cx)<.01);
    assert.ok(Math.abs(v.y+etapa.y*v.z-frame.cy)<.01);
   }
  }
 }
});

test('El ingreso rápido acepta saltos, flechas y datos opcionales, sin cortar nombres largos',()=>{
 const filas=leerSecuencia('  A | Agua | Ambiente → B | Tejidos\n C -> D\r\n');
 assert.deepEqual(filas.map(f=>f.titulo),['A','B','C','D']);
 assert.equal(filas[0].hospedador,'Ambiente');
 assert.equal(filas[1].lugar,'Tejidos');
 for(const s of ['',' → ','|Agua','a|b|c|d','x'.repeat(121)])assert.throws(()=>leerSecuencia(s));
});

test('Las dos vistas previas son independientes de la página y de las plantillas',()=>{
 for(const [clave,m] of Object.entries(plantillas)){
  const {p,ancla}=ejemplo(m),c=ancla.ciclo;
  assert.equal(plantillaDe(p),clave);
  assert.equal(cicloCerrado(ancla),true);
  assert.equal(c.etapas.length,clave==='ascaris'?7:6);
  assert.equal(c.etapas.some(t=>t.lugar==='Alvéolos'),clave==='ascaris');
  assert.equal(c.etapas.filter(t=>t.infectante).length,1);
  assert.equal(c.etapas.filter(t=>t.diagnostica).length,1);
  assert.equal(c.enlaces.at(-1).a,c.etapas[0].id);
  assert.equal(ramaCiclo(p,find(p,c.etapas[1].id)),ancla);
  assert.equal(readBook({v:1,pages:[p]}).pages[0].nodes[1].ciclo.enlaces.length,c.etapas.length);
  assert.match(prepararRevisao({page:p}).text,/\[3\] → \[4\]/);
  c.etapas[0].lugar='Cambiado';
  assert.equal(ejemplo(m).ancla.ciclo.etapas[0].lugar,'Heces');
 }
});

test('Las cuatro fichas reutilizan su tema, conservan el progreso y ordenan las etapas al intercalar',()=>{
 for(const m of Object.values(plantillas))for(const forma of ['huevo','adulto']){
  const p=fichaNueva(m.personaje.replace('adulto',forma)),tema=ramaCiclo(p),antes=progreso(p);
  const [a,b]=agregarEtapas(p,tema,leerSecuencia('A → B'));
  const [x]=agregarEtapas(p,tema,leerSecuencia('X'),a);
  const ids=p.nodes.map(n=>n.id);
  const sizes=new Map(ids.map(id=>[id,{w:100,h:44}]));
  for(const compact of [true,false]){
   const graph=layout(p,sizes,compact);
   assert.deepEqual(graph.map.get(tema.id).kids.map(q=>q.n.id),[a,x,b]);
   assert.deepEqual(p.nodes.map(n=>n.id),ids);
  }
  assert.equal(rootOf(p).id,tema.parent);
  assert.deepEqual(progreso(p),antes);
 }
});

test('En pantallas estrechas y anchas no se superponen etapas ni se recortan los extremos',()=>{
 for(const n of [1,2,3,4,5,6,7,10,21])for(const w of [300,390,544,545,630,820,1140]){
  const {puntos,h}=ubicaciones(n,w,440);
  for(const [i,q] of puntos.entries()){
   assert.ok(q.x-q.ancho/2>=0&&q.x+q.ancho/2<=w);
   assert.ok(q.y-q.alto/2>=0&&q.y+q.alto/2<=h);
   for(const r of puntos.slice(0,i))assert.ok(Math.abs(q.x-r.x)>=q.ancho||Math.abs(q.y-r.y)>=q.alto);
  }
 }
});

test('El repaso oculta títulos, ubicaciones y flechas de texto hasta revelar. Los rótulos se escapan',()=>{
 const {p,ancla}=ejemplo(plantillas.ascaris),id=ancla.ciclo.etapas[0].id;
 find(p,id).title='<img onerror="test">';
 const el={clientWidth:720,clientHeight:610};
 dibujar(el,p,ancla,id,false,new Set());
 assert.doesNotMatch(el.innerHTML,/onerror|Heces|Ingestión|faringe/);
 dibujar(el,p,ancla,id,false,new Set([id]));
 assert.match(el.innerHTML,/&lt;img onerror=&quot;test&quot;&gt;/);
 assert.doesNotMatch(el.innerHTML,/<img onerror|Ingestión|faringe/);
 dibujar(el,p,ancla,id,false,null);
 assert.equal((el.innerHTML.match(/marker-end=/g)||[]).length,7);
 assert.match(el.innerHTML,/Ingestión/);
});

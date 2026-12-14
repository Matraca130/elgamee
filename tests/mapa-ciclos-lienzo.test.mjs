import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find,layout,readBook,impedimentoFlecha} from '../dist/mapa-modelo.js';
import {propuesta,autorizacion} from '../dist/mapa-chat-control.js';
import {cicloNuevo} from '../dist/mapa-orbita-integracion.js';
import {presentarCiclo,encuadreCiclo,pasosDelRamo} from '../dist/mapa-ciclos-lienzo.js';
import {pedidoEdicao} from '../dist/mapa-tutor-pedido.js';

const plano=(p,movil=false)=>{
 const medidas=new Map(p.nodes.map(n=>[n.id,{w:movil?202:250,h:52}]));
 const graph=layout(p,medidas,movil);
 for(const q of graph.visible)q.box={l:q.x-q.w/2,r:q.x+q.w/2,t:q.y-q.h/2,b:q.y+q.h/2};
 return graph;
};
test('el ciclo de la Guía sigue disponible para editar con el Tutor después de recargar',()=>{
 const p=mapaLibre('Taller'),tema=makeNode(p,p.nodes[0],'Unidad');
 const ancla=makeNode(p,tema,'Ciclo de redacción');
 const anterior=makeNode(p,ancla,'Leer','Apunte propio');
 tema.collapsed=ancla.collapsed=true;
 const plan=propuesta(p,tema.id,'Armame el ciclo de redacción: Leer → Escribir → Revisar ↺');
 autorizacion(p,plan).confirmar(p,(q,id)=>{
  const cambio=cicloNuevo(p,q);
  assert.equal(presentarCiclo(q,cambio,id),ancla.id);
  const copia=readBook({v:1,pages:[q]}).pages[0];
  assert.equal(find(copia,anterior.id).note,'Apunte propio');
  assert.equal(cambio.ids.length,3);
  assert.deepEqual(pasosDelRamo(copia,ancla.id),cambio.ids);
  const graph=plano(copia);
  assert.ok(cambio.ids.every(i=>graph.map.get(i)?.box));
  const {contexto}=pedidoEdicao(copia,{no:find(copia,ancla.id),falas:[]},'Ampliá el ciclo');
  const datos=JSON.parse(contexto);
  assert.equal(datos.conexoes.length,3);
  assert.equal(datos.conexoes.at(-1)[1],datos.conexoes[0][0]);
  assert.ok(!contexto.includes(anterior.id));
 });
 assert.equal(tema.collapsed,true);
});
test('las vías se ordenan en la columna compartida. El detalle nuevo se pliega y las notas previas quedan visibles',()=>{
 const p=mapaLibre('Ensayo'),tema=makeNode(p,p.nodes[0],'Ciclo');
 const lectura=makeNode(p,tema,'Leer'),nota=makeNode(p,lectura,'Nota mía');
 const texto='- Ciclo > Ruta breve: Leer → Escribir → Revisar ↺\n- Ciclo > Ruta larga: Leer → Escribir → Corregir → Revisar ↺\n- Ciclo > Escribir > Elegir → Sintetizar';
 const plan=propuesta(p,p.nodes[0].id,'',texto,'automatica',{pregunta:'Hacé el ciclo del ensayo'});
 autorizacion(p,plan).confirmar(p,(q,id)=>{
  const cambio=cicloNuevo(p,q);
  presentarCiclo(q,cambio,id);
  const [breve,larga,detalle]=q.secuencias;
  assert.equal(find(q,breve.ids[1]).collapsed,true);
  assert.equal(impedimentoFlecha(q,breve.ids.at(-1),breve.ids[0]),'sequence');
  for(const movil of [false,true]){
   const graph=plano(q,movil);
   const puntos=larga.ids.map(i=>graph.map.get(i));
   assert.equal(new Set(puntos.map(t=>t.x)).size,1);
   assert.ok(puntos.every((t,i)=>!i||t.box.t>puntos[i-1].box.b));
   assert.ok(graph.map.get(nota.id).box);
   assert.ok(!graph.map.get(detalle.ids[0]).box);
   const w=movil?350:1280,h=movil?780:800;
   const cam=encuadreCiclo(graph,cambio.ids,{w,h,top:80,bottom:100,cx:w/2,cy:(h-20)/2});
   assert.ok(cam.z>=.82);
   for(const {box} of puntos){
    assert.ok(box.l*cam.z+cam.x>0&&box.r*cam.z+cam.x<w);
    assert.ok(box.t*cam.z+cam.y>80&&box.b*cam.z+cam.y<h-100);
   }
  }
 });
});
test('una ruta de 60 etapas prioriza el principio legible sin reducir todo el mapa a una miniatura',()=>{
 const p=mapaLibre('Curso'),ancla=makeNode(p,p.nodes[0],'Ciclo');
 const ids=Array.from({length:60},(_,i)=>makeNode(p,ancla,'Tema '+(i+1)).id);
 p.secuencias=[{id:'orden',nombre:'Ruta de estudio',ids,cerrado:false}];
 const antes=structuredClone(p);
 const graph=plano(p,true),cam=encuadreCiclo(graph,ids,{w:360,h:720,top:60,bottom:90,cx:180,cy:345});
 assert.ok(cam.z>=.82);
 assert.ok(graph.map.get(ids[0]).box.t*cam.z+cam.y>60);
 assert.ok(graph.map.get(ids[3]).box.b*cam.z+cam.y<630);
 assert.deepEqual(p,antes);
});

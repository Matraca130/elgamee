import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find} from '../dist/mapa-modelo.js';
import {propuesta,autorizacion} from '../dist/mapa-chat-control.js';
import {aplicarEstructura} from '../dist/mapa-estructura.js';
import {geometriaOrbita} from '../dist/mapa-orbita.js';
import {presentarCiclo,pasosDelRamo} from '../dist/mapa-ciclos-lienzo.js';
import {anclasOrbitales,cicloNuevo,tieneOrbitas} from '../dist/mapa-orbita-integracion.js';
import {rutasOrbitales} from '../dist/mapa-orbita-modelo.js';

test('una vista previa puede recorrerse sin consumir la autorización ni cambiar el mapa',()=>{
 const p=mapaLibre('Lectura'),original=structuredClone(p);
 const plan=propuesta(p,p.nodes[0].id,'Creá un ciclo cerrado: Elegir → Leer → Resumir → Reescribir → Repasar','','');
 const permiso=autorizacion(p,plan),vista=structuredClone(p);
 aplicarEstructura(vista,plan.estructura);
 const cambio=cicloNuevo(p,vista);
 assert.equal(tieneOrbitas(p),false);
 assert.deepEqual(p,original);
 assert.equal(cambio.ruta,rutasOrbitales(vista)[0].id);
 assert.equal(rutasOrbitales(vista)[0].cerrada,true);
 let guardado;
 const guardar=(q,id)=>{
  const ancla=q.nodes.find(n=>n.ciclo);
  assert.equal(ancla.title,'Ciclo');
  assert.equal(presentarCiclo(q,cicloNuevo(p,q),id),ancla.id);
  assert.equal(ancla.collapsed,false);
  assert.equal(tieneOrbitas(q),true);
  guardado=q;
 };
 assert.equal(permiso.confirmar(p,guardar),true);
 assert.equal(permiso.confirmar(p,guardar),false);
 assert.equal(cicloNuevo(guardado,guardado),null);
 assert.deepEqual(p,original);
});

test('dos vías comparten un solo acceso sin ocultar apuntes y dejan el recorrido desplegado',()=>{
 for(const previo of [false,true]){
  const p=mapaLibre('Texto'),raiz=p.nodes[0],tema=makeNode(p,raiz,'Ciclo');
  if(previo)makeNode(p,tema,'Resumen previo');
  const texto='- Ciclo > Ruta corta: Leer → Escribir → Entregar ↺\n- Ciclo > Ruta larga: Leer → Escribir → Revisar → Entregar ↺';
  const plan=propuesta(p,raiz.id,'',texto,'automatica',{pregunta:'Armá el ciclo de redacción'});
  autorizacion(p,plan).confirmar(p,q=>{
   const cambio=cicloNuevo(p,q),accesos=anclasOrbitales(q);
   assert.equal(accesos.size,1);
   assert.equal(accesos.get(tema.id),cambio.ruta);
   assert.deepEqual(cambio.ids,pasosDelRamo(q,tema.id));
   assert.equal(presentarCiclo(q,cambio,raiz.id),tema.id);
   assert.equal(!!find(q,tema.id).collapsed,false);
   assert.equal(q.secuencias.length,2);
  });
 }
});

test('la órbita respeta el sentido y deja un hueco al final de cada ruta abierta',()=>{
 for(const [w,h] of [[308,348],[390,350],[521,320],[670,390],[1040,492]]){
  for(let n=2;n<=6;n++)for(const cerrada of [true,false]){
   const pts=geometriaOrbita(n,cerrada,w,h);
   assert.equal(pts.filter(p=>p.linea).length,n-(cerrada?0:1));
   assert.equal(Boolean(pts.at(-1).linea),cerrada);
   const ancho=w>=670?(w>800?186:166):Math.min(150,w*(w<=520&&n>=4?.32:.38));
   for(const [i,a] of pts.entries()){
    assert.ok(a.x>=ancho/2&&a.x<=w-ancho/2&&a.y>=32&&a.y<=h-32);
    assert.doesNotMatch(a.linea+a.giro,/NaN|Infinity/);
    for(const b of pts.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=ancho||Math.abs(a.y-b.y)>=62);
   }
  }
 }
});

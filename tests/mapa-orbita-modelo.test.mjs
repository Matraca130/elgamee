import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,mapaLibre,readBook,rootOf} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {ejemplo,plantillas} from '../dist/mapa-ciclo-plantillas.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {elegirOrbita,rutasOrbitales} from '../dist/mapa-orbita-modelo.js';

const pasos=r=>r.etapas.flatMap(e=>e.pasos);
const ids=r=>pasos(r).map(p=>p.id);

test('lee secuencias previas, respeta la dirección y no cierra por el nombre del tema',()=>{
 const p=mapaLibre('Ciclo anual'),raiz=rootOf(p);
 const [a,b,c]=['Primavera','Verano','Otoño'].map(t=>makeNode(p,raiz,t).id);
 p.secuencias=[{id:'uno',ids:[a]},{id:'ruta',ids:[a,b,c]}];
 p.links=[{a:c,b:a}];
 const [vista]=rutasOrbitales(p);
 assert.equal(vista.id,'s:ruta');
 assert.equal(vista.cerrada,false);
 assert.deepEqual(ids(vista),[a,b,c]);
 assert.equal(pasos(vista)[2].enlaces[0].dirigido,false);
 p.links[0].arrow=true;
 assert.equal(rutasOrbitales(p)[0].cerrada,true);
 p.secuencias[1].cerrado=false;
 assert.equal(rutasOrbitales(p)[0].cerrada,false);
 assert.equal(elegirOrbita([],a),undefined);
});

test('resuelve rutas con tramos comunes y subciclos por ID sin duplicar ni mover el mapa',()=>{
 const p=mapaLibre('Flujo editorial'),tema=makeNode(p,rootOf(p),'Edición');
 const [a,b,c,d,e]=['Relevar','Escribir','Publicar','Revisar','Corregir'].map(t=>makeNode(p,tema,t));
 const [x,y,z]=['Fuentes','Argumentos','Documentos'].map(t=>makeNode(p,b,t));
 const w=makeNode(p,y,'Ejemplos');
 const j=makeNode(p,y,'Casos');
 const libre=makeNode(p,b,'Apunte','Texto del alumno');
 guardarSecuencia(p,'anidada',[w.id,j.id]);
 guardarSecuencia(p,'detalle',[z.id,x.id,y.id],{nombre:'Escritura'});
 guardarSecuencia(p,'normal',[a.id,b.id,c.id],{nombre:'Edición rápida',cerrado:true});
 guardarSecuencia(p,'otra',[a.id,b.id,d.id,e.id,c.id],{nombre:'Con revisión',cerrado:true});
 const original=structuredClone(p);
 const rutas=rutasOrbitales(p),r=elegirOrbita(rutas,tema.id);
 assert.deepEqual(p,original);
 assert.equal(r.titulo,'Edición rápida');
 assert.equal(r.cerrada,true);
 assert.equal(r.padre,'');
 assert.deepEqual(r.etapas[0].rutas,[]);
 assert.deepEqual(r.etapas[1].rutas,['s:detalle','s:otra']);
 assert.deepEqual(r.etapas[2].rutas,[]);
 const paso=pasos(r)[1];
 assert.equal(paso.compartido,true);
 assert.deepEqual(paso.detalles.map(d=>d.id),[z.id,x.id,y.id,libre.id]);
 assert.equal(paso.detalles.at(-1).nota,libre.note);
 assert.equal(elegirOrbita(rutas,x.id).padre,r.id);
 assert.equal(elegirOrbita(rutas,w.id).padre,'s:detalle');
 assert.deepEqual(paso.enlaces.map(a=>[a.id,a.principal]),[[c.id,true],[d.id,false]]);
 assert.equal(elegirOrbita(rutas,libre.id).id,r.id);
 assert.deepEqual(rutasOrbitales(readBook({v:1,pages:[p]}).pages[0]),rutas);
 b.title='Redactar';libre.note='Actualizado';
 const ahora=elegirOrbita(rutasOrbitales(p),r.id);
 assert.equal(ahora.etapas[1].titulo,'Redactar');
 assert.equal(pasos(ahora)[1].detalles.at(-1).nota,'Actualizado');
 assert.equal(paso.titulo,'Escribir');
});

test('agrupa 50 pasos por los encabezados reales y conserva los 50 en el orden original',()=>{
 const p=mapaLibre('Proyecto');
 const grupos=['Plan','Diseño','Construcción','Evaluación','Entrega'].map(t=>makeNode(p,rootOf(p),t));
 const lista=Array.from({length:50},(_,i)=>makeNode(p,grupos[Math.floor(i/10)],'Paso '+(i+1)).id);
 guardarSecuencia(p,'larga',lista);
 const [r]=rutasOrbitales(p);
 assert.deepEqual(r.etapas.map(et=>et.titulo),grupos.map(n=>n.title));
 assert.deepEqual(ids(r),lista);
 assert.equal(r.etapas.every(et=>et.pasos.length===10),true);
});

test('proyecta de dos a seis etapas sin recortar rutas largas ni unir homónimos',()=>{
 const p=mapaLibre('Ruta sin metadatos'),raiz=rootOf(p);
 const lista=Array.from({length:137},(_,i)=>makeNode(p,raiz,'Tarea '+(i%10),'Nota '+i,{pulse:i%13===0}).id);
 for(let i=2;i<=lista.length;i++){
  const tramo=lista.slice(0,i);
  guardarSecuencia(p,'larga',tramo);
  const [r]=rutasOrbitales(p);
  assert.ok(r.etapas.length>=2&&r.etapas.length<=6);
  assert.equal(r.etapas.every(et=>et.pasos.length>=1),true);
  assert.deepEqual(ids(r),tramo);
  assert.equal(pasos(r).at(-1).nota,'Nota '+(i-1));
  assert.ok(pasos(r)[0].etiquetas.includes('Esencial'));
 }
});

test('descompone grafos nativos sólo por sus aristas, con retornos, desvíos y etiquetas',()=>{
 for(const plantilla of Object.values(plantillas)){
  const {p,ancla}=ejemplo(plantilla),antes=structuredClone(p);
  const rutas=rutasOrbitales(p);
  assert.deepEqual(p,antes);
  assert.equal(rutas[0].id,'c:'+ancla.id);
  assert.equal(rutas[0].cerrada,true);
  const enlaces=[];
  for(const r of rutas){
   assert.equal(new Set(ids(r)).size,ids(r).length);
   for(const paso of pasos(r)){
    for(const salida of paso.enlaces)if(salida.principal)enlaces.push([paso.id,salida.id,salida.texto]);
   }
   if(r.padre)assert.ok(rutas.find(pr=>pr.id===r.padre).etapas.some(et=>et.rutas.includes(r.id)));
  }
  assert.deepEqual(enlaces.sort(),ancla.ciclo.enlaces.map(e=>[e.de,e.a,e.texto]).sort());
  for(const e of ancla.ciclo.etapas){
   const paso=rutas.flatMap(pasos).find(p=>p.id===e.id);
   assert.ok(paso.etiquetas.includes(e.lugar)&&paso.etiquetas.includes(e.hospedador));
   assert.equal(paso.etiquetas.includes('Infectante'),e.infectante);
   assert.equal(paso.etiquetas.includes('Diagnóstica'),e.diagnostica);
  }
 }
});

test('mantiene un subciclo nativo editable desde una secuencia y no une dos tramos cortados',()=>{
 const p=mapaLibre('Agenda'),a=makeNode(p,rootOf(p),'Semana'),b=makeNode(p,rootOf(p),'Fin de semana');
 guardarSecuencia(p,'agenda',[a.id,b.id]);
 const [l,m,j,v]=agregarEtapas(p,a,['Lunes','Martes','Jueves','Viernes'].map(titulo=>({titulo})));
 a.ciclo.enlaces.splice(1,1);
 const rutas=rutasOrbitales(p),r=elegirOrbita(rutas,'s:agenda');
 assert.equal(rutas.length,3);
 assert.deepEqual(r.etapas[0].rutas,['c:'+a.id,'c:'+a.id+':1']);
 assert.deepEqual(rutas.filter(s=>s.tipo==='ciclo').map(ids),[[l,m],[j,v]]);
 assert.ok(rutas.every(r=>!r.cerrada));
});

test('no superpone varias rutas hijas ni inventa salidas al coincidir en el final',()=>{
 const p=mapaLibre('Lectura');
 const [a,b,c]=['Fuente A','Fuente B','Comparar'].map(t=>makeNode(p,rootOf(p),t));
 const [x,y,z]=['Anotar','Evaluar','Revisar'].map(t=>makeNode(p,c,t).id);
 guardarSecuencia(p,'a',[a.id,c.id]);
 guardarSecuencia(p,'b',[b.id,c.id]);
 guardarSecuencia(p,'x',[x,z]);
 guardarSecuencia(p,'y',[y,z]);
 const rutas=rutasOrbitales(p),destino=rutas[0].etapas.at(-1);
 assert.deepEqual(destino.rutas,['s:x','s:y','s:b']);
 assert.deepEqual(destino.pasos[0].enlaces,[]);
 assert.deepEqual(destino.pasos[0].detalles,[]);
 assert.equal(rutas[1].etapas.at(-1).rutas.includes('s:a'),true);
});

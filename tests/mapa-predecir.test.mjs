import test from 'node:test';
import assert from 'node:assert/strict';
import {crearRecorrido,tramoVisible} from '../dist/mapa-predecir.js';
import {conexionesPalabra,explorarPalabra} from '../dist/mapa-explorar.js';
import {ejemplo,plantillas} from '../dist/mapa-ciclo-plantillas.js';

const pagina=(ids,secuencias=[])=>({
 nodes:ids.map(id=>({id,title:id})),
 secuencias:secuencias.map(ids=>({ids})),
});
const nombres=pasos=>pasos.map(n=>n.nombre);
const elegir=(ruta,id)=>ruta.avanzar(ruta.opciones().find(n=>n.id===id));

function bifurcada(){
 const pasos=['Huevo','Larvas','Hígado','Pulmón','Quiste'];
 const p=pagina(pasos,[['Larvas','Hígado']]);
 p.nodes.forEach(n=>n.parent='Ciclo');
 p.nodes.push({id:'Ciclo',ciclo:{
  etapas:pasos.map(id=>({id})),
  enlaces:[['Huevo','Larvas'],['Larvas','Hígado'],['Larvas','Pulmón'],['Hígado','Quiste'],['Pulmón','Quiste']].map(([de,a])=>({de,a})),
 }});
 p.links=[{a:'Larvas',b:'Quiste'}];
 return p;
}

function conSubciclos(){
 const p=pagina(['Raíz','6','7','8','A','B','C','D','E','F'],[['A','8']]);
 function ciclo(ancla,ids,cerrar=true){
  const etapas=ids.map(id=>({id}));
  const enlaces=ids.slice(1).map((a,i)=>({de:ids[i],a}));
  if(cerrar)enlaces.push({de:ids.at(-1),a:ids[0]});
  p.nodes.find(n=>n.id===ancla).ciclo={etapas,enlaces};
  for(const id of ids)p.nodes.find(n=>n.id===id).parent=ancla;
 }
 ciclo('Raíz',['6','7','8']);
 ciclo('7',['A','B','C']);
 ciclo('B',['D'],false);
 ciclo('D',['E','F'],false);
 p.nodes.find(n=>n.id==='7').title='Puerta';
 p.nodes.find(n=>n.id==='D').title='Paso único';
 return p;
}

test('El subciclo conserva el camino y solo pregunta por sus flechas, incluso al pasar por otro nivel',()=>{
 const p=conSubciclos(),original=structuredClone(p);
 assert.equal(crearRecorrido(p,'Raíz'),null);
 const r=crearRecorrido(p,'6');
 assert.equal(r.entrar(),null);
 assert.ok(elegir(r,'7'));
 assert.deepEqual(nombres([...r.actual().salidas]),['8']);
 const sub=r.entrar();
 assert.equal(sub.superior,r);
 assert.deepEqual(nombres(sub.camino),['A']);
 assert.deepEqual(nombres([...sub.actual().salidas]),['B']);
 assert.ok(!sub.opciones().some(n=>n.id==='8'));
 assert.ok(elegir(sub,'B'));
 assert.equal(r.entrar(),sub);
 const uno=sub.entrar();
 assert.ok(uno.fin());
 assert.deepEqual(nombres(uno.camino),['Paso único']);
 const profundo=uno.entrar();
 assert.ok(elegir(profundo,'F'));
 assert.ok(profundo.fin());
 assert.equal(profundo.superior.superior.actual().id,'B');
 assert.ok(elegir(sub,'C'));
 assert.ok(elegir(sub,'A'));
 assert.ok(sub.vuelta);
 assert.deepEqual(nombres(r.camino),['6','Puerta']);
 assert.ok(elegir(r,'8'));
 assert.ok(elegir(r,'6'));
 assert.ok(r.vuelta);
 assert.deepEqual(p,original);
});

test('Un último paso con subciclo admite práctica. Repetir solo afecta al nivel elegido y sus hijos',()=>{
 const p=conSubciclos();
 const r=crearRecorrido(p,'D');
 assert.ok(r.fin());
 const sub=r.entrar();
 assert.ok(elegir(sub,'F'));
 assert.equal(sub.superior.entrar().actual().id,'F');
 sub.reiniciar();
 assert.equal(r.actual().id,'D');
 assert.equal(r.entrar().actual().id,'E');
 assert.ok(elegir(sub,'F'));
 r.reiniciar();
 assert.equal(r.entrar().actual().id,'E');
});

test('La entrada al subciclo no marca ramas probadas. El cierre de vuelta no lo vuelve a ofrecer',()=>{
 const p=conSubciclos();
 p.nodes[0].ciclo.enlaces.push({de:'7',a:'6'});
 const r=crearRecorrido(p,'7');
 assert.ok(r.entrar());
 assert.ok(elegir(r,'8'));
 assert.ok(elegir(r,'6'));
 assert.ok(elegir(r,'7'));
 assert.ok(r.fin());
 assert.equal(r.entrar(),null);
 assert.ok(r.otraRama());
 assert.ok(r.entrar());
 assert.equal(r.probada(r.opciones().find(n=>n.id==='8')),true);
 assert.equal(r.probada(r.opciones().find(n=>n.id==='6')),false);
});

test('Se puede pasar por las dos ramas de Larvas y corregir únicamente el paso errado',()=>{
 const p=bifurcada(),original=structuredClone(p);
 const r=crearRecorrido(p,'Huevo');
 assert.equal(elegir(r,'Larvas'),true);
 const t=tramoVisible(r,true);
 assert.equal(t.previo.nombre,'Huevo');
 assert.equal(t.centro.nombre,'Larvas');
 assert.equal(t.siguiente,undefined);
 assert.equal(t.final.nombre,'Quiste');
 assert.equal(t.terminado,false);
 assert.deepEqual(nombres(r.opciones()),['Hígado','Pulmón','Quiste']);
 assert.equal(elegir(r,'Quiste'),false);
 assert.deepEqual(nombres(r.camino),['Huevo','Larvas']);
 assert.equal(elegir(r,'Hígado'),true);
 assert.equal(tramoVisible(r,false).siguiente.nombre,'Hígado');
 assert.equal(tramoVisible(r,true).centro.nombre,'Hígado');
 assert.equal(elegir(r,'Quiste'),true);
 assert.equal(r.fin(),true);
 assert.equal(tramoVisible(r,false).terminado,true);
 assert.equal(r.otraRama(),true);
 assert.equal(r.probada(r.opciones()[0]),true);
 assert.deepEqual(nombres(r.camino),['Huevo','Larvas']);
 assert.equal(elegir(r,'Pulmón'),true);
 assert.equal(elegir(r,'Quiste'),true);
 assert.equal(tramoVisible(r,false).siguiente.nombre,'Pulmón');
 assert.equal(r.otraRama(),false);
 assert.deepEqual(p,original);
});

test('Empezar en una bifurcación muestra su antecedente real sin adelantar la respuesta',()=>{
 const r=crearRecorrido(bifurcada(),'Larvas');
 assert.deepEqual(nombres(r.camino),['Larvas']);
 assert.equal(tramoVisible(r,true).previo.nombre,'Huevo');
 assert.equal(r.actual().salidas.size,2);
});

test('Los temas y los enlaces libres se exploran sin convertirse en pasos de una práctica',()=>{
 const p=pagina(['A','B','C'],[['A','B'],['A','B'],['B','fantasma','C']]);
 p.nodes[2].parent='B';
 p.links=[{a:'C',b:'B'}];
 assert.equal(crearRecorrido(p,'B'),null);
 assert.equal(crearRecorrido(p,'C'),null);
 assert.equal(crearRecorrido(p,'fantasma'),null);
 const r=crearRecorrido(p,'A');
 assert.deepEqual(nombres(r.opciones()),['B']);
 assert.equal(elegir(r,'B'),true);
 assert.equal(r.fin(),true);
 assert.equal(r.vuelta,false);
 assert.equal(elegir(r,'A'),false);
});

test('Una vuelta termina al reencontrar una etapa. Se retoma primero la última bifurcación pendiente',()=>{
 const p=pagina(['A','B','C','D'],[['A','B','C'],['B','A'],['A','D']]);
 const r=crearRecorrido(p,'A');
 for(const id of ['B','A'])assert.ok(elegir(r,id));
 assert.equal(r.vuelta,true);
 assert.equal(r.fin(),true);
 assert.equal(elegir(r,'D'),false);
 assert.ok(r.otraRama());
 assert.equal(r.actual().nombre,'B');
 assert.equal(r.vuelta,false);
 assert.ok(elegir(r,'C'));
 assert.equal(tramoVisible(r,false).final,null);
 assert.ok(r.otraRama());
 assert.equal(r.actual().nombre,'A');
 assert.ok(elegir(r,'D'));
 assert.equal(r.bifurcacion(),-1);
});

test('No marca como distractor una palabra con el mismo nombre que un destino válido',()=>{
 const p=pagina(['A','B','C'],[['A','B','C']]);
 p.nodes[2].title='B';
 const r=crearRecorrido(p,'A');
 assert.deepEqual(nombres(r.opciones()),['B']);
});

test('La práctica y la exploración reconocen todas las flechas de cada plantilla sin editar la ficha',()=>{
 for(const modelo of Object.values(plantillas)){
  const {p,ancla}=ejemplo(modelo),copia=structuredClone(p);
  for(const {id} of ancla.ciclo.etapas){
   const caminos=conexionesPalabra(p,id).despues.map(s=>s.nodo.id);
   const r=crearRecorrido(p,id);
   assert.deepEqual(r?[...r.actual().salidas].map(n=>n.id):[],caminos);
   if(!r)continue;
   let pasos=0;
   while(!r.fin()){
    assert.ok(++pasos<=p.nodes.length);
    assert.ok(r.avanzar([...r.actual().salidas][0]));
   }
  }
  assert.deepEqual(p,copia);
 }
});

// Sólo se sustituye el DOM. El reloj y las acciones pertenecen al propio panel.
function montar(t,{animar=true,reducir=false,p=bifurcada(),id='Larvas'}={}){
 let cuadro,reloj=0,observando=false,cambio;
 const vista={matches:reducir,addEventListener:(_,f)=>cambio=f,removeEventListener:()=>cambio=null};
 class Elemento{
  hijos=[];partes=new Map();
  classList={add(){},remove(){}};
  get firstElementChild(){return this.hijos[0]}
  get childElementCount(){return this.hijos.length}
  querySelector(k){
   if(!this.partes.has(k)){
    const el=new Elemento();
    el.parentNode=this;this.partes.set(k,el);
   }
   return this.partes.get(k);
  }
  append(...ns){for(const n of ns){if(typeof n==='object')n.parentNode=this;this.hijos.push(n)}}
  replaceChildren(...ns){this.hijos=[];this.append(...ns)}
  contains(n){return n===this||!!n?.parentNode&&this.contains(n.parentNode)}
  setAttribute(k,v){this[k]=v}
  focus(){document.activeElement=this}
  showModal(){}
  close(){this.onclose()}
  remove(){this.parentNode=null}
  getBoundingClientRect(){return {left:10,top:0,width:40,height:20,right:50,bottom:20}}
  getTotalLength(){return 42}
  getPointAtLength(t){return {x:t,y:0}}
 }
 const body=new Elemento();
 const globales={
  document:{body,getElementById:()=>null,createElement:()=>new Elemento(),createElementNS:()=>new Elemento()},
  ResizeObserver:class{observe(){observando=true}disconnect(){observando=false}},
  requestAnimationFrame:f=>{cuadro=f;return 1},cancelAnimationFrame:()=>cuadro=null,
  matchMedia:()=>vista,getComputedStyle:()=>({flexDirection:'row'})
 };
 for(const [k,value] of Object.entries(globales)){
  const antes=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>antes?Object.defineProperty(globalThis,k,antes):delete globalThis[k]);
 }
 const original=structuredClone(p);
 explorarPalabra({pagina:p,id,recorrer:true,animar});
 const dialog=body.firstElementChild,seccion=dialog.firstElementChild;
 const el=s=>seccion.querySelector(s);
 const elegir=nombre=>el('.xp-opciones').hijos.find(e=>e.textContent===nombre).onclick();
 function esperar(){
  for(let i=0;i<24&&cuadro;i++){
   const dibujar=cuadro;
   cuadro=null;dibujar(reloj+=100);
  }
 }
 function cerrar(){
  dialog.close();
  assert.ok(!cuadro&&!observando&&!cambio);
  assert.deepEqual(p,original);
 }
 return {el,elegir,esperar,cerrar,animando:()=>!!cuadro};
}

test('La luz espera en la etapa del desvío y al volver. Es posible continuar sin entrar otra vez',t=>{
 const {el,esperar,cerrar,animando}=montar(t,{p:conSubciclos(),id:'6'});
 esperar();esperar();
 assert.ok(!animando());
 assert.equal(el('.xp-subciclo').hidden,false);
 assert.equal(el('.xp-avanzar').hidden,false);
 assert.match(el('.xp-mensaje').textContent,/Puerta/);
 el('.xp-subciclo').onclick();
 esperar();esperar();
 assert.ok(!animando());
 assert.match(el('.xp-indice span').textContent,/Subciclo de «Puerta» · Etapa 2/);
 el('.xp-subciclo').onclick();
 assert.match(el('.xp-mensaje').textContent,/Paso único/);
 assert.equal(el('.xp-retomar').hidden,false);
 el('.xp-retomar').onclick();
 assert.match(el('.xp-mensaje').textContent,/«B»/);
 assert.equal(document.activeElement,el('.xp-avanzar'));
 el('.xp-regresar').onclick();
 esperar();
 assert.ok(!animando());
 assert.match(el('.xp-mensaje').textContent,/Puerta/);
 el('.xp-subciclo').onclick();
 assert.match(el('.xp-mensaje').textContent,/«B»/);
 el('.xp-avanzar').onclick();
 esperar();esperar();
 assert.match(el('.xp-mensaje').textContent,/Cerraste una vuelta en «A»/);
 assert.equal(el('.xp-indice span').textContent,'Subciclo de «Puerta» · Etapa 1');
 el('.xp-retomar').onclick();
 assert.equal(el('.xp-indice span').textContent,'Etapa 2');
 el('.xp-avanzar').onclick();
 assert.match(el('.xp-mensaje').textContent,/«8»/);
 esperar();esperar();
 assert.match(el('.xp-mensaje').textContent,/Cerraste una vuelta en «6»/);
 cerrar();
});

test('Predecir cada paso permite entrar y retomar sin revelar el siguiente paso del ciclo',t=>{
 const {el,elegir,cerrar,animando}=montar(t,{p:conSubciclos(),id:'7',reducir:true});
 assert.equal(el('.xp-indice span').textContent,'Etapa 2');
 el('input').checked=true;
 el('input').onchange();
 assert.equal(el('.xp-avanzar').hidden,true);
 el('.xp-subciclo').onclick();
 elegir('B');
 el('.xp-regresar').onclick();
 assert.match(el('.xp-mensaje').textContent,/después de «Puerta»/);
 assert.equal(document.activeElement,el('.xp-opciones').firstElementChild);
 assert.equal(el('.xp-avanzar').hidden,true);
 elegir('8');
 assert.match(el('.xp-mensaje').textContent,/después de «8»/);
 assert.ok(!animando());
 cerrar();
});

test('El diálogo se detiene en la elección, permite pausar la luz y cancela el reloj al salir',t=>{
 const {el,elegir,esperar,cerrar,animando}=montar(t);
 assert.ok(animando());
 esperar();
 assert.ok(!animando());
 assert.match(el('.xp-mensaje').textContent,/Larvas/);
 elegir('Quiste');
 assert.match(el('.xp-mensaje').textContent,/más adelante/);
 elegir('Pulmón');
 assert.ok(animando());
 el('.xp-pausa').onclick();
 esperar();
 assert.match(el('.xp-mensaje').textContent,/Pulmón/);
 assert.ok(!animando());
 el('.xp-pausa').onclick();esperar();
 assert.equal(el('.xp-otra').hidden,false);
 assert.match(el('.xp-mensaje').textContent,/Completaste/);
 el('.xp-otra').onclick();
 elegir('Hígado');
 assert.ok(animando());
 cerrar();
});

test('En movimiento reducido o con efectos pausados, el jugador controla cada paso sin temporizadores',t=>{
 for(const modo of [{animar:false},{reducir:true}]){
  const {el,elegir,cerrar,animando}=montar(t,modo);
  assert.equal(el('.xp-pausa').hidden,true);
  assert.equal(el('.xp-avanzar').hidden,true);
  elegir('Pulmón');
  assert.equal(el('.xp-avanzar').hidden,false);
  assert.equal(animando(),false);
  el('.xp-avanzar').onclick();
  assert.match(el('.xp-mensaje').textContent,/Completaste/);
  el('.xp-reiniciar').onclick();
  el('input').checked=true;
  el('input').onchange();
  elegir('Hígado');
  assert.equal(el('.xp-avanzar').hidden,true);
  elegir('Quiste');
  assert.match(el('.xp-mensaje').textContent,/Completaste/);
  assert.equal(animando(),false);
  cerrar();
 }
});

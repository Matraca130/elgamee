import test from 'node:test';
import assert from 'node:assert/strict';
import {reparto,evolucion} from '../dist/mapa-evolucion.js';

test('Cada sector crece con su rama más extensa hasta diez, sin sumar ramas pequeñas',()=>{
 const ramas=Array.from({length:90},(_,id)=>({sector:id%4,masa:1,id}));
 const inicial=reparto(ramas);
 assert.equal(inicial.length,4);
 assert.ok(inicial.every(({hija})=>!hija));
 for(let n=2;n<=10;n++){
  ramas[5].masa=n;
  const estado=reparto(ramas);
  assert.equal(estado[1].radio,(52+n*4)/100);
  assert.equal(estado[1].hija,n===10?.56:0);
  assert.deepEqual(estado[2],inicial[2]);
 }
 ramas[1].masa=10;
 assert.equal(reparto(ramas)[1].hija,.63);
 for(const rama of ramas)rama.masa=2000;
 assert.ok(reparto(ramas).every(({radio,hija})=>radio===.92&&hija===.92));
});

function nodos(...masas){
 const lista=[{id:0}];
 for(const [i,masa] of masas.entries()){
  for(let j=1;j<=masa;j++)lista.push({id:i*100+j,parent:j===1?0:i*100+j-1});
 }
 return lista;
}

function simular(t){
 const capas=new Set(),cola=new Set(),animaciones=[];
 const contraste={matches:false,addEventListener(_,fn){this.revisar=fn}};
 const mocks={
  matchMedia:()=>contraste,
  requestAnimationFrame(fn){cola.add(fn);return fn},
  cancelAnimationFrame(fn){cola.delete(fn)}
 };
 for(const [k,v] of Object.entries(mocks)){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
 }
 const estilo=()=>({setProperty(k,v){this[k]=v}});
 const doc={hidden:false,createElement(tipo){
  const el={tipo,style:estilo(),children:[],closest:()=>null,append(n){this.children.push(n)},
   remove(){capas.delete(this)},setAttribute(){},animate(frames){
    assert.ok(frames.every(f=>!('scale' in f)));
    const a={cancel(){this.cancelada=true}};animaciones.push(a);return a;
   }};
  el.getContext=()=>({canvas:el,setTransform(){},save(){},restore(){},scale(){},rotate(){},
   drawImage(){},translate(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}});
  return el;
 }};
 const inactivas=new Set();
 const tablero={style:{'--tamanho-galaxias':'1.35'},matches(selector){
  for(const clase of inactivas)if(selector.includes('.'+clase))return false;
  return true;
 }};
 const cielo={style:estilo(),clientWidth:1280,clientHeight:800,ownerDocument:doc,append(el){capas.add(el)}};
 const astro=(x,y)=>({offsetLeft:x,offsetTop:y});
 const fondo={style:estilo(),children:[astro(750,130),astro(410,690)]};
 const ui=evolucion(tablero,cielo,fondo,astro(130,150),astro(1100,690));
 return {ui,tablero,cielo,fondo,capas,cola,animaciones,inactivas,contraste,doc};
}

test('Cargar o volver a un mapa restaura sus cuatro hijas sin repetir la emisión ni tocar el tamaño manual',t=>{
 const {ui,tablero,cielo,fondo,capas,cola,animaciones}=simular(t);
 assert.deepEqual(Object.keys(ui).sort(),['actualizar','revisar']);
 const completo=nodos(10,10,10,10,10);
 ui.actualizar('a',completo);
 assert.equal(capas.size,4);
 const hijas=[...capas];
 for(const [i,hija] of hijas.entries()){
  assert.equal(hija.tipo,'div');
  assert.equal(hija.className,'galaxia-hija');
  assert.equal(hija.children[0].tipo,'canvas');
  assert.ok(hija.style.transform.includes(i%2?'scaleY(0.68)':'scaleY(0.48)'));
  assert.equal(hija.style['--radio-hija'],i?'0.56':'0.63');
  assert.equal((i===0||i===3?cielo:fondo).style['--radio-'+i],'0.92');
 }
 ui.actualizar('b',nodos(1));
 assert.ok(hijas.every(h=>h.hidden));
 ui.actualizar('a',completo);
 assert.ok(hijas.every(h=>!h.hidden));
 assert.equal(capas.size,4);
 assert.equal(cola.size,0);
 assert.equal(animaciones.length,0);
 assert.equal(tablero.style['--tamanho-galaxias'],'1.35');
});

test('Cruzar diez una vez inicia una sola emisión. Revisar la detiene al pausar u ocultar el cielo',t=>{
 const {ui,capas,cola,animaciones,inactivas,contraste,doc}=simular(t);
 for(const motivo of ['fx-active','fx-hidden','fx-dense','dragging','fx-cosmos','fx-stars','pestaña','contraste']){
  ui.actualizar('a',nodos(1,9));
  ui.actualizar('a',nodos(1,10));
  assert.equal(cola.size,1);
  assert.equal(capas.size,3);
  const [hija,onda]=capas;
  assert.equal(onda.style.transform,'translate(540px,-80px)');
  const animacion=animaciones.at(-1);
  ui.actualizar('a',nodos(1,11));
  assert.equal(animaciones.at(-1),animacion);
  assert.ok(!animacion.cancelada);
  if(motivo==='pestaña')doc.hidden=true;
  else if(motivo==='contraste')contraste.matches=true;
  else inactivas.add(motivo);
  if(motivo==='contraste')contraste.revisar();
  else ui.revisar();
  assert.equal(cola.size,0,motivo);
  assert.ok(animacion.cancelada);
  assert.equal(capas.size,1);
  assert.equal(hija.hidden,false);
  doc.hidden=contraste.matches=false;
  inactivas.clear();
  ui.revisar();
  assert.equal(cola.size,0);
 }
});

test('Una edición en pausa solo actualiza la masa. Pegar varias ramas juntas crea una sola onda',t=>{
 const {ui,capas,cola,inactivas}=simular(t);
 ui.actualizar('a',nodos(9));
 inactivas.add('fx-active');
 ui.actualizar('a',nodos(10));
 inactivas.clear();
 ui.revisar();
 ui.actualizar('a',nodos(10));
 assert.equal(cola.size,0);
 assert.equal(capas.size,1);
 ui.actualizar('a',nodos(10,10,10,10,10));
 assert.equal(cola.size,1);
 assert.equal(capas.size,6);
 ui.actualizar('b',nodos(10,10,10,10,10));
 assert.equal(cola.size,0);
 assert.equal(capas.size,4);
});

test('El borde se extiende en su sector y la hija sigue creciendo tras el décimo tópico sin repetir el Big Bang',t=>{
 const {ui,capas,cielo,fondo,cola,animaciones,tablero}=simular(t);
 ui.actualizar('a',nodos(3,4,1,6));
 const cerca=cielo.style,lejos=fondo.style;
 assert.deepEqual([cerca['--radio-0'],lejos['--radio-1'],lejos['--radio-2'],cerca['--radio-3']],['0.64','0.68','0.56','0.76']);
 for(let n=4;n<=10;n++){
  ui.actualizar('a',nodos(n,4,1,6));
  assert.equal(Number(cerca['--radio-0']),(52+4*n)/100);
  assert.equal(lejos['--radio-1'],'0.68');
  assert.equal(cerca['--radio-3'],'0.76');
 }
 const [hija]=capas;
 const [textura]=hija.children;
 assert.equal(hija.style['--radio-hija'],'0.56');
 for(let n=11;n<=31;n++){
  ui.actualizar('a',nodos(n,4,1,6));
  assert.equal(Number(hija.style['--radio-hija']),Math.min(92,56+(n-10)*2)/100);
  assert.equal(cerca['--radio-0'],'0.92');
  assert.deepEqual(hija.children,[textura]);
  assert.equal(cola.size,1);
  assert.equal(animaciones.length,1);
 }
 ui.actualizar('a',nodos(9,4,1,6));
 assert.ok(hija.hidden);
 assert.equal(cerca['--radio-0'],'0.88');
 assert.equal(cola.size,0);
 assert.equal(tablero.style['--tamanho-galaxias'],'1.35');
});

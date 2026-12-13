import test from 'node:test';
import assert from 'node:assert/strict';
import {sortearCielo,abrirUniverso} from '../dist/mapa-cielos.js';
import {cieloDelMapa} from '../dist/mapa-galaxia.js';
import {galaxiasMapa} from '../dist/mapa-galaxias.js?v=cielos-2';

test('Cada apertura cambia de esquina, familias y nebulosa y reserva destinos propios para las cuatro ondas',()=>{
 const formas=new Set(),nebulosas=new Set(),planetas=new Set(),soles=new Set();
 let anterior;
 for(let i=0;i<512;i++){
  const plan=sortearCielo(anterior,Math.imul(2654435761,i));
  assert.deepEqual(plan,sortearCielo(anterior,Math.imul(2654435761,i)));
  assert.notEqual(plan.esquina,anterior?.esquina);
  assert.notEqual(plan.discos[0].forma,anterior?.discos[0].forma);
  assert.notEqual(plan.gigante.variante,anterior?.gigante.variante);
  assert.notEqual(plan.nube.variante,anterior?.nube.variante);
  assert.notEqual(plan.sol.variante,anterior?.sol.variante);
  assert.notEqual(plan.gigante.variante,plan.vecino.variante);
  assert.equal(new Set(plan.discos.map(d=>d.forma)).size,8);
  assert.equal(new Set(plan.ondas).size,4);
  assert.ok(plan.ondas.every((n,j)=>Number.isInteger(n)&&n>=0&&n<8&&n!==anterior?.ondas[j]));
  assert.ok(Number.isFinite(plan.sol.giro));
  if(anterior){
   const ultimas=anterior.discos.slice(0,4).map(d=>d.forma);
   assert.ok(plan.discos.slice(0,4).every(d=>!ultimas.includes(d.forma)));
   const ultimos=[anterior.gigante.variante,anterior.vecino.variante];
   assert.ok([plan.gigante.variante,plan.vecino.variante].every(v=>!ultimos.includes(v)));
  }
  const todos=[...plan.discos,plan.gigante,plan.sol,plan.vecino];
  for(const {x,y} of todos){
   assert.ok(x>.05&&x<.95&&y>.1&&y<.9);
   assert.ok(Math.abs(x-.5)>.28||Math.abs(y-.5)>.265);
  }
  for(let j=0;j<4;j++){
   const madre=plan.discos[j],hija=plan.discos[j+4];
   assert.equal(madre.y>.5,hija.y>.5);
   assert.ok(Math.abs(madre.x-hija.x)>.08);
   formas.add(madre.forma);
  }
  planetas.add(plan.gigante.variante);soles.add(plan.sol.variante);nebulosas.add(plan.nube.variante);
  anterior=plan;
 }
 assert.deepEqual([formas.size,planetas.size,soles.size,nebulosas.size],[15,8,8,8]);
});

test('Al recargar la pestaña se agota cada repertorio y sólo se guardan índices visuales',t=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 t.after(()=>{
  if(descriptor)Object.defineProperty(globalThis,'sessionStorage',descriptor);
  else delete globalThis.sessionStorage;
 });
 let valor='dato ilegible';
 const almacen={
  getItem(clave){assert.equal(clave,'atlas-cielos-2');return valor},
  setItem(clave,v){assert.equal(clave,'atlas-cielos-2');valor=v}
 };
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:almacen});
 const cielos=Array.from({length:8},()=>abrirUniverso());
 const cuatro=cielos.slice(0,4);
 assert.equal(new Set(cuatro.flatMap(p=>p.discos.slice(0,4).map(d=>d.forma))).size,15);
 assert.equal(new Set(cuatro.flatMap(p=>[p.gigante.variante,p.vecino.variante])).size,8);
 assert.equal(new Set(cuatro.map(p=>p.esquina)).size,4);
 assert.equal(new Set(cielos.map(p=>p.nube.variante)).size,8);
 assert.equal(new Set(cielos.map(p=>p.sol.variante)).size,8);
 assert.equal(new Set(cielos.slice(0,2).flatMap(p=>p.ondas)).size,8);
 const historial=JSON.parse(valor);
 assert.deepEqual(Object.keys(historial).sort(),['esquinas','galaxias','nubes','ondas','planetas','soles']);
 for(const grupo of Object.values(historial)){
  assert.deepEqual(Object.keys(grupo).sort(),['turno','usados']);
  assert.ok([...grupo.turno,...grupo.usados].every(Number.isInteger));
 }
 valor=JSON.stringify({soles:{usados:[1,1,-1]},galaxias:{turno:[0,0],usados:['1']}});
 assert.equal(abrirUniverso().historial.galaxias.usados.length,4);
 almacen.getItem=almacen.setItem=()=>{throw new Error('sin almacenamiento')};
 const plan=abrirUniverso();
 assert.equal(plan.discos.length,8);
 assert.notEqual(plan.nube.variante,abrirUniverso(plan).nube.variante);
});

test('Cambiar de página reutiliza los lienzos, cancela el cielo anterior y conserva la variante al mover la cámara',t=>{
 const pendientes=[],dibujos=[],trabajadores=[],eventos={},cuadros=new Set();
 const estilo=()=>({setProperty(k,v){this[k]=v}});
 const doc={hidden:false,addEventListener(){},createElement(tipo){
  const el={ownerDocument:doc,style:estilo(),children:[],setAttribute(){},
   closest:()=>board,offsetWidth:210,offsetLeft:230,offsetTop:720,
   append(h){h.parentElement=this;this.children.push(h)},
   get firstElementChild(){return this.children[0]},
   remove(){const a=this.parentElement.children;a.splice(a.indexOf(this),1)}
  };
  if(tipo==='canvas'){
   const ctx={canvas:el,setTransform(){},fillRect(){},arc(){},fill(){},beginPath(){},save(){},restore(){},
    translate(){},rotate(){},scale(){},clearRect(){},createRadialGradient(){return {addColorStop(){}}},
    drawImage(img){if(img.id)dibujos.push(img.id)}};
   el.getContext=()=>ctx;
  }
  return el;
 }};
 const cielo=doc.createElement('div'),fondo=doc.createElement('div');
 Object.assign(cielo,{clientWidth:1363,clientHeight:868,id:'stars'});fondo.id='galaxias';
 const board={ownerDocument:doc,querySelector:s=>s==='#stars'?cielo:fondo,
  matches:()=>true,addEventListener(k,f){eventos[k]=f},getBoundingClientRect:()=>({left:0,top:0})};
 const entorno={
  document:doc,window:{innerWidth:1363,devicePixelRatio:1,addEventListener(){}},
  ResizeObserver:class {observe(){}},MutationObserver:class {observe(){}},
  matchMedia:()=>({matches:false,addEventListener(){}}),
  getComputedStyle:()=>({getPropertyValue:()=>''}),
  requestAnimationFrame:f=>{cuadros.add(f);return f},cancelAnimationFrame:f=>cuadros.delete(f),
  Worker:class {
   constructor(){trabajadores.push(this)}
   terminate(){this.fin=true}
   postMessage(p){pendientes.push([this,p])}
  },
  OffscreenCanvas:class {getContext(){return {drawImage(){}}}transferToImageBitmap(){}}
 };
 for(const [k,v] of Object.entries(entorno)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 const entregar=([w,p])=>{
  let cerrado=false;
  w.onmessage({data:{id:p.id,imagen:{id:p.id,close(){cerrado=true}},coste:4}});
  assert.ok(cerrado);
 };
 const ficha=(id,n=1)=>({id,nodes:Array.from({length:n+1},(_,i)=>({id:i,parent:i-1}))});
 const ui=cieloDelMapa(board);
 ui.actualizar(ficha('inicio'));
 galaxiasMapa(fondo);
 assert.equal(pendientes.length,8);
 const viejos=pendientes.splice(0),capas=[...cielo.children,...fondo.children];
 const posiciones=()=>capas.map(c=>[c.style.left,c.style.top]);
 const antes=posiciones();
 ui.actualizar(ficha('segunda',9));
 assert.ok(trabajadores[0].fin);
 assert.notDeepEqual(posiciones(),antes);
 const nuevos=pendientes.splice(0);
 assert.equal(nuevos.length,8);
 for(const trabajo of [...nuevos,...viejos])entregar(trabajo);
 assert.deepEqual(dibujos,nuevos.map(([,p])=>p.id));
 const segunda=posiciones();
 ui.zoom(.4);ui.zoom(1.2);
 ui.actualizar(ficha('segunda',9));
 ui.actualizar(ficha('segunda',8));
 assert.deepEqual(posiciones(),segunda);
 assert.equal(pendientes.length,0);
 // Colocar las galaxias del simulador lejos del gigante antes de probar la cámara.
 for(const el of capas)if(el.className!=='astro-distante planetas')el.offsetLeft=950;
 eventos.pointermove({pointerType:'mouse',clientX:230,clientY:720,target:board});
 for(const fn of [...cuadros]){cuadros.delete(fn);fn(10)}
 const vista=pendientes.shift();
 assert.equal(vista[1].tipo,'planetas');
 assert.deepEqual(vista[1].disco,nuevos[0][1].disco);
 eventos.pointerdown();
 ui.actualizar(ficha('segunda',10));
 assert.equal(cielo.children.length,9,'una hija y dos capas temporales');
 const hija=cielo.children[6],primeraPos=hija.style.left;
 ui.actualizar(ficha('otra',10));
 assert.equal(cielo.children.length,7);
 assert.equal(cielo.children[6],hija);
 assert.notEqual(hija.style.left,primeraPos);
 assert.equal(cuadros.size,0,'abrir una rama ya formada no repite el Big Bang');
 assert.ok(capas.every(c=>cielo.children.includes(c)||fondo.children.includes(c)));
 assert.equal(fondo.children.length,2);
 // Una respuesta de perspectiva tardía puede liberarse, pero nunca pintarse.
 entregar(vista);
 vista[0].onerror();
 assert.ok(!dibujos.includes(vista[1].id));
 ui.actualizar(ficha('otra',9));
 ui.actualizar(ficha('otra',10),true);
 assert.equal(cuadros.size,0,'reactivar el universo respeta lo creado con el fondo oculto');
});

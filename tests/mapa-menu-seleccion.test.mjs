import test from 'node:test';
import assert from 'node:assert/strict';
import {menuSeleccion} from '../dist/mapa-menu-seleccion.js';

function ejemplo(){
 const area={left:70,top:90,right:870,bottom:690};
 const pantalla={clientWidth:1000,clientHeight:800};
 const estilos=new Map(),clases=new Set(),titulos=[];
 const board={
  ownerDocument:{documentElement:pantalla},
  getBoundingClientRect:()=>area,
  querySelectorAll:s=>{assert.equal(s,'.node .title-text');return titulos}
 };
 const barra={
  offsetWidth:170,offsetHeight:100,
  classList:{add:c=>clases.add(c),remove:c=>clases.delete(c)},
  style:{setProperty:(k,v)=>estilos.set(k,v),removeProperty:k=>estilos.delete(k)}
 };
 let lecturas=0;
 function titulo(left,top,right,bottom,marcado=false){
  titulos.push({
   getBoundingClientRect:()=>{lecturas++;return {left,top,right,bottom}},
   closest:s=>s==='.multi-elegida'&&marcado
  });
 }
 const punto=()=>['--menu-x','--menu-y'].map(k=>parseFloat(estilos.get(k)));
 return {menu:menuSeleccion(board,barra),board,barra,estilos,clases,pantalla,area,punto,titulo,lecturas:()=>lecturas};
}

test('El menú se ancla al final de la selección en coordenadas del tablero y se limpia al cerrar',()=>{
 const {menu,clases,punto,estilos}=ejemplo();
 assert.equal(menu.activo(),false);
 menu.abrir(370,290);
 assert.ok(menu.activo()&&clases.has('junto-raton'));
 assert.deepEqual(punto(),[311,211]);
 menu.abrir(865,685);
 assert.deepEqual(punto(),[614,484]);
 menu.cerrar();menu.mover();menu.cerrar();
 assert.equal(menu.activo(),false);
 assert.equal(estilos.size,0);
 assert.ok(!clases.has('junto-raton'));
});

test('Al elegir cuadrante protege primero las palabras seleccionadas y mide cada título una vez',()=>{
 const {menu,titulo,punto,lecturas}=ejemplo();
 titulo(397,315,403,321,true);
 titulo(396,203,479,231,true);
 titulo(228,225,310,247,true);
 titulo(210,302,350,384);
 menu.abrir(370,290);
 assert.deepEqual(punto(),[119,211]);
 assert.equal(lecturas(),4);
});

test('La barra evita también los títulos sin marcar y elige la menor superficie tapada',()=>{
 const {menu,titulo,punto}=ejemplo();
 titulo(406,302,420,335);
 menu.abrir(370,290);
 assert.deepEqual(punto(),[119,211]);
 titulo(218,316,320,355);
 titulo(410,214,420,221);
 titulo(219,216,335,268);
 menu.mover();
 assert.deepEqual(punto(),[311,89]);
});

test('El borde de pantalla y los cambios de tamaño mantienen el menú dentro del tablero',()=>{
 const {menu,punto,pantalla,area,barra}=ejemplo();
 menu.abrir(833,660);
 pantalla.clientWidth=523;pantalla.clientHeight=425;
 menu.mover();
 assert.deepEqual(punto(),[275,227]);
 area.right=360;area.bottom=330;
 barra.offsetWidth=274;barra.offsetHeight=230;
 menu.mover();
 assert.deepEqual(punto(),[8,5]);
});

test('El observador solo sigue el tablero y el menú abiertos y no restaura una selección cerrada',t=>{
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'ResizeObserver');
 let notificar;
 const observados=new Set();
 globalThis.ResizeObserver=class{
  constructor(mover){notificar=mover}
  observe(el){observados.add(el)}
  disconnect(){observados.clear()}
 };
 t.after(()=>anterior?Object.defineProperty(globalThis,'ResizeObserver',anterior):delete globalThis.ResizeObserver);
 const {menu,board,barra,area,punto,estilos}=ejemplo();
 assert.equal(observados.size,0);
 menu.abrir(470,390);
 assert.deepEqual(observados,new Set([board,barra]));
 area.right=515;area.bottom=420;
 notificar();
 assert.deepEqual(punto(),[219,189]);
 menu.cerrar();
 assert.equal(observados.size,0);
 notificar();
 assert.equal(estilos.size,0);
});

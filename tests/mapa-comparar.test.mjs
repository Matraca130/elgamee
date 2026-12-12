import test from 'node:test';
import assert from 'node:assert/strict';
import {cargarTema,entradas} from '../dist/mapa-curso-indice.js';
import {sistemas} from '../dist/mapa-simular-datos.js';
import {compararCasos,cuadrosComparados,crearComparador} from '../dist/mapa-comparar.js';

test('La comparación requiere una hipótesis y dos condiciones distintas del mismo eje',()=>{
 const grupo=sistemas.chagas[2];
 for(const opcion of [null,undefined,-1,1.5,'1',3]){
  assert.equal(compararCasos(grupo,0,1,opcion),null);
 }
 for(const otra of [null,undefined,-1,0,3,'1',sistemas.chagas[0].casos[1]]){
  assert.equal(compararCasos(grupo,0,otra,1),null);
  assert.equal(compararCasos(grupo,otra,0,1),null);
 }
});

test('Las 2484 comparaciones aplican la misma hipótesis sin modificar el grupo ni reordenar las pistas',async()=>{
 let comparaciones=0;
 for(const [tema] of entradas){
  const grupos=sistemas[tema]||(await cargarTema(tema)).grupos;
  const original=structuredClone(grupos);
  for(const grupo of grupos)for(const i of grupo.casos.keys())for(const j of grupo.casos.keys()){
   if(i===j)continue;
   for(const opcion of grupo.opciones.keys()){
    const par=compararCasos(grupo,i,j,opcion);
    assert.equal(par[0].caso,grupo.casos[i]);
    assert.equal(par[1].caso,grupo.casos[j]);
    for(const {caso,estado} of par){
     assert.equal(estado==='Encaja',opcion===caso.correcta);
     assert.equal(estado==='Parcial',caso.clave==='bebe'&&opcion===0);
    }
    comparaciones++;
   }
  }
  assert.deepEqual(grupos,original);
 }
 assert.equal(comparaciones,2484);
});

test('Dengue mantiene el día inicial al probar las otras dos condiciones',async()=>{
 const [grupo]=(await cargarTema('dengue-1')).grupos;
 for(const [i,dia] of [[1,'Día 5'],[2,'Día 7']]){
  const par=compararCasos(grupo,0,i,grupo.casos[0].correcta);
  assert.deepEqual(par.map(x=>x.caso.entrada),['Día 2',dia]);
  assert.deepEqual(par.map(x=>x.estado),['Encaja','No encaja']);
  assert.notEqual(par[0].caso.medio,par[1].caso.medio);
  assert.notEqual(par[0].caso.salida,par[1].caso.salida);
 }
});

test('Los dos cuadros conservan su propia escena, la resolución y un único tiempo al adelantar o retroceder',()=>{
 const contexto=()=>({canvas:{width:1600,height:760},setTransform(...args){assert.deepEqual(args,[2,0,0,2,0,0])}});
 const contextos=[contexto(),contexto()];
 for(const [grupo,a,b] of [[sistemas.chagas[2],1,2],[sistemas.hidatidosis[1],1,2]]){
  const par=compararCasos(grupo,a,b,0);
  for(const t of [0,.65,.3,1,1.1,-.01]){
   const cuadros=[];
   const pintar=(ctx,caso,tiempo)=>{cuadros.push([contextos.indexOf(ctx),caso.clave,caso.escena,tiempo]);return true};
   assert.equal(cuadrosComparados(contextos,par,t,pintar),true);
   assert.deepEqual(cuadros,[a,b].map((indice,i)=>{
    const c=grupo.casos[indice];
    return [i,c.clave,c.escena,Math.max(0,Math.min(1,t))];
   }));
  }
  assert.equal(cuadrosComparados([contextos[0],null],par,1,()=>true),false);
  assert.equal(cuadrosComparados(contextos,par,0,()=>false),false);
 }
});

test('El simulador mantiene ocultos los casos hasta el intento y cancela el reloj al cerrar',t=>{
 const frames=new Map(),pintados=[];
 let id=0,pausas=0,abrir,dialog;
 class Elemento extends EventTarget{
  dataset={};partes={};children=[];classList={add(){},remove(){},toggle(){}};
  setAttribute(k,v){this[k]=v}
  showModal(){this.open=true}
  close(){this.open=false;this.dispatchEvent(new Event('close'))}
  remove(){dialog=null}
  append(b){this.children.push(b)}
  before(b){abrir=b}
  getContext(){return {canvas:{width:1600,height:760},setTransform(){}}}
  querySelector(s){
   if(!this.partes[s]){
    const el=this.partes[s]=new Elemento();
    if(s==='.si-par-casos')el.children=[new Elemento(),new Elemento()];
   }
   return this.partes[s];
  }
  querySelectorAll(s){return s==='button'?this.children:[new Elemento(),new Elemento()]}
 }
 const doc=Object.assign(new EventTarget(),{createElement:()=>new Elemento()});
 const reducido=Object.assign(new EventTarget(),{matches:true});
 const mocks={document:doc,matchMedia:()=>reducido,requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:i=>frames.delete(i)};
 for(const [k,v] of Object.entries(mocks)){
  const previo=globalThis[k];globalThis[k]=v;
  t.after(()=>{if(previo)globalThis[k]=previo;else delete globalThis[k]});
 }
 const zona=new Elemento();
 zona.append=d=>dialog=d;
 const comparar=crearComparador({zona,animar:()=>!reducido.matches,pausar:()=>pausas++,duracion:8,
  pintarCaso:(ctx,c,t)=>{pintados.push([c.clave,t]);return true}});
 const grupo=sistemas.hidatidosis[1];
 comparar.actualizar({grupo,entrada:0,opcion:null});
 assert.equal(abrir.hidden,true);
 assert.equal(abrir.onclick,null);
 comparar.actualizar({grupo,entrada:0,opcion:0});
 assert.equal(abrir.hidden,false);
 abrir.onclick();
 assert.equal(pausas,1);
 assert.equal(pintados.length,0);
 dialog.querySelector('.si-par-opciones').children[0].onclick();
 assert.deepEqual(pintados,[['visceras',1],['barrera',1]]);
 assert.equal(frames.size,0);
 reducido.matches=false;
 dialog.querySelector('[data-par="repetir"]').onclick();
 assert.equal(frames.size,1);
 const barra=dialog.querySelector('input');barra.valueAsNumber=4;barra.oninput();
 assert.equal(frames.size,0);
 assert.deepEqual(pintados.slice(-2),[['visceras',.5],['barrera',.5]]);
 dialog.querySelector('[data-par="reproducir"]').onclick();
 assert.equal(frames.size,1);
 comparar.cerrar();
 assert.equal(frames.size,0);assert.equal(dialog,null);
 comparar.actualizar({grupo,entrada:1,opcion:0,previa:grupo.casos[0]});
 abrir.onclick();
 assert.deepEqual(pintados.slice(-2),[['barrera',0],['visceras',0]]);
 reducido.matches=true;reducido.dispatchEvent(new Event('change'));
 assert.equal(frames.size,0);
 comparar.cerrar();
});

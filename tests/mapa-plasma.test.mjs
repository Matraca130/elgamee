import test from 'node:test';
import assert from 'node:assert/strict';
import {fasePlasma,ondaBranca} from '../dist/mapa-plasma.js';
import {avanceCentral} from '../dist/mapa-personajes.js';
import {fichaNueva,marcar} from '../dist/mapa-estudio.js';

test('A onda se expande, desacelera e perde força sem um segundo clarão',()=>{
 for(const [inicio,fim] of [[27,168],[96,373]]){
  let anterior=fasePlasma(0,inicio,fim),velocidade=Infinity;
  assert.equal(anterior.raio,inicio);
  assert.equal(anterior.forca,0);
  assert.equal(fasePlasma(.2,inicio,fim).forca,1);
  for(let i=1;i<=120;i++){
   const f=fasePlasma(i/120,inicio,fim),delta=f.raio-anterior.raio;
   assert.ok(delta>=0&&delta<=velocidade);
   assert.ok(f.forca>=0&&f.forca<=1&&f.largura>0);
   if(i>30)assert.ok(f.forca<=anterior.forca);
   anterior=f;velocidade=delta;
  }
  assert.equal(anterior.raio,fim);assert.equal(anterior.forca,0);
 }
});

test('Só uma ficha completa exibe o botão para repetir sem mudar o progresso',()=>{
 const ficha=fichaNueva('influenza-a');
 assert.doesNotMatch(avanceCentral(ficha),/repetir-onda/);
 marcar(ficha,ficha.nodes[0]);
 const antes=structuredClone(ficha);
 const html=avanceCentral(ficha);
 assert.match(html,/repetir-onda/);assert.match(html,/Completado/);
 assert.doesNotMatch(html,/marcar-ficha/);
 assert.deepEqual(ficha,antes);
 marcar(ficha,ficha.nodes[1]);
 assert.doesNotMatch(avanceCentral(ficha),/repetir-onda/);
});

test('A camada segue o retrato e é removida na pausa, ao trocar de página e ao terminar',t=>{
 const camadas=new Set(),frames=new Map(),classes=new Set(['fx-active']);
 let id=0;
 const tick=ms=>{const a=[...frames.values()];frames.clear();for(const f of a)f(ms)};
 const ctx={setTransform(){},clearRect(){}};
 const doc={hidden:false,addEventListener(){},removeEventListener(){},
  createElement:()=>({style:{},getContext:()=>ctx,setAttribute(){},remove(){camadas.delete(this)}})};
 const mocks={document:doc,devicePixelRatio:3,requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:i=>frames.delete(i)};
 for(const [k,v] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>{if(old)Object.defineProperty(globalThis,k,old);else delete globalThis[k]});
 }
 const board={clientHeight:800,clientWidth:1250,clientLeft:0,clientTop:0,
  getBoundingClientRect:()=>({left:0,top:60}),classList:{contains:k=>classes.has(k)},
  querySelector:()=>null,insertBefore:el=>camadas.add(el)};
 const alvo={isConnected:true,getBoundingClientRect:()=>({width:150,height:150,left:412,top:230})};
 ondaBranca(board,alvo);ondaBranca(board,alvo);
 assert.equal(camadas.size,1);assert.equal(frames.size,1);
 tick(0);
 const [canvas]=camadas,half=parseInt(canvas.style.width)/2;
 assert.equal(canvas.style.transform,'translate('+(487-half)+'px,'+(245-half)+'px)');
 assert.ok(canvas.width<=1800);assert.equal(canvas.width,canvas.height);
 tick(1200);assert.equal(camadas.size,0);
 ondaBranca(board,alvo);classes.clear();tick(1300);assert.equal(camadas.size,0);
 ondaBranca(board,alvo);assert.equal(camadas.size,0);
 classes.add('fx-active');ondaBranca(board,alvo);alvo.isConnected=false;
 tick(1400);assert.equal(camadas.size,0);assert.equal(frames.size,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {fasePlasma,ondaBranca,celebrarNivel,desenharNivel} from '../dist/mapa-plasma.js';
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

test('O brilho dourado, os cometas e o plasma têm traços distintos e terminam transparentes',t=>{
 const original=globalThis.Path2D;
 globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}};
 t.after(()=>{if(original)globalThis.Path2D=original;else delete globalThis.Path2D});
 const formas=new Set();
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),stroke(path){if(path)formas.add('plasma')}},
  {get:(obj,key)=>obj[key]??(()=>formas.add(key))});
 for(const [nivel,forma] of [[1,'arc'],[2,'ellipse'],[3,'plasma']]){
  formas.clear();
  for(const t of [0,1,1.1])desenharNivel(ctx,nivel,t,24,46);
  assert.equal(formas.size,0);
  desenharNivel(ctx,nivel,.36,24,46);
  assert.deepEqual([...formas].filter(f=>['arc','ellipse','plasma'].includes(f)),[forma]);
 }
});

function telaDeTeste(t){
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
 return {board,tick,camadas,frames,classes};
}

test('No catálogo a animação acompanha a escolha, mesmo com filtro ou retrato fora da tela',t=>{
 const {board,tick,camadas,frames,classes}=telaDeTeste(t);
 const dialog={...board,open:true};
 const scroll={scrollTop:0,getBoundingClientRect:()=>({top:180,bottom:600})};
 const elemento=(left,top,lado)=>({isConnected:true,closest:()=>scroll,
  getBoundingClientRect:()=>({left,top,width:lado,height:lado,bottom:top+lado})});
 const imagem=elemento(110,210,98),contador={...elemento(32,112,22),closest:()=>null};
 const botao={...elemento(86,390,40),querySelector:()=>null,
  closest:q=>q==='.ce-nombre'?{querySelector:()=>imagem}:scroll};
 function confere(x,y){
  assert.equal(camadas.size,1);assert.equal(frames.size,1);
  const [c]=camadas,h=parseInt(c.style.width)/2;
  assert.equal(c.style.transform,`translate(${x-h}px,${y-60-h}px)`);
  assert.equal(c.width,6*h);
 }
 celebrarNivel(board,1,botao,contador,dialog);tick(0);confere(159,259);
 scroll.scrollTop=40;tick(50);assert.equal(camadas.size,0);
 imagem.getBoundingClientRect=elemento(110,90,98).getBoundingClientRect;
 celebrarNivel(board,2,botao,contador,dialog);tick(100);confere(106,410);
 celebrarNivel(board,3,null,contador,dialog);tick(180);confere(43,123);
 dialog.open=false;tick(190);assert.equal(camadas.size,0);assert.equal(frames.size,0);
 dialog.open=true;classes.clear();
 for(const nivel of [1,2,3])celebrarNivel(board,nivel,botao,contador,dialog);
 assert.equal(camadas.size,0);assert.equal(frames.size,0);
});

test('A camada segue o retrato e é removida na pausa, ao trocar de página e ao terminar',t=>{
 const {board,tick,camadas,frames,classes}=telaDeTeste(t);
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

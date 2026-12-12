import test from 'node:test';
import assert from 'node:assert/strict';
import {lateralTermo,projetarPalavra} from '../dist/mapa-termos-lateral.js';

function navegador(t){
 const dados=new Map();
 const localStorage={getItem:k=>dados.get(k),setItem:(k,v)=>dados.set(k,v),removeItem:k=>dados.delete(k)};
 const document={addEventListener(){},querySelectorAll:()=>[]};
 for(const [k,value] of Object.entries({document,window:{addEventListener(){}},localStorage})){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value});
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
 }
 return (h=608,w=900,x=300)=>{
  const pai={},eventos={},estilo={};
  const board={parentElement:pai,getBoundingClientRect:()=>({left:100,top:70})};
  const caixa={parentElement:pai,dataset:{},style:{setProperty:(k,v)=>estilo[k]=v},classList:{toggle(){},add(){},remove(){}}};
  let captura;
  const botao={addEventListener:(k,f)=>eventos[k]=f,setPointerCapture:id=>captura=id,
   hasPointerCapture:id=>captura===id,releasePointerCapture:()=>{captura=null}};
  const palavra={n:{id:'ovo'},x,y:90,w:40,h:12};
  const vista=()=>({area:{w,h,top:30,bottom:30},graph:{visible:[palavra]},view:{x:100,y:20,z:2}});
  const mini=lateralTermo({board,botao,caixa,vista,recolher(){}});
  mini.mostrar({id:'ovo'});
  const gesto=(tipo,x,y)=>(tipo==='inicio'?mini.iniciar:eventos[tipo])({button:0,pointerId:1,clientX:x,clientY:y});
  return {mini,gesto,estilo,pos:()=>[caixa.dataset.lado,parseFloat(estilo['--mt-y'])]};
 };
}

test('o arraste fixa a lateral e a altura proporcional até restaurar Acompanhar a palavra',t=>{
 const abrir=navegador(t),a=abrir();
 assert.deepEqual(a.pos(),['direita',176]);
 a.gesto('inicio',912,270);
 a.gesto('pointermove',140,374);
 assert.deepEqual(a.pos(),['esquerda',280]);
 assert.ok(!a.mini.fixa());
 a.gesto('pointerup',140,374);
 assert.ok(a.mini.fixa()&&a.mini.consumir({detail:1}));
 assert.ok(!a.mini.consumir({detail:1}));
 const b=abrir(808);
 assert.ok(b.mini.fixa());
 assert.deepEqual(b.pos(),['esquerda',380]);
 assert.ok(b.mini.restaurar()&&!b.mini.fixa());
 assert.deepEqual(b.pos(),['direita',176]);
 assert.ok(!abrir().mini.fixa());
});

test('o clique curto continua disponível e cancelar o arraste restaura a posição',t=>{
 const abrir=navegador(t),a=abrir();
 a.gesto('inicio',912,270);
 a.gesto('pointerup',914,271);
 assert.ok(!a.mini.consumir({detail:1})&&!a.mini.fixa());
 for(const evento of ['pointercancel','lostpointercapture']){
  a.gesto('inicio',912,270);
  a.gesto('pointermove',140,400);
  assert.ok(a.mini.arrastando());
  a.gesto(evento,140,400);
  assert.deepEqual(a.pos(),['direita',176]);
  assert.ok(!a.mini.arrastando()&&!abrir().mini.fixa());
 }
});

test('a caixa do termo usa o zoom sobre a palavra e o deslocamento do plano',()=>{
 assert.deepEqual(projetarPalavra({x:30,y:80,w:40,h:10},{x:75,y:20,z:2}),
  {left:95,right:175,top:170,bottom:190});
});

test('a prévia ampliada em uma tela estreita conserva o centro livre em ambos os lados',t=>{
 const abrir=navegador(t);
 for(const x of [35,60]){
  const {estilo,pos}=abrir(700,390,x);
  const px=parseFloat(estilo['--mt-x']);
  const borda=pos()[0]==='esquerda'?px:390-px-52;
  const inicio=borda+parseFloat(estilo['--mt-recuo']);
  assert.ok(inicio>=0);
  assert.ok(inicio+parseFloat(estilo['--mt-largura'])<=390*.39+.01);
 }
});

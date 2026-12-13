import test from 'node:test';
import assert from 'node:assert/strict';
import {posicionarBolinha} from '../dist/mapa-bolinha-posicao.js';

function tela(t){
 const dados=new Map(),janela={};
 let ret={left:100,right:1000,top:40,bottom:860};
 for(const [k,value] of Object.entries({
  window:{addEventListener:(tipo,fn)=>janela[tipo]=fn},innerWidth:1000,innerHeight:860,
  localStorage:{getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,v),removeItem:k=>dados.delete(k)}
 })){
  const antes=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>antes?Object.defineProperty(globalThis,k,antes):delete globalThis[k]);
 }
 function abrir(){
  const eventos={},classes=new Set(),capturas=new Set(),style={},mudancas=[];
  const botao={
   style,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},
   getBoundingClientRect:()=>({width:50,height:50}),
   setPointerCapture:id=>capturas.add(id),hasPointerCapture:id=>capturas.has(id),releasePointerCapture:id=>capturas.delete(id),
   addEventListener:(tipo,fn)=>eventos[tipo]=fn
  };
  const ponto=()=>[parseInt(style.left),parseInt(style.top)];
  const pos=posicionarBolinha({botao,area:{getBoundingClientRect:()=>ret},mudou:()=>mudancas.push(ponto())});
  function enviar(tipo,x=0,y=0,extra={}){
   let evitado=false;
   eventos[tipo]({button:0,pointerId:1,clientX:x,clientY:y,detail:1,preventDefault(){evitado=true},
    stopPropagation(){},stopImmediatePropagation(){},...extra});
   return evitado;
  }
  return {pos,ponto,enviar,classes,capturas,mudancas};
 }
 return {abrir,dados,redimensionar:r=>{ret=r;janela.resize()}};
}

test('toque curto abre normalmente e só o clique após um arraste é consumido',t=>{
 const {abrir,dados}=tela(t),{enviar,capturas,ponto,classes,mudancas}=abrir();
 assert.deepEqual(ponto(),[938,477]);
 enviar('pointerdown',960,490);enviar('pointerup',963,492);
 assert.equal(enviar('click'),false);
 assert.equal(dados.size,0);
 enviar('pointerdown',960,490);
 enviar('pointermove',547,418);
 assert.ok(classes.has('arrastando'));
 assert.deepEqual(ponto(),[525,405]);
 assert.deepEqual(mudancas.at(-1),ponto());
 assert.equal(dados.size,0);
 enviar('pointerup',547,418);
 assert.equal(capturas.size,0);
 assert.equal(classes.size,0);
 assert.equal(enviar('click'),true);
 assert.equal(enviar('click'),false);
 assert.equal(dados.size,1);
});

test('a posição reaparece proporcional ao espaço livre e restaurar apaga somente a preferência',t=>{
 const {abrir,dados,redimensionar}=tela(t),{enviar}=abrir();
 enviar('pointerdown',960,490);enviar('pointerup',547,418);
 const {ponto,pos}=abrir();
 assert.deepEqual(ponto(),[525,405]);
 redimensionar({left:0,top:0,right:600,bottom:620});
 assert.deepEqual(ponto(),[275,265]);
 dados.set('outro','preservado');
 pos.restaurar();
 assert.deepEqual(ponto(),[538,313]);
 assert.deepEqual([...dados],[['outro','preservado']]);
});

test('respeita as bordas da janela, as barras do mapa e áreas pequenas',t=>{
 const {abrir,redimensionar}=tela(t),{enviar,ponto}=abrir();
 redimensionar({left:-70,top:-40,right:1150,bottom:970});
 enviar('pointerdown',960,490);enviar('pointerup',-500,-500);
 assert.deepEqual(ponto(),[12,65]);
 enviar('pointerdown',30,90);enviar('pointerup',1500,1500);
 assert.deepEqual(ponto(),[938,705]);
 redimensionar({left:20,top:80,right:80,bottom:170});
 assert.deepEqual(ponto(),[25,100]);
});

test('cancelar ou perder a captura desfaz apenas o deslocamento provisório',t=>{
 const {abrir,dados}=tela(t),{enviar,ponto,capturas}=abrir();
 for(const tipo of ['pointercancel','lostpointercapture']){
  enviar('pointerdown',960,490);
  enviar('pointermove',545,410, {pointerId:2});
  assert.deepEqual(ponto(),[938,477]);
  enviar('pointermove',545,410);
  assert.notDeepEqual(ponto(),[938,477]);
  enviar(tipo);
  assert.deepEqual(ponto(),[938,477]);
  assert.equal(capturas.size,0);
  assert.equal(dados.size,0);
 }
});

test('Alt e setas movem o botão sem bloquear o teclado ou as setas comuns',t=>{
 const {abrir}=tela(t),{enviar,ponto}=abrir();
 enviar('pointerdown',960,490);enviar('pointerup',547,418);
 assert.equal(enviar('click',0,0,{detail:0}),false);
 assert.equal(enviar('keydown',0,0,{key:'ArrowUp'}),false);
 for(const key of ['ArrowLeft','ArrowUp'])assert.equal(enviar('keydown',0,0,{key,altKey:true}),true);
 assert.deepEqual(ponto(),[509,389]);
 assert.deepEqual(abrir().ponto(),ponto());
});

test('em tela estreita a posição inicial fica à esquerda e o arraste parte dessa posição',t=>{
 const {abrir,redimensionar}=tela(t),{ponto,enviar}=abrir();
 redimensionar({left:0,top:0,right:380,bottom:708});
 assert.deepEqual(ponto(),[12,553]);
 enviar('pointerdown',35,578);enviar('pointerup',61,532);
 assert.deepEqual(ponto(),[38,507]);
 assert.deepEqual(abrir().ponto(),[38,507]);
});

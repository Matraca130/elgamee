import test from 'node:test';
import assert from 'node:assert/strict';
import {observarNos} from '../dist/mapa-tutor-presenca.js';

function ambiente(t){
 t.mock.timers.enable({apis:['setTimeout','Date']});
 t.mock.method(performance,'now',()=>Date.now());
 const avancar=n=>t.mock.timers.tick(n);
 const criar=(dados={})=>{
  const handlers={},classes=new Set();
  return {style:{setProperty(k,v){this[k]=v}},dataset:{},
   classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:(...ks)=>ks.forEach(k=>classes.delete(k))},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   addEventListener(k,f){(handlers[k]??=[]).push(f)},
   emitir(type,props={}){
    const ev={type,target:this,pointerId:1,pointerType:'mouse',clientX:128,clientY:160,...props};
    for(const f of handlers[type]||[])f(ev);
    return ev;
   },...dados};
 };
 const board=criar({contains:n=>n?.isConnected,
  getBoundingClientRect:()=>({top:0,bottom:420,left:0,right:340,width:340,height:420})});
 const botao=criar({offsetWidth:32,hidden:true,contains:e=>e===botao});
 const no=(id,top=140)=>{
  const el=criar({isConnected:true,dataset:{id},querySelector:()=>({textContent:id}),
   getBoundingClientRect:()=>({left:64,right:192,top,bottom:top+40}),
   closest:s=>s.startsWith('.node')?el:null});
  return el;
 };
 const doc=globalThis.document=criar({querySelector:s=>s==='#pages'?{offsetHeight:60}:null});
 globalThis.window=criar();
 t.after(()=>{delete globalThis.document;delete globalThis.window});
 const estado={ligado:true,automatico:true},chamadas=[];
 const controle=observarNos({board,botao,livre:()=>estado.ligado,
  automatico:()=>estado.automatico,chamar:(id,manual)=>chamadas.push([id,manual])});
 return {board,botao,doc,estado,chamadas,controle,avancar,a:no('A'),b:no('B',76)};
}

test('ao passar o mouse, sinaliza o nó e conta décimos. A troca de nó reinicia a contagem',t=>{
 const {board,botao,chamadas,avancar,a,b}=ambiente(t);
 board.emitir('pointerover',{target:a});
 assert.equal(botao.hidden,false);
 assert.equal(botao.dataset.tuTempo,'Tutor · 1,0 s');
 assert.ok(a.classList.contains('tu-mirando'));
 assert.match(botao['aria-label'],/sobre A/);
 assert.ok(parseFloat(botao.style.top)+botao.offsetWidth<140);
 avancar(300);
 assert.equal(botao.dataset.tuTempo,'Tutor · 0,7 s');
 board.emitir('pointerover',{target:a,relatedTarget:a});
 avancar(500);
 assert.equal(botao.dataset.tuTempo,'Tutor · 0,2 s');
 board.emitir('pointerout',{target:a,relatedTarget:b});
 board.emitir('pointerover',{target:b,relatedTarget:a});
 assert.ok(parseFloat(botao.style.top)>116,'o selo desce se cobrir a barra superior');
 assert.ok(!a.classList.contains('tu-mirando'));
 assert.equal(botao.dataset.tuTempo,'Tutor · 1,0 s');
 avancar(999);
 assert.deepEqual(chamadas,[]);
 avancar(1);
 assert.ok(b.classList.contains('tu-reconhecido'));
 assert.equal(botao.dataset.tuTempo,'Tutor ✓');
 avancar(600);
 assert.equal(botao.hidden,true);
 assert.ok(!b.classList.contains('tu-reconhecido'));
 assert.deepEqual(chamadas,[['B',false]]);
});

test('toque e caneta sobrevivem à captura e reservam só a soltura da pressão longa',t=>{
 const {board,botao,chamadas,controle,avancar,a}=ambiente(t);
 for(const pointerType of ['touch','pen']){
  board.emitir('pointerdown',{target:a,pointerType});
  board.emitir('pointerout',{target:a,relatedTarget:board,pointerType});
  board.emitir('pointermove',{pointerType,clientX:130});
  avancar(700);
  assert.equal(botao.dataset.tuTempo,'Tutor · 0,3 s');
  avancar(1100);
  assert.ok(controle.consumiu(board.emitir('pointerup',{pointerType})));
  board.emitir('pointerdown',{target:a,pointerType});
  avancar(90);
  assert.ok(!controle.consumiu(board.emitir('pointerup',{pointerType})));
  avancar(1600);
 }
 assert.deepEqual(chamadas,[['A',false],['A',false]]);
});

test('arraste, dois dedos, cancelamento, perda de captura ou de foco não acionam o tutor',t=>{
 const {board,botao,chamadas,controle,avancar,a,doc}=ambiente(t);
 for(const interromper of [
  ()=>board.emitir('pointermove',{clientX:131,clientY:164}),
  ()=>board.emitir('pointerdown',{target:a,pointerId:2,isPrimary:false}),
  ()=>board.emitir('pointercancel'),()=>board.emitir('lostpointercapture'),
  ()=>board.emitir('wheel'),()=>window.emitir('blur'),()=>doc.emitir('visibilitychange'),
  ()=>controle.limpar()
 ]){
  board.emitir('pointerdown',{target:a,pointerType:'touch'});
  avancar(980);interromper();avancar(2000);
  assert.ok(!controle.consumiu(board.emitir('pointerup')));
  assert.ok(botao.hidden);
  assert.ok(!a.classList.contains('tu-mirando'));
 }
 assert.deepEqual(chamadas,[]);
});

test('a estrela chama sem esperar e continua disponível com a permanência desativada',t=>{
 const {board,botao,chamadas,avancar,a,estado}=ambiente(t);
 board.emitir('pointerover',{target:a});
 avancar(200);
 board.emitir('pointerout',{target:a,relatedTarget:botao});
 botao.onpointerenter();
 assert.equal(botao.dataset.tuTempo,undefined);
 botao.onclick();
 avancar(2000);
 assert.deepEqual(chamadas,[['A',true]]);
 estado.automatico=false;
 board.emitir('pointerover',{target:a});
 avancar(1500);
 assert.equal(botao.hidden,false);
 assert.equal(botao.dataset.tuTempo,undefined);
 botao.onclick();
 board.emitir('pointerdown',{target:a,pointerType:'touch'});
 avancar(1200);
 assert.deepEqual(chamadas,[['A',true],['A',true]]);
});

test('seleção por clique ou teclado sinaliza os 370 ms sem gerar uma segunda consulta',t=>{
 const {board,botao,chamadas,controle,avancar,a}=ambiente(t);
 controle.selecionar(a,370);
 board.emitir('pointerover',{target:a});
 assert.equal(botao.style['--tu-duracao'],'370ms');
 assert.equal(botao.dataset.tuTempo,'Tutor · 0,4 s');
 avancar(300);
 assert.equal(botao.dataset.tuTempo,'Tutor · 0,1 s');
 avancar(70);
 assert.equal(botao.dataset.tuTempo,'Tutor ✓');
 avancar(900);
 assert.equal(botao.hidden,true);
 assert.deepEqual(chamadas,[]);
});

test('controles internos, nó removido e sessão desligada não geram chamadas',t=>{
 const {board,botao,chamadas,avancar,a,b,estado}=ambiente(t);
 const controle={closest:s=>s.startsWith('.node')?a:controle};
 board.emitir('pointerover',{target:controle});
 assert.ok(botao.hidden);
 board.emitir('pointerdown',{target:controle,pointerType:'touch'});
 assert.ok(botao.hidden);
 board.emitir('pointerover',{target:a});
 a.isConnected=false;
 avancar(1500);
 board.emitir('pointerover',{target:b});
 estado.ligado=false;
 avancar(1500);
 assert.ok(botao.hidden);
 assert.deepEqual(chamadas,[]);
});

test('pressionar o nó sob o mouse mantém o tempo já cumprido e Escape cancela a próxima contagem',t=>{
 const {board,botao,chamadas,controle,avancar,a,b}=ambiente(t);
 board.emitir('pointerover',{target:a});avancar(700);
 board.emitir('pointerdown',{target:a});avancar(200);
 assert.equal(botao.dataset.tuTempo,'Tutor · 0,1 s');
 avancar(100);
 assert.ok(controle.consumiu(board.emitir('pointerup')));
 board.emitir('pointerover',{target:b});avancar(850);
 window.emitir('keydown',{key:'Escape'});
 avancar(1000);
 assert.ok(botao.hidden);
 assert.deepEqual(chamadas,[['A',false]]);
});

test('mover el globo después de un clic no abre el nodo que quedó debajo del puntero',t=>{
 const {board,controle,avancar,chamadas,a,b}=ambiente(t);
 controle.trasClic({pointerType:'mouse',clientX:128,clientY:160});
 board.emitir('pointerover',{target:a});
 board.emitir('pointermove',{target:b,clientX:129});
 avancar(1600);
 assert.deepEqual(chamadas,[]);
 board.emitir('pointermove',{target:b,clientX:137});
 avancar(999);
 assert.deepEqual(chamadas,[]);
 avancar(1);
 assert.deepEqual(chamadas,[['B',false]]);
});

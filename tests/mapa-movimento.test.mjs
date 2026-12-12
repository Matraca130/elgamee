import {vizinhosTermo} from '../dist/mapa-termos-painel.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {movimentoMapa,porQuadro} from '../dist/mapa-movimento.js';

test('a vista consolida os eventos de um quadro e confirma a última posição ao soltar',()=>{
 const fila=new Map(),telas=[];
 let x=0,id=0;
 const pintura=porQuadro(()=>telas.push(x),fn=>{fila.set(id,fn);return id++},i=>fila.delete(i));
 for(let i=0;i<300;i++){x++;pintura.pedir()}
 assert.equal(fila.size,1);
 const fn=fila.get(0);fila.clear();fn();
 pintura.pedir();x++;pintura.concluir();pintura.concluir();
 assert.deepEqual(telas,[300,301]);assert.equal(fila.size,0);
 pintura.pedir();pintura.descartar();assert.equal(fila.size,0);
});

function tela(t){
 const efeitos=[],classes=new Set(['fx-active']);
 let observar;
 const elemento=()=>({
  style:{},classList:{contains:k=>classes.has(k)},querySelector:()=>null,
  append(){},setAttribute(){},remove(){this.removido=true},
  animate(frames,opts){
   const a={alvo:this,frames,opts,cancel(){this.cancelada=true}};
   efeitos.push(a);return a;
  }
 });
 const anteriores={document:globalThis.document,MutationObserver:globalThis.MutationObserver};
 globalThis.document={createElement:elemento,createElementNS:elemento};
 globalThis.MutationObserver=class{constructor(fn){observar=fn}observe(){}};
 t.after(()=>{for(const [k,v] of Object.entries(anteriores))if(v===undefined)delete globalThis[k];else globalThis[k]=v});
 const board=elemento(),plane=elemento(),paths=elemento(),movimento=movimentoMapa(board,plane,paths);
 const no=id=>({n:{id,title:id,parent:'raiz'},x:0,y:0,w:60,h:20,el:elemento()});
 const pintar=(lista,draft,id='a')=>movimento.organizar(id,lista,draft,new Set());
 return {efeitos,classes,observar,movimento,no,pintar,plane};
}
test('a mesma palavra muda por valor, sem reanimar as outras ou tocar no posicionamento',t=>{
 const {pintar,efeitos,no}=tela(t),a=no('a'),b=no('b');
 pintar([a,b]);a.n.pulse=true;a.w=90;pintar([a,b]);pintar([a,b]);
 assert.equal(efeitos.length,1);assert.equal(efeitos[0].alvo,a.el);
 assert.ok(efeitos[0].frames[0].scale<1);assert.equal(efeitos[0].frames[0].transform,undefined);
 a.n.pulse=false;a.w=60;pintar([a,b]);
 assert.equal(efeitos[0].cancelada,true);assert.ok(efeitos[1].frames[0].scale>1);
});
test('digitar e cancelar rascunho não cria rastros, confirmar dá uma resposta',t=>{
 const {pintar,efeitos,no}=tela(t),a=no('a'),b=no('b');
 pintar([a]);pintar([a,b],'b');b.n.title='editando';pintar([a,b],'b');pintar([a]);
 assert.equal(efeitos.length,0);
 pintar([a,b],'b');pintar([a,b]);assert.equal(efeitos.length,1);
 pintar([a]);const saida=efeitos.at(-1);
 saida.onfinish();assert.equal(saida.alvo.removido,true);
});
test('lotes grandes limitam o movimento e trocar de mapa remove os efeitos antigos',t=>{
 const {pintar,efeitos,no,plane}=tela(t),lote=Array.from({length:230},(_,i)=>no(i));
 pintar(lote);
 lote.forEach(q=>q.n.forgot=true);pintar(lote);
 assert.equal(efeitos.length,5);
 pintar(lote,undefined,'outra');
 assert.ok(efeitos.slice(0,5).every(a=>a.cancelada));assert.equal(efeitos.at(-1).alvo,plane);
});
test('sequências, remoção e seleção usam traços transitórios sem repetir curvas inalteradas',t=>{
 const {movimento,efeitos,observar,classes}=tela(t);
 const e={node:'a',item:{secuencia:'s',a:'b'},d:'M1 2 L5 6'};
 movimento.conectar('a',[]);movimento.conectar('a',[e]);
 movimento.conectar('a',[{...e,d:'M5 6 L10 10'}]);
 assert.equal(efeitos.length,1);
 movimento.conectar('a',[]);assert.equal(efeitos[1].frames[1].strokeDashoffset,1);
 movimento.realcar(e);classes.add('fx-hidden');observar();
 assert.equal(efeitos.length,3);
 assert.ok(efeitos.every(a=>a.cancelada&&a.alvo.removido));
});
test('a pausa ou o movimento reduzido mantém o estado sem acumular animações',t=>{
 const {movimento,pintar,efeitos,no,classes,observar}=tela(t),a=no('a');
 movimento.navegar('scale(1)','scale(2)');movimento.interromper();
 assert.equal(efeitos[0].cancelada,true);
 classes.delete('fx-active');observar();pintar([a]);a.n.forgot=true;
 pintar([a]);movimento.navegar('scale(2)','scale(1)');movimento.reagir(a.el);
 classes.add('fx-active');pintar([a]);
 assert.equal(efeitos.length,1);
});
test('a miniatura evita palavras próximas com zoom e deslocamento sem medir os nós no DOM',()=>{
 const q={x:10,y:30,w:12,h:6};
 const nos=[q,{...q,x:410},{...q,y:-100},{...q,y:700}];
 const janela={left:50,right:110,top:100,bottom:150};
 assert.deepEqual(vizinhosTermo(nos,{x:20,y:35,z:2},{left:15,top:10},janela,90,76),
  [{left:43,right:67,top:99,bottom:111}]);
});

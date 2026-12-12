import test from 'node:test';
import assert from 'node:assert/strict';
import {cantoTermos} from '../dist/mapa-termos-canto.js';
import {indiceTermos} from '../dist/mapa-termos.js';

function elemento(){
 const classes=new Set(),eventos={};
 return {children:[],dataset:{},isConnected:true,
  classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
  append(...itens){
   for(const item of itens){
    const pai=item.parentElement;
    if(pai)pai.children.splice(pai.children.indexOf(item),1);
    this.children.push(item);
    item.parentElement=this;
   }
  },
  replaceChildren(){this.children=[];this.innerHTML=''},
  contains(el){return el===this||this.children.some(f=>f.contains(el))},
  setAttribute(k,v){this[k]=v},
  addEventListener(tipo,fn){eventos[tipo]=fn},
  emitir(tipo,dados={}){
   const e={target:this,preventDefault(){this.impedido=true},stopPropagation(){this.parou=true},
    stopImmediatePropagation(){this.imediato=true},...dados};
   eventos[tipo]?.(e);
   this['on'+tipo]?.(e);
   return e;
  }
 };
}

function montar(t){
 t.mock.timers.enable({apis:['setTimeout']});
 const mapa=elemento(),board=elemento(),faixas=elemento();
 mapa.append(board);
 const document={...elemento(),createElement:elemento,getElementById:id=>id==='pages'?faixas:null};
 let observar,livre=true;
 class MutationObserver{constructor(fn){observar=fn}observe(){}}
 for(const [k,value] of Object.entries({document,window:elemento(),MutationObserver})){
  const anterior=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>anterior?Object.defineProperty(globalThis,k,anterior):delete globalThis[k]);
 }
 const indice=indiceTermos(),consultas=[];
 const canto=cantoTermos({board,indice,podeEspiar:()=>livre,no:id=>{consultas.push(id);return {title:id}}});
 const caixa=mapa.children[1],[botao,previa]=caixa.children;
 const mostrar=(title,dialogo)=>canto.mostrar(indice.rever({title}),dialogo);
 return {mapa,board,faixas,caixa,botao,previa,document,canto,indice,mostrar,consultas,
  editar:()=>{livre=false},animar:()=>{board.classList.toggle('fx-active',true);observar()}};
}

test('uma só miniatura fica fora do plano do mapa até trocar de termo ou limpar',t=>{
 const {mapa,board,caixa,botao,previa,canto,mostrar}=montar(t);
 assert.ok(caixa.hidden);
 mostrar('Loafer');
 const desenho=botao.innerHTML;
 assert.match(desenho,/mt-art-pulmoes/);
 t.mock.timers.tick(60000);
 assert.ok(!caixa.hidden&&!board.contains(caixa));
 botao.emitir('pointerenter',{pointerType:'mouse'});
 assert.equal(previa.children[0].textContent,'Síndrome de Löffler');
 mostrar('Larva');
 assert.ok(previa.hidden&&!caixa.hidden);
 assert.equal(botao['aria-expanded'],'false');
 assert.match(botao.innerHTML,/mt-art-larva/);
 assert.equal(mapa.children.length,2);
 assert.equal(mapa.children[1],caixa);
 assert.equal(caixa.children[0],botao);
 canto.limpar();
 assert.ok(caixa.hidden);
 assert.equal(botao.innerHTML,'');
});

test('somente o mouse parado sobre um nó válido troca o desenho, sem interromper a edição',t=>{
 const {board,botao,mostrar,consultas,editar}=montar(t);
 mostrar('Ovo');
 const alvo=elemento(),filho=elemento();
 alvo.append(filho);
 alvo.dataset.id='Larva';
 alvo.closest=s=>s==='.node:not(.draft)'?alvo:null;
 const passar=op=>board.emitir('pointerover',{target:alvo,pointerType:'mouse',...op});
 passar({pointerType:'touch'});passar({buttons:1});
 t.mock.timers.tick(500);
 passar();
 t.mock.timers.tick(100);
 board.emitir('pointerout',{relatedTarget:null});
 t.mock.timers.tick(500);
 assert.deepEqual(consultas,[]);
 assert.match(botao.innerHTML,/mt-art-ovo/);
 passar();
 t.mock.timers.tick(150);
 board.emitir('pointerout',{relatedTarget:filho});
 passar({relatedTarget:filho});
 t.mock.timers.tick(150);
 assert.deepEqual(consultas,['Larva']);
 assert.match(botao.innerHTML,/mt-art-larva/);
 alvo.dataset.id='Hígado';
 passar();editar();
 t.mock.timers.tick(500);
 passar();
 t.mock.timers.tick(500);
 assert.deepEqual(consultas,['Larva']);
});

test('toque amplia sem tirar foco, teclado não aciona o mapa e Esc só intercepta a prévia aberta',t=>{
 const {document,botao,previa,caixa,mostrar}=montar(t);
 mostrar('ADN');
 const toque=()=>botao.emitir('click',{pointerType:'touch'});
 assert.ok(botao.emitir('pointerdown',{button:0,pointerType:'touch'}).impedido);
 toque();
 assert.equal(botao['aria-expanded'],'true');
 toque();
 assert.ok(previa.hidden);
 for(const key of ['Enter',' ']){
  document.emitir('keydown',{target:botao,key});
  const e=botao.emitir('keydown',{key});
  assert.ok(e.parou&&!e.impedido);
  botao.emitir('click');
  assert.ok(!previa.hidden);
  const esc=document.emitir('keydown',{key:'Escape'});
  assert.ok(esc.impedido&&esc.imediato&&previa.hidden&&!caixa.hidden);
  assert.ok(!document.emitir('keydown',{key:'Escape'}).impedido);
 }
 toque();
 const letra=document.emitir('keydown',{key:'a'});
 assert.ok(previa.hidden&&!letra.impedido&&!letra.imediato);
});

test('o ciclo recebe a mesma miniatura no cabeçalho e a devolve ao mapa ao fechar',t=>{
 const {document,mapa,caixa,mostrar}=montar(t);
 const cabecalho=elemento(),ciclo={querySelector:s=>s==='.bc-insignia'?cabecalho:null};
 mostrar('Ovo',ciclo);
 assert.ok(cabecalho.contains(caixa)&&!mapa.contains(caixa));
 document.emitir('close',{target:{}});
 assert.ok(!caixa.hidden);
 document.emitir('close',{target:ciclo});
 assert.ok(caixa.hidden&&mapa.contains(caixa)&&!cabecalho.contains(caixa));
});

test('pausa mantém a figura estática e as preferências de exibição ocultam a miniatura',t=>{
 const {faixas,caixa,indice,canto,mostrar,animar}=montar(t);
 mostrar('Ovo');
 assert.ok(caixa.classList.contains('mt-estatico'));
 animar();
 assert.ok(!caixa.classList.contains('mt-estatico'));
 indice.ocultar(indice.rever({title:'Ovo'}).id);
 canto.atualizar();mostrar('Huevo');
 assert.ok(caixa.hidden&&!faixas.classList.contains('mt-reserva'));
 mostrar('Larva');
 assert.ok(!caixa.hidden);
 indice.alternar();canto.atualizar();
 assert.ok(caixa.hidden&&!faixas.classList.contains('mt-reserva'));
});

test('o gesto de mover fecha a prévia sem perder a miniatura ou medir os nós',t=>{
 const {board,botao,previa,caixa,mostrar,animar}=montar(t);
 board.getBoundingClientRect=board.querySelectorAll=()=>assert.fail('mediu o mapa');
 mostrar('Sangue');
 botao.emitir('pointerenter',{pointerType:'mouse'});
 assert.equal(previa.hidden,false);
 board.classList.toggle('fx-interacting',true);animar();
 assert.ok(previa.hidden&&!caixa.hidden);
 assert.match(botao.innerHTML,/mt-art-sangue/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {horizonteMapa,universoMapa} from '../dist/mapa-horizonte.js';
import {desenharHorizonte} from '../dist/mapa-disco.js';

test('a imagem e o horizonte compartilham o centro, inclusive no modo compacto',()=>{
 const css=readFileSync(new URL('../dist/mapa-horizonte.css',import.meta.url),'utf8');
 assert.match(css,/\.halo>\:is\(\.thumb,\.custom\)\{[^}]*left:50%;top:50%;transform:translate\(-50%,-50%\)/);
 assert.match(css,/\.horizonte\{display:none;position:absolute;inset:0;pointer-events:none/);
 assert.match(css,/\.compact \.center \.halo:has\([^}]*--disco:/);
 assert.match(css,/\.thumb\.livre\{display:none/);
});

test('o disco tem sombra opaca, arco iluminado, duas temperaturas de luz e borda transparente',()=>{
 const largura=416,altura=273,rgba=new Uint8ClampedArray(largura*altura*4);
 desenharHorizonte(rgba,largura,altura);
 const pixel=(x,y)=>[...rgba.slice((y*largura+x)*4,(y*largura+x)*4+4)];
 const [r,g,b,a]=pixel(208,136);
 assert.equal(a,255);assert.ok(Math.max(r,g,b)<25);
 for(const i of [0,415])for(let j=0;j<altura;j++)assert.equal(pixel(i,j)[3],0);
 for(const j of [0,272])for(let i=0;i<largura;i++)assert.equal(pixel(i,j)[3],0);
 assert.ok(pixel(208,71).every(n=>n>180));
 const quente=pixel(86,183),frio=pixel(330,134);
 assert.ok(quente[0]>quente[2]&&quente[3]>150);
 assert.ok(frio[2]>frio[0]&&frio[3]>150);
});

test('uma única textura sobrevive às edições e chega no halo atual',t=>{
 let tarefa,pedidos=0;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){this.desenhos=(this.desenhos||0)+1}};
 function criar(tag){
  return {tag,getContext:()=>ctx,filhos:[],classList:{add(k){this[k]=true}},
   setAttribute(k,v){this[k]=v},append(a){this.filhos.push(a)},prepend(a){this.filhos.unshift(a)}};
 }
 const mocks={document:{createElement:criar},Worker:class{
  constructor(url){assert.ok(url.pathname.endsWith('/mapa-disco.js'));tarefa=this}
  postMessage(tamanho){pedidos++;this.tamanho=tamanho}
  terminate(){this.fim=true}
 }};
 for(const [k,v] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 const montar=horizonteMapa(),a=criar('div'),b=criar('div');
 montar(a);montar(b);
 assert.equal(pedidos,1);
 assert.equal(a.filhos[0],b.filhos[0]);
 assert.equal(b.filhos[0]['aria-hidden'],'true');
 const [w,h]=tarefa.tamanho;
 assert.deepEqual([w,h],[832,546]);
 tarefa.onmessage({data:new Uint8ClampedArray(w*h*4)});
 assert.ok(tarefa.fim&&b.filhos[0].classList.pronto);
 assert.equal(ctx.desenhos,1);
 assert.deepEqual(b.filhos[0].filhos.map(i=>i.tag),['canvas','i']);
});

test('as galáxias vêm atrás das linhas e a luz precede o seletor de cores',()=>{
 const pagina=readFileSync(new URL('../dist/mapa-mental.html',import.meta.url),'utf8');
 assert.match(pagina,/id="stars"[^>]*><\/div>\s*<div id="galaxias" aria-hidden="true"><\/div>\s*<div id="time-alert"/);
 assert.match(pagina,/id="plane"><svg id="paths"/);
 const codigo=readFileSync(new URL('../dist/mapa-mental.js',import.meta.url),'utf8');
 assert.doesNotMatch(codigo,/centroDoHalo|situarGalaxias/);
 assert.doesNotMatch(codigo,/horizonte\.acompanhar/);
 assert.match(pagina,/id="fx-luz"[\s\S]*data-luz="escuro"[\s\S]*data-luz="medio"[\s\S]*data-luz="claro"[\s\S]*id="fx-modes"/);
 for(const nome of ['galaxias','horizonte','luminosidade'])assert.ok(pagina.includes('mapa-'+nome+'.css'));
});

test('o céu só nasce quando solicitado, fica fixo durante o arraste e não recria as galáxias',t=>{
 const fila=[],criados=[];
 const doc={createElement(tag){
  criados.push(tag);
  return {setAttribute(){},getContext(){return null},append(){}};
 }};
 const mocks={document:doc,requestIdleCallback:f=>fila.push(f)};
 for(const [k,v] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 let montagens=0;
 const halo={offsetLeft:40,offsetTop:4,offsetWidth:162,offsetHeight:162,
  prepend(el){montagens++;el.parentElement=this}};
 const centro={x:500,y:135,w:242,h:228,el:{style:{translate:''},querySelector(){return halo}}};
 const capa={ownerDocument:doc,setAttribute(){},style:{translate:''},classList:{toggle(){}}};
 const u=universoMapa(capa);
 u.atualizar(centro,false);
 assert.deepEqual(criados,[]);assert.equal(fila.length,0);
 u.atualizar(centro,true);
 u.atualizar(centro,false);
 fila.shift()();
 assert.equal(criados.filter(tag=>tag==='canvas').length,1);
 u.atualizar(centro,true);
 centro.x+=17;u.atualizar(centro,true);
 assert.equal(fila.length,1);
 fila.shift()();
 for(let i=1;i<=100;i++){
  centro.x+=i;centro.y-=8;centro.el.style.translate=i+'px -8px';
  u.atualizar(centro,true);
 }
 assert.deepEqual(capa.style,{translate:''});
 assert.equal(montagens,1);
 assert.equal(fila.length,0);
 assert.equal(criados.filter(tag=>tag==='canvas').length,3);
});

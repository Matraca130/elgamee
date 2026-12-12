import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galaxiasMapa} from '../dist/mapa-galaxias.js';

function simular(disponivel=true){
 const classes=new Set(),texturas=[];
 const doc={createElement(tipo){
  if(tipo==='div')return {style:{},append(tela){this.tela=tela}};
  assert.equal(tipo,'canvas');
  const tela={},amostra={pontos:[],luzes:0};
  const ctx={canvas:tela,
   setTransform(...valores){amostra.escala=valores[0]},
   createRadialGradient(){amostra.luzes++;return {addColorStop(){}}},
   fillRect(x,y,w,h){
    if(w<2&&h<2)amostra.pontos.push([x,y,w]);
   }
  };
  tela.getContext=()=>disponivel?ctx:null;
  texturas.push(amostra);
  return tela;
 }};
 const capa={ownerDocument:doc,style:{},filhos:[],setAttribute(k,v){this[k]=v},
  append(el){this.filhos.push(el)},classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k)}}};
 return {capa,classes,texturas,posicionar:galaxiasMapa(capa)};
}

test('dois discos distintos em resolução tripla permanecem estáveis ao refazer o mapa',()=>{
 const {capa,classes,texturas,posicionar}=simular();
 assert.equal(capa['aria-hidden'],'true');
 assert.equal(capa.filhos.length,2);
 assert.notDeepEqual(texturas[0].pontos[0],texturas[1].pontos[0]);
 for(const [i,{tela,style}] of capa.filhos.entries()){
  assert.equal(tela.width,3*parseFloat(style.width));
  assert.equal(tela.width,tela.height);
  assert.equal(texturas[i].escala,tela.width/300);
  assert.ok(texturas[i].pontos.length>3000&&texturas[i].luzes>500);
 }
 const inicial=simular();
 for(let i=0;i<80;i++)posicionar({x:i-100,y:i+.5},false);
 assert.equal(capa.style.transform,'translate(-21px,79.5px)');
 assert.ok(!classes.has('galaxias-compactas'));
 posicionar({x:0,y:-47},true);
 assert.equal(capa.style.transform,'translate(0px,-47px)');
 assert.ok(classes.has('galaxias-compactas'));
 posicionar({x:0,y:-47},false);
 assert.ok(!classes.has('galaxias-compactas'));
 assert.equal(capa.filhos.length,2);
 assert.deepEqual(texturas,inicial.texturas);
});

test('sem Canvas 2D o mapa continua disponível sem camadas vazias',()=>{
 const {capa,posicionar}=simular(false);
 posicionar({x:0,y:0},false);
 assert.equal(capa.filhos.length,0);
});

test('o giro fica em pausa até o mapa e o dispositivo permitirem movimento',()=>{
 const css=readFileSync(new URL('../dist/mapa-galaxias.css',import.meta.url),'utf8');
 assert.match(css,/pointer-events:none/);
 assert.match(css,/animation:galaxia-girar [^;]*paused/);
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\s*\{\s*#board\.fx-universo\.fx-active:not\(\.fx-hidden,\.dragging,\.fx-interacting,\.fx-dense\) #galaxias canvas\{animation-play-state:running/);
});

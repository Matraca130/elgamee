import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galaxiasMapa} from '../dist/mapa-galaxias.js';
import {pintarDisco} from '../dist/mapa-galaxias-espirales.js';

function simular(disponivel=true){
 const texturas=[];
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
 const capa={ownerDocument:doc,filhos:[],setAttribute(k,v){this[k]=v},
  append(el){this.filhos.push(el)}};
 // El fondo no necesita dimensiones, coordenadas o estilos del nodo raíz.
 galaxiasMapa(capa);
 return {capa,texturas};
}

test('discos de dos tamaños, con tres píxeles de textura por píxel de ancho máximo',()=>{
 const {capa,texturas}=simular();
 assert.equal(capa['aria-hidden'],'true');
 assert.equal(capa.filhos.length,2);
 assert.notDeepEqual(texturas[0].pontos[0],texturas[1].pontos[0]);
 for(const [i,{tela,style}] of capa.filhos.entries()){
  assert.equal(tela.width,3*[205,122][i]);
  assert.equal(tela.width,tela.height);
  assert.equal(texturas[i].escala,tela.width/300);
  assert.ok(texturas[i].pontos.length>3000&&texturas[i].luzes>500);
  const angulo=(i?16:-32)*Math.PI/180;
  const inclinacion=i?.78:.51;
  assert.deepEqual(style,{transform:'rotate('+angulo+'rad) scaleY('+inclinacion+') scale(1)'});
 }
 assert.deepEqual(texturas,simular().texturas);
});

test('sem Canvas 2D o mapa continua disponível sem camadas vazias',()=>{
 assert.equal(simular(false).capa.filhos.length,0);
});

test('as galáxias distantes ficam paradas, sem oscilação ou giro contínuo',()=>{
 const css=readFileSync(new URL('../dist/mapa-galaxias.css',import.meta.url),'utf8');
 assert.match(css,/pointer-events:none/);
 assert.doesNotMatch(css,/animation:|@keyframes|will-change/);
 assert.match(css,/translate:-50% -50%/);
 assert.doesNotMatch(css,/rotate\(|scaleY\(/,'a inclinação do disco vem da moldura e não é aplicada duas vezes');
});

test('Las formas se distinguen por la distribución de materia incluso con la misma semilla y los mismos colores',()=>{
 function medir(forma){
  let estrellas=0,centro=0,barra=0,anillo=0,plano=0,periferia=0,nucleos=0;
  const ctx={
   createRadialGradient(){return {addColorStop(t,c){if(t===0&&c==='#fff9e9')nucleos++}}},
   fillRect(x,y){
    if(typeof this.fillStyle!=='string')return;
    const r=Math.hypot(x,y);
    estrellas++;
    if(r<25)centro++;
    if(Math.abs(x)<50&&Math.abs(y)<10)barra++;
    if(r>37&&r<63)anillo++;
    if(Math.abs(y)<18)plano++;
    if(r>108)periferia++;
   }
  };
  pintarDisco(ctx,{forma,semente:7,bracos:2,volta:-3.21,nevoa:'#a45848',gas:'#ffbb77',centro:'#ffe2ad'});
  assert.equal(estrellas,3120);
  assert.ok(periferia>250,'la expansión tiene materia exterior que revelar');
  return {centro,barra,anillo,plano,periferia,nucleos};
 }
 const normal=medir('espiral'),anular=medir('anular');
 assert.ok(anular.centro<normal.centro*.2&&anular.anillo>normal.anillo*1.4);
 assert.ok(medir('barrada').barra>normal.barra*2);
 assert.ok(medir('lente').plano>normal.plano*2);
 assert.equal(medir('pareja').nucleos,2);
 assert.equal(medir('irregular').nucleos,0);
 assert.equal(normal.nucleos,1);
 const remolino=medir('remolino'),sombrero=medir('sombrero'),floculenta=medir('floculenta');
 assert.ok(remolino.periferia>normal.periferia*1.3,'el brazo largo termina en una cola');
 assert.ok(sombrero.plano>normal.plano*2&&sombrero.centro>normal.centro,'el disco fino conserva el bulbo');
 assert.ok(floculenta.centro<normal.centro*.4&&floculenta.anillo>normal.anillo*.8,'los arcos dejan un centro despejado');
});

const nuevas=[
 ['polar',2,1.8],['abanico',5,1.5],['capas',4,1.9],
 ['cuatro',4,2.85],['rueda',10,1.25],['collar',7,2.2]
];

test('Las seis galaxias tienen siluetas propias y la materia responde al sentido de giro',()=>{
 function medir(forma,volta){
  const celdas=new Uint16Array(12*12);
  const ctx={
   createRadialGradient(){return {addColorStop(){}}},
   fillRect(x,y){
    if(typeof this.fillStyle!=='string')return;
    const i=Math.floor((x+150)/25),j=Math.floor((y+150)/25);
    if(i>=0&&i<12&&j>=0&&j<12)celdas[12*j+i]++;
   }
  };
  pintarDisco(ctx,{forma,volta,semente:7,bracos:2,nevoa:'#a45848',gas:'#ffbb77',centro:'#ffe2ad'});
  return celdas;
 }
 // La misma semilla, paleta y curvatura aíslan la forma. Cada estrella
 // que cambia de celda altera como máximo dos conteos de la cuadrícula.
 const diferencia=(a,b)=>a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0);
 const anteriores=['espiral','anular','barrada','irregular','pareja','lente','remolino','sombrero','floculenta'];
 const discos=new Map(anteriores.map(forma=>[forma,medir(forma,-3.21)]));
 for(const [forma] of nuevas){
  const disco=medir(forma,-3.21);
  for(const [otra,referencia] of discos)assert.ok(diferencia(disco,referencia)>900,forma+' y '+otra);
  assert.ok(diferencia(disco,medir(forma,3.21))>350,forma+' al girar');
  discos.set(forma,disco);
 }
});

test('La expansión del 52 al 92 % revela estrellas y gas sin capas nuevas',()=>{
 for(const [forma,bracos,volta] of [['remolino',1,4.4],['sombrero',2,2],['floculenta',5,-3.6],...nuevas]){
  function renderizar(semilla){
   const bandas=[0,0,0,0],gas=[0,0,0,0],nubes=new Set();
   const banda=r=>r<78?0:r<102?1:r<138?2:3;
   const ctx={
    createRadialGradient(x,y,r,u,v,radio){
     assert.ok(Number.isFinite(x+y+radio)&&radio>0);
     return {addColorStop(t,color){
      if(t!==0)return;
      nubes.add(color);
      if(color==='#73e7ff')gas[banda(Math.hypot(x,y))]++;
     }};
    },
    fillRect(x,y){
     if(typeof this.fillStyle!=='string')return;
     bandas[banda(Math.hypot(x,y))]++;
    }
   };
   pintarDisco(ctx,{forma,bracos,volta,semente:semilla,nevoa:'#2959a6',gas:'#73e7ff',centro:'#fff0b3'});
   assert.equal(bandas.reduce((a,b)=>a+b),3120);
   assert.ok(bandas[0]>750&&bandas[1]>120&&bandas[2]>120,forma);
   assert.ok(gas[0]>90&&gas[1]>15&&gas[2]>20,forma+' sin suficiente gas');
   for(const color of ['#fff9e9','#080c1c','#fff0b3'])assert.ok(nubes.has(color),forma+' '+color);
   return bandas;
  }
  assert.deepEqual(renderizar(511),renderizar(511));
  assert.notDeepEqual(renderizar(511),renderizar(2253));
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarNos} from '../dist/mapa-tutor-projecao.js';

const raiz={id:'raiz'},ramo={id:'ramo',parent:'raiz'};
const titulos=['Repaso general','Vacunas','Calendario argentino · 2026','Protección','Edades y grupos','Dosis y refuerzos'];
function exemplo(){
 const acoes=titulos.map((titulo,i)=>({op:'criar',titulo,pai:i?'$'+Math.min(i,3):raiz.id,ref:'$'+(i+1)}));
 const limites={left:7,right:1353,top:78,bottom:600,controles:[
  {left:313,right:540,top:165,bottom:402},{left:1090,right:1350,top:79,bottom:432}
 ]};
 const graph={visible:[
  {n:raiz,x:0,y:0,w:242,h:235},
  {n:ramo,x:-340,y:175,w:140,h:52,box:{l:-429,r:-255,t:140,b:210}}
 ]};
 return {pagina:{nodes:[raiz,ramo]},graph,view:{x:680,y:312,z:1},limites,acoes};
}
const borda=({x,y},r)=>((x===r.left||x===r.right)&&y>=r.top&&y<=r.bottom)||
 ((y===r.top||y===r.bottom)&&x>=r.left&&x<=r.right);
function conferir(dados){
 const antes=structuredClone(dados),plano=projetarNos(dados);
 assert.deepEqual(dados,antes);
 assert.deepEqual(projetarNos(dados),plano);
 const {limites,view:{x,y,z},acoes}=dados;
 assert.equal(plano?.nos.length,acoes.length);
 const pais=new Map(dados.graph.visible.map(q=>[q.n.id,{
  left:x+z*(q.box?.l??q.x-q.w/2),right:x+z*(q.box?.r??q.x+q.w/2),
  top:y+z*(q.box?.t??q.y-q.h/2),bottom:y+z*(q.box?.b??q.y+q.h/2)
 }]));
 const ocupados=[...pais.values(),...limites.controles];
 for(const [i,{left,top,width,height,origem,destino}] of plano.nos.entries()){
  const right=left+width,bottom=top+height,r={left,right,top,bottom};
  assert.ok(width>=92&&height>=34&&height<=70);
  assert.ok(left>=limites.left&&right<=limites.right&&top>=limites.top&&bottom<=limites.bottom);
  assert.ok(borda(origem,pais.get(acoes[i].pai)));
  assert.ok(borda(destino,r));
  for(const a of ocupados)assert.ok(right<=a.left||left>=a.right||bottom<=a.top||top>=a.bottom);
  pais.set(acoes[i].ref,r);
  ocupados.push(r);
 }
 return plano;
}

test('a árvore sugerida cabe no mapa com painel, balão e quatro níveis sem deslocar a página',()=>{
 for(const z of [0.45,1,1.35]){
  const dados=exemplo();
  dados.view.z=z;
  conferir(dados);
  dados.limites.controles[0]={left:855,right:1081,top:150,bottom:400};
  conferir(dados);
 }
});
test('a ligação parte do contorno da palavra real com zoom e deslocamento, mesmo com pais intercalados',()=>{
 const dados=exemplo();
 dados.view={x:614,y:330,z:.79};
 dados.acoes=[dados.acoes[0],{...dados.acoes[2],pai:ramo.id},{...dados.acoes[1],pai:'$1'}];
 conferir(dados);
});
test('sem área livre ou sem o pai visível, o balão recebe a prévia inteira',()=>{
 const dados=exemplo();
 dados.limites={left:0,right:330,top:60,bottom:350,controles:[]};
 dados.view={x:165,y:208,z:1};
 assert.equal(projetarNos(dados),null);
 dados.limites=exemplo().limites;
 dados.view.x=-800;
 assert.equal(projetarNos(dados),null);
 for(const acoes of [[],[{op:'apagar',id:'raiz'}],[{op:'criar',pai:'$9',titulo:'Próximo'}]]){
  assert.equal(projetarNos({...exemplo(),acoes}),null);
 }
});

test('a projeção usa os lados das novas ramas quando há espaço',()=>{
 const dados=exemplo();
 dados.graph.visible.pop();dados.limites.controles=[];
 dados.acoes=[{op:'criar',pai:'raiz',titulo:'Primeiro'},{op:'criar',pai:'raiz',titulo:'Segundo'}];
 dados.lados=[-1,1];
 const [a,b]=projetarNos(dados).nos;
 assert.ok(a.left+a.width<dados.view.x&&b.left>dados.view.x);
});

test('una consigna larga puede ocupar cuatro líneas en el mapa sin tapar el otro borrador',()=>{
 const datos=exemplo();
 datos.limites.controles=[];
 datos.acoes=[{op:'criar',pai:raiz.id,titulo:'Diagnóstico'},
  {op:'criar',pai:raiz.id,titulo:'¿Qué muestra elegirías para confirmar el diagnóstico en esta etapa de la enfermedad y por qué?'}];
 const [concepto,pregunta]=projetarNos(datos).nos;
 assert.ok(pregunta.width>200);
 assert.equal(pregunta.height,88);
 assert.ok(concepto.top+concepto.height<pregunta.top);
});

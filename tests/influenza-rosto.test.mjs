import assert from 'node:assert/strict';
import test from 'node:test';
import { carregarInfluenza, projetarRostoInfluenza, volumeFrontalInfluenza } from '../dist/influenza-2d.js';
import { Personagem2D } from '../dist/personagem-2d.js';

test('o rosto da Influenza permanece opaco até a membrana ocultar cada olho', async () => {
 const anterior={Image:globalThis.Image,document:globalThis.document};
 const olhos=[], cores=[], alphas=[];
 const ctx=new Proxy({
  fillStyle:null,globalAlpha:1,
  save(){alphas.push(this.globalAlpha);},restore(){this.globalAlpha=alphas.pop();},
  createLinearGradient(){return {addColorStop(){}};},
  fill(){if(this.fillStyle==='#fff3d5')olhos.push(this.globalAlpha);cores.push(this.fillStyle);}
 },{get:(o,k)=>o[k]??(()=>{})});
 globalThis.Image=class{naturalWidth=108;naturalHeight=88;async decode(){}};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try {
  const modelo=await carregarInfluenza();
  const rig=new Personagem2D(modelo);
  for(const lado of [-1,1]) for(const crista of ['base','jade','expansao','coral']) {
   for(const acao of ['idle','move','shoot','dash','hurt']){
    const pose={...rig.pose(.07,acao),olhos:0,boca:.8};
    for(const [vertical,total] of [[1,2],[.71,2],[0,1],[-.25,1],[-.45,1],[-.71,0],[-1,0]]){
     olhos.length=cores.length=0;
     ctx.globalAlpha=.72; // O rosto respeita a opacidade externa de um eco.
     const loc={olharY:vertical,olharX:lado*Math.sqrt(1-vertical**2),ladoVisual:lado};
     modelo.desenharCamadas(ctx,pose,{crista,locomocao:loc});
     assert.deepEqual(olhos,Array(total).fill(.72),[lado,acao,vertical]);
     assert.equal(cores.includes('#df9469'),vertical>=0);
     assert.equal(cores.includes('#1b4c64'),vertical!==1);
     const ponto=modelo.pontos.disparo;
     assert.deepEqual(modelo.pontoOrientado(ponto,loc),[ponto[0]*loc.olharX*lado,ponto[1]+vertical*5]);
    }
   }
  }
 } finally {
  for(const [chave,valor] of Object.entries(anterior)){
   if(valor===undefined)delete globalThis[chave];
   else globalThis[chave]=valor;
  }
 }
});

test('o olho do perfil se desloca para a borda antes de sumir; não fica espremido no centro', () => {
 const face = deg => projetarRostoInfluenza(Math.sin(deg*Math.PI/180),Math.cos(deg*Math.PI/180));
 const frontal=face(0), perfil=face(90), virando=face(112), traseira=face(135);
 assert.equal(frontal.olhos.length,2);
 assert.ok(frontal.olhos[0].x<0 && frontal.olhos[1].x>0);
 assert.equal(perfil.olhos.length,1);
 assert.ok(perfil.olhos[0].x>21 && perfil.olhos[0].largura>7);
 assert.equal(virando.olhos.length,1);
 assert.ok(virando.olhos[0].x>perfil.olhos[0].x);
 assert.ok(virando.olhos[0].largura<perfil.olhos[0].largura);
 assert.equal(virando.boca,0);
 assert.deepEqual(traseira,{olhos:[],boca:0});
});

test('o rosto frontal é centrado e conserva a pose lateral e traseira', () => {
 const face=deg=>projetarRostoInfluenza(Math.sin(deg*Math.PI/180),Math.cos(deg*Math.PI/180));
 const [a,b]=face(0).olhos;
 assert.equal(a.x,-b.x);
 for(const k of ['y','largura','altura','pupila'])assert.equal(a[k],b[k]);
 assert.equal(a.inclinacao,-b.inclinacao);
 assert.equal(face(0).boca,1);
 assert.equal(face(90).olhos.length,1);
 assert.deepEqual(face(180),{olhos:[],boca:0});
 for(let deg=0;deg<47;deg++){
  const olho=face(deg).olhos[0], depois=face(deg+1).olhos[0];
  assert.ok(Math.abs(depois.x-olho.x)<2);
 }
});

test('as aletas de frente recolhem continuamente antes do perfil e não alteram as costas', () => {
 const volume=deg=>volumeFrontalInfluenza(Math.sin(deg*Math.PI/180),Math.cos(deg*Math.PI/180));
 assert.equal(volume(0),1);
 assert.ok(volume(23)>.4&&volume(23)<.8);
 assert.ok(volume(40)<.12&&volume(40)>0);
 for(const deg of [50,90,135,180])assert.equal(volume(deg),0);
 for(let deg=0;deg<50;deg++){
  assert.ok(volume(deg+1)<=volume(deg));
  assert.ok(volume(deg)-volume(deg+1)<.05);
 }
});

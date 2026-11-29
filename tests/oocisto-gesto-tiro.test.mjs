import test from 'node:test';
import assert from 'node:assert/strict';
import {Personagem2D} from '../dist/personagem-2d.js';
import {poseTiroNormalOocisto,desenharBocaTiroNormalOocisto,desenharPeloteOocisto} from '../dist/oocisto-gesto-tiro.js';

const neutra={x:0,y:0,giro:0,sx:1,sy:1,guarda:0,luz:0,piscar:0};
const passo={...neutra,x:1.5,y:-6.7,giro:.205};
const pico={...neutra,x:4.6,y:-1.35,giro:.125,sx:1.14,sy:.87,guarda:1,luz:.68};
const preparo={...neutra,guarda:-.9,luz:.85};
const rig=new Personagem2D({pontos:{disparo:[28,-4]},clipes:{idle:{}},inclinacao:loc=>loc.olharY*.17});

test('gesto de tiro começa e termina na passada sem novo corpo, e prepara antes de soltar',()=>{
  const loc={olharX:1,olharY:0};
  const inicial=poseTiroNormalOocisto(neutra,loc,passo);
  assert.deepEqual(inicial,{...passo,tiroNormal:{carga:0,soltura:0}});
  const t=poseTiroNormalOocisto(preparo,loc,passo);
  assert.ok(t.x<passo.x);
  assert.ok(t.sy>passo.sy);
  assert.equal(t.tiroNormal.soltura,0);
  assert.deepEqual(poseTiroNormalOocisto(pico,{...loc,reduzido:true},neutra),{...neutra,tiroNormal:{carga:0,soltura:1}});
});

test('boca coincide com a origem física no quadro da soltura nas 24 direções',()=>{
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12, loc={olharX:Math.cos(a),olharY:Math.sin(a)};
    const pos={x:24,y:88,lado:loc.olharX<0?-1:1,escala:.88};
    const alvo=rig.ponto('disparo',pos,pico,undefined,loc);
    const atual=rig.ponto('disparo',pos,poseTiroNormalOocisto(pico,loc,passo),undefined,loc);
    assert.ok(Math.hypot(alvo.x-atual.x,alvo.y-atual.y)<1e-9);
  }
});

function canvas(){
  const fills=[];
  const rotations=[];
  return {fills,rotations,ctx:{globalAlpha:1,save(){},restore(){},translate(){},rotate(a){rotations.push(a);},
    beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills.push(this.fillStyle);}}};
}

test('lampejo e pelote não exigem rastro em movimento reduzido',()=>{
  const g=canvas(), tiro={x:1,y:2,dx:0,dy:1,percorrido:25};
  desenharPeloteOocisto(g.ctx,tiro,true);
  assert.equal(g.fills.length,3);
  assert.equal(g.rotations[0],Math.PI/2);
  desenharBocaTiroNormalOocisto(g.ctx,{carga:0,soltura:0});
  assert.equal(g.fills.length,3);
  desenharBocaTiroNormalOocisto(g.ctx,{carga:0,soltura:1});
  assert.deepEqual(g.fills.slice(3),['#86cda1','#f4ffcf']);
  desenharPeloteOocisto(g.ctx,tiro,false);
  assert.equal(g.fills.length,9);
});

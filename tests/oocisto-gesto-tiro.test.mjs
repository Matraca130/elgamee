import test from 'node:test';
import assert from 'node:assert/strict';
import {poseTiroNormalOocisto,desenharBocaTiroNormalOocisto,desenharPeloteOocisto,instanteTiroNormalOocisto} from '../dist/oocisto-gesto-tiro.js';

const neutra={x:0,y:0,giro:0,sx:1,sy:1,guarda:0,luz:0,piscar:0};
const passo={...neutra,x:1.5,y:-6.7,giro:.205};
const pico={...neutra,x:4.6,y:-1.35,giro:.125,sx:1.14,sy:.87,guarda:1,luz:.68};
const preparo={...neutra,guarda:-.9,luz:.85};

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

test('lampejo começa na soltura e a recuperação não volta à carga',()=>{
  for(const reduzido of [false,true]){
    const gesto=(pose,tempoTiro)=>poseTiroNormalOocisto(pose,{tempoTiro,reduzido},passo).tiroNormal;
    const instante=instanteTiroNormalOocisto;
    assert.equal(gesto(pico,instante-.001).soltura,0);
    assert.deepEqual(gesto(pico,instante),{carga:0,soltura:1});
    assert.equal(gesto(preparo,instante+.04).carga,0);
    assert.ok(gesto(preparo,instante+.04).soltura<1);
    assert.deepEqual(gesto(neutra,instante+.11),{carga:0,soltura:0});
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

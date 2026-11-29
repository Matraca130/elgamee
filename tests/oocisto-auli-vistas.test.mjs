import test from 'node:test';
import assert from 'node:assert/strict';
import { vistaOocisto, desenharOocistoAuli, permiteOocistoAuli, pontoTiroNormalOocisto } from '../dist/oocisto-auli-vistas.js';

const loc = rumo => ({olharX:Math.sin(rumo*Math.PI/180),olharY:Math.cos(rumo*Math.PI/180)});

test('frente, flanco e costas usam o mesmo atlas nos dois sentidos da virada',()=>{
  for(const lado of [-1,1]){
    for(const [angulo,vista] of [[0,0],[45,1],[90,1],[135,2],[180,2]]){
      assert.equal(vistaOocisto(loc(lado*angulo)).indice,vista);
    }
  }
  assert.equal(permiteOocistoAuli({oocistoAuli:true}),true);
  assert.equal(permiteOocistoAuli({oocistoAuli:true,dash:true,defesa:'shell'}),true);
  for(const traco of ['laser','crescente'])assert.equal(permiteOocistoAuli({oocistoAuli:true,[traco]:true}),false);
  assert.ok(!permiteOocistoAuli({}));
});

test('pivô e emissor atravessam os cortes de vista sem saltos',()=>{
  for(const angulo of [24,90,112]){
    const anterior=loc(angulo-.001), seguinte=loc(angulo+.001);
    assert.ok(Math.abs(vistaOocisto(anterior).largura-vistaOocisto(seguinte).largura)<.001);
    const [xa,ya]=pontoTiroNormalOocisto(anterior);
    const [xs,ys]=pontoTiroNormalOocisto(seguinte);
    assert.ok(Math.hypot(xa-xs,ya-ys)<.001);
  }
  for(const [angulo,x,y] of [[0,0,12],[90,62*.92*.31,-1],[180,0,-14]]){
    const ponto=pontoTiroNormalOocisto(loc(angulo));
    assert.ok(Math.hypot(ponto[0]-x,ponto[1]-y)<1e-9);
  }
});

test('cada casca desenha só uma pintura, com o apoio registrado na mesma altura',()=>{
  const calls=[];
  const ctx={save(){},restore(){},transform(){},drawImage(...a){calls.push(a)}};
  for(let nivel=0;nivel<3;nivel++) for(let deg=-180;deg<=180;deg++){
    calls.length=0;
    const indice=vistaOocisto(loc(deg)).indice;
    assert.equal(desenharOocistoAuli(ctx,nivel,loc(deg),{complete:true,naturalWidth:576}),true);
    assert.equal(calls.length,1);
    assert.deepEqual(calls[0].slice(1,5),[indice*192,nivel*192,192,192]);
    assert.equal(calls[0][6],-32);
  }
  assert.equal(desenharOocistoAuli(ctx,0,loc(0),{complete:false}),false);
});

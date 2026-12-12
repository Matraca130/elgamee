import test from 'node:test';
import assert from 'node:assert/strict';
import forma from '../dist/tisulares/trichinella.js';
import { criarAlvo, criarMundo, passoMundo } from '../dist/tisulares/mundo.js';

function treino(tracos = [], pontos = [[258,200]], reduzido = false) {
  const alvos=pontos.map(([x,y],i)=>criarAlvo(x,y,i,120));
  return criarMundo(forma,{tracos,x:200,y:200,alvos,reduzido});
}
function avancar(m,n,comando = {}) {for (let i=0;i<n;i++) passoMundo(m,comando);}

test('o punho atinge no quadro da extensão e não repete dano durante a recuperação', () => {
  for(const reduzido of [false,true]) {
    const m=treino([],[[258,200]],reduzido);
    passoMundo(m,{atacando:true});avancar(m,7);
    assert.equal(m.acertos,0);
    passoMundo(m);
    assert.equal(m.acertos,1);
    assert.equal(m.marcas[0].tipo,'soco');
    assert.ok(Math.abs(m.estado.animador.pose().extensao-1)<.00001);
    assert.equal(m.estado.particulas.length,1);
    const alvo=m.alvos[0],marca=m.marcas[0];
    assert.ok(Math.abs(Math.hypot(marca.x-alvo.x,marca.y-alvo.y)-alvo.raio)<.001);
    avancar(m,29);
    assert.equal(m.acertos,1);assert.equal(m.estado.golpe,null);
  }
});

test('fibra elástica aumenta o alcance e o braço extra alcança duas direções', () => {
  const pontos=[[303,158],[303,228]];
  for(const [tracos,esperado] of [[[],0],[['braco-extra'],0],[['braco-extra','fibra-elastica'],2]]) {
    const m=treino(tracos,pontos);
    passoMundo(m,{atacando:true});avancar(m,29);
    assert.equal(m.acertos,esperado);
    if (esperado) {
      assert.equal(m.marcas[0].tempo,m.marcas[1].tempo);
      assert.ok(m.alvos.every(a=>a.vida===105));
    }
  }
  const proximo=treino(['braco-extra','fibra-elastica'],[[232,195]]);
  passoMundo(proximo,{atacando:true});avancar(proximo,29);
  assert.equal(proximo.acertos,1);assert.equal(proximo.alvos[0].vida,105);
});

test('pernas aceleram o deslocamento e guardam o impulso de uma esquiva para um soco', () => {
  const comum=treino();const corredor=treino(['pernas']);
  avancar(comum,12,{mov:{x:1,y:0}});avancar(corredor,12,{mov:{x:1,y:0}});
  assert.ok(corredor.jogador.x>comum.jogador.x+5);
  for(const [tracos,esperado] of [[[],15],[['pernas'],25]]) {
    const m=treino(tracos,[[313,193]]);
    passoMundo(m,{dash:true,mira:{x:1,y:0}});
    // O toque ocorre na esquiva e fica reservado até o pé recuperar o apoio.
    avancar(m,7);passoMundo(m,{atacando:true});avancar(m,33);
    assert.equal(m.alvos[0].vida,120-esperado);
    assert.equal(m.estado.impulso,0);
    assert.equal(m.marcas[0].tipo,tracos.length?'soco-impulsionado':'soco');
  }
});

test('a contração prepara por mais tempo e emite um único contato forte', () => {
  const m=treino();passoMundo(m,{especial:true});avancar(m,14);
  assert.equal(m.acertos,0);passoMundo(m);
  assert.equal(m.marcas[0].tipo,'contracao');assert.equal(m.alvos[0].vida,94);
  avancar(m,15,{especial:true});assert.equal(m.acertos,1);
});

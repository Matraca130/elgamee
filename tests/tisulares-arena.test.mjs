import test from 'node:test';
import assert from 'node:assert/strict';
import {formas} from '../dist/tisulares/catalogo.js';
import {criarMundo,passoMundo} from '../dist/tisulares/mundo.js';
import {criarTomada,rodarTomada} from '../dist/tisulares/demonstracao.js';
import {cameraArena} from '../dist/tisulares/camera.js';

function rodar(forma,i,reduzido) {
  const t = criarTomada(forma,i,reduzido);
  for (let n = 0; n < Math.round(t.duracao*60); n++) rodarTomada(t);
  return t.mundo;
}

test('as nove tomadas causam dano real e conservam o resultado com movimento reduzido',() => {
  for (const forma of formas) {
    for (let i=0;i<3;i++) {
      const m = rodar(forma,i,false), reduzido = rodar(forma,i,true);
      assert.ok(m.alvos.some(a => a.vida < a.maxVida),forma.id + ' ' + i);
      assert.deepEqual(m.alvos.map(a => a.vida),reduzido.alvos.map(a => a.vida));
      assert.equal(m.acertos,reduzido.acertos);
      if (i !== 2) continue;
      const nomes = m.marcas.map(v => v.tipo);
      if (forma.id === 'trichinella') assert.ok(m.alvos.filter(a => a.vida < a.maxVida).length >= 2 && nomes.includes('contracao'));
      if (forma.id === 'taenia') assert.ok(nomes.includes('taenia-laco') && nomes.includes('taenia-retorno'));
      if (forma.id === 'echinococcus') assert.ok(nomes.includes('ricochete') && nomes.filter(n => n === 'vesicula').length === 3);
    }
  }
});

test('a câmera enquadra o jogador no retrato de celular e na tela horizontal',() => {
  for (const forma of formas) {
    for (const razao of [390/312,960/510,1920/868]) {
      const t = criarTomada(forma,2);
      for (let n = 0; n < 60; n++) rodarTomada(t);
      const m = t.mundo, c = cameraArena(m,razao,true);
      assert.ok(m.jogador.x > c.x && m.jogador.x < c.x+c.w);
      assert.ok(m.jogador.y > c.y && m.jogador.y < c.y+c.h);
      assert.ok(c.x>=0 && c.y>=0 && c.x+c.w<=960.001 && c.y+c.h<=540.001);
    }
  }
});

test('o treino repõe as defesas e a última baixa do desafio conclui a rodada',() => {
  for (const forma of formas) {
    const livre = criarMundo(forma);
    livre.ferir(livre.alvos[0],1000);
    for (let n=0;n<78;n++) passoMundo(livre,{});
    assert.equal(livre.alvos[0].vida,livre.alvos[0].maxVida);
    const desafio = criarMundo(forma,{modo:'desafio'});
    desafio.alvos.forEach(a => desafio.ferir(a,1000));
    passoMundo(desafio,{});
    assert.equal(desafio.fim,'vitoria');
  }
});

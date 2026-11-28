import assert from 'node:assert/strict';
import test from 'node:test';
import { modeloOvoToxocara, modeloToxocara, modeloLarvaToxocara } from '../dist/arte-toxocara.js';
import { criarTrocaCrista, opcoesCrista } from '../dist/influenza-2d.js';
import { modeloVsr } from '../dist/arte-vsr.js';
import { Personagem2D } from '../dist/personagem-2d.js';

test('a expansão de cinco hastes vem depois da troca jade e o coral é uma alternativa', () => {
  const ids = atual => opcoesCrista(atual).map(({ id }) => id);
  assert.deepEqual(ids('base'), ['jade', 'coral']);
  assert.deepEqual(ids('jade'), ['expansao', 'coral']);
  assert.deepEqual(ids('expansao'), ['jade', 'coral']);
  assert.deepEqual(ids('coral'), ['jade', 'base']);
});

test('a troca começa na pose atual e emite um único encaixe mesmo com salto de quadro', () => {
  const neutra = { y: 0, giro: 0, recolhimento: 0, luzCrista: 0 };
  const modelo = { neutra, clipes: { idle: { duracao: 1, loop: true, quadros: [neutra] } } };
  const poseAtual = { ...neutra, y: -3, giro: .18 };
  const animacao = criarTrocaCrista(modelo, poseAtual);
  assert.equal(animacao.pose().y, poseAtual.y);
  assert.equal(animacao.pose().giro, poseAtual.giro);
  const eventos = [];
  const emitir = (nome, pose) => eventos.push({ nome, pose });
  assert.equal(animacao.avancar(.23, emitir), false);
  assert.deepEqual(eventos, []);
  assert.equal(animacao.avancar(.8, emitir), true);
  assert.equal(animacao.avancar(.8, emitir), true);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].nome, 'encaixe-crista');
  assert.ok(eventos[0].pose.recolhimento > .9);
  assert.equal(animacao.pose().recolhimento, 0);
});

test('a passada da casca tem impulso, giro e pouso sem alterar o clipe da larva', () => {
  const ovo = new Personagem2D(modeloOvoToxocara);
  assert.ok(ovo.pose(.20, 'move').y < 0);
  assert.ok(ovo.pose(.29, 'move').giro > ovo.pose(.20, 'move').giro);
  assert.ok(ovo.pose(.39, 'move').y > 0);
  assert.deepEqual(ovo.pose(0, 'move'), ovo.pose(.52, 'move'));
  assert.notEqual(modeloToxocara.clipes.move, modeloOvoToxocara.clipes.move);
  assert.equal(modeloOvoToxocara.clipes.shoot.eventos, modeloToxocara.clipes.shoot.eventos);
});


test('Confluência recolhe a vela antes do disparo mesmo quando o relógio salta um quadro', () => {
  const rig = new Personagem2D(modeloVsr);
  rig.tocar('shoot');
  const eventos = [];
  const evento = (nome, pose) => eventos.push([nome,pose]);
  rig.avancar(.11,evento);
  assert.equal(rig.pose().recolher,1);
  assert.deepEqual(eventos,[]);
  rig.avancar(.24,evento);
  rig.avancar(.3,evento);
  assert.equal(eventos.length,1);
  assert.equal(eventos[0][0],'disparo');
  assert.equal(eventos[0][1].pulso,1);
  assert.equal(rig.pose().vela,0);
});

test('a soltura acompanha a cabeça erguida da larva nos dois sentidos', () => {
  const ovo = new Personagem2D(modeloOvoToxocara), larva = new Personagem2D(modeloLarvaToxocara);
  for (const lado of [-1,1]) {
    const local = { x:100,y:100,escala:1,lado };
    const soltar = rig => rig.ponto('disparo',local,rig.pose(.15,'shoot'));
    assert.ok(soltar(larva).y < soltar(ovo).y-6);
    assert.ok((soltar(larva).x-local.x)*lado>0);
  }
});

test('a cabeça da larva completa uma volta sem trocar de lado ao cruzar a vertical', () => {
  const rig = new Personagem2D(modeloLarvaToxocara);
  for (let i=0;i<24;i++) {
    const angulo=Math.PI*i/12, olharX=Math.cos(angulo), olharY=Math.sin(angulo);
    const lado=Math.sign(olharX)||1;
    const loc={olharX,olharY,ladoVisual:lado};
    const posicao={x:0,y:0,escala:1,lado};
    const ponta=rig.ponto('disparo',posicao,rig.modelo.neutra,undefined,loc);
    assert.ok(Math.abs(ponta.x*olharY-ponta.y*olharX)<1e-9);
    assert.ok(ponta.x*olharX+ponta.y*olharY>23);
    const eclodindo=rig.ponto('disparo',posicao,rig.modelo.neutra,undefined,{...loc,transicaoFase:.25});
    assert.ok(Math.hypot(eclodindo.x,eclodindo.y)<Math.hypot(ponta.x,ponta.y));
  }
});

test('o emissor da vela passa pelo centro ao mirar para frente e para trás', () => {
  const rig=new Personagem2D(modeloVsr), pose=rig.modelo.neutra;
  for(const vertical of [-1,1]) {
    const saidas=[-1,1].map(lado => {
      const loc={olharX:0,olharY:vertical,ladoVisual:lado};
      return rig.ponto('disparo',{x:0,y:0,lado,escala:1},pose,undefined,loc);
    });
    assert.ok(saidas.every(p=>Math.abs(p.x)<1e-9 && p.y*vertical>10));
    assert.equal(saidas[0].y,saidas[1].y);
  }
});

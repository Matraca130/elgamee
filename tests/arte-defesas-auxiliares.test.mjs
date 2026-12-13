import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { criarLocomocao, atualizarLocomocao } from '../dist/locomocao.js';
import { criarTreinoNpc, figurasTreino } from '../dist/treino-npc-modelo.js';

function estudio() {
  const desenhos = [];
  const ctx = new Proxy({}, { get: () => () => {} });
  const ambiente = vm.createContext({
    document: { createElement: () => ({ getContext: () => ctx }) },
    Path2D: class {},
    AtlasElenco: {
      obter(id) { desenhos.push(id); return { imagem: {}, x: 0, y: 0, w: 80, h: 55 }; },
      desenhar(_, id) { desenhos.push(id); return true; }
    }
  });
  for (const file of ['arte-defesas.js', 'arte-jogo.js']) {
    vm.runInContext(readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8'), ambiente);
  }
  return { ...vm.runInContext('({defesas: defenseIllustration, arena: arenaArt})', ambiente), desenhos };
}

test('cada chefe recebe a pintura da sua prancha, uma preparação e uma soltura próprias', () => {
  const { defesas, desenhos } = estudio();
  const tipos = ['cell', 'patrol', 'watch', 'airway', 'lungs', 'vsrWatch', 'vsrBronchi'];
  for (const tipo of tipos) defesas.render(tipo);
  assert.deepEqual(desenhos, tipos.map((_, i) => '06-' + (i + 1)));
  const preparacoes = new Set();
  for (const chefe of tipos.slice(2)) {
    const preparo = defesas.pose(chefe, { preparo: 1 });
    preparacoes.add(JSON.stringify(preparo));
    assert.notDeepEqual(preparo, defesas.pose(chefe, { soltura: 1 }));
    assert.deepEqual(defesas.pose(chefe, { reduzir: true }), defesas.pose(chefe, {
      reduzir: true, preparo: 1, tempo: 9, soltura: 1
    }));
    assert.equal(defesas.pose(chefe, { reduzir: true, impacto: .9 }).flash, true);
  }
  assert.equal(preparacoes.size, 5);
});

test('o recorte acompanha o escudo na frente e libera os dois apoios nas costas', () => {
  const { defesas } = estudio();
  const lado = (setorVisual,ladoVisual=1)=>({setorVisual,ladoVisual,intensidade:1,fase:.41,direcaoY:0,olharY:0});
  const frente = defesas.pose('watch',{locomocao:lado(6)});
  assert.equal(frente.recorteApoios.fases.at(-1),null);
  const invertido = defesas.pose('watch',{locomocao:lado(9)});
  assert.equal(invertido.recorteApoios.fases[0],null);
  const dorso = defesas.pose('watch',{locomocao:lado(18,-1)});
  assert.equal(dorso.recorteApoios.fases.length,2);
  assert.ok(dorso.recorteApoios.fases.every(fase=>fase!==null));
  assert.equal(defesas.pose('watch',{locomocao:lado(6),preparo:.25}).forcaApoios,.5);
  assert.equal(defesas.pose('watch',{locomocao:lado(6),preparo:1}).apoios,undefined);
  assert.equal(defesas.pose('airway',{locomocao:lado(6),reduzir:true}).apoios.fase,.41);
  assert.ok(defesas.render('airway').apoios);
});

test('o aviso do campo e o da onda continuam distintos com movimento reduzido', () => {
  const { defesas } = estudio();
  for (const tipo of ['lungs','vsrBronchi']) {
    const onda = defesas.pose(tipo,{golpe:'pulso',preparo:.9,reduzir:true});
    const campo = defesas.pose(tipo,{golpe:'campo',soltura:1,reduzir:true});
    assert.equal(onda.sinal.campo,false);
    assert.equal(campo.sinal.campo,true);
    assert.notEqual(onda.sinal.cor,campo.sinal.cor);
    assert.equal(onda.angle,undefined);
    assert.equal(campo.sx,undefined);
    assert.ok(defesas.pose(tipo,{golpe:'campo',soltura:1}).sx>defesas.pose(tipo,{golpe:'pulso',soltura:1}).sx);
  }
});

test('as quatro patentes mantêm a mesma espécie nas pranchas e na escolta', () => {
  const { arena, desenhos } = estudio();
  const especies = ['hbv','hmpv','hiv','denv','hav','hcv','hdv','hev','flu','rsv','adeno','cov'];
  for (const [i,id] of especies.entries()) {
    const prancha = (i < 6 ? '07-' : '08-') + (i % 6 + 1);
    for (let patente = 0; patente < 4; patente++) {
      arena.creature({id}, patente);
      assert.equal(desenhos.at(-1), prancha);
    }
    assert.deepEqual(arena.poseAuxiliar(id, 0, 0, -1, true),
      arena.poseAuxiliar(id, 2, 1, -1, true));
    assert.equal(arena.poseAuxiliar(id, 2, 1, -1).side, -1);
  }
});

test('cada auxiliar conserva a pose da passada em recuo enquanto indica o apoio na coleta', () => {
  const {arena}=estudio();
  for (const [id,perfil] of Object.entries(arena.auxiliares)) {
    const l=criarLocomocao();
    atualizarLocomocao(l,-perfil.passada/4,0,.1,{comprimento:perfil.passada,mira:{x:1,y:0}});
    assert.equal(l.fase,.25,id);
    assert.equal(l.faseAssinada,.75,id);
    const normal=arena.poseAuxiliar(id,.3,1,1,false,l);
    const apoio=arena.poseAuxiliar(id,.3,1,1,false,l,{coleta:1});
    const reduzido=arena.poseAuxiliar(id,.3,1,1,true,l,{coleta:1});
    assert.equal(apoio.setor,normal.setor,id);
    assert.equal(apoio.faseApoios,normal.faseApoios,id);
    if (normal.apoios) assert.equal(normal.faseApoios,.75,id);
    assert.equal(reduzido.coleta,1,id);
    assert.ok(apoio.sx>normal.sx,id);
    const [entrada]=Object.entries(figurasTreino).find(([,figura])=>figura.modelo===id);
    const treino=criarTreinoNpc(entrada,{passada:perfil.passada});
    treino.s.fragmentos=[{x:75,y:0,t:0}];
    treino.avancar(1/60);
    const soltura=treino.s.soltura;
    assert.equal(soltura,treino.s.tempo,id);
    treino.avancar(1/60);
    assert.equal(treino.s.soltura,soltura,id);
    assert.ok(treino.s.fragmentos[0].x<75,id);
  }
  assert.equal(arena.intensidadeColeta(1,1),1);
  assert.equal(arena.intensidadeColeta(1.5,1),0);
});

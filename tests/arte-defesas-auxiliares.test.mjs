import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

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

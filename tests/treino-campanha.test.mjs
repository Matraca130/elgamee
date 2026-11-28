import test from 'node:test';
import assert from 'node:assert/strict';
import { lerTreinoCampanha, criarAlvosTreino, reporAlvosTreino } from '../dist/treino-campanha.js';

const treino = consulta => lerTreinoCampanha(new URLSearchParams(consulta));

test('links de Gato separam forma, arma e traços sem modificar o próximo teste', () => {
 const equipado = treino('treino=gato&arma=laser&asas=1&manto=1&pulso=1');
 assert.equal(equipado.gato, 'final');
 assert.equal(equipado.arma, 'laser');
 assert.ok(equipado.asas && equipado.manto && equipado.pulso);
 const simples = treino('treino=gato-base');
 assert.equal(simples.gato, 'base');
 assert.equal(simples.arma, undefined);
 assert.equal(simples.asas, false);
 assert.equal(treino('curso=toxoplasmose'), null);
 assert.equal(treino('treino=toString'), null);
});

test('a fusão de treino equipa HA e NA, e permite dar ou tirar Confluência do VSR', () => {
 const fusao = treino('treino=influenza&ressonancia=1&ha=0&na=0');
 assert.ok(fusao.ha && fusao.na && fusao.ressonancia);
 assert.equal(treino('treino=coral&ha=0').ha, false);
 assert.equal(treino('treino=vsr&confluencia=1').confluencia, true);
 assert.equal(treino('treino=confluencia&confluencia=0').confluencia, false);
});

test('cada alvo só recupera a integridade quando seu próprio prazo termina', () => {
 const alvos = criarAlvosTreino((type,x,y) => ({type,x,y}));
 Object.assign(alvos[0], {hp:-5, retornaEm:1.2});
 Object.assign(alvos[1], {hp:60});
 reporAlvosTreino(alvos, 1.1);
 assert.equal(alvos[0].hp, -5);
 assert.equal(alvos[1].hp, 60);
 reporAlvosTreino(alvos, 1.2);
 assert.equal(alvos[0].hp, alvos[0].max);
 assert.equal(alvos[1].hp, 60);
});

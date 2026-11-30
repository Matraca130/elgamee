import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoArteInfluenza as estado } from '../dist/estado-arte-influenza.js';

test('troca não exibe a arte de outra forma enquanto a seleção aguarda decodificação',()=>{
 assert.equal(estado(null,false,'vivo',true),'carregando');
 assert.equal(estado(null,true,'vivo',true),'erro');
 const modelo={arteSelecionadaDisponivel: id=>id==='b100'};
 assert.equal(estado(modelo,false,'b100',true),'pronta');
 assert.equal(estado(modelo,false,'vivo',true),'erro');
 assert.equal(estado(modelo,false,null,false),'pronta');
});

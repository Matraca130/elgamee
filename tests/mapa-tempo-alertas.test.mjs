import test from 'node:test';
import assert from 'node:assert/strict';
import {freshStudy,startStudy,actStudy,tickStudy,viewStudy} from '../dist/mapa-tempo-modelo.js';
import {vigiarTempo} from '../dist/mapa-tempo-alertas.js';

function relogio(options,vigiar=vigiarTempo()){
 const estudo=freshStudy();
 startStudy(estudo,options,0);
 return (ms,acao)=>{
  if(acao===undefined)tickStudy(estudo,ms);
  else actStudy(estudo,acao,ms);
  return vigiar(estudo.session,viewStudy(estudo,ms));
 };
}

test('O foco avisa uma vez aos 8, 3 e 1 minutos mesmo ao trocar a tarefa',()=>{
 const ler=relogio({mode:'pomo',focus:540,rest:300});
 assert.equal(ler(0),null);
 assert.equal(ler(59999),null);
 assert.equal(ler(60000,1),8);
 assert.equal(ler(60000),null);
 assert.equal(ler(360170),3);
 assert.equal(ler(360420),null);
 assert.equal(ler(480000),1);
 assert.equal(ler(540000),null);
 assert.equal(ler(660000),3);
 assert.equal(ler(780000),1);
 assert.equal(ler(840000),null);
 assert.equal(ler(850000,'resume'),null);
 assert.equal(ler(910000),8);
});

test('Pausar congela o saldo e retomar não repete um alerta',()=>{
 const ler=relogio({mode:'pomo',focus:181});
 assert.equal(ler(0),null);
 assert.equal(ler(500,'pause'),null);
 assert.equal(ler(300000),null);
 assert.equal(ler(300000,'resume'),null);
 assert.equal(ler(300500),3);
 assert.equal(ler(301000,'pause'),null);
 assert.equal(ler(310000,'resume'),null);
 assert.equal(ler(430000),1);
});

test('Cada limite começa sem aviso e o fim da etapa não dispara avisos vencidos',()=>{
 const ler=relogio({mode:'limits',limits:[600,181,60]});
 assert.equal(ler(0),null);
 assert.equal(ler(1000,1),null);
 assert.equal(ler(2000),3);
 assert.equal(ler(182000),null);
 assert.equal(ler(182000,2),null);
 assert.equal(ler(242000),null);
 assert.equal(ler(242000,0),null);
 assert.equal(ler(361000),8);
 assert.equal(ler(841000),null);
});

test('Um salto no relógio mostra só o aviso mais urgente e não afeta outra sessão',()=>{
 const vigiar=vigiarTempo(),ler=relogio({mode:'pomo',focus:600},vigiar);
 assert.equal(ler(0),null);
 assert.equal(ler(550000),1);
 assert.equal(ler(550250),null);
 const nova=relogio({mode:'pomo',focus:600},vigiar);
 assert.equal(nova(0),null);
 const curta=relogio({mode:'pomo',focus:60},vigiar);
 assert.equal(curta(0),null);
 assert.equal(curta(60000,'finish'),null);
 const livre=relogio({mode:'free'},vigiar);
 assert.equal(livre(0),null);
 assert.equal(livre(480000),null);
 assert.equal(livre(600000,'finish'),null);
});

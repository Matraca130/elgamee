import test from 'node:test';
import assert from 'node:assert/strict';
import {freshStudy,startStudy,actStudy,tickStudy,viewStudy} from '../dist/mapa-tempo-modelo.js';
import {vigiarTempo,preferenciasTempo,alertasTempo,faixaTempo} from '../dist/mapa-tempo-alertas.js';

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

test('As ondas e o som começam ativos e mantêm escolhas independentes ao reabrir o mapa',()=>{
 const dados=new Map();
 const local={getItem:chave=>dados.get(chave)??null,setItem:(chave,valor)=>dados.set(chave,String(valor))};
 const inicial=preferenciasTempo(local);
 assert.deepEqual([inicial.ondas,inicial.som],[true,true]);
 assert.equal(inicial.alternar('ondas'),false);
 assert.deepEqual([inicial.ondas,inicial.som],[false,true]);
 const reaberto=preferenciasTempo(local);
 assert.deepEqual([reaberto.ondas,reaberto.som],[false,true]);
 assert.equal(reaberto.alternar('som'),false);
 assert.deepEqual([reaberto.ondas,reaberto.som],[false,false]);
 assert.equal(reaberto.alternar('ondas'),true);
 const final=preferenciasTempo(local);
 assert.deepEqual([final.ondas,final.som],[true,false]);
});

test('Com o armazenamento bloqueado, as escolhas continuam valendo na sessão atual',()=>{
 const bloqueado=()=>{throw new Error('Acesso negado')};
 const atual=preferenciasTempo({getItem:bloqueado,setItem:bloqueado});
 assert.deepEqual([atual.ondas,atual.som],[true,true]);
 assert.equal(atual.alternar('som'),false);
 assert.equal(atual.alternar('ondas'),false);
 assert.deepEqual([atual.ondas,atual.som],[false,false]);
 assert.equal(atual.alternar('som'),true);
 assert.deepEqual([atual.ondas,atual.som],[false,true]);
});

test('O aviso contínuo só aparece nos oito minutos finais de uma contagem ativa',()=>{
 const faixa=remaining=>faixaTempo({remaining,running:true});
 assert.equal(faixaTempo(null),null);
 assert.equal(faixaTempo({remaining:120000,running:false}),null);
 assert.deepEqual([null,480001,480000,180001,180000,60001,60000,1,0].map(faixa),
  [null,null,'8','8','3','3','1','1',null]);
});

test('O fim de um aviso preserva as quatro margens sem reiniciar a animação',t=>{
 const previa=globalThis.document;
 t.after(()=>{if(previa)globalThis.document=previa;else delete globalThis.document});
 const atributos=new Set(),legenda={dataset:{},hidden:true};
 let montagens=0,visibilidade,inicio,urgencia;
 const onda={animationName:'time-onda',playbackRate:1,updatePlaybackRate(v){this.playbackRate=v}};
 const camada={hidden:true,dataset:{},
  style:{setProperty(k,v){if(k==='--tm-urgencia')urgencia=Number(v)}},
  getAnimations:()=>[onda],
  addEventListener(k,f){if(k==='animationstart')inicio=f},
  set innerHTML(html){
   montagens++;
   assert.equal(html.match(/class="time-margem"/g).length,4);
   assert.equal(html.match(/<svg /g).length,12);
   this.firstElementChild={};
  },
  setAttribute:k=>atributos.add(k),removeAttribute:k=>atributos.delete(k),
  toggleAttribute(k,ativo){if(ativo)atributos.add(k);else atributos.delete(k)}
 };
 globalThis.document={
  hidden:false,getElementById:id=>id==='time-caption'?legenda:camada,
  createElement:()=>({setAttribute(){}}),body:{append(){}},
  addEventListener:(evento,fn)=>{if(evento==='visibilitychange')visibilidade=fn}
 };
 t.mock.timers.enable({apis:['setTimeout']});
 const preferencias={ondas:true},alertas=alertasTempo(preferencias);
 const correr=remaining=>alertas.acompanhar({remaining,running:true});
 correr(null);
 assert.equal(camada.hidden,true);
 correr(500000);
 assert.equal(camada.hidden,true);
 let anterior=0;
 for(const min of [8,3,1]){
  correr(min*60000);
  inicio({animationName:'time-entrada'});
  alertas.aviso(min,'00:00','Foco');
  assert.ok(onda.playbackRate>anterior);
  anterior=onda.playbackRate;
  assert.equal(legenda.hidden,false);
  t.mock.timers.tick(5000);
  assert.equal(legenda.hidden,true);
  assert.equal(camada.hidden,false);
  assert.equal(camada.dataset.marco,String(min));
 }
 assert.equal(urgencia,0);
 correr(30000);
 assert.equal(urgencia,.5);
 assert.ok(onda.playbackRate>anterior);
 const ritmo=onda.playbackRate;
 correr(1000);
 assert.ok(urgencia>.98&&onda.playbackRate>ritmo);
 alertas.acompanhar({running:false,remaining:1000});
 assert.equal(camada.hidden,true);
 correr(20000);
 inicio({animationName:'time-entrada'});
 assert.ok(urgencia>.66&&urgencia<.67&&onda.playbackRate>ritmo);
 assert.equal(camada.hidden,false);
 preferencias.ondas=false;alertas.fechar();
 assert.equal(camada.hidden,true);
 preferencias.ondas=true;alertas.retomar();
 assert.equal(camada.hidden,false);
 document.hidden=true;visibilidade();
 assert.equal(camada.hidden,true);
 document.hidden=false;alertas.retomar();
 assert.equal(camada.hidden,false);
 alertas.concluir('Foco concluído','Descanso');
 correr(300000);
 assert.equal(camada.dataset.marco,'0');
 assert.equal(onda.playbackRate,1);
 assert.equal(urgencia,0);
 t.mock.timers.tick(5000);
 assert.equal(camada.dataset.marco,'8');
 assert.equal(camada.hidden,false);
 alertas.acompanhar(null);alertas.concluir('Fim do descanso');
 t.mock.timers.tick(3600);
 assert.ok(atributos.has('data-saida'));
 t.mock.timers.tick(1200);
 assert.equal(camada.hidden,true);
 assert.equal(montagens,1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {freshStudy,readStudy,startStudy,actStudy,tickStudy,viewStudy,displayTimes} from '../dist/mapa-tempo-modelo.js';

function study(mode,options={}){
 const data=freshStudy();
 assert.equal(startStudy(data,{mode,label:'Revisão',focus:10,rest:3,limits:[4,5,6],...options},0),'start');
 return data;
}
const reload=s=>readStudy(JSON.parse(JSON.stringify(s)));

test('O cronômetro acumula tempos independentes, exclui pausas e preserva frações de segundo',()=>{
 const s=study('free');
 const before=structuredClone(s);
 assert.equal(startStudy(s,{},500),null);
 assert.equal(tickStudy(s,2500),null);
 const view=viewStudy(s,2500);
 assert.deepEqual(view,{times:[2500,0,0],total:2500,remaining:null,running:true,phase:0,kind:'work',cycles:0});
 view.times[0]=0;
 assert.deepEqual(s,before);
 assert.equal(actStudy(s,1,2537),'phase');
 assert.equal(actStudy(s,'pause',3400),'pause');
 assert.equal(actStudy(s,2,5000),'phase');
 assert.equal(viewStudy(s,22000).running,false);
 assert.equal(actStudy(s,'resume',23000),'resume');
 assert.equal(actStudy(s,0,25500),'phase');
 assert.equal(actStudy(s,'finish',26000),'finish');
 assert.equal(s.session,null);
 assert.deepEqual(s.history[0].times,[3037,863,2500]);
 assert.equal(s.history[0].endedAt,26000);
 assert.equal(actStudy(s,'finish',26500),null);
 assert.equal(s.history.length,1);
 assert.deepEqual(reload(s),s);
});

test('Trocar de etapa no Pomodoro conserva o período e o descanso não soma tempo de estudo',()=>{
 const s=study('pomo');
 actStudy(s,1,4000);
 actStudy(s,'pause',6500);
 assert.equal(viewStudy(s,36000).remaining,3500);
 assert.equal(tickStudy(s,36000),null);
 actStudy(s,'resume',36000);
 assert.equal(tickStudy(s,40000),'rest');
 assert.deepEqual(viewStudy(s,40000),{times:[4000,6000,0],total:10000,remaining:2500,running:true,phase:1,kind:'rest',cycles:1});
 actStudy(s,'pause',40500);
 assert.deepEqual(reload(s),s);
 assert.equal(viewStudy(s,90000).remaining,2000);
 actStudy(s,2,90000);
 actStudy(s,'resume',90000);
 assert.equal(tickStudy(s,92000),'ready');
 assert.equal(tickStudy(s,95000),null);
 assert.equal(viewStudy(s,99000).running,false);
 actStudy(s,'resume',100000);
 assert.equal(tickStudy(s,110000),'rest');
 assert.equal(actStudy(s,'skip',111000),'skip');
 assert.equal(viewStudy(s,111000).remaining,10000);
 assert.equal(actStudy(s,'finish',112500),'finish');
 assert.deepEqual(s.history[0].times,[4000,6000,11500]);
 assert.equal(s.history[0].cycles,2);
});

test('Quando a aba dorme, um único foco concluído fica pronto até o retorno',()=>{
 const s=reload(study('pomo',{phase:2}));
 const before=structuredClone(s);
 assert.deepEqual(viewStudy(s,300000),{times:[0,0,10000],total:10000,remaining:10000,running:false,phase:2,kind:'ready',cycles:1});
 assert.deepEqual(before,s);
 assert.equal(tickStudy(s,300000),'ready');
 assert.equal(tickStudy(s,300001),null);
 assert.deepEqual(reload(s),s);
 actStudy(s,'finish',500000);
 assert.deepEqual(s.history[0].times,[0,0,10000]);
 assert.equal(s.history[0].cycles,1);
});

test('Os limites respeitam o saldo ao voltar e finalizam só uma vez no instante da última meta',()=>{
 const s=study('limits');
 actStudy(s,1,1000);
 assert.equal(tickStudy(s,8500),'limit');
 assert.equal(viewStudy(s,9000).remaining,0);
 assert.equal(actStudy(s,'resume',9250),null);
 assert.equal(actStudy(s,0,9500),'phase');
 assert.equal(viewStudy(s,9500).remaining,3000);
 assert.equal(viewStudy(s,9500).running,true);
 assert.equal(actStudy(s,1,9750),null);
 assert.equal(tickStudy(s,12500),'limit');
 assert.deepEqual(reload(s),s);
 assert.equal(actStudy(s,2,15000),'phase');
 assert.equal(tickStudy(s,20999),null);
 assert.equal(tickStudy(s,100000),'finish');
 assert.equal(tickStudy(s,100001),null);
 assert.equal(s.session,null);
 assert.equal(s.history.length,1);
 assert.equal(s.history[0].endedAt,21000);
 assert.deepEqual(s.history[0].times,[4000,5000,6000]);
});

test('Um comando após o prazo contabiliza corretamente a transição mesmo sem tick anterior',()=>{
 const s=study('limits',{phase:1});
 assert.equal(actStudy(s,2,20000),'phase');
 assert.equal(actStudy(s,'pause',21000),'pause');
 assert.equal(actStudy(s,0,22000),'phase');
 assert.equal(viewStudy(s,23000).running,false);
 actStudy(s,'finish',30000);
 assert.deepEqual(s.history[0].times,[0,5000,1000]);
 const p=study('pomo');
 actStudy(p,'finish',360000);
 assert.deepEqual(p.history[0].times,[10000,0,0]);
 assert.equal(p.history[0].cycles,1);
});

test('A leitura é estável, protege mapas antigos, não duplica histórico nem aceita tempos inválidos',()=>{
 assert.equal(readStudy(undefined),undefined);
 assert.deepEqual(readStudy(null),freshStudy());
 assert.deepEqual(readStudy({config:{mode:'outro',focus:-5,rest:Infinity,limits:[0,2.5,86401]},session:{},history:[null]}),freshStudy());
 const s=study('free',{label:'x'.repeat(200)});
 assert.equal(s.session.label.length,120);
 actStudy(s,'finish',1234);
 startStudy(s,{mode:'pomo',focus:1,rest:86400,label:'B'},2000);
 actStudy(s,'finish',5000);
 assert.equal(s.history[0].label,'B');
 const valid=structuredClone(s);
 s.history.push(s.history[0],{...s.history[1],id:'outro',times:[-1,0,0]});
 assert.deepEqual(readStudy(s),valid);
 assert.deepEqual(readStudy(readStudy(s)),valid);
 assert.equal(viewStudy(s,5010),null);
});

test('Os segundos exibidos por etapa fecham com o total sem perder os milissegundos salvos',()=>{
 const times=[3120,4820,5300];
 assert.deepEqual(displayTimes(times),[3000,5000,5000]);
 assert.deepEqual(times,[3120,4820,5300]);
 assert.deepEqual(displayTimes([875,875,875]),[1000,1000,0]);
 assert.deepEqual(displayTimes([0,0,59999]),[0,0,59000]);
});

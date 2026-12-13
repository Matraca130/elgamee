import test from 'node:test';
import assert from 'node:assert/strict';
import {page,copyPage,readBook} from '../dist/mapa-modelo.js';
import {freshStudy,startStudy,actStudy,viewStudy} from '../dist/mapa-tempo-modelo.js';
import {suspendStudy,restoreStudyAfterUndo,studyBackup} from '../dist/mapa-tempo-paginas.js';

const book=(...pages)=>({v:1,current:pages[0].id,pages});
const reload=b=>readBook(JSON.parse(JSON.stringify(b)));
function example(){
 const p=page('Revisão');
 const s=p.study=freshStudy();
 startStudy(s,{label:'Primeira sessão'},0);
 actStudy(s,1,2000);
 actStudy(s,2,5000);
 actStudy(s,'finish',9000);
 startStudy(s,{mode:'pomo',label:'Segunda sessão',focus:10,rest:5},10000);
 actStudy(s,1,12000);
 return p;
}

test('Mapas antigos abrem sem criar um cronômetro nem alterar as marcações',()=>{
 const old={id:'p',links:[],nodes:[{id:'r',title:'Ciclo',note:'Pista',forgot:true,parent:null}]};
 const read=reload(book(old));
 assert.equal(read.pages[0].study,undefined);
 assert.equal(read.pages[0].nodes[0].forgot,true);
 assert.equal(suspendStudy(read.pages[0],3000),false);
 assert.equal(JSON.stringify(reload(read)),JSON.stringify(read));
});

test('Salvar e reabrir o mapa conserva sessão ativa, histórico e tempos de cada etapa',()=>{
 const original=example();
 const b=reload(book(original,page('Outra')));
 const s=b.pages[0].study;
 assert.deepEqual(s,original.study);
 assert.equal(b.pages[1].study,undefined);
 assert.deepEqual(s.history[0].times,[2000,3000,4000]);
 assert.deepEqual(viewStudy(s,14000).times,[2000,2000,0]);
 actStudy(s,'finish',14000);
 const saved=reload(b).pages[0].study;
 assert.equal(saved.session,null);
 assert.deepEqual(saved.history.map(r=>r.label),['Segunda sessão','Primeira sessão']);
 assert.deepEqual(saved.history[0].times,[2000,2000,0]);
 assert.equal(original.study.history.length,1);
});

test('Duplicar uma página cria um estudo independente sem alterar o tempo da original',()=>{
 const p=example(),before=structuredClone(p);
 for(const mode of ['all','template','empty']){
  const copy=copyPage(p,'Cópia',mode);
  assert.notEqual(copy.id,p.id);
  assert.equal(reload(book(copy)).pages[0].study,undefined);
 }
 assert.deepEqual(p,before);
});

test('Exportar pausa a cópia sem interromper o Pomodoro do mapa aberto',()=>{
 const b=book(example()),before=structuredClone(b);
 const copy=reload(studyBackup(b,21000));
 const s=copy.pages[0].study;
 assert.deepEqual(b,before);
 assert.equal(viewStudy(b.pages[0].study,22000).running,true);
 assert.deepEqual(viewStudy(s,99000),{times:[2000,8000,0],total:10000,remaining:4000,running:false,phase:1,kind:'rest',cycles:1});
 assert.deepEqual(s.history,b.pages[0].study.history);
 assert.equal(suspendStudy(copy.pages[0],99000),false);
});

test('Mudar de página no último limite registra a conclusão uma única vez',()=>{
 const p=page('Etapas'),s=p.study=freshStudy();
 startStudy(s,{mode:'limits',limits:[1,2,3]},0);
 actStudy(s,1,1000);
 actStudy(s,2,3000);
 assert.equal(suspendStudy(p,9000),true);
 assert.equal(suspendStudy(p,11000),false);
 const saved=reload(book(p)).pages[0].study;
 assert.equal(saved.session,null);
 assert.equal(saved.history.length,1);
 assert.equal(saved.history[0].endedAt,6000);
 assert.deepEqual(saved.history[0].times,[1000,2000,3000]);
});

test('Desfazer a edição do mapa mantém o registro concluído depois da edição',()=>{
 const live=book(example()),old=reload(live);
 live.pages[0].nodes[0].title='Título novo';
 actStudy(live.pages[0].study,'finish',14500);
 restoreStudyAfterUndo(live,old,16000);
 assert.equal(old.pages[0].nodes[0].title,'Revisão');
 assert.equal(old.pages[0].study.session,null);
 assert.deepEqual(old.pages[0].study.history[0].times,[2000,2500,0]);
 assert.equal(old.pages[0].study.history.length,2);
});

test('Desfazer e refazer a criação de uma página não conta o intervalo em que ela sumiu',()=>{
 const previous=book(page('Outra')),active=example();
 const live=book(active,previous.pages[0]);
 restoreStudyAfterUndo(live,previous,15000);
 const redo=reload(live);
 restoreStudyAfterUndo(previous,redo,90000);
 const s=redo.pages[0].study;
 assert.equal(s.session.at,null);
 assert.equal(viewStudy(s,92000).total,5000);
 assert.equal(s.history.length,1);
});

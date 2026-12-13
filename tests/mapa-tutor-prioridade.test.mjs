import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {entradas} from '../dist/mapa-curso-indice.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {prioridadesTutor} from '../dist/mapa-tutor-prioridade.js';

const banco=await cargarPreguntas();
const questao=n=>banco.find(q=>q.temas.includes('chagas')&&q.refs.p25===n);
const pontuar=(p,op={})=>prioridadesTutor({p,banco,...op});

test('um centro livre, um mapa vazio e uma revisão sem subtópico correspondente',()=>{
 assert.deepEqual(pontuar({nodes:[]}),[]);
 const p=mapaLibre('Meu caderno');
 const [centro]=pontuar(p);
 assert.equal(centro.id,p.nodes[0].id);
 assert.equal(centro.tema,'');
 assert.equal(centro.questao,undefined);
 p.nodes[0].title='Tripa';
 assert.ok(pontuar(p)[0].questao.temas.includes('chagas'));
 makeNode(p,p.nodes[0],'Anotações pessoais');
 const op={banco:[questao('40')]};
 assert.equal(pontuar(p,op).find(x=>x.questao).id,centro.id);
 assert.ok(pontuar(p,{tema:'-'}).every(x=>!x.tema&&!x.questao));
});

test('prioriza Olvidos e estrelas mesmo recolhidos, com visibilidade apenas no desempate',()=>{
 const p=mapaLibre('Minhas anotações'),raiz=p.nodes[0];
 const pai=makeNode(p,raiz,'Parte A','Resumo');
 const esquecido=makeNode(p,pai,'Um detalhe','Texto');
 const favorito=makeNode(p,pai,'Favorito','Texto',{pulse:true});
 const memoria=makeNode(p,pai,'Memória','Texto',{forgot:true});
 pai.collapsed=true;
 const visivel=makeNode(p,raiz,'Parte B','Resumo');
 p.olvidos=[{topic:esquecido.id,text:'lembrete'}];
 const antes=structuredClone(p);
 const op={visivel:id=>id===visivel.id};
 const pontos=pontuar(p,op);
 assert.deepEqual(pontos.map(x=>x.id),[esquecido.id,favorito.id,visivel.id,pai.id,memoria.id]);
 assert.match(pontos[0].motivo,/Olvidos/);
 assert.match(pontos[1].motivo,/esencial/);
 assert.equal(pontos[2].peso,pontos.at(-1).peso);
 assert.deepEqual(pontuar(p,{...op,modo:'todos'}).map(x=>x.id),p.nodes.map(n=>n.id));
 assert.deepEqual(p,antes);
});

test('lacunas distingue o ramo vazio de uma explicação, uma nota e um ramo concluído',()=>{
 const p=mapaLibre('Livro'),raiz=p.nodes[0];
 const anotado=makeNode(p,raiz,'Exemplo','Uma explicação',{pulse:true});
 const pronto=makeNode(p,raiz,'Já revi','',{completo:true});
 const explicado=makeNode(p,raiz,'Outra anotação');
 p.explicaciones=[{nodo:explicado.id,texto:'Expliquei de memória'}];
 const vazio=makeNode(p,raiz,'Morfologia');
 assert.equal(pontuar(p)[0].id,anotado.id);
 const ordem=pontuar(p,{modo:'lacunas'});
 assert.deepEqual(ordem.map(x=>x.id),[vazio.id,anotado.id,explicado.id,pronto.id]);
 assert.match(ordem[0].motivo,/sin detalles/);
});

test('o parcial real acompanha o subtópico e respeita as perguntas usadas sem alterar a sessão',()=>{
 const p=mapaLibre('Tripanossomíase');
 const forma=makeNode(p,p.nodes[0],'Morfologia');
 const entrada=makeNode(p,p.nodes[0],'Entrada');
 const lisossomos=makeNode(p,entrada,'Lisossomos');
 entrada.collapsed=true;
 const usadas=new Set(),antes=structuredClone(p);
 const op={modo:'parciais',usadas};
 const itens=pontuar(p,op);
 assert.equal(itens.find(x=>x.id===forma.id).questao,questao('61'));
 assert.equal(itens.find(x=>x.id===lisossomos.id).questao,questao('40'));
 assert.equal(usadas.size,0);
 usadas.add(questao('40').id);
 assert.ok(!pontuar(p,op).some(x=>x.questao===questao('40')));
 assert.deepEqual(p,antes);
});

test('parciais promove a pergunta de prova acima da estrela sem pergunta',()=>{
 const p=mapaLibre('Tripa');
 const estrela=makeNode(p,p.nodes[0],'Meu resumo','Anotei',{pulse:true});
 const forma=makeNode(p,p.nodes[0],'Morfologia');
 const op={banco:[questao('61')]};
 assert.equal(pontuar(p,op)[0].id,estrela.id);
 const [ponto]=pontuar(p,{...op,modo:'parciais'});
 assert.equal(ponto.id,forma.id);
 assert.equal(ponto.questao,op.banco[0]);
 assert.match(ponto.motivo,/parcial/);
});

test('uma revisão de prova usa as marcas pertinentes e evita duplicatas, afins e incompletas',()=>{
 const p=mapaLibre('Tripa');
 const a=makeNode(p,p.nodes[0],'Morfologia');
 makeNode(p,p.nodes[0],'Morfologia');
 makeNode(p,p.nodes[0],'Morfologia');
 const q=questao('61'),rever={...q,id:'revisão'},incompleta={...q,id:'incompleta',pregunta:'Morfologia [incompleta]'},
  afim={...q,id:'afim',afines:['chagas']};
 const base=[afim,incompleta,q,rever],antes=structuredClone(base),consultas=[];
 const marca=id=>{consultas.push(id);return id===rever.id?'repasar':'hecha'};
 const lista=pontuar(p,{banco:base,modo:'parciais',marca});
 assert.equal(lista[0].id,a.id);
 assert.equal(lista[0].questao,rever);
 assert.match(lista[0].motivo,/repasar/);
 assert.deepEqual(lista.filter(x=>x.questao).map(x=>x.questao.id),[rever.id,q.id]);
 assert.deepEqual(consultas,[q.id,rever.id]);
 assert.deepEqual(base,antes);
});

test('cada ramo do caderno usa o próprio assunto, com opção de trocar manualmente',()=>{
 const p=mapaLibre('Meu caderno');
 const a=makeNode(p,p.nodes[0],'Hepatite B'),b=makeNode(p,p.nodes[0],'Dengue');
 const c=makeNode(p,a,'Diagnóstico'),d=makeNode(p,b,'Diagnóstico');
 const esperados=new Map([[a.id,'hepatitis-b'],[c.id,'hepatitis-b'],[b.id,'dengue-1'],[d.id,'dengue-1']]);
 const pontos=pontuar(p);
 assert.equal(pontos.length,4);
 for(const x of pontos){
  assert.equal(x.tema,esperados.get(x.id));
  assert.ok(x.questao.temas.includes(x.tema));
 }
 assert.ok(pontuar(p,{tema:'chagas'}).every(x=>x.tema==='chagas'&&(!x.questao||x.questao.temas.includes(x.tema))));
});

test('as 46 fichas oferecem perguntas do tema em nós reais, com motivos curtos e sem repetições',()=>{
 for(const [tema,f] of entradas){
  const p=fichaNueva(f.portada);
  const itens=pontuar(p);
  const ids=new Set(p.nodes.map(n=>n.id));
  const perguntas=new Set();
  for(const x of itens){
   assert.ok(ids.delete(x.id));
   assert.equal(x.tema,tema);
   assert.ok(x.motivo.length&&x.motivo.length<=42);
   if(!x.questao)continue;
   assert.ok(x.questao.temas.includes(tema));
   assert.ok(!perguntas.has(x.questao.id));
   perguntas.add(x.questao.id);
  }
  assert.ok(perguntas.size,tema);
 }
});

test('um mapa extenso consulta cada marca uma única vez e avalia a visibilidade por nó',()=>{
 const p=mapaLibre('Tripa');
 for(let i=0;i<3000;i++)p.nodes.push({id:'n'+i,parent:p.nodes[0].id,title:'Morfologia'});
 const lidas=new Set(),vistos=new Set();
 const marca=id=>{assert.ok(!lidas.has(id));lidas.add(id);return ''};
 const visivel=id=>{assert.ok(!vistos.has(id));vistos.add(id);return true};
 const itens=pontuar(p,{marca,visivel});
 assert.equal(itens.length,3000);
 assert.equal(vistos.size,p.nodes.length);
 assert.ok(lidas.size>0&&lidas.size<=banco.filter(q=>q.temas.includes('chagas')).length);
});

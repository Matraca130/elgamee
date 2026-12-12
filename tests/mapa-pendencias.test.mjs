import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,readBook,pontosRelacionados,marcarTrecho,
 setOlvido,tieneOlvido,removeBranch,copyPage,copyBranch} from '../dist/mapa-modelo.js';
import {fichaNueva,marcar,progreso} from '../dist/mapa-estudio.js';
const restaurar=p=>readBook(JSON.parse(JSON.stringify({v:1,pages:[p],current:p.id}))).pages[0];

test('Os filhos vêm antes das ligações de ambos os sentidos, uma vez por ID e na ordem do mapa',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const a=makeNode(p,raiz,'A'),ramo=makeNode(p,raiz,'Ramo'),b=makeNode(p,raiz,'B');
 const filho=makeNode(p,ramo,'A'),outro=makeNode(p,ramo,'Outro');
 makeNode(p,filho,'Neto');
 p.links=[{a:ramo.id,b:b.id},{a:a.id,b:ramo.id},{a:b.id,b:ramo.id},
  {a:filho.id,b:ramo.id},{a:ramo.id,b:ramo.id},{a:a.id,b:raiz.id}];
 ramo.collapsed=true;
 const antes=structuredClone(p),pontos=pontosRelacionados(p,ramo);
 assert.equal(pontos.length,4);
 [filho,outro,a,b].forEach((n,i)=>assert.equal(pontos[i],n));
 assert.deepEqual(pontosRelacionados(p,null),[]);
 assert.deepEqual(p,antes);
});

test('A bandeira da Memória usa o próprio tópico ou o primeiro filho correspondente',()=>{
 const p=page('Mapa'),ramo=makeNode(p,rootOf(p),'Ciclo  biológico');
 const primeiro=makeNode(p,ramo,'Uma fase','Nota',{memorySide:1});
 const segundo=makeNode(p,ramo,'UMA FASE');
 makeNode(p,ramo,ramo.title);
 ramo.collapsed=true;
 assert.equal(marcarTrecho(p,ramo,'  CICLO\nBIOLÓGICO '),ramo);
 assert.equal(ramo.forgot,true);
 assert.equal(ramo.collapsed,true);
 assert.equal(marcarTrecho(p,ramo,'Uma \t FASE'),primeiro);
 assert.equal(marcarTrecho(p,ramo,'uma fase'),primeiro);
 assert.equal(primeiro.forgot,true);
 assert.equal(primeiro.memorySide,1);
 assert.equal(primeiro.title,'Uma fase');
 assert.equal(primeiro.note,'Nota');
 assert.ok(!segundo.forgot);
 assert.equal(ramo.collapsed,false);
 assert.equal(p.nodes.length,5);
 assert.ok(!('olvidos' in p));
});

test('O trecho novo vira um filho da seleção, mesmo quando outra parte do mapa tem esse título',()=>{
 const p=page('Mapa'),ramo=makeNode(p,rootOf(p),'Ramo');
 const outro=makeNode(p,rootOf(p),'Ponto novo');
 p.links.push({a:ramo.id,b:outro.id});
 ramo.collapsed=true;
 const criado=marcarTrecho(p,ramo,'  Ponto \n novo ');
 assert.equal(criado,p.nodes.at(-1));
 assert.equal(criado.parent,ramo.id);
 assert.equal(criado.title,'Ponto novo');
 assert.equal(criado.forgot,true);
 assert.equal(ramo.collapsed,false);
 assert.ok(!ramo.forgot&&!outro.forgot);
});

test('Trechos inválidos e alvos ausentes não alteram o mapa e o limite considera o texto limpo',()=>{
 const p=page('Ramo'),alvo=rootOf(p);
 alvo.collapsed=true;
 const antes=structuredClone(p);
 for(const trecho of [null,undefined,17,' \t\n','x'.repeat(121)])assert.equal(marcarTrecho(p,alvo,trecho),null);
 for(const n of [null,undefined,{id:'ausente'}])assert.equal(marcarTrecho(p,n,'Texto'),null);
 assert.deepEqual(p,antes);
 assert.equal(marcarTrecho(p,alvo,'  '+'x'.repeat(120)+'  ').title.length,120);
});

test('Um esquecimento não cria nós nem bandeiras e distingue o tópico de seus trechos',()=>{
 const p=page('Mapa'),a=makeNode(p,rootOf(p),'A'),b=makeNode(p,rootOf(p),'B');
 a.collapsed=true;
 const antes=structuredClone(p);
 assert.equal(setOlvido(p,a,true,'  Uma  \n fase '),true);
 assert.equal(tieneOlvido(p,a),false);
 assert.equal(tieneOlvido(p,a,'uma fase'),true);
 assert.equal(tieneOlvido(p,b,'uma fase'),false);
 assert.equal(setOlvido(p,a,true,'UMA FASE'),false);
 assert.equal(setOlvido(p,b,true,'Uma fase'),true);
 assert.equal(setOlvido(p,a,true),true);
 assert.equal(setOlvido(p,a,true),false);
 assert.equal(tieneOlvido(p,a),true);
 assert.deepEqual(p.olvidos,[{topic:a.id,text:'Uma fase'},{topic:b.id,text:'Uma fase'},{topic:a.id,text:''}]);
 assert.deepEqual(p.nodes,antes.nodes);
 assert.deepEqual(p.memory,antes.memory);
 assert.equal(setOlvido(p,a,false,'UMA\t FASE'),true);
 assert.equal(setOlvido(p,a,false,'Uma fase'),false);
 assert.equal(tieneOlvido(p,a),true);
 assert.equal(tieneOlvido(p,b,'Uma fase'),true);
 assert.equal(setOlvido(p,a,false),true);
 assert.equal(setOlvido(p,b,false,'uma fase'),true);
 assert.deepEqual(p,antes);
});

test('Os esquecimentos resistem à renomeação, à limpeza da Memória e à conclusão do tema',()=>{
 const p=fichaNueva('influenza-a'),ramo=p.nodes[1];
 p.explanation='Mi explicación en curso.';
 ramo.note='Una nota sin cambios';
 p.memory.push({id:'pista',topic:ramo.id,text:'Pista',side:0,w:100,h:0,image:''});
 marcarTrecho(p,ramo,ramo.title);
 assert.equal(tieneOlvido(p,ramo),false);
 setOlvido(p,ramo,true);
 setOlvido(p,ramo,true,'Un dato');
 const antes=marcar(p,ramo);
 ramo.title='Título novo';
 const q=restaurar(p);
 assert.deepEqual(progreso(q),antes);
 assert.equal(q.explanation,p.explanation);
 assert.deepEqual(q.memory,p.memory);
 const r=find(q,ramo.id);
 assert.equal(r.title,'Título novo');
 assert.equal(r.note,ramo.note);
 assert.equal(r.completo,true);
 assert.equal(r.forgot,true);
 assert.equal(tieneOlvido(q,r),true);
 assert.equal(tieneOlvido(q,r,'un dato'),true);
 setOlvido(q,r,false);
 setOlvido(q,r,false,'un dato');
 assert.equal(r.forgot,true);
 assert.equal(r.completo,true);
 assert.deepEqual(q.memory,p.memory);
 p.memory=[];
 ramo.forgot=false;
 const limpa=restaurar(p);
 assert.deepEqual(limpa.olvidos,[{topic:ramo.id,text:''},{topic:ramo.id,text:'Un dato'}]);
 assert.equal(limpa.explanation,p.explanation);
});

test('Os esquecimentos ignoram dados inválidos sem confundir espaços com o tópico inteiro',()=>{
 const p=page('Mapa'),alvo=rootOf(p),antes=structuredClone(p);
 for(const t of [null,17,'  \n','x'.repeat(121)])assert.equal(setOlvido(p,alvo,true,t),false);
 for(const n of [null,undefined,{id:'ausente'}])assert.equal(setOlvido(p,n,true),false);
 for(const valor of [null,'sim',1,undefined])assert.equal(setOlvido(p,alvo,valor),false);
 assert.equal(setOlvido(p,alvo,false),false);
 assert.deepEqual(p,antes);
 assert.equal(setOlvido(p,alvo,true,' ' + 'x'.repeat(120)+' '),true);
 assert.equal(setOlvido(p,alvo,true),true);
 assert.equal(tieneOlvido(p,alvo,' '),false);
 assert.equal(setOlvido(p,alvo,false,' '),false);
 assert.equal(tieneOlvido(p,alvo),true);
});

test('A leitura elimina duplicatas e referências órfãs e conserva o formato de páginas antigas',()=>{
 const p=page('Mapa'),topic=rootOf(p).id;
 assert.ok(!('olvidos' in restaurar(p)));
 p.olvidos=[{topic:'ausente',text:'x'}];
 assert.ok(!('olvidos' in restaurar(p)));
 p.olvidos.push({topic,text:'  Día \n dos '},{topic,text:'DI\u0301A DOS'},{topic,text:''},{topic,text:''});
 assert.deepEqual(restaurar(p).olvidos,[{topic,text:'Día dos'},{topic,text:''}]);
 for(const invalido of [{},[null],[{topic,text:'x'.repeat(121)}],[{topic,text:42}],[{topic}]]){
  assert.throws(()=>restaurar({...p,olvidos:invalido}));
 }
});

test('A cópia inicia outro estudo e a remoção de um ramo limpa somente os esquecimentos dele e dos filhos',()=>{
 const p=page('Mapa'),a=makeNode(p,rootOf(p),'A'),b=makeNode(p,a,'B'),c=makeNode(p,rootOf(p),'C');
 setOlvido(p,a,true);setOlvido(p,b,true,'Detalhe');setOlvido(p,c,true);
 const antes=structuredClone(p);
 for(const mode of ['all','template','empty'])assert.ok(!('olvidos' in copyPage(p,'Revisão',mode)));
 const destino=page('Destino'),raiz=rootOf(destino);
 setOlvido(destino,raiz,true);
 copyBranch(p,a.id,destino,raiz);
 assert.deepEqual(destino.olvidos,[{topic:raiz.id,text:''}]);
 assert.deepEqual(p,antes);
 removeBranch(p,a.id);
 assert.deepEqual(p.olvidos,[{topic:c.id,text:''}]);
 removeBranch(p,c.id);
 assert.ok(!('olvidos' in p));
});

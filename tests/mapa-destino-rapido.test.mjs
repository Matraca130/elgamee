import test from 'node:test';
import assert from 'node:assert/strict';
import {destinoRapido} from '../dist/mapa-destino-rapido.js';
import {page,rootOf,makeNode,removeBranch} from '../dist/mapa-modelo.js';
import {iniciarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';

test('O duplo clique no fundo mantém o último pai explícito para várias palavras e só troca ao escolher outra',()=>{
 const p=page('Mapa'),morfo=makeNode(p,rootOf(p),'Morfologia'),r=destinoRapido();
 assert.equal(r.obter(p),rootOf(p));
 r.escolher(p,morfo);
 function acrescentar(nome){
  r.cancelar();
  assert.equal(r.direito(p,null,130,52,100).direto,false);
  const {pai,direto}=r.direito(p,null,132,53,311);
  assert.ok(direto);
  return confirmarRascunho(p,iniciarRascunho(p,pai,{x:8,y:12}),nome);
 }
 const ovo=acrescentar('huevo');
 assert.equal(ovo.parent,morfo.id);
 assert.equal(acrescentar('larva').parent,morfo.id);
 r.escolher(p,ovo);
 assert.equal(acrescentar('cáscara').parent,ovo.id);
 r.escolher(p,rootOf(p));
 assert.equal(acrescentar('Outro tema').parent,rootOf(p).id);
});

test('Dois cliques direitos no tópico usam o primeiro alvo, sem depender da posição após o painel abrir',()=>{
 const p=page('Mapa'),r=destinoRapido(),a=makeNode(p,rootOf(p),'A'),b=makeNode(p,rootOf(p),'B');
 const antes=structuredClone(p);
 r.direito(p,a,20,20,0);
 assert.deepEqual(r.direito(p,b,22,19,240),{pai:a,direto:true});
 assert.equal(r.direito(p,b,20,20,300).direto,false);
 assert.equal(r.direito(p,b,20,20,1100).direto,false);
 assert.equal(r.direito(p,b,50,60,1160).direto,false);
 assert.deepEqual(p,antes);
});

test('Ao trocar de página ou remover o destino, nunca usa um ID antigo',()=>{
 const r=destinoRapido(),p=page('P'),q=page('Q'),a=makeNode(p,rootOf(p),'A');
 r.escolher(p,a);
 assert.equal(r.obter(q),rootOf(q));
 assert.equal(r.obter(p),rootOf(p));
 r.escolher(p,a);
 removeBranch(p,a.id);
 assert.equal(r.obter(p),rootOf(p));
});

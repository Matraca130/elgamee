import test from 'node:test';
import assert from 'node:assert/strict';
import {posicaoMiniatura} from '../dist/mapa-termos-posicao.js';

const tela={largura:1200,altura:760,topo:60,base:680};
const pos=op=>posicaoMiniatura({...tela,...op});
const caixa=(left,top,right,bottom)=>({left,top,right,bottom});
const livre=(p,r)=>p.x>=r.right||p.x+52<=r.left||p.y>=r.bottom||p.y+48<=r.top;

test('segue a linha da palavra para fora em ambos os lados e deixa o centro livre',()=>{
 const a=pos({alvo:caixa(160,290,265,330)});
 const b=pos({alvo:caixa(935,290,1040,330)});
 assert.deepEqual(a,{x:62,y:286,lado:'esquerda'});
 assert.deepEqual(b,{x:1086,y:a.y,lado:'direita'});
 assert.equal(a.x+52+b.x,tela.largura);
 assert.equal(pos({alvo:caixa(550,310,650,340)}).x,tela.largura*.71);
 assert.deepEqual(pos({}),{lado:'direita',x:1138,y:346});
});

test('evita comandos na mesma altura e só então usa a próxima linha livre',()=>{
 const alvo=caixa(745,301,820,349),botao=caixa(870,301,930,349);
 const perto=pos({alvo,obstaculos:[botao]});
 assert.equal(perto.y,301);
 assert.ok(livre(perto,botao));
 const barra=caixa(756,276,1200,358);
 const abaixo=pos({alvo,obstaculos:[botao,barra]});
 assert.deepEqual(abaixo,{x:866,y:364,lado:'direita'});
 assert.deepEqual(pos({alvo,obstaculos:[barra,botao]}),abaixo);
});

test('respeita títulos nas bordas, o teclado do celular e os limites das barras',()=>{
 for(const largura of [240,320,390,800,1366]){
  for(const left of [0,largura-123]){
   for(const top of [30,165,275]){
    const alvo=caixa(left,top,left+123,top+58);
    const p=pos({alvo,largura,topo:65,base:315});
    assert.ok(p.x>=0&&p.x+52<=largura);
    assert.ok(p.x+52<=largura*.29||p.x>=largura*.71);
    assert.ok(p.y>=65&&p.y+48<=315);
    assert.ok(livre(p,alvo));
   }
  }
 }
});

test('a escolha manual fica proporcional na lateral e desvia da bolinha de atalhos',()=>{
 const alvo=caixa(85,290,205,344);
 const fixa={lado:'direita',fracao:.5};
 assert.deepEqual(pos({alvo,fixa}),{x:1138,y:346,lado:'direita'});
 assert.equal(pos({alvo,fixa,base:480}).y,246);
 assert.equal(pos({fixa:{lado:'esquerda',fracao:1}}).y,632);
 const bolinha=caixa(1128,324,1190,387);
 const p=pos({alvo,fixa,obstaculos:[bolinha]});
 assert.equal(p.x,1138);
 assert.ok(livre(p,bolinha));
});

test('só troca a lateral automática quando não há espaço e mantém o lado fixado',()=>{
 const obstaculos=[caixa(800,0,1200,760)];
 const alvo=caixa(880,365,970,400);
 assert.equal(pos({alvo,obstaculos}).lado,'esquerda');
 const fixa={lado:'direita',fracao:.54};
 const p=pos({alvo,obstaculos,fixa});
 assert.equal(p.lado,fixa.lado);
 assert.ok(livre(p,alvo));
});

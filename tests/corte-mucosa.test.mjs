import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absorverComEscudo, atualizarCorteMucosa, criarCorteMucosa, iniciarCorteMucosa,
 mirarCorteMucosa, reservasCorteMucosa, temposCorteMucosa } from '../dist/corte-mucosa.js';
import { desenharCorpoCorteMucosa } from '../dist/arte-corte-mucosa.js';
import { lerTreinoCampanha } from '../dist/treino-campanha.js';

const bocaDeTeste={x:0,y:0};
const ponto={x:27,y:16,angulo:.52};
const outro={x:-29,y:12,angulo:2.75};

test('cada cápsula abre uma única ferida no contato, com a mesma reserva', () => {
 for(const capsula of ['dentes','placas']){
  const estado=criarCorteMucosa({capsula});
  assert.ok(iniciarCorteMucosa(estado,0,ponto));
  assert.equal(atualizarCorteMucosa(estado,.179,.01,bocaDeTeste),null);
  assert.equal(estado.feridas.length,0);
  assert.equal(atualizarCorteMucosa(estado,temposCorteMucosa.impacto,0,bocaDeTeste),'corte');
  assert.equal(atualizarCorteMucosa(estado,.2,0,bocaDeTeste),null);
  assert.equal(estado.feridas.length,1);
  assert.equal(estado.feridas[0].reserva,32);
 }
});

test('corte duplo reparte a cura e preserva feridas em dois pontos', () => {
 const estado=criarCorteMucosa({duplo:true});
 assert.ok(iniciarCorteMucosa(estado,0,ponto));
 atualizarCorteMucosa(estado,.37,0,bocaDeTeste);
 assert.equal(iniciarCorteMucosa(estado,.4,ponto),false);
 assert.ok(iniciarCorteMucosa(estado,.4,outro));
 atualizarCorteMucosa(estado,.6,0,bocaDeTeste);
 assert.deepEqual(estado.feridas.map(ferida=>[ferida.x,ferida.reserva]),[[27,16],[-29,16]]);
 assert.equal(estado.cortesRestantes,0);
 atualizarCorteMucosa(estado,3.61,0,bocaDeTeste);
 assert.equal(estado.cortesRestantes,2);
});

test('é possível sair da ferida, voltar e converter cura excedente em escudo', () => {
 const estado=criarCorteMucosa({vida:96,protege:true,persistente:true});
 iniciarCorteMucosa(estado,0,ponto);
 atualizarCorteMucosa(estado,.25,.05,{x:95,y:34});
 assert.equal(estado.vida,96);
 atualizarCorteMucosa(estado,.5,.25,bocaDeTeste);
 assert.equal(estado.vida,100);
 assert.equal(estado.escudo,4);
 assert.equal(reservasCorteMucosa(estado,estado.feridas[0]),.75);
 assert.equal(absorverComEscudo(estado,7),3);
 atualizarCorteMucosa(estado,5,0,bocaDeTeste);
 assert.equal(estado.feridas.length,1);
 atualizarCorteMucosa(estado,7,0,bocaDeTeste);
 assert.equal(estado.feridas.length,0);
});

test('recuo antes do contato devolve a carga e mira respeita alcance e direção', () => {
 const estado=criarCorteMucosa();
 const alvos=[ponto,outro,{x:90,y:0}];
 assert.equal(mirarCorteMucosa(estado,alvos,bocaDeTeste,{x:0,y:-1},0),null);
 assert.equal(mirarCorteMucosa(estado,alvos,bocaDeTeste,{x:-1,y:0},0).x,outro.x);
 iniciarCorteMucosa(estado,0,ponto);
 assert.equal(atualizarCorteMucosa(estado,.18,.016,{x:-80,y:0}),'fora');
 assert.equal(estado.cortesRestantes,1);
 assert.equal(estado.feridas.length,0);
});

test('treino interpreta as duas peças e a forma usada para comparação', () => {
 const dentes=lerTreinoCampanha(new URLSearchParams('treino=ancylostoma-dentes&corteEvolucoes=duplo,protege'));
 assert.deepEqual(dentes.corte,{capsula:'dentes',duplo:true,persistente:false,rapido:false,protege:true});
 const placas=lerTreinoCampanha(new URLSearchParams('treino=necator-placas'));
 assert.equal(placas.corte.capsula,'placas');
 const base=lerTreinoCampanha(new URLSearchParams('treino=corpo-base-jejuno&corteEvolucoes=duplo'));
 assert.equal(base.corte.capsula,null);
 assert.equal(base.corte.duplo,false);
});

test('uma pintura por quadro e âncora visual no ponto de impacto', () => {
 for(const capsula of ['dentes','placas'])for(const ladoVisual of [-1,1])for(const reduzido of [false,true]){
  let pinturas=0;
  const gradiente={addColorStop(){}};
  const ctx=new Proxy({drawImage(){pinturas++;},createLinearGradient:()=>gradiente},{
   get:(obj,chave)=>obj[chave]??(()=>{})
  });
  const alvo={x:37*ladoVisual,y:12};
  const boca=desenharCorpoCorteMucosa(ctx,{
   capsula,locomocao:{olharX:.9*ladoVisual,olharY:.43,ladoVisual},idadeGolpe:temposCorteMucosa.impacto,
   alvo,reduzido,atlas:{complete:true,naturalWidth:576}
  });
  assert.equal(pinturas,1);
  assert.ok(Math.hypot(boca.x-alvo.x,boca.y-alvo.y)<.001);
 }
});

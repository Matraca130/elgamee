import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absorverComEscudo, arcoRubraAtinge, atualizarCorteMucosa, criarCorteMucosa,
 estadoVisualFormaRubra, formaRubraPronta, iniciarCorteMucosa, limitesFormaRubra,
 mirarCorteMucosa, reservasCorteMucosa, soltarArcoRubra, temposCorteMucosa } from '../dist/corte-mucosa.js';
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
 assert.deepEqual(dentes.corte,{capsula:'dentes',duplo:true,persistente:false,rapido:false,protege:true,formaRubra:false});
 const placas=lerTreinoCampanha(new URLSearchParams('treino=necator-placas&corteEvolucoes=formaRubra'));
 assert.equal(placas.corte.capsula,'placas');
 assert.equal(placas.corte.formaRubra,true);
 const base=lerTreinoCampanha(new URLSearchParams('treino=corpo-base-jejuno&corteEvolucoes=duplo,formaRubra'));
 assert.equal(base.corte.capsula,null);
 assert.equal(base.corte.duplo,false);
 assert.equal(base.corte.formaRubra,false);
});

test('alimentação registra o início do filete, conserva na mesma ferida e reinicia ao trocar', () => {
 const estado=criarCorteMucosa({duplo:true});
 assert.equal(estado.alimentandoDesde,null);
 iniciarCorteMucosa(estado,0,ponto);
 atualizarCorteMucosa(estado,.3,.1,bocaDeTeste);
 assert.equal(estado.alimentando.x,ponto.x);
 const primeiroInicio=estado.alimentandoDesde;
 assert.ok(Math.abs(primeiroInicio-.2)<1e-9);
 atualizarCorteMucosa(estado,.4,.1,bocaDeTeste);
 assert.equal(estado.alimentandoDesde,primeiroInicio);
 iniciarCorteMucosa(estado,.45,outro);
 atualizarCorteMucosa(estado,.7,.1,outro);
 assert.equal(estado.alimentando.x,outro.x);
 assert.ok(Math.abs(estado.alimentandoDesde-(.45+temposCorteMucosa.impacto))<1e-9);
 atualizarCorteMucosa(estado,.8,.1,{x:90,y:80});
 assert.equal(estado.alimentandoDesde,null);
});

test('a Forma Rubra usa a reserva da ferida com vida cheia e exige uma cápsula habilitada', () => {
 const estado=criarCorteMucosa({formaRubra:true,vida:100});
 const semEvolucao=criarCorteMucosa({vida:100});
 assert.equal(estadoVisualFormaRubra(semEvolucao,0),null);
 assert.equal(estadoVisualFormaRubra(criarCorteMucosa({formaRubra:true,capsula:null}),0),null);

 for(const sessao of [estado,semEvolucao]){
  iniciarCorteMucosa(sessao,0,ponto);
  atualizarCorteMucosa(sessao,.43,.25,bocaDeTeste);
 }
 assert.equal(semEvolucao.feridas[0].reserva,32);
 assert.equal(estado.vida,100);
 assert.equal(estado.escudo,0);
 assert.equal(estado.feridas[0].reserva,24);
 assert.deepEqual(estadoVisualFormaRubra(estado,.43),{carga:8/24,intensidade:0,idade:0});
 atualizarCorteMucosa(estado,.93,.5,bocaDeTeste);
 assert.equal(estado.formaRubra.inicio,.93);
 assert.equal(estado.formaRubra.carga,limitesFormaRubra.meta);
 assert.equal(estado.feridas[0].reserva,8);
 atualizarCorteMucosa(estado,1.43,.5,bocaDeTeste);
 assert.equal(estado.feridas[0].reserva,8);
});

test('a carga compartilha a absorção com a cura e o escudo sem exceder o estoque ou a proteção', () => {
 const estado=criarCorteMucosa({formaRubra:true,vida:98,protege:true,duplo:true});
 estado.escudo=22;
 estado.escudoAte=3;
 iniciarCorteMucosa(estado,0,ponto);
 atualizarCorteMucosa(estado,.8,.55,ponto);
 assert.equal(estado.vida,100);
 assert.equal(estado.escudo,24);
 assert.equal(estado.formaRubra.carga,16);
 assert.equal(estado.formaRubra.inicio,null);
 assert.equal(estado.feridas[0].reserva,0);
 iniciarCorteMucosa(estado,.81,outro);
 atualizarCorteMucosa(estado,1.4,.5,outro);
 assert.equal(estado.formaRubra.carga,24);
 assert.equal(estado.formaRubra.inicio,1.4);
 assert.equal(estado.feridas[1].reserva,8);
});

test('a Forma Rubra revela a pintura antes da soltura e retorna sem liberar um segundo arco', () => {
 const estado=criarCorteMucosa({formaRubra:true,vida:100});
 iniciarCorteMucosa(estado,0,ponto);
 atualizarCorteMucosa(estado,.93,.75,bocaDeTeste);
 const inicio=estado.formaRubra.inicio;
 const pronto=inicio+limitesFormaRubra.entrada;
 const origem={x:4,y:2},mira={x:1,y:0};
 assert.equal(formaRubraPronta(null,pronto),false);
 assert.equal(formaRubraPronta(estado,pronto-.01),false);
 assert.equal(soltarArcoRubra(estado,pronto-.01,origem,mira),null);
 const entrada=estadoVisualFormaRubra(estado,inicio+limitesFormaRubra.entrada/2);
 assert.ok(Math.abs(entrada.intensidade-.5)<1e-9);
 assert.equal(formaRubraPronta(estado,pronto),true);
 assert.equal(soltarArcoRubra(estado,pronto,origem,{x:0,y:0}),null);

 const arco=soltarArcoRubra(estado,pronto,origem,mira);
 assert.equal(arco.angulo,0);
 assert.equal(arco.inicio,pronto);
 assert.equal(arco.alcance,limitesFormaRubra.alcance);
 assert.ok(estadoVisualFormaRubra(estado,pronto).intensidade>1-1e-9);
 assert.equal(formaRubraPronta(estado,pronto),false);
 assert.equal(soltarArcoRubra(estado,pronto,origem,mira),null);
 atualizarCorteMucosa(estado,pronto+.1,.1,bocaDeTeste);
 assert.equal(estado.formaRubra.carga,0);
 assert.equal(estado.feridas[0].reserva,8);
 assert.equal(estado.formaRubra.arco,arco);

 atualizarCorteMucosa(estado,pronto+limitesFormaRubra.duracaoArco+.001,0,bocaDeTeste);
 assert.equal(estado.formaRubra.arco,null);
 atualizarCorteMucosa(estado,pronto+limitesFormaRubra.retorno+.01,.1,bocaDeTeste);
 assert.equal(estado.formaRubra.inicio,null);
 assert.ok(estado.formaRubra.carga>0);
});

test('a forma desarma ao expirar e mantém o mesmo retorno visual', () => {
 const estado=criarCorteMucosa({formaRubra:true,vida:100});
 iniciarCorteMucosa(estado,0,ponto);
 atualizarCorteMucosa(estado,.93,.75,bocaDeTeste);
 const ate=estado.formaRubra.ate;
 assert.equal(ate-estado.formaRubra.inicio,limitesFormaRubra.duracao);
 assert.equal(formaRubraPronta(estado,ate),false);
 atualizarCorteMucosa(estado,ate,0,bocaDeTeste);
 assert.equal(estadoVisualFormaRubra(estado,ate).intensidade,1);
 assert.equal(estadoVisualFormaRubra(estado,ate).carga,0);
 atualizarCorteMucosa(estado,ate+limitesFormaRubra.retorno+.01,0,bocaDeTeste);
 assert.deepEqual(estadoVisualFormaRubra(estado,ate+1),{carga:0,intensidade:0,idade:0});
});

test('o arco atinge somente círculos que cruzam seu setor e alcance', () => {
 const {alcance,meiaAbertura}=limitesFormaRubra;
 const arco={x:10,y:20,angulo:0,alcance,meiaAbertura};
 assert.equal(arcoRubraAtinge(null,{x:10,y:20}),false);
 assert.equal(arcoRubraAtinge(arco,{x:10+alcance,y:20}),true);
 assert.equal(arcoRubraAtinge(arco,{x:10+alcance+3,y:20,r:2}),false);
 assert.equal(arcoRubraAtinge(arco,{x:10+alcance+3,y:20,r:4}),true);
 const fora={x:10+70*Math.cos(meiaAbertura+.1),y:20+70*Math.sin(meiaAbertura+.1)};
 assert.equal(arcoRubraAtinge(arco,{...fora,r:2}),false);
 assert.equal(arcoRubraAtinge(arco,{...fora,r:8}),true);
 assert.equal(arcoRubraAtinge(arco,{x:-12,y:20,r:5}),false);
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

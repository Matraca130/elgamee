import test from 'node:test';
import assert from 'node:assert/strict';
import {indiceTermos} from '../dist/mapa-termos.js';
import {page,rootOf,makeNode,copyPage,readBook} from '../dist/mapa-modelo.js';
import {initial} from '../dist/mapa-exemplos.js';
import {fichaNueva,personajes} from '../dist/mapa-estudio.js';
import {libroDeTrabajo} from '../dist/mapa-versoes.js';

const texto=(title,note='')=>({title,note});
const total=(galeria,tipo)=>galeria.find(t=>t.tipo===tipo).total;
function local(){
 let valor=null;
 const ler=()=>valor,gravar=dados=>{valor=dados};
 return {abrir:()=>indiceTermos({ler,gravar}),ler};
}

test('reconhece os desenhos de termos em português e espanhol desde a primeira menção',()=>{
 const indice=indiceTermos();
 for(const [tipo,pt,es] of [
  ['ovo','Ovos','Huevo embrionado'],['larva','Larva','Larvas'],
  ['cisto','Cisto','Quiste'],['oocisto','Oocisto','Ooquiste esporulado'],
  ['bradizoito','Bradizoítos','Bradizoito'],['taquizoito','Taquizoíto','Taquizoitos'],
  ['rna','RNA','ARN'],['anticorpo','Anticorpos','Anticuerpo'],
  ['mosquito','Aedes','Mosquitos'],['sangue','Hemácias','Sangre'],
  ['dna','DNA','ADN'],['figado','Fígado','Hígado'],
  ['intestino','Intestinais','Intestino delgado'],['microscopio','Microscopia','Microscopía'],
  ['viral','Vírus','Viriones']
 ]){
  const t=indice.rever(texto(pt));
  assert.equal(t?.tipo,tipo,pt);
  assert.equal(indice.rever(texto(es))?.id,t.id,es);
 }
 for(const s of ['larvalmente','virologia','novos','sangramento'])assert.equal(indice.rever(texto(s)),undefined);
});

test('Löffler e Loafer têm prioridade sobre outros desenhos sem substituir o texto original',()=>{
 const indice=indiceTermos();
 const primeiro=indice.confirmar(texto('Síndrome de Löffler'));
 assert.equal(primeiro.tipo,'pulmoes');
 for(const grafia of ['Loafer','Loeffler','LOFFLER','Lo\u0308ffler']){
  const n=texto('Larvas e sangue','Síndrome de '+grafia+'.');
  const antes=structuredClone(n);
  assert.equal(indice.confirmar(n)?.id,primeiro.id);
  assert.deepEqual(n,antes);
 }
 assert.equal(indice.confirmar(texto('Loafer'),texto('Löffler')),undefined);
});

test('uma palavra livre exige três tópicos distintos, mesmo ao recarregar e sincronizar',()=>{
 const indice=indiceTermos(),a=page('Primeiro'),b=page('Outro');
 const palavra=texto('Eosinofilia');
 const ramo=makeNode(a,rootOf(a),'Eosinofilia','Eosinofilia, eosinofilia.');
 makeNode(a,ramo,'EOSINOFILIA');
 ramo.collapsed=true;
 const paginas=[a,b];
 for(let i=0;i<4;i++)indice.carregar(structuredClone(paginas),true);
 assert.equal(indice.rever(palavra),undefined);
 const extra=makeNode(b,rootOf(b),'Outro achado','Eosinofilia');
 const antes=structuredClone(paginas);
 const galeria=indice.carregar(paginas,true);
 const t=indice.rever(palavra);
 assert.equal(t.tipo,'livre');
 assert.equal(galeria.find(item=>item.id===t.id).total,3);
 assert.deepEqual(paginas,antes);
 b.nodes.splice(b.nodes.indexOf(extra),1);
 const atual=indice.carregar(paginas,true);
 assert.equal(atual.find(item=>item.id===t.id).total,2);
 assert.equal(indice.rever(palavra).id,t.id);
});

test('prioriza a expressão recorrente inteira e não emenda campos ou frases separadas',()=>{
 const indice=indiceTermos(),p=page('Revisão');
 const frase=texto('Transporte de oxigênio');
 for(let i=0;i<3;i++){
  makeNode(p,rootOf(p),'Transporte','de oxigênio');
  makeNode(p,rootOf(p),'Transporte. De oxigênio');
 }
 indice.carregar([p]);
 assert.equal(indice.rever(frase).nome,'Transporte');
 for(const titulo of ['Transporte de oxigênio','TRANSPORTE DE OXIGENIO','Transporte de oxigênio']){
  makeNode(p,rootOf(p),titulo);
 }
 const galeria=indice.carregar([p],true),t=indice.rever(frase);
 assert.equal(t.nome,frase.title);
 assert.equal(galeria.find(item=>item.id===t.id).total,3);
 assert.notEqual(t.id,indice.rever(texto('Transporte')).id);
 assert.equal(indice.rever(texto('Transporte de oxigênio, sangue')).tipo,'sangue');
});

test('editar, mover, destacar ou rever um tópico não repete a confirmação',()=>{
 const dados=local(),indice=dados.abrir(),n=texto('Neutrófilos');
 assert.equal(indice.confirmar(n),undefined);
 const salvo=dados.ler();
 for(const depois of [{...n,dx:25,dy:-48,pulse:true},texto('NEUTROFILOS'),texto('','neutrófilos, neutrófilos')]){
  assert.equal(indice.confirmar(depois,n),undefined);
  assert.equal(indice.rever(depois),undefined);
 }
 assert.equal(dados.ler(),salvo);
 assert.equal(indice.confirmar(texto('Neutrófilos','Larva'),n).tipo,'larva');
 assert.equal(indice.confirmar(n),undefined);
 assert.equal(indice.confirmar(n).tipo,'livre');
});

test('ignora marcadores automáticos, números, palavras de ligação e campos vazios',()=>{
 const dados=local(),indice=dados.abrir();
 for(const s of ['','2026','de la e o','Grupo 12','Etapa 3','Palavra-chave','Ciclo biológico','Morfología']){
  for(let i=0;i<3;i++)assert.equal(indice.confirmar(texto(s)),undefined,s);
 }
 assert.equal(dados.ler(),null);
});

test('a polaridade separa ARN+ e ARN− e reconhece tanto hífen quanto sinal de menos',()=>{
 const indice=indiceTermos(),positivo=texto('ARN+'),negativo=texto('ARN−');
 indice.confirmar(negativo);indice.confirmar(texto('ARN-'));
 assert.equal(indice.confirmar(positivo),undefined);
 const menos=indice.confirmar(negativo);
 assert.equal(indice.rever(texto('ARN-')).id,menos.id);
 assert.equal(indice.rever(texto('ARN')).tipo,'rna');
 assert.notEqual(indice.rever(texto('ARN')).id,menos.id);
 assert.equal(indice.confirmar(positivo),undefined);
 const mais=indice.confirmar(positivo);
 assert.notEqual(mais.id,menos.id);
 assert.equal(indice.rever(positivo).nome,'ARN+');
});

test('o histórico e as preferências locais sobrevivem à reabertura sem gravar os textos',()=>{
 const dados=local(),a=dados.abrir(),n=texto('Fluxo linfático');
 assert.equal(a.ativo(),true);
 a.confirmar(n);a.confirmar(n);
 const b=dados.abrir(),t=b.confirmar(n);
 assert.equal(t.nome,n.title);
 assert.ok(b.ocultar(t.id)&&b.alternar());
 assert.doesNotMatch(dados.ler(),/fluxo|linfático|linfatico/iu);
 const c=dados.abrir();
 assert.equal(c.ativo(),false);
 assert.ok(c.oculto(t.id));
 assert.equal(c.oculto(c.rever(texto('Huevo')).id),false);
 assert.ok(c.alternar()&&c.ocultar(t.id));
 const d=dados.abrir();
 assert.equal(d.ativo(),true);
 assert.equal(d.oculto(t.id),false);
 assert.equal(d.rever(n).id,t.id);
});

test('armazenamento indisponível não interrompe a edição e sinaliza preferência não gravada',()=>{
 const falhar=()=>{throw Error('Indisponível')};
 for(const ler of [falhar,()=>'{']){
  const indice=indiceTermos({ler,gravar:falhar});
  const n=texto('Eosinofilia');
  indice.confirmar(n);indice.confirmar(n);
  const t=indice.confirmar(n);
  assert.equal(t.tipo,'livre');
  assert.equal(indice.ocultar(t.id),false);
  assert.equal(indice.alternar(),false);
  assert.ok(indice.oculto(t.id)&&!indice.ativo());
 }
});

test('exemplos e fichas originais não contam, mas novos ramos, notas e títulos alterados contam',()=>{
 const indice=indiceTermos();
 const livro=initial();
 livro.pages.push(...Array.from(personajes.keys(),fichaNueva));
 const paginas=readBook(livro).pages;
 assert.ok(indice.carregar(paginas,true).every(t=>t.total===0));
 const exemplo=paginas.find(p=>p.avatar==='cruzi'),ficha=paginas.find(p=>p.personaje==='influenza-a');
 exemplo.nodes[1].note='Anticuerpo';
 ficha.nodes[1].title='Hígado';
 makeNode(ficha,ficha.nodes[2],'Larva');
 const galeria=indice.carregar(paginas,true);
 for(const tipo of ['anticorpo','figado','larva'])assert.equal(total(galeria,tipo),1);
 assert.equal(galeria.filter(t=>t.total).length,3);
});

test('a mesma ilustração ou o mesmo título do exemplo não ocultam palavras do aluno',()=>{
 const indice=indiceTermos(),p=page('Meu mapa','gondii');
 const exemplo=initial().pages.find(p=>p.avatar==='gondii');
 assert.equal(total(indice.carregar([exemplo],true),'oocisto'),0);
 makeNode(p,rootOf(p),'Oocisto');
 assert.equal(total(indice.carregar([p],true),'oocisto'),1);
 makeNode(exemplo,rootOf(exemplo),'Oocisto');
 assert.equal(total(indice.carregar([p,exemplo],true),'oocisto'),2);
});

test('uma palavra anotada em três fichas distintas conta três vezes mesmo no mesmo ramo padrão',()=>{
 const indice=indiceTermos(),fichas=['influenza-a','influenza-b','influenza-c'].map(fichaNueva);
 for(const p of fichas)makeNode(p,p.nodes[1],'Capsídeo');
 const galeria=indice.carregar(fichas,true);
 const t=indice.rever(texto('Capsídeo'));
 assert.equal(t?.tipo,'livre');
 assert.equal(galeria.find(item=>item.id===t.id).total,3);
});

test('a contagem usa a ficha de trabalho e ignora resguardos, rotas e cópias integrais',()=>{
 const ficha=fichaNueva('influenza-a');
 const ovo=makeNode(ficha,ficha.nodes[1],'Huevo','Ovo');
 ficha.secuencias=[{id:'rota',ids:[ovo.id,ficha.nodes[1].id]}];
 ficha.memory.push({id:'nota',text:'Ovo',topic:ovo.id});
 ficha.explanation='Ovo';
 const reserva=structuredClone(ficha);
 reserva.id='reserva';
 makeNode(reserva,rootOf(reserva),'Larva');
 const p=page('Ramos');
 for(const s of ['Huevo','Ovo','Hígado'])makeNode(p,rootOf(p),s);
 const livro=libroDeTrabajo({v:1,current:ficha.id,pages:[reserva,ficha,p,copyPage(p,'Cópia','all')]});
 assert.deepEqual(livro.resguardos,[reserva]);
 const galeria=indiceTermos().carregar(livro.pages,true);
 assert.equal(total(galeria,'ovo'),3);
 assert.equal(total(galeria,'larva'),0);
 assert.equal(total(galeria,'figado'),1);
});

test('um termo já frequente no livro continua conhecido após apagar e reabrir',()=>{
 const dados=local(),indice=dados.abrir(),p=page('Revisão');
 for(let i=0;i<3;i++)makeNode(p,rootOf(p),'Sensibilização');
 indice.carregar([p]);
 const id=indice.rever(texto('Sensibilização')).id;
 p.nodes.pop();
 const reaberto=dados.abrir();
 reaberto.carregar([p]);
 assert.equal(reaberto.rever(texto('Sensibilização')).id,id);
});

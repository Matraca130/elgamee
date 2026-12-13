import test from 'node:test';
import assert from 'node:assert/strict';
import {previaFixacao} from '../dist/mapa-tutor.js';
import {aplicarRamas,proponerTutor} from '../dist/mapa-chat-ramas.js';
import {mapaLibre,find} from '../dist/mapa-modelo.js';

function preparar(t,planejar,fixar){
 t.mock.timers.enable({apis:['setTimeout']});
 const campos={titulo:{value:'Cinetoplasto'},nota:{value:'Texto original'},pai:{},novos:{},aviso:{}};
 const dialogo=new EventTarget();
 dialogo.querySelector=id=>campos[id.slice('#tu-'.length)];
 const confirmar=previaFixacao(dialogo,planejar,fixar);
 return {...campos,confirmar,fechar:()=>dialogo.dispatchEvent(new Event('close'))};
}

test('fixar mostra o destino e os novos ramos como texto e só grava a última proposta uma vez',t=>{
 const planos=[],gravados=[];
 const ui=preparar(t,(nome,nota)=>{
  const plano={nome,nota,destino:'<Tema> › Morfologia',cabeceras:['Morfologia','Clínica']};
  planos.push(plano);return plano;
 },plano=>gravados.push(plano));
 assert.equal(ui.pai.textContent,'El nodo se guardará en <Tema> › Morfologia.');
 assert.equal(ui.novos.textContent,'Ramas nuevas · Morfologia · Clínica');
 assert.equal(ui.novos.hidden,false);
 for(const trecho of ['A','AB','ABC']){ui.nota.value=trecho;ui.nota.oninput()}
 t.mock.timers.tick(100);
 assert.equal(planos.length,1);
 t.mock.timers.tick(100);
 assert.equal(planos.length,2);
 assert.equal(gravados.length,0);
 assert.equal(ui.confirmar(),true);
 assert.equal(ui.confirmar(),false);
 assert.equal(gravados.length,1);
 assert.equal(gravados[0],planos[1]);
 assert.equal(gravados[0].nota,'ABC');
});

test('confirmar durante a digitação mostra a troca de destino antes de gravar',t=>{
 const gravados=[];
 const ui=preparar(t,nome=>({destino:nome==='Febre'?'Clínica':'Morfologia',nome}),plano=>gravados.push(plano));
 ui.titulo.value=' Febre ';ui.titulo.oninput();
 assert.equal(ui.confirmar(),false);
 assert.match(ui.aviso.textContent,/Revisá la vista previa/);
 assert.equal(ui.pai.textContent,'El nodo se guardará en Clínica.');
 assert.equal(ui.novos.hidden,true);
 assert.equal(gravados.length,0);
 assert.equal(ui.confirmar(),true);
 assert.equal(gravados[0].nome,'Febre');
});

test('um plano recusado exige outra confirmação, e uma duplicata não aciona a gravação',t=>{
 let conteudo={destino:'Morfologia'},tentativas=0;
 const ui=preparar(t,()=>conteudo,()=>{
  tentativas++;
  if(tentativas===1){conteudo={destino:'Formas'};throw Error('Plano expirado')}
  conteudo={error:'Ya existe en esta rama.'};return false;
 });
 assert.equal(ui.confirmar(),false);
 assert.match(ui.aviso.textContent,/mapa cambió/);
 assert.match(ui.pai.textContent,/Formas/);
 assert.equal(tentativas,1);
 assert.equal(ui.confirmar(),false);
 assert.equal(ui.aviso.textContent,'Ya existe en esta rama.');
 assert.equal(ui.confirmar(),false);
 assert.equal(tentativas,2);
});

test('fechar o diálogo cancela a atualização pendente e não fixa o nó temporário',t=>{
 let consultas=0;
 const ui=preparar(t,()=>{consultas++;return {destino:'Morfologia'}},()=>assert.fail('Gravação inesperada'));
 ui.titulo.value='Nova ideia';ui.titulo.oninput();
 ui.fechar();t.mock.timers.tick(500);
 assert.equal(consultas,1);
});

test('o tutor usa o ramo previsto na página livre sem criar nada antes de confirmar',t=>{
 const p=mapaLibre('Tripa'),raiz=p.nodes[0];
 let id;
 const ui=preparar(t,(nome,nota)=>proponerTutor(p,raiz,nome,nota,'morfología',[p]),
  plano=>{id=aplicarRamas(p,plano)});
 assert.equal(ui.aviso.hidden,true,ui.aviso.textContent);
 assert.match(ui.pai.textContent,/Morfología/);
 assert.match(ui.novos.textContent,/Morfología/);
 assert.equal(p.nodes.length,1);
 assert.equal(ui.confirmar(),true);
 const ponto=find(p,id),ramo=find(p,ponto.parent);
 assert.equal(ponto.title,'Cinetoplasto');
 assert.equal(ponto.note,'Texto original');
 assert.equal(ramo.title,'Morfología');
 assert.equal(ramo.parent,raiz.id);
 const segundo=proponerTutor(p,raiz,'Flagelo','Outro trecho','morfología',[p]);
 assert.deepEqual(segundo.cabeceras,[]);
 assert.equal(find(p,aplicarRamas(p,segundo)).parent,ramo.id);
 assert.equal(p.libre,true);
});

test('un punto sin categoría se guarda en Repaso y reutiliza una rama anterior sin renombrarla',()=>{
 const p=mapaLibre('Tripa'),root=p.nodes[0];
 const primero=proponerTutor(p,root,'Punto uno','','',[p]);
 const nodo=find(p,aplicarRamas(p,primero));
 const rama=find(p,nodo.parent);
 assert.equal(rama.title,'Repaso');
 rama.title='Revisão';
 const segundo=proponerTutor(p,root,'Punto dos','','',[p]);
 assert.equal(find(p,aplicarRamas(p,segundo)).parent,rama.id);
 assert.equal(rama.title,'Revisão');
 assert.equal(proponerTutor(p,root,'Punto dos','','',[p]).error,'Este nodo ya está en el mapa.');
});

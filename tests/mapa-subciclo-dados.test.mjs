import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,rootOf,makeNode,find,readBook,copyPage,copyBranch,outline,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas,quitarEtapa,cicloCerrado,desconectarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {mergeBooks,snapshot} from '../dist/mapa-sync.js';

const reabrir=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]})));
function exemplo(){
 const p=mapaLibre('Estudo'),tema=makeNode(p,rootOf(p),'Ciclo');
 const passos=agregarEtapas(p,tema,Array.from({length:8},(_,i)=>({titulo:'Passo '+(i+1),texto:'Saída '+(i+1)})),'','cerrado');
 const principal=structuredClone(tema.ciclo),sete=find(p,passos[6]);
 const internos=agregarEtapas(p,sete,[{titulo:'Entrada'},{titulo:'Troca',lugar:'Interior'},{titulo:'Retorno',texto:'Recomeçar'}],'','cerrado');
 return {p,tema,sete,principal,passos,internos};
}

test('O passo 7 abre um ciclo independente. Reabrir mantém 7 → 8 e os dois retornos',()=>{
 const {p,tema,sete,principal,passos,internos}=exemplo();
 const [q]=reabrir(p).pages,externo=find(q,tema.id),interno=find(q,sete.id);
 assert.deepEqual(externo.ciclo,principal);
 assert.deepEqual(interno.ciclo,sete.ciclo);
 assert.ok(cicloCerrado(externo)&&cicloCerrado(interno));
 assert.equal(q.nodes.length,2+passos.length+internos.length);
 assert.ok(internos.every(id=>find(q,id).parent===sete.id));
 assert.match(outline(q,sete.id),/3\. Retorno → 1\. Entrada · Recomeçar/);
 assert.doesNotMatch(outline(q,sete.id),/Passo 8/);
 desconectarEtapas(interno,internos[2],internos[0]);
 assert.ok(cicloCerrado(externo)&&!cicloCerrado(interno));
 interno.ciclo.enlaces[0].a=passos[7];
 assert.throws(()=>reabrir(q),/Arquivo de mapa inválido/);
});

test('Copiar a página ou o ramo refaz os IDs e as setas nos dois níveis',()=>{
 const {p,tema,sete}=exemplo(),destino=mapaLibre('Destino');
 copyBranch(p,tema.id,destino,rootOf(destino));
 for(const copia of [destino,copyPage(p,'Cópia','all')]){
  const [q]=reabrir(copia).pages,externo=q.nodes[1],interno=find(q,externo.ciclo.etapas[6].id);
  assert.ok(q.nodes.every(n=>!find(p,n.id)));
  assert.equal(outline(q,externo.id),outline(p,tema.id));
  assert.ok(cicloCerrado(interno));
  interno.ciclo.enlaces[0].texto='Só na cópia';
  assert.equal(sete.ciclo.enlaces[0].texto,'');
 }
});

test('Remover etapas internas conserva a sequência principal e os apontamentos retirados',()=>{
 const {p,tema,sete,principal,internos:[a,b,c]}=exemplo();
 find(p,b).note='Anotação';
 quitarEtapa(p,sete,b);
 assert.ok(cicloCerrado(sete));
 quitarEtapa(p,sete,a,true);
 quitarEtapa(p,sete,c,true);
 const [q]=reabrir(p).pages;
 assert.deepEqual(find(q,tema.id).ciclo,principal);
 assert.equal(find(q,sete.id).ciclo,undefined);
 assert.equal(find(q,b).note,'Anotação');
 assert.ok(!find(q,a)&&!find(q,c));
});

test('A sincronização une edições em níveis diferentes e protege a edição interna se apagarem o passo 7',()=>{
 const {p,tema,sete}=exemplo(),local=reabrir(p),remoto=reabrir(p),{base,parts}=snapshot(local);
 const unir=()=>mergeBooks(base,local,remoto,uid,parts);
 find(local.pages[0],sete.id).ciclo.enlaces[2].texto='Retorno local';
 const outra=remoto.pages[0],externo=find(outra,tema.id);
 externo.ciclo.etapas[6].lugar='Lugar remoto';
 const resultado=unir(),[q]=readBook(resultado.book).pages;
 assert.equal(resultado.conflicts,0);
 assert.equal(find(q,tema.id).ciclo.etapas[6].lugar,'Lugar remoto');
 assert.equal(find(q,sete.id).ciclo.enlaces[2].texto,'Retorno local');
 quitarEtapa(outra,externo,sete.id,true);
 const conflito=unir(),{pages}=readBook(conflito.book);
 assert.equal(conflito.conflicts,1);
 assert.equal(pages.length,2);
 assert.ok(pages.every(r=>cicloCerrado(find(r,tema.id))));
 assert.deepEqual(pages.map(r=>find(r,sete.id)?.ciclo.enlaces[2].texto),[undefined,'Retorno local']);
});

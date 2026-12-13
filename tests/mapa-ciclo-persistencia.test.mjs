import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,readBook,removeBranch,copyBranch,copyPage,outline,pontosRelacionados,
 setOlvido,tieneOlvido,uid} from '../dist/mapa-modelo.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';

const livro=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]})));
const etapa=(n,lugar='',hospedador='')=>({id:n.id,lugar,hospedador,infectante:false,diagnostica:false});
const seta=(de,a,texto='')=>({de:de.id,a:a.id,texto});
function exemplo(){
 const p=page('Mapa'),tema=makeNode(p,p.nodes[0],'Ciclo biológico');
 const a=makeNode(p,tema,'Inicio'),b=makeNode(p,tema,'Paso'),c=makeNode(p,tema,'Otra ruta');
 makeNode(p,a,'Detalle');
 tema.ciclo={
  etapas:[{...etapa(a,'Lugar A','Hospedador A'),diagnostica:true},{...etapa(b),infectante:true},etapa(c)],
  enlaces:[seta(a,b,'Avance'),seta(b,a,'Retorno'),seta(a,c,'Alternativa')]
 };
 return p;
}

test('Uma seta de volta e uma ramificação não mudam a árvore, as marcas ou a privacidade do recorte',()=>{
 const p=exemplo(),[,tema,a,b,c,d]=p.nodes;
 b.forgot=true;
 setOlvido(p,a,true);
 p.links=[{a:a.id,b:b.id}];
 const copia=livro(p).pages[0];
 assert.deepEqual(copia.nodes[1].ciclo,tema.ciclo);
 assert.ok(tieneOlvido(copia,a)&&copia.nodes[3].forgot);
 assert.deepEqual(pontosRelacionados(p,a),[d,b,c]);
 assert.deepEqual(pontosRelacionados(p,c),[a]);
 a.title='Primera etapa';
 const todo=outline(p,tema.id);
 assert.match(todo,/1\. Primera etapa → 2\. Paso · Avance/);
 assert.match(todo,/2\. Paso → 1\. Primera etapa · Retorno/);
 assert.match(todo,/1\. Primera etapa → 3\. Otra ruta · Alternativa/);
 assert.match(todo,/Infectante/);
 const ramo=outline(p,a.id);
 assert.match(ramo,/Primera etapa.*Lugar A.*Hospedador A.*Diagnóstica/);
 assert.doesNotMatch(ramo,/Paso|Otra ruta|Alternativa|Infectante/);
});

test('Aceita mapas sem ciclo e rejeita referências, tipos, duplicações e limites inválidos',()=>{
 const p=exemplo(),[,tema,a,b,,neto]=p.nodes;
 const {etapas,enlaces}=tema.ciclo;
 for(const invalido of [
  null,{}, {etapas,enlaces:null},{etapas:null,enlaces},
  {etapas:[...etapas,etapa(a)],enlaces},{etapas:[...etapas,etapa(neto)],enlaces},
  {etapas:[...etapas,etapa(tema)],enlaces},{etapas:[...etapas,etapa({id:'outro'})],enlaces},
  {etapas:[...etapas,{...etapa(a),id:'outro'}],enlaces:[]},
  ...[{lugar:'x'.repeat(121)},{hospedador:3},{infectante:'true'},{diagnostica:1}].map(extra=>({
   etapas:[{...etapa(a),...extra}],enlaces:[]
  })),
  ...[seta(a,a),seta(a,neto),seta(tema,a),seta(a,b,'Duplicado'),seta(b,a,'x'.repeat(121)),null]
   .map(e=>({etapas,enlaces:[...enlaces,e]}))
 ]){
  tema.ciclo=invalido;
  assert.throws(()=>livro(p),/Arquivo de mapa inválido/);
 }
 tema.ciclo={etapas:[etapa(a,'x'.repeat(120)),etapa(b)],enlaces:[seta(a,b,'x'.repeat(120))]};
 assert.deepEqual(livro(p).pages[0].nodes[1].ciclo,tema.ciclo);
 tema.ciclo={etapas:[],enlaces:[]};
 const vazio=livro(p);
 assert.ok(!('ciclo' in vazio.pages[0].nodes[1]));
 delete tema.ciclo;
 assert.deepEqual(vazio,livro(p));
});

test('Página e ramo copiados têm IDs próprios. Remover uma etapa limpa só as setas afetadas',()=>{
 const p=exemplo(),[,tema]=p.nodes,original=structuredClone(p);
 const outro=page('Cópia');
 copyBranch(p,tema.id,outro,outro.nodes[0]);
 for(const q of [outro,copyPage(p,'Cópia completa','all')]){
  const [,ancora,a,b,c]=q.nodes;
  assert.deepEqual(ancora.ciclo.etapas.map(e=>e.id),[a.id,b.id,c.id]);
  assert.ok(ancora.ciclo.etapas.every(e=>!p.nodes.some(n=>n.id===e.id)));
  assert.equal(outline(q,ancora.id),outline(p,tema.id));
  ancora.ciclo.etapas[0].lugar='Outro lugar';
  ancora.ciclo.enlaces[0].texto='Outra seta';
  removeBranch(q,b.id);
  assert.deepEqual(livro(q).pages[0].nodes[1].ciclo.enlaces,[seta(a,c,'Alternativa')]);
  removeBranch(q,a.id);
  assert.deepEqual(ancora.ciclo,{etapas:[etapa(c)],enlaces:[]});
  removeBranch(q,c.id);
  assert.ok(!('ciclo' in ancora));
 }
 assert.deepEqual(p,original);
});

// Obter o mesmo ponto de partida armazenado pelos dispositivos em uma leitura real.
async function editores(t,p){
 const local=livro(p),remote=livro(p);
 let meta;
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>null,setItem:(_,text)=>{meta=JSON.parse(text)}
 }});
 t.mock.method(globalThis,'fetch',async()=>Response.json({userId:'aluno',revision:1,book:remote}));
 const sync=createMapSync({getBook:()=>local,readBook,uid,hadLocal:true,status:()=>{},notice:()=>{}});
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 assert.doesNotMatch(JSON.stringify(meta),/Lugar A|Hospedador A|Alternativa/);
 return {a:local.pages[0],b:remote.pages[0],unir:()=>{
  const {book,conflicts}=mergeBooks(meta.base,local,remote,uid,meta.parts);
  assert.equal(conflicts,book.pages.length-1);
  return readBook(book).pages;
 }};
}

test('Uma ficha recebe edições paralelas de etapas, transições, posição, nota e marcas',async t=>{
 const {a,b,unir}=await editores(t,exemplo());
 a.nodes[1].ciclo.etapas[0].lugar='Sitio A';
 a.nodes[1].ciclo.enlaces[1].texto='Vuelta';
 a.nodes[2].dx=-83;
 b.nodes[1].route={exit:'top',style:'z'};
 b.nodes[1].ciclo.etapas[1].hospedador='Hospedador B';
 b.nodes[1].note='Apunte';
 b.nodes[2].forgot=true;
 setOlvido(a,a.nodes[3],true);
 const pages=unir(),[,tema,paso]=pages[0].nodes;
 assert.equal(pages.length,1);
 assert.equal(tema.ciclo.etapas[0].lugar,'Sitio A');
 assert.equal(tema.ciclo.etapas[1].hospedador,'Hospedador B');
 assert.equal(tema.ciclo.enlaces[1].texto,'Vuelta');
 assert.equal(tema.note,'Apunte');
 assert.equal(paso.dx,-83);
 assert.deepEqual(tema.route,{exit:'top',style:'z'});
 assert.ok(paso.forgot&&tieneOlvido(pages[0],a.nodes[3]));
});

test('Vincular um tópico em paralelo com sua exclusão conserva as duas versões íntegras',async t=>{
 const p=exemplo(),d=makeNode(p,p.nodes[1],'Etapa opcional');
 const {a,b,unir}=await editores(t,p);
 a.nodes[1].ciclo.etapas.push(etapa(d));
 removeBranch(b,d.id);
 const pages=unir();
 assert.notEqual(pages[1].id,b.id);
 assert.deepEqual(pages,[b,{...a,id:pages[1].id}]);
});

test('Acrescentar a mesma palavra em dois dispositivos respeita o ID que ficou no mapa',async t=>{
 const {a,b,unir}=await editores(t,exemplo());
 const x=makeNode(a,a.nodes[1],'Nueva etapa'),y=makeNode(b,b.nodes[1],'Nueva etapa');
 a.nodes[1].ciclo.etapas.push(etapa(x));
 a.nodes[1].ciclo.enlaces.push(seta(a.nodes[2],x,'Paso nuevo'));
 const pages=unir();
 assert.equal(pages.length,1);
 assert.equal(pages[0].nodes.length,b.nodes.length);
 assert.equal(pages[0].nodes[1].ciclo.etapas.at(-1).id,y.id);
 assert.equal(pages[0].nodes[1].ciclo.enlaces.at(-1).a,y.id);
});

test('Uma edição incompatível com a remoção de uma etapa ou seta conserva os dois ciclos',async t=>{
 const {a,b,unir}=await editores(t,exemplo());
 a.nodes[1].ciclo.enlaces[0].texto='Otro evento';
 removeBranch(b,b.nodes[3].id);
 const pages=unir();
 assert.notEqual(pages[1].id,b.id);
 assert.deepEqual(pages,[b,{...a,id:pages[1].id}]);
});

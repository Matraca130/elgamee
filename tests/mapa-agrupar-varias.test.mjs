import test from 'node:test';
import assert from 'node:assert/strict';
import {connect,descendants,find,makeNode,page,readBook,rootOf,setOlvido,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {agruparVarias,origenGrupo,raicesGrupo} from '../dist/mapa-reagrupar-modelo.js';

const recarregar=p=>readBook({v:1,pages:[p]}).pages[0];
const ids=(...itens)=>itens.map(n=>n.id);
function recusar(p,selecao,opcoes,mensagem){
 const antes=structuredClone(p);
 assert.throws(()=>agruparVarias(p,selecao,opcoes),mensagem);
 assert.deepEqual(p,antes);
}

test('Um retângulo que pega pais e detalhes mantém as raízes na ordem do mapa',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const topo=makeNode(p,raiz,'Morfologia'),outro=makeNode(p,raiz,'Outro');
 const a=makeNode(p,topo,'A'),b=makeNode(p,topo,'B');
 const x=makeNode(p,a,'X'),y=makeNode(p,b,'Y');
 const z=makeNode(p,y,'Z'),selecao=new Set(ids(z,b,x,y));
 assert.deepEqual(raicesGrupo(p,selecao),[b,x]);
 assert.equal(origenGrupo(p,selecao),topo);
 assert.equal(origenGrupo(p,ids(a,x)),topo);
 assert.equal(origenGrupo(p,ids(z)),y);
 assert.equal(origenGrupo(p,ids(z,outro)),raiz);
 assert.equal(origenGrupo(p,[]),null);
 assert.deepEqual(raicesGrupo(p,[]),[]);
 const grupo=agruparVarias(p,selecao,{titulo:'Revisão'});
 assert.equal(grupo.parent,topo.id);
 assert.deepEqual([b.parent,x.parent,y.parent,z.parent],[grupo.id,grupo.id,b.id,y.id]);
 assert.deepEqual([...descendants(recarregar(p),grupo.id)],ids(grupo,b,x,y,z));
});

test('Ramos em níveis diferentes conservam notas, memória, marcações, rotas internas e elos',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const a=makeNode(p,raiz,'A'),b=makeNode(p,raiz,'B','',{side:1});
 const x=makeNode(p,a,'X','Nota',{dx:52,dy:44,route:{exit:'top',style:'z'},forgot:true});
 const y=makeNode(p,b,'Y'),z=makeNode(p,y,'Z');
 const filho=makeNode(p,x,'Detalhe','',{dx:16,dy:12,route:{exit:'right',style:'curve'}});
 x.collapsed=true;
 p.memory.push({id:uid(),text:'Lembrar',topic:x.id});
 setOlvido(p,filho,true);
 connect(p,filho.id,y.id);
 const antes=structuredClone(p);
 const grupo=agruparVarias(p,ids(z,x,filho),{titulo:'  Grupo  '});
 assert.equal(grupo.title,'Grupo');
 assert.equal(grupo.parent,raiz.id);
 assert.equal(grupo.side,a.side);
 assert.deepEqual(p.nodes,[raiz,a,b,grupo,x,y,z,filho]);
 assert.deepEqual([x.parent,z.parent,filho.parent],[grupo.id,grupo.id,x.id]);
 assert.deepEqual([x.dx,x.dy,x.route,x.collapsed],[0,0,undefined,true]);
 for(const n of [grupo,x,z,filho])assert.equal(n.side,a.side);
 assert.deepEqual(filho,find(antes,filho.id));
 for(const campo of ['memory','olvidos','links'])assert.deepEqual(p[campo],antes[campo]);
 const copia=recarregar(p);
 assert.equal(find(copia,x.id).note,'Nota');
 assert.equal(find(copia,x.id).forgot,true);
 assert.equal(copia.memory[0].topic,x.id);
 assert.deepEqual(copia.olvidos,p.olvidos);
});

test('Destino selecionado ou já existente não duplica e preserva os filhos que já estão nele',()=>{
 for(const explicito of [false,true]){
  const p=page('Ovo'),raiz=rootOf(p);
  const a=makeNode(p,raiz,'Corticado'),b=makeNode(p,raiz,'Descorticado');
  const destino=makeNode(p,raiz,'Fértil','Manter');
  const detalhe=makeNode(p,destino,'Detalhe','',{dx:27,dy:5,route:{exit:'bottom',style:'curve'}});
  const antes=structuredClone(detalhe);
  connect(p,b.id,destino.id);
  const opcoes=explicito?{destino:destino.id}:{titulo:'  FER TIL '};
  assert.equal(agruparVarias(p,ids(b,detalhe,destino,a),opcoes),destino);
  assert.deepEqual(p.nodes,[raiz,destino,a,b,detalhe]);
  assert.deepEqual(detalhe,antes);
  assert.equal(destino.note,'Manter');
  assert.deepEqual(p.links,[]);
  assert.deepEqual([...descendants(recarregar(p),destino.id)],ids(destino,a,b,detalhe));
 }
});

test('Ao reunir em um pai atual, só os demais ramos mudam de lugar',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const a=makeNode(p,raiz,'A'),x=makeNode(p,a,'X');
 const b=makeNode(p,raiz,'B'),y=makeNode(p,b,'Y','',{dx:36,dy:97});
 const anterior=structuredClone(y);
 b.collapsed=true;
 agruparVarias(p,ids(y,x),{destino:b.id});
 assert.equal(b.collapsed,false);
 assert.deepEqual(y,anterior);
 assert.equal(x.parent,b.id);
 assert.equal(x.side,b.side);
 assert.deepEqual(recarregar(p).nodes.map(n=>n.id),ids(raiz,a,b,x,y));
 agruparVarias(p,ids(a,x),{destino:raiz.id});
 assert.equal(x.parent,raiz.id);
 assert.equal(y.parent,b.id);
});

test('Uma etapa numerada bloqueia a mudança avulsa mas acompanha o seu ciclo completo',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const ciclo=makeNode(p,raiz,'Ciclo'),tema=makeNode(p,raiz,'Tema');
 const [passo]=agregarEtapas(p,ciclo,[{titulo:'Etapa 1'},{titulo:'Etapa 2'}],'','cerrado');
 const folha=makeNode(p,tema,'Detalhe');
 const salvo=structuredClone(ciclo.ciclo);
 recusar(p,[folha.id,passo],{titulo:'Grupo'},/Ciclo/);
 const grupo=agruparVarias(p,[passo,folha.id,ciclo.id],{titulo:'Grupo'});
 assert.equal(ciclo.parent,grupo.id);
 assert.equal(find(p,passo).parent,ciclo.id);
 assert.deepEqual(find(recarregar(p),ciclo.id).ciclo,salvo);
});

test('Um destino inválido, ambíguo ou interno à seleção não altera nenhuma palavra',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const a=makeNode(p,raiz,'A'),b=makeNode(p,raiz,'B'),x=makeNode(p,a,'X');
 const y=makeNode(p,b,'Y'),z=makeNode(p,x,'Z');
 makeNode(p,raiz,'Revisão');
 makeNode(p,raiz,'Revisao');
 const selecao=ids(x,y);
 recusar(p,selecao,{destino:z.id},/dentro/);
 recusar(p,selecao,{titulo:'revisao'},/vários/);
 recusar(p,ids(x,raiz),{titulo:'Grupo'},/central/);
 recusar(p,[y.id,'inexistente'],{titulo:'Grupo'},/página/);
 recusar(p,ids(y,y),{titulo:'Grupo'},/diferentes/);
 recusar(p,ids(x),{destino:a.id},/outro destino/);
 recusar(p,selecao,{titulo:'   '},/nome/);
 recusar(p,selecao,{destino:y.id,titulo:'Grupo'},/destino/);
});

test('O limite de profundidade é calculado separadamente para cada ramo e seus descendentes',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 let alvo=raiz;
 for(let i=1;i<=148;i++)alvo=makeNode(p,alvo,String(i));
 const alto=makeNode(p,raiz,'Alto'),meio=makeNode(p,alto,'Meio'),baixo=makeNode(p,meio,'Baixo');
 const n=makeNode(p,raiz,'Tema'),folha=makeNode(p,n,'Folha');
 recusar(p,ids(folha,alto),{destino:alvo.id},/150/);
 agruparVarias(p,ids(folha,alto),{destino:alvo.parent});
 assert.equal(find(recarregar(p),baixo.id).parent,meio.id);
});

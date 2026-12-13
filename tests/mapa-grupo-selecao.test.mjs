import test from 'node:test';
import assert from 'node:assert/strict';
import {seleccionMultiple} from '../dist/mapa-multiple.js';
import {grupoNoMapa} from '../dist/mapa-reagrupar.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {find,readBook} from '../dist/mapa-modelo.js';

function mapa(configurar=()=>{}){
 function elemento(){
  const classes=new Set();
  return {focus(){},setAttribute(){},removeAttribute(){},classList:{
   toggle:(k,on)=>on?classes.add(k):classes.delete(k),
   add:k=>classes.add(k),remove:(...keys)=>keys.forEach(k=>classes.delete(k)),contains:k=>classes.has(k)
  }};
 }
 const controles=new Map();
 const $=s=>{
  if(!controles.has(s))controles.set(s,elemento());
  return controles.get(s);
 };
 const nodes=['raiz','a','b','c','d'].map((id,i)=>({id,title:id,note:'',parent:i?'raiz':null}));
 let p={id:'ficha',nodes,links:[]},visible,map;
 configurar(p);
 function desenhar(){
  visible=p.nodes.map((n,y)=>({n,x:y?100:0,y,kids:[],el:{...elemento(),querySelector:()=>null,
   getBoundingClientRect:()=>({left:80,right:120,top:y*30,bottom:y*30+20})}}));
  map=new Map(visible.map(q=>[q.n.id,q]));
  for(const q of visible){
   map.get(q.n.parent)?.kids.push(q);
   q.n.ciclo?.etapas.forEach(({id},i)=>map.get(id).etapa=i+1);
  }
 }
 desenhar();
 const salvos=[],avisos=[];
 const board={...elemento(),getBoundingClientRect:()=>({left:0,top:0})};
 const ui={board,barra:{...elemento(),querySelector:$},grafo:()=>({visible,map})};
 const multi=seleccionMultiple({...ui,marco:{style:{}},cancelar(){},aoMudar:(...args)=>grupo.atualizar(...args),
  permitido:n=>!grupo.ativo()||!map.get(n.id)?.etapa});
 const grupo=grupoNoMapa({...ui,multi,pagina:()=>p,avisar:msg=>avisos.push(msg),
  guardar:(atual,ids,opcoes)=>{
   assert.equal(atual,p);
   if(grupo.direto()){
    agruparVarias(atual,ids,opcoes);
    grupo.terminar();multi.modo(false);
   }
   salvos.push({ids,...opcoes});
  }});
 multi.modo(true);
 return {grupo,multi,$,nodes,salvos,avisos,barra:ui.barra,classe:(id,k)=>map.get(id).el.classList.contains(k),
  pagina:()=>p,atualizar(mudar){
   p=structuredClone(p);mudar(p);
   if(!grupo.vigente()){grupo.terminar();multi.modo(false)}
   desenhar();multi.repintar();grupo.repintar();
  }};
}

test('Agrupar mantém os cliques de Várias e sugere as próximas a partir do último clique',()=>{
 const {grupo,multi,$,nodes:[,a,,c],classe}=mapa();
 multi.alternar(c);multi.alternar(a);
 const sequencia=$('[data-do="tramo-multi"]');
 assert.equal(sequencia.hidden,false);
 grupo.iniciar();
 assert.equal(sequencia.hidden,true);
 assert.deepEqual(multi.marcadas(),['c','a']);
 const faixa=$('#g-faixa');
 assert.match(faixa.textContent,/\+2/);
 faixa.onmouseenter();
 assert.ok(classe('b','g-proxima')&&classe('d','g-proxima')&&!classe('c','g-proxima'));
 faixa.onclick();
 assert.deepEqual(multi.marcadas(),['c','a','b','d']);
 assert.ok(faixa.hidden&&!classe('b','g-proxima'));
});

test('Shift marca só o intervalo e um clique simples desmarca uma palavra',()=>{
 const {grupo,multi,$,nodes:[raiz,a,b,c]}=mapa();
 grupo.iniciar(raiz);
 assert.deepEqual(multi.marcadas(),[]);
 grupo.clicar(a);grupo.clicar(c,true);
 assert.deepEqual(multi.marcadas(),['a','b','c']);
 grupo.clicar(b);
 assert.deepEqual(multi.marcadas(),['a','c']);
 $('#g-limpar').onclick();
 assert.ok($('#g-novo').disabled&&$('#g-usar').disabled);
 $('#g-faixa').onclick();
 assert.deepEqual(multi.marcadas(),['a','b','c','d']);
});

test('trocar destino e voltar preserva as marcas e só salva após confirmação',()=>{
 const {grupo,multi,$,nodes:[,a,b,c,d],classe,salvos}=mapa();
 grupo.iniciar(a);grupo.clicar(b);
 $('#g-usar').onclick();
 grupo.clicar(c);grupo.clicar(d);
 assert.ok(!classe('c','g-destino')&&classe('d','g-destino'));
 $('#g-voltar').onclick();
 assert.ok(!grupo.escolhendo()&&!classe('d','g-destino'));
 assert.deepEqual(multi.marcadas(),['a','b']);
 $('#g-usar').onclick();
 assert.ok($('#g-mover').hidden);
 grupo.clicar(c);
 assert.deepEqual(salvos,[]);
 $('#g-mover').onclick();
 assert.deepEqual(salvos,[{ids:['a','b'],destino:'c'}]);
});

test('Intervalo pelo mouse antecipa o trecho e inclui só os dois extremos e o que fica entre eles',()=>{
 const {grupo,multi,$,nodes:[,a,b,c,d],classe}=mapa();
 grupo.iniciar();
 $('#g-trecho').onclick();
 grupo.clicar(c);
 grupo.prever(a.id);
 assert.ok(classe('c','g-ancora')&&classe('b','g-proxima')&&!classe('d','g-proxima'));
 assert.deepEqual(multi.marcadas(),['c']);
 grupo.clicar(a);
 assert.deepEqual(multi.marcadas(),['c','a','b']);
 assert.ok(!classe('c','g-ancora')&&!classe('b','g-proxima')&&!grupo.intervalo());
 $('#g-limpar').onclick();
 grupo.clicar(b);
 $('#g-trecho').onclick();grupo.prever(d.id);
 $('#g-voltar').onclick();
 assert.deepEqual(multi.marcadas(),['b']);
 assert.ok(!classe('d','g-proxima')&&!classe('b','g-ancora'));
});

test('Várias mantiene Secuencia al marcar más de dos palabras, también después de desmarcar',()=>{
 const {multi,$,nodes:[,a,b,c,d]}=mapa();
 const boton=$('[data-do="tramo-multi"]');
 multi.alternar(c);
 assert.equal(boton.hidden,true);
 for(const n of [a,d,b,b]){
  multi.alternar(n);
  assert.equal(boton.hidden,false);
 }
 assert.deepEqual(multi.marcadas(),['c','a','d']);
});

test('Juntar permite desmarcar, limpar e juntar entre pais diferentes no segundo toque',()=>{
 const {grupo,multi,$,barra,nodes:[,a,b,c,d],salvos,pagina,classe}=mapa(p=>{
  find(p,'a').title='Grupo 1';
  find(p,'c').parent='a';find(p,'d').parent='b';
  p.secuencias=[{id:'ruta',ids:['d','a','c']}];
 });
 grupo.juntar([]);
 assert.ok(grupo.direto()&&grupo.ativo()&&!grupo.escolhendo()&&!grupo.voltarSelecao());
 assert.ok(barra.classList.contains('g-direto'));
 assert.ok($('#g-botoes').hidden&&$('#g-previa').hidden&&$('#g-limpar').hidden);
 assert.equal($('output').textContent,'Juntar');
 assert.equal($('#g-ajuda').textContent,'Toque em duas palavras');
 grupo.clicar(c);
 assert.equal($('#g-ajuda').textContent,'Escolha o par de «c»');
 assert.ok(!$('#g-limpar').hidden&&classe('c','multi-elegida'));
 grupo.clicar(c);
 assert.deepEqual(multi.marcadas(),[]);
 grupo.clicar(b);$('#g-limpar').onclick();
 assert.deepEqual(multi.marcadas(),[]);
 grupo.clicar(d);grupo.confirmar();
 assert.deepEqual(salvos,[]);
 grupo.clicar(c);
 assert.deepEqual(salvos,[{ids:['d','c'],titulo:'Grupo 2'}]);
 assert.ok(!grupo.ativo()&&!grupo.direto()&&!barra.classList.contains('g-direto')&&barra.hidden);
 const copia=readBook({v:1,pages:[pagina()]}).pages[0];
 const pasta=find(copia,find(copia,d.id).parent);
 assert.equal(pasta.title,'Grupo 2');
 assert.equal(pasta.parent,'raiz');
 assert.equal(find(copia,c.id).parent,pasta.id);
 assert.ok(find(copia,c.id).agrupado&&find(copia,d.id).agrupado);
 assert.deepEqual(copia.secuencias,[{id:'ruta',ids:['d','a','c']}]);
 assert.equal(find(copia,a.id).parent,'raiz');
});

test('Juntar usa a seleção de Várias sem confirmação e sem preencher o intervalo',()=>{
 const {grupo,multi,salvos,nodes:[,a,,,d]}=mapa();
 multi.alternar(d);multi.alternar(a);
 grupo.juntar(multi.marcadas());
 assert.deepEqual(salvos,[{ids:['d','a'],titulo:'Grupo 1'}]);
});

test('voltar ao modo Agrupar restaura os controles e a confirmação manual',()=>{
 const {grupo,multi,$,barra,salvos,nodes:[,a]}=mapa();
 grupo.juntar(['b']);
 grupo.iniciar();
 assert.ok(!grupo.direto()&&!barra.classList.contains('g-direto'));
 assert.ok(!$('#g-botoes').hidden&&$('#g-previa').hidden);
 grupo.clicar(a);
 assert.deepEqual(multi.marcadas(),['b','a']);
 assert.deepEqual(salvos,[]);
});

test('Juntar aguarda soltar o retângulo e descarta um arraste cancelado',()=>{
 const {grupo,multi,salvos,$}=mapa();
 grupo.juntar(['d']);
 const de={x:75,y:25},ate={x:125,y:85};
 multi.mover(de,ate);
 assert.equal($('output').textContent,'Juntar');
 assert.deepEqual(multi.marcadas(),['d','a','b']);
 assert.deepEqual(salvos,[]);
 multi.soltar(de,null);
 assert.deepEqual(multi.marcadas(),['d']);
 multi.mover(de,ate);
 assert.deepEqual(salvos,[]);
 multi.soltar(de,ate);
 assert.deepEqual(salvos,[{ids:['d','a','b'],titulo:'Grupo 1'}]);
});

test('Juntar rejeita pai e descendente nos dois sentidos e mantém a primeira escolha',()=>{
 for(const [primeiro,segundo] of [['a','c'],['c','a']]){
  const {grupo,multi,pagina,salvos,avisos}=mapa(p=>{
   find(p,'b').parent='a';find(p,'c').parent='b';
  });
  const antes=structuredClone(pagina());
  grupo.juntar([primeiro]);
  grupo.clicar(find(pagina(),segundo));
  assert.deepEqual(multi.marcadas(),[primeiro]);
  assert.match(avisos.at(-1),/mesmo ramo/);
  assert.deepEqual(pagina(),antes);
  assert.deepEqual(salvos,[]);
  grupo.clicar(find(pagina(),'d'),true);
  assert.deepEqual(salvos,[{ids:[primeiro,'d'],titulo:'Grupo 1'}]);
 }
});

test('Juntar nunca aceita apenas uma parte de uma seleção inicial inválida',()=>{
 for(const invalido of ['raiz','ausente','c']){
  const {grupo,multi,salvos,avisos,nodes:[raiz,a,,c]}=mapa(p=>{
   find(p,'a').ciclo={etapas:[{id:'c'}],enlaces:[]};find(p,'c').parent='a';
  });
  grupo.juntar(['b','d',invalido]);
  assert.deepEqual(multi.marcadas(),['b']);
  grupo.clicar(raiz);grupo.clicar(c);
  assert.equal(avisos.length,3);
  assert.deepEqual(multi.marcadas(),['b']);
  assert.deepEqual(salvos,[]);
  grupo.clicar(a);
  assert.deepEqual(salvos,[{ids:['b','a'],titulo:'Grupo 1'}]);
  assert.equal(c.parent,a.id);
 }
});

test('Juntar retoma o primeiro ID após sincronizar a mesma ficha e salva na versão atual',()=>{
 const {grupo,atualizar,classe,$,pagina,salvos}=mapa();
 const anterior=pagina();
 grupo.juntar(['a']);
 atualizar(p=>find(p,'a').title='Nome atualizado');
 assert.ok(grupo.direto()&&classe('a','multi-elegida'));
 assert.equal($('#g-ajuda').textContent,'Escolha o par de «Nome atualizado»');
 grupo.clicar(find(pagina(),'b'));
 assert.deepEqual(salvos,[{ids:['a','b'],titulo:'Grupo 1'}]);
 assert.equal(find(anterior,'a').parent,'raiz');
 assert.notEqual(find(pagina(),'a').parent,'raiz');
});

test('Juntar limpa uma palavra removida pela sincronização e encerra ao trocar de ficha',()=>{
 const {grupo,multi,atualizar,$,pagina,salvos}=mapa();
 grupo.juntar(['d']);
 atualizar(p=>p.nodes.pop());
 assert.ok(grupo.direto());
 assert.deepEqual(multi.marcadas(),[]);
 assert.equal($('#g-ajuda').textContent,'Toque em duas palavras');
 grupo.clicar(find(pagina(),'a'));
 atualizar(p=>p.id='outra');
 assert.ok(!grupo.ativo()&&!grupo.direto());
 assert.deepEqual(multi.marcadas(),[]);
 assert.deepEqual(salvos,[]);
});

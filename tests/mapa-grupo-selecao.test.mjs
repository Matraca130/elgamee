import test from 'node:test';
import assert from 'node:assert/strict';
import {seleccionMultiple} from '../dist/mapa-multiple.js';
import {grupoNoMapa} from '../dist/mapa-reagrupar.js';

function mapa(){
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
 const nodes=['raiz','a','b','c','d'].map((id,i)=>({id,title:id,parent:i?'raiz':null}));
 const visible=nodes.map((n,y)=>({n,x:y?100:0,y,el:elemento(),kids:[]}));
 visible[0].kids=visible.slice(1);
 const map=new Map(visible.map(q=>[q.n.id,q])),p={nodes},salvos=[];
 const ui={board:elemento(),barra:{...elemento(),querySelector:$},grafo:()=>({visible,map})};
 const multi=seleccionMultiple({...ui,marco:{},cancelar(){},aoMudar:(...args)=>grupo.atualizar(...args)});
 const grupo=grupoNoMapa({...ui,multi,pagina:()=>p,avisar:assert.fail,
  guardar:(_,ids,opcoes)=>salvos.push({ids,...opcoes})});
 multi.modo(true);
 return {grupo,multi,$,nodes,salvos,classe:(id,k)=>map.get(id).el.classList.contains(k)};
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

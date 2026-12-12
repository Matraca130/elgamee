import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretarEscritura,detectarEscritura} from '../dist/mapa-digitar-claves.js';
import {completarPista,escrituraMapa} from '../dist/mapa-digitar.js';
import {indiceTermos} from '../dist/mapa-termos.js';
import {reconhecerTermo} from '../dist/mapa-aulas.js';

const giardia='giardia-intestinalis-trofozoito',toxo='toxoplasma-gondii-taquizoito';
const quistes=['taenia-solium-adulto','hidatidosis',toxo,giardia];

test('Quiste ofrece cuatro temas y cada elección conduce al caso de esa especie',()=>{
 for(const texto of ['Quiste','QUISTES','cisto','Cistos','un quiste']){
  const r=interpretarEscritura(texto);
  assert.equal(r.hallazgo,null);
  assert.deepEqual(new Set(r.temas),new Set(quistes));
  for(const [i,id] of quistes.entries()){
   const {hallazgo:h,temas}=interpretarEscritura(texto,id);
   assert.deepEqual([h.tema,h.eje,h.caso],[id,[2,0,0,0][i],[1,2,1,2][i]]);
   assert.deepEqual(temas,[]);
  }
 }
});

test('Una pista precisa limita las alternativas y una ficha o especie explícita resuelve la duda',()=>{
 const corta=interpretarEscritura('huevo').temas;
 assert.ok(corta.length>2);
 assert.deepEqual(interpretarEscritura('huevo embrionado').temas,['ascaris-lumbricoides-adulto','trichuris-trichiura-adulto']);
 for(const texto of ['IgM','larvas','sangre','agua contaminada','PCR']){
  const {temas}=interpretarEscritura(texto);
  assert.ok(temas.length>1,texto);
  for(const id of temas)assert.equal(detectarEscritura(texto,id).tema,id);
 }
 for(const [texto,tema,id] of [
  ['quiste','giardia-intestinalis-quiste',giardia],['Quiste de Giardia','',giardia],
  ['Cisto de Toxoplasma','',toxo],['quiste hidatídico','','hidatidosis'],
  ['IgM anti-HBc','','hepatitis-b'],['Graham','','enterobius-vermicularis']
 ]){
  const r=interpretarEscritura(texto,tema);
  assert.equal(r.hallazgo.tema,id);
  assert.deepEqual(r.temas,[]);
 }
 for(const s of [null,'','se ha visto','quistecito','quiste '+'x'.repeat(600)]){
  assert.deepEqual(interpretarEscritura(s),{hallazgo:null,temas:[]});
 }
});

test('La miniatura utiliza nombres en español sin reemplazar identificadores ni guardar borradores',()=>{
 const indice=indiceTermos({gravar:()=>assert.fail('Escribir no debe modificar el índice')});
 for(const [pt,es] of [['Cisto','Quiste'],['Ovo','Huevo'],['Sangue','Sangre'],['Fígado','Hígado'],['Anticorpo','Anticuerpo']]){
  const t=indice.rever({title:pt});
  assert.equal(t.nome,es);
  assert.equal(t.id,indice.rever({title:es}).id);
 }
 const n={title:'mi apunte privado sobre un quiste'};
 const base=reconhecerTermo(n,indice.rever(n));
 const pista=completarPista(base,n.title,'');
 assert.equal(pista.elegirTema,'quiste');
 assert.ok(!JSON.stringify(pista).includes('privado'));
 assert.equal(base.elegirTema,undefined);
 assert.equal(completarPista(base,n.title,giardia).hallazgo.tema,giardia);
});

// La prueba ejercita los eventos reales del editor y del diálogo sin reloj ni canvas.
function entorno(t){
 const eventos={},creados=[];
 function elemento(){
  const hijos={},eventos=new Map();
  return {children:[],dataset:{},classList:{toggle(){},contains(){return false}},isConnected:true,
   querySelector:q=>hijos[q]??=elemento(),getContext:()=>null,closest:()=>null,matches:()=>true,hasAttribute:()=>false,
   get firstElementChild(){return this.children[0]??this.querySelector('first')},
   get lastElementChild(){return this.children.at(-1)??this.querySelector('last')},
   addEventListener(k,f){if(!eventos.has(k))eventos.set(k,[]);eventos.get(k).push(f)},
   append(...n){this.children.push(...n)},replaceChildren(){this.children=[]},remove(){},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   showModal(){this.open=true},close(){this.open=false;for(const f of eventos.get('close'))f()},
   focus(){document.activeElement=this},select(){},setSelectionRange(...args){this.rango=args}};
 }
 const documento={body:elemento(),addEventListener:(k,f)=>eventos[k]=f,getElementById:()=>null,
  createElement:tipo=>{const el=elemento();creados.push({tipo,el});return el},createTextNode:s=>s};
 class Observer{observe(){}disconnect(){}}
 const valores={document:documento,window:elemento(),Option:class{},ResizeObserver:Observer,MutationObserver:Observer,
  matchMedia:()=>elemento(),requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
 t.after(()=>editor.terminar());
 for(const [k,value] of Object.entries(valores)){
  const antes=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>antes?Object.defineProperty(globalThis,k,antes):delete globalThis[k]);
 }
 const indice=indiceTermos(),casos=[];
 let ficha='';
 const editor=escrituraMapa({
  board:elemento(),indice,canto:{limpar(){}},contexto:()=>ficha,
  consultar:(n,base=indice.rever(n),id=ficha)=>completarPista(reconhecerTermo(n,base),n.title,id),
  expandir:()=>assert.fail('No debe abrir una clase arbitraria'),repaso:(id,h)=>{casos.push(h)}
 });
 const campo=Object.assign(elemento(),{value:'Quistes',selectionStart:2,selectionEnd:5,selectionDirection:'backward'});
 const abrir=()=>eventos.keydown({target:campo,key:'Enter',altKey:true,preventDefault(){},stopImmediatePropagation(){}});
 const pantalla=()=>creados.find(c=>c.tipo==='dialog')?.el;
 return {editor,campo,abrir,pantalla,casos,seleccionar:id=>ficha=id};
}

test('Alt + Enter pide el tema, conserva la palabra, deja cambiar de tema y restaura el editor',t=>{
 const {editor,campo,abrir,pantalla,casos}=entorno(t);
 editor.digitar(campo);abrir();
 const d=pantalla(),$=q=>d.querySelector(q);
 const entrada=$('.dg-entrada input'),lista=$('.dg-opciones'),selector=$('select');
 assert.equal($('.dg-nombre').textContent,'Quiste');
 assert.equal(entrada.value,'Quistes');
 assert.equal($('.dg-pie').hidden,true);
 assert.equal(lista.children.length,4);
 entrada.onkeydown({key:'Enter',preventDefault(){}});
 assert.equal(document.activeElement,lista.firstElementChild);
 assert.equal(casos.length,0);
 lista.children.find(b=>b.dataset.tema===giardia).onclick();
 assert.equal(selector.value,giardia);
 assert.equal(entrada.value,'Quistes');
 assert.equal($('.dg-coincidencias').hidden,true);
 $('.dg-ver').onclick();
 assert.deepEqual([casos[0].tema,casos[0].caso,casos[0].modo],[giardia,2,'animacion']);
 selector.value='';selector.onchange();
 assert.equal(lista.children.length,4);
 selector.value='hidatidosis';selector.onchange();
 assert.equal(entrada.value,'Quistes');
 $('.dg-jugar').onclick();
 assert.deepEqual([casos[1].tema,casos[1].caso],['hidatidosis',2]);
 d.close();
 assert.equal(document.activeElement,campo);
 assert.equal(campo.value,'Quistes');
 assert.deepEqual(campo.rango,[2,5,'backward']);
 assert.equal(campo.dataset.dgPausa,undefined);
});

test('La miniatura con ficha conocida entra directamente sin pedir otra elección',t=>{
 const {editor,campo,abrir,pantalla,casos,seleccionar}=entorno(t);
 seleccionar(toxo);editor.digitar(campo);abrir();
 assert.equal(pantalla(),undefined);
 assert.deepEqual([casos[0].tema,casos[0].caso],[toxo,1]);
 assert.equal(campo.value,'Quistes');
});

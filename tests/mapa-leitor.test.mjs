import test from 'node:test';
import assert from 'node:assert/strict';
import {leitorPDF,paginaDoIndice} from '../dist/mapa-leitor.js';
import {PRIVATE} from '../dist/mapa-revisao.js';
import {guiaPDF} from '../dist/mapa-guia-pdf.js';
import {fonteTutor,consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {vincular} from '../dist/mapa-fontes-curso.js';

test('o tutor leva à página física pelo ID, inclusive quando duas fontes têm o mesmo nome',async()=>{
 const p=mapaLibre('Trypanosoma cruzi'),n=makeNode(p,p.nodes[0],'Morfología');
 const pages=Array(300).fill('');
 pages[268]='Morfología de Trypanosoma cruzi. Formas evolutivas.';
 pages[279]='Outro capítulo.';
 const docs=[{id:'outro',title:'Guia',pages:['Título idêntico']},
  {id:'gp-cursada',title:'Guia',pages,ocr:true,pdf:'/ler.html?id=gp-cursada'}];
 const capitulo=vincular(docs,'Trypanosoma cruzi').fontes;
 const ref=await fonteTutor(capitulo,p,n,'chagas');
 assert.equal(ref.id,'gp-cursada');
 assert.equal(ref.pagina,269);
 const pagina=paginaDoIndice(docs,ref.id,ref.pagina);
 assert.equal(pagina.texto,pages[268]);assert.equal(pagina.ocr,true);
 assert.equal(pagina.original,PRIVATE+'/ler.html?id=gp-cursada#page=269');
 assert.equal(paginaDoIndice(docs,ref.id,280).texto,pages[279]);
 const {contexto}=consultaTutor(p,n,{fonte:ref,falas:[],pergunta:'¿Qué forma?'},'resposta');
 assert.doesNotMatch(contexto,/gp-cursada|ler\.html|Outro capítulo/);
});

test('a leitura local funciona sem URL, rejeita páginas inválidas e não oferece um endereço alheio ao acervo',()=>{
 const d={id:'a',title:'Teste',pdf:'https://example.org/123456789012.pdf',pages:['Texto','']};
 assert.equal(paginaDoIndice([d],'a',1).original,'');
 delete d.pdf;
 assert.equal(paginaDoIndice([d],'a',1).texto,'Texto');
 assert.equal(paginaDoIndice([d],'a',2).texto,'');
 assert.equal(paginaDoIndice([d],'b',1),undefined);
 for(const n of [0,-2,'1',1.2,3,NaN,Infinity])assert.equal(paginaDoIndice([d],'a',n),undefined);
});

class Elemento extends EventTarget{
 constructor(){super();this.itens=new Map();this.classList=new Set();this.filhos=[]}
 querySelector(n){
  if(!this.itens.has(n))this.itens.set(n,new Elemento());
  return this.itens.get(n);
 }
 querySelectorAll(n){
  if(n==='button')return Array.from({length:5},(_,i)=>this.querySelector('button'+i));
  if(n==='[data-guia-pdf]')return [this.querySelector('guia')];
 }
 setAttribute(n,v){this[n]=v}
 removeAttribute(n){delete this[n]}
 append(...elementos){this.filhos.push(...elementos)}
 replaceChildren(...elementos){this.filhos=elementos}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose()}
 remove(){this.removido=true}
 scrollIntoView(){this.exibido=true}
}
function ambiente(t){
 const doc=new Elemento(),win=new Elemento();
 doc.createElement=()=>new Elemento();
 doc.body=new Elemento();
 doc.activeElement={isConnected:true,getBoundingClientRect:()=>({left:790}),focus(){this.focado=true}};
 win.open=()=>assert.fail('A leitura não deve abrir uma janela');
 for(const [k,v] of Object.entries({document:doc,window:win,innerWidth:900})){
  const anterior=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>{if(anterior)Object.defineProperty(globalThis,k,anterior);else delete globalThis[k]});
 }
 return doc;
}

test('um único leitor realça o trecho, navega sem trocar a ficha, trata texto como texto e devolve o foco',t=>{
 const doc=ambiente(t),origem=doc.activeElement;
 const indice=[{id:'curso',title:'<b>Guia</b>',pages:['<img src=x>','Trecho de\nestudo aqui.',''],ocr:true}];
 const avisos=[],leitor=leitorPDF(()=>indice,msg=>avisos.push(msg));
 leitor.abrirPagina('curso',2,'es','… de estudo …');
 leitor.abrirPagina('curso',1);
 assert.equal(doc.body.filhos.length,1);
 const [d]=doc.body.filhos,[fechar,anterior,seguinte]=d.querySelectorAll('button');
 assert.ok(d.open);assert.equal(d.lang,'es-AR');
 assert.ok(d.classList.has('leitor-esquerda'));
 assert.equal(d.querySelector('h2').textContent,indice[0].title);
 assert.ok(d.querySelector('a').hidden);
 assert.ok(d.querySelector('small').filhos.includes(' · OCR'));
 const area=d.querySelector('article'),campo=d.querySelector('input');
 assert.equal(area.filhos[1].textContent,'de\nestudo');
 assert.equal(campo.value,'2');
 anterior.onclick();
 assert.equal(area.textContent,'<img src=x>');assert.ok(anterior.disabled);
 assert.equal(area.innerHTML,undefined);
 campo.valueAsNumber=3;campo.onchange();
 assert.match(area.textContent,/no tiene texto/);assert.ok(seguinte.disabled);
 campo.valueAsNumber=-2;campo.onchange();assert.equal(campo.value,'3');
 d.onkeydown({target:area,key:'ArrowLeft',stopPropagation(){},preventDefault(){}});
 assert.equal(campo.value,'2');
 doc.activeElement=doc.body;
 fechar.onclick();
 assert.ok(d.removido&&origem.focado);
 leitor.abrirPagina('removido',1);
 assert.match(avisos[0],/indisponível/);
});

test('ligar a guia sem fontes mostra o próprio painel mesmo no cabeçalho',t=>{
 const doc=ambiente(t),botao=doc.querySelector('guia');
 botao.closest=()=>doc;
 doc.querySelector('#connect').click=()=>assert.fail('A abertura do acervo deve ser explícita');
 let chamadas=0;
 guiaPDF({nodes:new Elemento(),docs:()=>[],conectado:()=>false,fontes:()=>chamadas++,notify(){}});
 botao.onclick();
 assert.equal(chamadas,1);
 assert.equal(botao['aria-pressed'],'true');
});

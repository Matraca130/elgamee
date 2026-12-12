import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf} from '../dist/mapa-modelo.js';
import {editorCiclo} from '../dist/mapa-ciclo.js';
import {olvidos} from '../dist/mapa-olvidos.js';

function ambiente(t,objetos){
 for(const [nome,value] of Object.entries(objetos)){
  const antes=Object.getOwnPropertyDescriptor(globalThis,nome);
  Object.defineProperty(globalThis,nome,{value,configurable:true});
  t.after(()=>antes?Object.defineProperty(globalThis,nome,antes):delete globalThis[nome]);
 }
}

test('Olvidos só repete o termo quando Ya lo recuerdo retira a marca ou o trecho',t=>{
 ambiente(t,{document:{querySelector:()=>({addEventListener(){}})}});
 const p=page('Tema'),n=makeNode(p,rootOf(p),'Palavra','Nota',{forgot:true}),vistos=[];
 const lista=olvidos({page:()=>p,commit:fn=>fn(),notify(){},reverTermo:term=>vistos.push(term)});
 lista.change(n,true);lista.change(n,true,'Trecho');
 assert.deepEqual(vistos,[]);
 lista.change(n,false,'Trecho');lista.change(n,false,'Trecho');
 lista.change(n,false);
 assert.deepEqual(vistos,[{id:n.id,title:'Trecho',note:''},n]);
 assert.equal(n.forgot,true);
});

test('Mostrar na Memória revela a palavra atual ou o texto livre, sem repetir a cada desenho',async t=>{
 const p=page('Tema'),n=makeNode(p,rootOf(p),'Inicial','Nota',{forgot:true}),vistos=[];
 p.memory.push({id:'livre',text:'Texto livre',topic:null,side:0,w:100,h:0});
 const criados=[],tela={};
 function elemento(){
  const el={
   children:[],dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
   setAttribute(){},focus(){},getBoundingClientRect:()=>({width:1200,height:700}),
   get firstChild(){return this.children[0]},
   append(...filhos){this.children.push(...filhos)},insertBefore(item){this.append(item)},
   replaceChildren(){this.children=[]},querySelector:()=>({setAttribute(){}})
  };
  criados.push(el);return el;
 }
 const document={addEventListener(){},createElement:elemento,querySelectorAll:()=>[],querySelector:q=>tela[q]??=elemento()};
 document.querySelector('#recall').parentElement=elemento();
 document.querySelector('#sheets').querySelectorAll=()=>[elemento(),elemento()];
 ambiente(t,{document,window:{addEventListener(){}},matchMedia:()=>({matches:false}),innerWidth:1200,innerHeight:700});
 const {caderno}=await import('../dist/mapa-caderno.js');
 const lista=caderno({page:()=>p,selected:()=>null,refreshPoints(){},reverTermo:(termo,el)=>vistos.push([termo,el])});
 lista.draw();
 const controles=cls=>criados.filter(el=>el.className===cls);
 for(const [i,titulo] of ['Atual','Texto livre'].entries()){
  controles('memo-more')[i].onclick();
  tela['#memo-pop'].children.find(el=>el.title==='Ocultar item').onclick();
  n.title='Atual';lista.draw();
  assert.equal(vistos.length,i);
  controles('memo-reveal')[i].onclick();lista.draw();
  assert.equal(vistos.length,i+1);
  assert.equal(vistos[i][0].title,titulo);
  assert.equal(vistos[i][1],controles('memo-row')[i]);
 }
 assert.equal(vistos[0][0],n);
});

test('Ciclo conta o texto confirmado e a edição completa, sem contar reutilização nem antecipar a resposta',t=>{
 const p=page('Teste'),eventos={},escritos=[],vistos=[];
 let tela={};
 const dialogo={
  setAttribute(){},addEventListener:(tipo,fn)=>eventos[tipo]=fn,showModal(){this.open=true},
  set innerHTML(html){tela={'#bc-nueva':{value:'',focus(){}},'.bc-repaso':{html}}},
  querySelector:q=>tela[q]??=(q==='.bc-mapa'?{clientWidth:900,clientHeight:500}:{scrollIntoView(){}})
 };
 class Observer{observe(){}disconnect(){}}
 ambiente(t,{document:{createElement:()=>dialogo,getElementById:()=>null,body:{append(){}}},
  MutationObserver:Observer,ResizeObserver:Observer,innerWidth:1000});
 const editor=editorCiclo({page:()=>p,commit:fn=>fn(),escribir:fn=>fn(),
  escreverTermo:(n,antes,el)=>escritos.push([n.title,n.note,antes,el]),
  reverTermo:(n,el)=>vistos.push([n.title,el])});
 editor.abrir();
 const clicar=(bc,id)=>eventos.click({target:{closest:()=>({dataset:{bc,id}})}});
 tela['#bc-nueva'].value='Um → Dois';
 eventos.submit({preventDefault(){}});
 const [,ciclo,um,dois]=p.nodes;
 assert.deepEqual(escritos,[
  ['Um','',undefined,tela['[data-etapa="'+um.id+'"]']],
  ['Dois','',undefined,tela['[data-etapa="'+dois.id+'"]']]
 ]);
 const tres=makeNode(p,ciclo,'Três');
 clicar('usar',tres.id);
 const editar=(campo,...valores)=>{
  const target={dataset:{campo}},antes=escritos.length;
  for(const valor of valores){target.value=valor;eventos.input({target})}
  assert.equal(escritos.length,antes);
  eventos.focusout({target});
  return target;
 };
 const titulo=editar('title','T','Terceira'),nota=editar('note','Minha','Minha nota');
 editar('title','Teste','Terceira');editar('lugar','Aqui');
 assert.deepEqual(escritos.slice(2),[
  ['Terceira','',{title:'Três',note:''},titulo],
  ['Terceira','Minha nota',{title:'Terceira',note:''},nota]
 ]);
 clicar('repaso');
 assert.deepEqual(vistos,[]);
 clicar('revelar');
 assert.deepEqual(vistos,[['Um',tela['.bc-repaso']]]);
 assert.match(vistos[0][1].html,/<h3>Um<\/h3>/);
 clicar('avanzar');
 assert.equal(vistos.length,1);
});

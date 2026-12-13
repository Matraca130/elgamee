import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';

// Exercita o controlador e a leitura incremental do cliente com uma conta
// fictícia. A geometria do balão tem testes próprios e uma prévia no navegador.
class Elemento extends EventTarget{
 elementos=new Map();
 style={};
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 value='';
 querySelector(s){
  if(s==='dialog[open]')return null;
  if(!this.elementos.has(s))this.elementos.set(s,new Elemento());
  return this.elementos.get(s);
 }
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 after(fio,caixa){this.caixa=caixa}
 focus(){}
}

test('o plano do PC recebe a tentativa e o pedido direto. Desligar corta um retorno em curso',{timeout:8000},async t=>{
 const doc=new Elemento(),board=new Elemento();
 const globais={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:()=>1,ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globais)){
  globalThis[k]=v;
  t.after(()=>{delete globalThis[k]});
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 const obter=s=>doc.querySelector(s);
 obter('#map-title-editor').hidden=true;
 const p=mapaLibre('Tripa'),n=makeNode(p,p.nodes[0],'Lisossomos');
 const antes=structuredClone(p);
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const {cargarPreguntas}=await import('../dist/mapa-preguntas-indice.js');
 await cargarPreguntas();
 let confirmacoes=0,pendente;
 const pedidos=[];
 globalThis.confirm=()=>{confirmacoes++;return true};
 t.after(()=>{delete globalThis.confirm});
 t.mock.method(globalThis,'fetch',async(url,opcoes)=>{
  if(url==='/plan/estado')return Response.json({active:'conta-teste',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo-do-plano'}]});
  assert.equal(url,'/plan/responder');
  pedidos.push(JSON.parse(opcoes.body));
  const numero=pedidos.length;
  if(numero===4){
   pendente=opcoes.signal;
   return new Promise((_,reject)=>pendente.addEventListener('abort',()=>reject(pendente.reason),{once:true}));
  }
  const texto=['Papel dos lisossomos?','Tentativa parcial.','Explicação direta.'][numero-1];
  return new Response(JSON.stringify({delta: texto.slice(0,4)})+'\n'+JSON.stringify({texto})+'\n');
 });
 const esperar=async ok=>{
  for(let i=0;i<200&&!ok();i++)await pausa(10);
  assert.ok(ok());
 };
 const tutor=tutorMapa({board,page:()=>p,selecionado:()=>n,vista:()=>({graph:{map:new Map()}}),
  docs:()=>[],conectado:()=>false,permitido:()=>true,notify(){}});
 const caixa=board.caixa,el=k=>caixa.querySelector('.tu-'+k);
 const texto=()=>el('resumo').querySelector('span').textContent;
 const responder=s=>{
  el('responder').onclick();el('tentativa').querySelector('input').value=s;
  el('tentativa').onsubmit({preventDefault(){}});
 };
 tutor.ligar(true);
 await esperar(()=>texto()?.includes('lisossomos'));
 assert.equal(pedidos.length,0,'abrir um link não ativa envios');
 tutor.ligar(false);
 obter('#tutor-toggle').onclick();
 await esperar(()=>texto()==='Papel dos lisossomos?');
 responder('ayudar a la entrada');
 await esperar(()=>texto()==='Tentativa parcial.');
 responder('qual seria n lembro');
 await esperar(()=>texto()==='Explicação direta.');
 assert.equal(confirmacoes,1);
 assert.equal(pedidos.length,3);
 assert.ok(pedidos.every(x=>x.model==='modelo-do-plano'&&x.cuenta==='conta-teste'));
 assert.match(pedidos[1].pregunta,/último intento/);
 assert.match(pedidos[2].pregunta,/respuesta directa/);
 const enviado=JSON.parse(pedidos[2].contexto);
 assert.equal(enviado.origen,'Parcial 2025 · 40');
 assert.equal(enviado.preguntaEnElMapa,'Papel dos lisossomos?');
 assert.deepEqual(enviado.dialogo.slice(-3),[['Você','ayudar a la entrada'],['ChatGPT','Tentativa parcial.'],['Você','qual seria n lembro']]);
 el('explicar').onclick();
 await esperar(()=>!!pendente);
 obter('#tutor-toggle').onclick();
 assert.ok(pendente.aborted);assert.ok(caixa.hidden);
 assert.equal(tutor.observa(),false);
 assert.equal(texto(),'');
 assert.deepEqual(p,antes);
});

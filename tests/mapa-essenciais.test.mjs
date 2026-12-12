import test from 'node:test';
import assert from 'node:assert/strict';
import {verEssenciais} from '../dist/mapa-bolinha.js';

function abrir(t,p){
 const antes=Object.getOwnPropertyDescriptor(globalThis,'document');
 const eventos=[],painel={closest:()=>({close:()=>eventos.push('fechar')})};
 const document={getElementById:()=>painel};
 Object.defineProperty(globalThis,'document',{value:document,configurable:true});
 t.after(()=>antes?Object.defineProperty(globalThis,'document',antes):delete globalThis.document);
 let html;
 verEssenciais({
  page:()=>p,modal:(titulo,corpo)=>{html=corpo},
  escape:texto=>texto.replaceAll('<','&lt;').replaceAll('>','&gt;'),
  localizarPalabra:n=>eventos.push(n)
 });
 return {html,eventos,tocar:id=>painel.onclick({target:{closest:()=>({dataset:{essencial:id}})}})};
}

function ficha(){
 return {id:'ficha',nodes:[
  {id:'r',parent:null,title:'Centro',pulse:true},
  {id:'a',parent:'r',title:'Tema A',pulse:true,collapsed:true},
  {id:'b',parent:'r',title:'Tema B'},
  {id:'x',parent:'b',title:'<exemplo>',pulse:true},
  {id:'y',parent:'a',title:'Detalhe sem estrela',forgot:true},
  {id:'z',parent:'y',title:'Ponto-chave',pulse:true,forgot:true},
  {id:'c',parent:'r',title:'Outro tema'}
 ]};
}

test('o painel inclui estrelas recolhidas, ordena por ramo e não altera a ficha',t=>{
 const p=ficha(),original=structuredClone(p);
 const {html,eventos,tocar}=abrir(t,p);
 assert.deepEqual(p,original);
 assert.deepEqual(eventos,[]);
 assert.deepEqual([...html.matchAll(/data-essencial="(.*?)"/g)].map(m=>m[1]),['r','a','z','x']);
 assert.equal(html.match(/Tema A/g).length,1);
 assert.match(html,/data-essencial="z" class="ba-memoria"/);
 assert.match(html,/Tema B.*&lt;exemplo&gt;/);
 assert.doesNotMatch(html,/Detalhe sem estrela|Outro tema|<exemplo>/);
 p.nodes=structuredClone(p.nodes);
 tocar('z');
 assert.equal(eventos[0],'fechar');
 assert.equal(eventos[1],p.nodes[5]);
});

test('sem pontos essenciais, a dica explica como ampliar a primeira palavra',t=>{
 const p=ficha();
 for(const n of p.nodes)delete n.pulse;
 const {html}=abrir(t,p);
 assert.match(html,/estrela.*ampli/);
 assert.doesNotMatch(html,/data-essencial/);
});

for(const [caso,mudar] of [
 ['mudou de página',p=>{p.id='outra'}],
 ['a estrela saiu',p=>{delete p.nodes[5].pulse}],
 ['a palavra foi removida',p=>{p.nodes.splice(5,1)}]
])test('o painel não leva a uma referência obsoleta quando '+caso,t=>{
 const p=ficha(),{eventos,tocar}=abrir(t,p);
 mudar(p);
 tocar('z');
 assert.deepEqual(eventos,['fechar']);
});

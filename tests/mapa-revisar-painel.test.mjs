import test from 'node:test';
import assert from 'node:assert/strict';
import {page,readBook} from '../dist/mapa-modelo.js';
import {abrirRevisao,avaliarSessao,diferenca} from '../dist/mapa-revisar-painel.js';
import {criarSessao,copiarSessao,receberSessao,aplicarSugestao} from '../dist/mapa-revisao-sessao.js';
import {prepararRevisaoPlano} from '../dist/mapa-plan.js';
import {responder} from '../local/atlas-plan/respuestas.mjs';

const perfil=()=>{
 const rows=new Map();
 return {getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v),removeItem:k=>rows.delete(k)};
};
function exemplo(){
 const p=page('Matemática');
 const livro=readBook({v:1,pages:[p],current:p.id});
 const aba=perfil(),s=criarSessao(livro,aba);
 livro.pages[0].nodes[0].note='Dois mais três são seis.';
 s.registrar(livro);
 return {livro,aba,s};
}

test('A primeira cópia pessoal transfere o recorte da sessão sem anexar sugestões de IA',()=>{
 const {livro,aba,s}=exemplo(),novo=perfil();
 const zip=JSON.parse(JSON.stringify(copiarSessao(livro,aba)));
 assert.ok(zip.revisaoAtlas.length);
 assert.ok(!JSON.stringify(zip.revisaoAtlas).includes('Dois'));
 const local=readBook(receberSessao(zip,novo));
 assert.deepEqual(criarSessao(local,novo).itens(local),s.itens(livro));
});
test('O plano recebe só texto com chaves curtas, sem alterar o mapa até a aprovação',async t=>{
 const {livro,s}=exemplo(),original=structuredClone(livro);
 const anterior=globalThis.fetch;
 t.after(()=>{globalThis.fetch=anterior});
 let chamadas=0;
 globalThis.fetch=async(url,opts)=>{
  const payload=JSON.parse(opts.body);
  if(url==='/plan/estado')return Response.json({active:'estudante',enabled:true,welcome:false});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'teste'}]});
  assert.equal(url,'/plan/responder');assert.equal(payload.revisao,true);
  assert.equal(payload.anterior,'');assert.equal(payload.cuenta,'estudante');
  const {itens}=JSON.parse(payload.contexto);
  assert.equal(itens.length,1);assert.equal(itens[0].id,'1');
  assert.ok(!payload.contexto.includes(livro.current));assert.ok(!payload.contexto.includes('image'));
  let saida=await responder({...payload,token:'simulado',fetchImpl:async(endpoint,options)=>{
   chamadas++;
   const req=JSON.parse(options.body);
   assert.equal(req.store,false);assert.equal(req.stream,true);
   assert.match(req.instructions,/JSON/);
   const text=JSON.stringify({resultados:[{id:'1',estado:'erro',motivo:'A soma é cinco.',trocas:[{de:'seis',para:'cinco'}]}]});
   const resp={type:'response.completed',response:{status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]}};
   return new Response('data: '+JSON.stringify(resp)+'\n\n');
  }});
  return new Response(JSON.stringify({texto:saida})+'\n');
 };
 const {signal}=new AbortController(),consultar=await prepararRevisaoPlano(signal);
 const [a]=await avaliarSessao(s.itens(livro),{signal,consultar});
 assert.equal(chamadas,1);assert.deepEqual(livro,original);assert.equal(a.estado,'erro');
 assert.equal(a.correcao,'Dois mais três são cinco.');
 assert.equal(aplicarSugestao(livro,a.item,a.correcao),true);
 assert.equal(livro.pages[0].nodes[0].note,a.correcao);
 assert.throws(()=>aplicarSugestao(livro,a.item,a.correcao));
});
test('A comparação destaca palavras inteiras e preserva emoji e texto longo',()=>{
 const d=diferenca('🌱 item falso!','🌱 item falho!');
 assert.equal(d.de,'falso');assert.equal(d.para,'falho');assert.equal(d.antes,'🌱 item ');
 assert.equal(d.depois,'!');
 const longo='anotação '.repeat(200);
 assert.equal(diferenca(longo+'um',longo+'dois').curto,true);
});

test('a revisão da ficha volta à prévia e usa a aba conectada somente após o clique',async t=>{
 const {iniciarDirecto,recibirDirecto}=await import('../dist/mapa-chat-direto.js');
 const {livro,s}=exemplo(),antes=structuredClone(livro);
 const window=new EventTarget();
 window.top=window;
 let aberturas=0,conexao,envios=0;
 window.open=()=>{aberturas++;return null};
 const location=window.location={origin:'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site',pathname:'/mapa-mental.html',search:'',assign(){}};
 class Elemento{
  constructor(tag){this.tag=tag;this.filhos=[];this.dataset={}}
  append(...itens){this.filhos.push(...itens)}
  replaceChildren(...itens){this.filhos=itens}
  setAttribute(){}
  toggleAttribute(){}
  querySelector(){return new Elemento('controle')}
  showModal(){this.open=true}
  close(){this.open=false;this.onclose()}
  remove(){}
  busca(texto){
   if(this.textContent===texto)return this;
   for(const filho of this.filhos){
    const el=filho.busca?.(texto);
    if(el)return el;
   }
  }
 }
 const document={createElement:tag=>new Elemento(tag),querySelector:()=>null,querySelectorAll:()=>[],
  getElementById:id=>new Elemento(id),body:new Elemento('body')};
 const globais={document,window,location,history:{replaceState(){}},sessionStorage:perfil(),
  MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globais)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>prev?Object.defineProperty(globalThis,k,prev):delete globalThis[k]);
 }
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  assert.equal(url,'http://127.0.0.1:47831/chat-mapa');
  assert.equal(opts.credentials,'omit');
  assert.doesNotMatch(opts.body,/Dois|Matemática/);
  envios++;
  const texto=JSON.stringify({resultados:[{id:'1',estado:'duvida',motivo:'Conferir a soma.'}]});
  return new Response(JSON.stringify({texto})+'\n');
 });
 const abrir=()=>abrirRevisao({livro:()=>livro,sessao:s,pagina:()=>livro.pages[0],escopoInicial:'ficha',
  configurar:pedido=>{conexao=pedido},alterar:()=>assert.fail('edição sem consentimento')});
 const inicial=abrir();
 assert.ok(inicial.busca('Revisão da ficha'));
 assert.ok(inicial.busca('Confirmar revisão em outra janela do Atlas'));
 inicial.busca('Conectar o ChatGPT nesta aba').onclick();
 assert.deepEqual(conexao,{revisao:'ficha'});
 assert.equal(inicial.open,false);
 await iniciarDirecto();
 const par=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);
 location.hash='#atlas-retorno='+Buffer.from(await crypto.subtle.exportKey('raw',par.publicKey)).toString('hex');
 assert.ok((await recibirDirecto()).listo);
 const volta=abrir();
 assert.ok(volta.busca('Revisão da ficha'));
 assert.equal(envios,0);
 await volta.busca('Revisar com o ChatGPT conectado').onclick();
 assert.equal(envios,1);
 assert.ok(volta.busca('Conferir a soma.'));
 assert.deepEqual(livro,antes);
 assert.equal(aberturas,0);
 volta.close();window.dispatchEvent(new Event('pagehide'));
});

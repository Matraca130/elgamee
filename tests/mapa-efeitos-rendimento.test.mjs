import test from 'node:test';
import assert from 'node:assert/strict';
import {branchLight,installEffects,renderLights,syncPhase} from '../dist/mapa-efeitos.js';
import {movimentoMapa} from '../dist/mapa-movimento.js';

function simular(t){
 const alvos=new Map(),eventos=new Map(),classes=new Set();
 const ouvir=(tipo,callback)=>eventos.set(tipo,callback);
 const style={setProperty(k,v){this[k]=v}};
 const classList={contains:k=>classes.has(k),toggle:(k,sim)=>sim?classes.add(k):classes.delete(k)};
 function elemento(){
  return {style:{setProperty(k,v){this[k]=v}},classList:{contains:()=>false},filhos:new Set(),
   append(el){this.filhos.add(el);el.pai=this},remove(){this.pai.filhos.delete(this)},
   setAttribute(){},querySelector:()=>null,
   animate(){return this.animacao={cancel(){this.cancelada=true}}}
  };
 }
 const cosmos=elemento(),poeira=elemento();
 const board={id:'board',style:elemento().style,classList,dataset:{},querySelector:k=>({'#cosmos':cosmos,'#poeira':poeira})[k]};
 const documento={hidden:false,timeline:{currentTime:700},body:{style,dataset:{}},addEventListener:ouvir,
  getElementById(id){
   if(!alvos.has(id))alvos.set(id,{classList,dataset:{},addEventListener:ouvir,setAttribute(){},querySelectorAll:()=>[]});
   return alvos.get(id);
  },
  createElement:elemento,createElementNS:elemento
 };
 const media={matches:false,addEventListener:ouvir};
 const mocks={document:documento,window:{addEventListener:ouvir},matchMedia:()=>media,
  localStorage:{getItem:()=>null,setItem(){}},
  MutationObserver:class{constructor(fn){this.fn=fn}observe(el){el.observar=this.fn}}};
 for(const [key,value] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const movimento=movimentoMapa(board,elemento(),elemento());
 const pintar=ids=>movimento.organizar('mapa',['raiz',...ids].map((id,i)=>({
  n:{id,parent:i?'raiz':null},x:100*i,y:0,w:80,h:40,el:elemento()
 })),null,new Set());
 pintar([]);
 return {documento,media,board,style,classes,eventos,movimento,pintar,entradas:cosmos.filhos,saidas:poeira.filhos};
}

test('o desenho das luzes só muda se a curva ou a cor mudar',t=>{
 const {documento,style}=simular(t),escritas=[];
 const layer={id:'lights',style,set innerHTML(html){escritas.push(html)}};
 const a=branchLight('M0 0L12 5','#abcdef',0,true);
 renderLights(layer,[a]);
 documento.timeline.currentTime=850;
 for(let i=0;i<40;i++)renderLights(layer,[a,'']);
 assert.deepEqual(escritas,[a]);
 assert.equal(style['--map-phase'],'-700ms');
 renderLights(layer,[branchLight('M0 0L20 5','#abcdef',0,true)]);
 renderLights(layer,[branchLight('M0 0L20 5','#ffffff',0,true)]);
 renderLights(layer,[]);
 assert.equal(escritas.length,4);
 assert.equal(escritas.at(-1),'');
 assert.equal(style['--map-phase'],'-850ms');
});

test('o mapa grande reduz a decoração e o mapa seguinte recupera o efeito completo',t=>{
 const {board,style,classes}=simular(t);
 const layer={id:'nodes',style,closest:()=>board,childElementCount:500,
  getElementsByClassName(){throw Error('dispensa contagem de estrelas em mapas grandes')}};
 syncPhase(layer);
 assert.ok(classes.has('fx-dense'));
 for(const [primaria,limite] of [[true,5],[false,3]]){
  const trilhas=Array.from({length:400},(_,i)=>branchLight('M0 0L12 5','#abcdef',i,primaria));
  assert.equal(trilhas.filter(s=>s&&!s.includes('fx-extra')).length,limite);
 }
 layer.childElementCount=24;
 layer.getElementsByClassName=()=>({length:14});
 syncPhase(layer);
 assert.ok(classes.has('fx-dense'));
 layer.getElementsByClassName=()=>({length:3});
 syncPhase(layer);
 assert.ok(!classes.has('fx-dense'));
});

test('as partículas têm limite por mapa, substituição pelo mesmo ID e limpeza ao terminar ou interromper',t=>{
 const {board,classes,movimento,pintar,entradas,saidas}=simular(t);
 installEffects(board);
 for(const [denso,total,quantidade] of [[false,4,8],[true,2,6]]){
  if(denso)classes.add('fx-dense');
  pintar(['a']);
  const [primeira]=entradas;
  pintar([]);
  assert.equal(primeira.animacao.cancelada,true);
  assert.equal(entradas.size,0);
  const [saida]=saidas;
  pintar(['a']);
  assert.equal(saida.animacao.cancelada,true);
  assert.equal(saidas.size,0);
  assert.equal(entradas.size,1);
  pintar(['a',...Array.from({length:200},(_,i)=>String(i))]);
  assert.equal(entradas.size,total);
  for(const grupo of entradas){
   const foco=[...grupo.filhos].find(el=>el.className==='astro-foco');
   assert.equal([...foco.filhos].filter(el=>el.className==='astro-estrela').length,quantidade);
   grupo.animacao.onfinish();
   assert.equal(grupo.animacao.oncancel,null);
  }
  assert.equal(entradas.size,0);
  pintar([]);
  assert.equal(saidas.size,total);
  const anteriores=[...saidas];
  movimento.pararTudo(); // O pointerdown do quadro interrompe todas as camadas.
  assert.ok(anteriores.every(grupo=>grupo.animacao.cancelada&&!grupo.animacao.onfinish));
  assert.equal(saidas.size,0);
 }
});

test('aba oculta, pausa, movimento reduzido e opção Cosmos cancelam partículas e bloqueiam novos efeitos',t=>{
 const {documento,media,board,classes,eventos,pintar,entradas,saidas}=simular(t);
 documento.hidden=true;
 const preferencias=installEffects(board);
 assert.ok(classes.has('fx-hidden'));
 assert.equal(preferencias.cosmos,true);
 pintar(['a']);
 assert.equal(entradas.size,0);
 const clicar=btn=>eventos.get('click')({target:{closest:()=>btn}});
 const opcoes=[
  sim=>{documento.hidden=sim;eventos.get('visibilitychange')()},
  sim=>{media.matches=sim;eventos.get('change')()},
  sim=>{if(sim===preferencias.motion)clicar(documento.getElementById('fx-play'))},
  sim=>{if(sim===preferencias.cosmos)clicar({dataset:{layer:'cosmos'}})}
 ];
 for(const alterar of opcoes){
  alterar(false);board.observar();
  assert.ok(classes.has('fx-cosmos'));
  pintar(['a','b']);
  assert.equal(entradas.size,1);
  const [grupo]=entradas;
  alterar(true);board.observar();
  assert.equal(grupo.animacao.cancelada,true);
  assert.equal(entradas.size,0);
  if(!preferencias.cosmos)assert.ok(classes.has('fx-active'));
  pintar(['a','c']);
  assert.equal(entradas.size+saidas.size,0);
  alterar(false);board.observar();
  pintar(['a']);
  assert.equal(entradas.size,0);
  assert.equal(saidas.size,1);
  alterar(true);board.observar();
  assert.equal(saidas.size,0);
  alterar(false);board.observar();
 }
});

test('arrastar o tamanho das galáxias só altera o fundo e salva uma vez ao soltar',t=>{
 const {documento,board,eventos}=simular(t);
 const controle=documento.getElementById('fx-tamanho-galaxias');
 const valor=documento.getElementById('fx-tamanho-valor');
 const memoria=new Map();
 let escritas=0;
 localStorage.getItem=k=>memoria.get(k);
 localStorage.setItem=(k,v)=>{escritas++;memoria.set(k,v)};
 const falhar=()=>assert.fail('não deve redesenhar os tópicos nem recriar o cenário');
 const preferencias=installEffects(board,falhar,falhar);
 assert.equal(controle.value,'100');
 assert.equal(board.style['--tamanho-galaxias'],'1');
 for(const tamanho of [80,150,115]){
  controle.valueAsNumber=tamanho;
  eventos.get('input')({target:controle});
  assert.equal(preferencias.tamanhoGalaxias,tamanho);
  assert.equal(valor.value,tamanho+'%');
  assert.equal(board.style['--tamanho-galaxias'],String(tamanho/100));
 }
 assert.equal(escritas,0);
 controle.onchange();
 assert.equal(escritas,1);
 assert.equal(installEffects(board).tamanhoGalaxias,115);
 const [key]=memoria.keys();
 memoria.set(key,JSON.stringify({tamanhoGalaxias:95}));
 eventos.get('storage')({key});
 assert.equal(controle.value,'95');
 assert.equal(board.style['--tamanho-galaxias'],'0.95');
});

test('luminosidade e cenário ficam salvos mesmo em pausa e não reorganizam o mapa',t=>{
 const {documento,media,board,classes,eventos}=simular(t);
 const mem=new Map(),alternativas=['escuro','medio','claro'].map(luz=>({
  dataset:{luz},setAttribute(k,v){this[k]=v}
 }));
 localStorage.getItem=k=>mem.get(k);
 localStorage.setItem=(k,v)=>mem.set(k,v);
 const painel=documento.getElementById('fx-panel');
 const universo={dataset:{layer:'universo'},setAttribute(k,v){this[k]=v}};
 painel.querySelectorAll=s=>s==='[data-luz]'?alternativas:s==='[data-layer]'?[universo]:[];
 const clicar=btn=>eventos.get('click')({target:{closest:()=>btn}});
 media.matches=true;
 const mudancas=[];
 const estado=installEffects(board,()=>assert.fail('não muda medidas nem títulos'),(luz,cenario)=>{
  mudancas.push([luz,cenario,documento.body.dataset.luz]);
 });
 assert.equal(documento.body.dataset.luz,'escuro');
 assert.ok(classes.has('fx-universo'));
 assert.equal(universo.disabled,false);
 assert.ok(!classes.has('fx-active'));
 for(const btn of alternativas){
  clicar(btn);
  assert.equal(estado.luz,btn.dataset.luz);
  assert.equal(documento.body.dataset.luz,btn.dataset.luz);
  assert.deepEqual(alternativas.filter(a=>a['aria-pressed']==='true'),[btn]);
 }
 clicar(universo);
 assert.ok(!classes.has('fx-universo'));
 assert.equal(universo['aria-checked'],'false');
 assert.deepEqual(mudancas,[[true,false,'medio'],[true,false,'claro'],[false,true,'claro']]);
 const reaberto=installEffects(board);
 assert.equal(reaberto.luz,'claro');
 assert.equal(reaberto.universo,false);
 const [chave]=mem.keys();
 mem.set(chave,JSON.stringify({luz:'desconhecida',palette:'pastel'}));
 eventos.get('storage')({key:chave});
 assert.equal(reaberto.luz,'escuro');
 assert.equal(reaberto.palette,'pastel');
 assert.equal(reaberto.universo,true);
 assert.ok(classes.has('fx-universo'));
});

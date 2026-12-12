import test from 'node:test';
import assert from 'node:assert/strict';
import {branchLight,celebrate,installEffects,renderLights,syncPhase} from '../dist/mapa-efeitos.js';

function simular(t){
 const alvos=new Map(),eventos=new Map(),tempos=new Set(),classes=new Set();
 const ouvir=(tipo,callback)=>eventos.set(tipo,callback);
 const style={setProperty(k,v){this[k]=v}};
 const classList={contains:k=>classes.has(k),toggle:(k,sim)=>sim?classes.add(k):classes.delete(k)};
 const board={id:'board',classList,dataset:{}};
 const documento={hidden:false,timeline:{currentTime:700},body:{style},addEventListener:ouvir,
  getElementById(id){
   if(!alvos.has(id))alvos.set(id,{classList,addEventListener:ouvir,setAttribute(){},querySelectorAll:()=>[]});
   return alvos.get(id);
  },
  createElement:()=>({style:{setProperty(){}},filhos:[],append(el){this.filhos.push(el)},setAttribute(){},
   remove(){this.pai?.delete(this)}})
 };
 const media={matches:false,addEventListener:ouvir};
 const mocks={document:documento,window:{addEventListener:ouvir},matchMedia:()=>media,
  localStorage:{getItem:()=>null,setItem(){}},
  setTimeout:fn=>{tempos.add(fn);return fn},clearTimeout:fn=>tempos.delete(fn)};
 for(const [key,value] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const ativas=new Set();
 const ponto=()=>({isConnected:true,closest:()=>classes.has('fx-active')?board:null,
  append(el){ativas.add(el);el.pai=ativas}});
 return {documento,media,board,style,classes,eventos,ativas,tempos,ponto};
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

test('as partículas são limitadas por mapa, substituídas no mesmo ponto e descartadas ao final',t=>{
 const {classes,ponto,ativas,tempos}=simular(t);
 classes.add('fx-active');
 for(const [denso,total,quantidade] of [[false,4,8],[true,2,6]]){
  if(denso)classes.add('fx-dense');
  const n=ponto();
  celebrate(n);
  const anterior=[...ativas][0];
  celebrate(n);
  assert.ok(!ativas.has(anterior));
  assert.equal(tempos.size,1);
  n.isConnected=false;
  for(let i=0;i<200;i++)celebrate(ponto());
  assert.equal(ativas.size,total);
  assert.equal(tempos.size,total);
  for(const b of ativas)assert.equal(b.filhos.length,quantidade);
  for(const fim of tempos)fim();
  assert.equal(ativas.size,0);
  assert.equal(tempos.size,0);
 }
});

test('aba oculta, pausa e movimento reduzido cancelam partículas e não iniciam novas',t=>{
 const {documento,media,board,classes,eventos,tempos,ativas,ponto}=simular(t);
 documento.hidden=true;
 installEffects(board);
 assert.ok(classes.has('fx-hidden'));
 celebrate(ponto());
 assert.equal(ativas.size,0);
 for(const alterar of [
  sim=>{documento.hidden=sim;eventos.get('visibilitychange')()},
  sim=>{media.matches=sim;eventos.get('change')()},
  sim=>{
   if(sim===classes.has('fx-active')){
    const btn=documento.getElementById('fx-play');
    btn.dataset={};
    eventos.get('click')({target:{closest:()=>btn}});
   }
  }
 ]){
  alterar(false);
  celebrate(ponto());
  assert.equal(ativas.size,1);
  alterar(true);
  celebrate(ponto());
  assert.equal(ativas.size,0);
  assert.equal(tempos.size,0);
  alterar(false);
 }
});

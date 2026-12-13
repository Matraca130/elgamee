import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prepararMapaDaPausa} from '../dist/pausa-mapa.js';

function simular(){
 const doc={location:{origin:'https://atlas.test'},defaultView:new EventTarget()};
 let edicao=false,modal=false,atalhos=0,quadros=0;
 class Elemento extends EventTarget{
  focus(){doc.activeElement=this}
  click(){this.dispatchEvent(new Event('click'))}
  remove(){this.removido=true}
  removeAttribute(chave){delete this[chave]}
 }
 const botao=new Elemento(),dialogo=new Elemento(),retorno=new Elemento(),conta=new Elemento(),aviso=new Elemento();
 const ids={'pausa-estudar':botao,'pausa-mapa':dialogo,'pausa-retorno':retorno,'pausa-conta':conta,'pausa-aviso':aviso};
 doc.getElementById=id=>ids[id];
 doc.createElement=tag=>{
  assert.equal(tag,'iframe');quadros++;
  const quadro=new Elemento(),mapa=quadro.contentDocument=new Elemento();
  mapa.querySelector=q=>q==='dialog[open]'?modal:edicao;
  mapa.closest=()=>mapa;
  mapa.matches=q=>q==='.brand';
  return quadro;
 };
 dialogo.append=quadro=>{dialogo.quadro=quadro;quadro.dispatchEvent(new Event('load'))};
 dialogo.showModal=()=>{dialogo.open=true;retorno.focus()};
 dialogo.close=()=>{dialogo.open=false;dialogo.dispatchEvent(new Event('close'))};
 prepararMapaDaPausa(doc);
 doc.defaultView.addEventListener('keydown',()=>atalhos++);
 const tecla=key=>doc.defaultView.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key}));
 return {botao,dialogo,retorno,conta,aviso,doc,tecla,quantidade:()=>quadros,atalhos:()=>atalhos,
  editar:valor=>edicao=valor,abrirPainel:valor=>modal=valor};
}

test('o mapa da pausa só é carregado ao pedir e a marca volta à mesma partida',async()=>{
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/<button[^>]*id="pausa-estudar"[^>]*aria-controls="pausa-mapa"[^>]*>Mapa mental<\/button>/);
 assert.ok(html.indexOf('./pausa-mapa.js')>0&&html.indexOf('./pausa-mapa.js')<html.indexOf('./tela-cheia.js'));
 const s=simular();
 assert.equal(s.quantidade(),0);
 s.botao.click();s.botao.click();
 const quadro=s.dialogo.quadro;
 assert.equal(quadro.src,'./mapa-mental.html');
 assert.equal(s.quantidade(),1);
 assert.equal(s.doc.activeElement,s.retorno);
 assert.equal(quadro.contentDocument.dispatchEvent(new Event('click',{cancelable:true})),false);
 assert.equal(s.dialogo.open,false);
 assert.equal(quadro.removido,true);
 assert.equal(s.doc.activeElement,s.botao);
});

test('P e Escape não retomam a partida sob o mapa e o fechamento respeita uma edição',()=>{
 const s=simular();
 s.botao.click();
 assert.equal(s.tecla('p'),false);
 assert.equal(s.dialogo.open,true);
 s.abrirPainel(true);s.retorno.click();
 assert.equal(s.dialogo.open,true);
 assert.match(s.aviso.textContent,/Feche primeiro/);
 s.abrirPainel(false);s.editar(true);
 s.retorno.click();
 assert.equal(s.dialogo.open,true);
 assert.match(s.aviso.textContent,/Conclua/);
 s.editar(false);
 assert.equal(s.dialogo.dispatchEvent(new Event('cancel',{cancelable:true})),false);
 assert.equal(s.dialogo.open,true);
 s.retorno.focus();
 assert.equal(s.tecla('Escape'),false);
 assert.equal(s.dialogo.open,false);
 assert.equal(s.atalhos(),0);
 s.tecla('p');
 assert.equal(s.atalhos(),1);
});

test('o login opcional não substitui a arena nem abre uma aba automaticamente',()=>{
 const s=simular();
 s.botao.click();
 const link=s.dialogo.quadro.contentDocument;
 Object.assign(link,{target:'_top',origin:s.doc.location.origin,pathname:'/signin-with-chatgpt',
  href:s.doc.location.origin+'/signin-with-chatgpt?return_to=%2Fmapa-mental.html',matches:()=>false});
 assert.equal(link.dispatchEvent(new Event('click',{cancelable:true})),false);
 assert.equal(s.conta.href,link.href);
 assert.equal(s.dialogo.open,true);
 s.retorno.click();
 assert.equal(s.conta.hidden,true);
 assert.equal(s.conta.href,undefined);
});

test('o acesso à sincronização do site pelo Pages preserva o mapa local',()=>{
 const s=simular();
 s.botao.click();
 const link=s.dialogo.quadro.contentDocument;
 const destino='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
 Object.assign(link,{target:'',origin:destino,href:destino+'/mapa-mental.html',matches:()=>false});
 assert.equal(link.dispatchEvent(new Event('click',{cancelable:true})),false);
 assert.equal(s.conta.href,link.href);
 assert.match(s.conta.textContent,/outra aba/);
 assert.equal(s.dialogo.open,true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {ajustarBarra,posicaoRelativa} from '../dist/mapa-tela-mover.js';

const area={left:0,top:68,width:1320,height:768};
const zoom={left:1120,top:758,width:180,height:50};

test('a posição acompanha a área útil no tablet e na volta ao computador',()=>{
 const p=posicaoRelativa(area,zoom,1.1);
 const tablet={left:16,top:60,width:640,height:440};
 const r=ajustarBarra(tablet,zoom,p);
 assert.ok(r.left>tablet.width/2&&r.left+r.width<=tablet.left+tablet.width);
 assert.ok(r.top>tablet.height/2&&r.top+r.height<=tablet.top+tablet.height);
 assert.deepEqual(ajustarBarra(area,r,p),zoom);
 assert.equal(p.scale,1.1);
});

test('o tamanho e as coordenadas têm limites mesmo com a Memória maximizada',()=>{
 const canto=posicaoRelativa(area,{...zoom,left:2000,top:-600},4);
 assert.deepEqual(canto,{x:1,y:0,scale:1.3});
 assert.deepEqual(ajustarBarra(area,zoom,canto),{...zoom,left:1140,top:68});
 const minimo={left:10,top:77,width:80,height:0};
 assert.deepEqual(posicaoRelativa(minimo,zoom,.1),{x:.5,y:.5,scale:.8});
 assert.deepEqual(ajustarBarra(minimo,zoom,canto),{...zoom,left:10,top:77});
 assert.deepEqual(ajustarBarra(area,zoom,{scale:1}),zoom);
});

test('barras salvas na mesma posição se separam sem alterar as preferências',()=>{
 const lugar=Object.freeze({x:1,y:1,scale:1});
 const r=ajustarBarra(area,zoom,lugar);
 const vizinha=ajustarBarra(area,zoom,lugar,[r]);
 assert.equal(vizinha.left,r.left);
 assert.ok(vizinha.top+vizinha.height<r.top);
 assert.deepEqual(ajustarBarra(area,zoom,lugar),r);
});

test('as alças e barras respeitam o botão de saída e as demais barras',()=>{
 const tela={left:0,top:0,width:390,height:600};
 const sair={left:264,top:0,width:126,height:48};
 const abas={left:0,top:56,width:390,height:48};
 const r=ajustarBarra(tela,zoom,{x:1,y:0},[sair,abas]);
 assert.ok(r.top+r.height<=abas.top&&r.left+r.width<sair.left||r.top>=abas.top+abas.height);
 const pequena={left:0,top:0,width:200,height:98};
 const topo=ajustarBarra(pequena,zoom,{x:0,y:0},[{...zoom,left:0,top:48}]);
 assert.equal(topo.top,0);
 assert.ok(topo.left>=0&&topo.left+topo.width<=pequena.width);
});

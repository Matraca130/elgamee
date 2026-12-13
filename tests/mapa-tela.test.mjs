import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {normalizar,atual,grupos,nomes,listar,mostrar,fixar,reordenar,barra} from '../dist/mapa-tela-modelo.js';
const inicial=()=>normalizar(null);
const ferramentas=grupos[0][3];
test('cada comando existe no mapa, sem duplicatas na interface de escolha',async()=>{
 const html=await readFile(new URL('../dist/mapa-mental.html',import.meta.url),'utf8');
 const vistos=new Set();
 for(const [,,,itens] of grupos)for(const [id,,seletor] of itens){
  assert.ok(!vistos.has(id));vistos.add(id);
  const alvo=seletor?.startsWith('#')?'id="'+seletor.slice(1)+'"':seletor||'data-do="'+id+'"';
  assert.ok(html.includes(alvo.replace(/^\./,'')),id);
 }
 assert.equal(atual({...inicial(),ativo:'foco'}).ocultos.length,vistos.size);
});
test('preserva a barra compacta e deixa os perfis independentes',()=>{
 const e=inicial(),p=atual(e);
 assert.deepEqual(ferramentas.map(([k])=>k).filter(k=>!p.ocultos.includes(k)),['select','multi','add','claves','tramo']);
 for(const id of ['mini','list','new','effects','full','keywords','rapida','revisar-sessao'])assert.ok(p.ocultos.includes(id));
 for(const id of ['backup','clock','memory','menu','atalhos','tabs','search','focus','undo'])assert.ok(!p.ocultos.includes(id));
 mostrar(p,['add'],false);e.perfis.padrao=p;
 e.ativo='criacao';assert.ok(!atual(e).ocultos.includes('add'));
 e.ativo='estudo';assert.ok(!atual(e).ocultos.includes('memory'));
 e.ativo='revisao';assert.ok(!atual(e).ocultos.includes('revisar-sessao'));
 e.ativo='padrao';assert.ok(atual(normalizar(e)).ocultos.includes('add'));
 delete e.perfis.padrao;assert.deepEqual(atual(e),atual(inicial()));
 assert.equal(barra('view'),'pages');
});
test('fixar mostra o controle, prioriza-o e ocultar desfaz a fixação',()=>{
 const p=atual(inicial());
 mostrar(p,['add'],false);fixar(p,'add');
 assert.deepEqual(p.fixos,['add']);assert.ok(!p.ocultos.includes('add'));
 assert.equal(listar(p,ferramentas)[0][0],'add');
 mostrar(p,['add'],false);assert.deepEqual(p.fixos,[]);
 assert.equal(listar(p,ferramentas)[0][0],'select');
});
test('reordenar uma barra não embaralha as outras, inclusive após gravar e ler',()=>{
 const p=atual(inicial());
 reordenar(p,ferramentas,'add','multi');
 reordenar(p,grupos[1][3],'memory','brand');
 const salvo=atual(normalizar(JSON.parse(JSON.stringify({...inicial(),perfis:{padrao:p}}))));
 assert.equal(listar(salvo,ferramentas)[1][0],'add');
 assert.equal(listar(salvo,grupos[1][3])[0][0],'memory');
 assert.deepEqual(listar(salvo,grupos[2][3]),grupos[2][3]);
});
test('perfis inválidos não apagam controles, posições fora dos limites são contidas',()=>{
 const perfis={'p-teste':{nome:'Oral',posicoes:{tools:{x:-4,y:10,scale:7},header:{scale:0}},ocultos:['add','add','inexistente'],fixos:['add']}};
 const e=normalizar({v:1,ativo:'p-teste',perfis});
 assert.deepEqual(atual(e).posicoes,{tools:{x:0,y:1,scale:1.3},header:{scale:.8}});
 assert.equal(atual(e).nome,'Oral');assert.deepEqual(atual(e).ocultos,[]);
 assert.deepEqual(normalizar(e),e);
 for(const ativo of ['constructor','__proto__','xyz',4,{}])assert.equal(normalizar({v:1,ativo,perfis}).ativo,'padrao');
 for(const k of Object.keys(nomes))assert.ok(atual(normalizar({v:1,ativo:k,perfis})).nome);
});
test('o Foco recupera o perfil anterior, inclusive depois de reabrir o mapa',()=>{
 const estado=normalizar({v:1,ativo:'foco',anterior:'p-noite',perfis:{'p-noite':{nome:'Noite',painel:{largura:.4,altura:.6}}}});
 assert.equal(estado.anterior,'p-noite');
 assert.deepEqual(estado.perfis['p-noite'].painel,{largura:.4,altura:.6});
 assert.deepEqual(normalizar(JSON.parse(JSON.stringify(estado))),estado);
 assert.deepEqual(normalizar({v:1,ativo:'foco',anterior:'p-ausente',perfis:{}}),{v:1,ativo:'foco',perfis:{}});
});

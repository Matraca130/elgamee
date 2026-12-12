import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {iniciarComAtualizacao,validarAssinatura} from '../atalho.mjs';
import {atualizarMapa} from '../atualizar.mjs';

const origem='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/atlas/';
const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const sha=s=>createHash('sha256').update(s).digest('hex');
const b64=s=>Buffer.from(s).toString('base64');
const criarAssinatura=versao=>({versao,assinatura:sign('sha256',Buffer.from(JSON.stringify(versao)),
 {key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64')});

function edicao(numero,{invalida=false,extra={},formato=1}={}){
 const js=invalida?'export function iniciarAtlas(){throw Error("falhou")}':
  'export function iniciarAtlas({iniciador,dir,carpeta}){return {iniciador,dir,carpeta,numero:'+numero+'}}';
 const dados=JSON.stringify({'atlas.mjs':b64(js),'atualizar.mjs':b64('export {}'),
  'respuestas.mjs':b64('export {}'),'sesion.mjs':b64('export {}'),'vinculo.mjs':b64('export {}'),...extra});
 const web=JSON.stringify({'mapa-mental.html':b64('<meta name="atlas-plan-local"><meta name="atlas-progresso-local"><script src="./mapa-mental.js"></script><link href="./mapa-mental.css">'),
   'mapa-mental.js':b64('export const n='+numero),'mapa-mental.css':b64('body{}')});
 const versao={formato,publicado:numero,sha256:sha(web),tamanho:Buffer.byteLength(web),cliente:sha(dados)};
 return {aviso:criarAssinatura(versao),dados,web};
}
async function simular(t){
 const dir=await mkdtemp(join(tmpdir(),'Atlas do estudante '));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const carpeta=join(dir,'privado'),pasta=join(carpeta,'iniciador-v1');
 await writeFile(join(dir,'versao.json'),JSON.stringify(edicao(1).aviso.versao));
 await writeFile(join(dir,'mis-mapas.json'),'meu livro');
 const rede={atual:edicao(1),pedidos:[]};
 const fetchImpl=async(url,op)=>{
  rede.pedidos.push({url,op});
  if(rede.atraso)await rede.atraso;
  if(!rede.atual)throw TypeError('offline');
  if(url===origem+'iniciador.json')return Response.json(rede.atual.aviso);
  const s=url===origem+'cliente.json'?rede.atual.dados:url===origem+'mapa.json'?rede.atual.web:null;
  if(!s)throw Error('URL inesperada');
  return new Response(s,{headers:{'content-type':'application/json'}});
 };
 const iniciar=({iniciador})=>({numero:1,iniciador,dir,carpeta});
 const abrir=op=>iniciarComAtualizacao({dir,carpeta,fetchImpl,chave:publicKey,iniciar,...op});
 return {abrir,dir,carpeta,pasta,rede,fetchImpl};
}

test('o mesmo atalho inicia a atualização verificada, conserva a origem e reabre sem rede',async t=>{
 const {dir,carpeta,rede,abrir}=await simular(t);
 const primeiro=await abrir();
 assert.equal(primeiro.numero,1);
 assert.equal(rede.pedidos.length,1);
 await writeFile(join(carpeta,'sesion.json'),'a conta');
 rede.atual=edicao(2);
 await Promise.all([primeiro.iniciador.consultar(),primeiro.iniciador.consultar()]);
 assert.equal(primeiro.iniciador.estado(),'pronto');
 assert.equal(primeiro.numero,1);
 assert.equal(rede.pedidos.length,3);
 for(const {op,url} of rede.pedidos){
  assert.ok(url.startsWith(origem));
  assert.equal(op.redirect,'error');assert.equal(op.credentials,'omit');assert.equal(op.method,'GET');
  assert.ok(!op.headers&&!op.body);
 }
 rede.atual=null;
 const seguinte=await abrir();
 assert.equal(seguinte.numero,2);
 assert.equal(seguinte.iniciador.estado(),'offline');
 assert.equal(seguinte.dir,dir);assert.equal(seguinte.carpeta,carpeta);
 assert.equal(await readFile(join(carpeta,'sesion.json'),'utf8'),'a conta');
 assert.equal(await readFile(join(dir,'mis-mapas.json'),'utf8'),'meu livro');
});

test('só aceita assinatura confiável, conteúdo integral e os cinco módulos previstos',async t=>{
 const {rede,abrir,pasta}=await simular(t);
 const alterada=edicao(3);
 alterada.aviso.versao.publicado=4;
 const cortada=edicao(5);cortada.dados=cortada.dados.slice(0,-2);
 const inesperada=edicao(6,{extra:{'outra.mjs':b64('export {}')}});
 assert.throws(()=>validarAssinatura(edicao(1).aviso));
 for(const erro of [alterada,cortada,inesperada]){
  rede.atual=erro;
  const r=await abrir();
  assert.equal(r.numero,1);
  assert.equal(r.iniciador.estado(),'erro');
  assert.deepEqual(await readdir(pasta),[]);
 }
 rede.atual=edicao(7,{formato:2});
 assert.equal((await abrir()).iniciador.estado(),'incompativel');
});

test('uma inicialização defeituosa volta à versão anterior e a seguinte pode substituir a rejeitada',async t=>{
 const {rede,abrir}=await simular(t);
 rede.atual=edicao(2);
 assert.equal((await abrir()).numero,2);
 rede.atual=edicao(3,{invalida:true});
 const r=await abrir();
 assert.equal(r.numero,2);
 assert.equal(r.iniciador.estado(),'recuperado');
 rede.atual=null;assert.equal((await abrir()).numero,2);
 rede.atual=edicao(4);assert.equal((await abrir()).numero,4);
 rede.atual=edicao(2);assert.equal((await abrir()).numero,4);
});

test('um arquivo modificado após a instalação não é carregado no próximo início',async t=>{
 const {rede,abrir,pasta}=await simular(t);
 rede.atual=edicao(2);await abrir();
 const [nome]=await readdir(pasta);
 await writeFile(join(pasta,nome,'sesion.mjs'),'alterado');
 rede.atual=null;
 const r=await abrir();
 assert.equal(r.numero,1);
 assert.equal(r.iniciador.estado(),'recuperado');
});

test('usa o mesmo manifesto assinado para o iniciador e o mapa e valida o cache sem conexão',async t=>{
 const {rede,dir,carpeta,abrir,fetchImpl}=await simular(t);
 rede.atual=edicao(2);
 const mapa=async()=>{
  const {iniciador}=await abrir();
  const app=await atualizarMapa({dir,carpeta,iniciador,fetchImpl});
  t.after(app.fechar);
  return app;
 };
 const a=await mapa();
 assert.equal(a.estado().iniciador,'atual');
 assert.equal(a.estado().atual,2);
 assert.deepEqual(rede.pedidos.map(p=>p.url.slice(origem.length)),['iniciador.json','cliente.json','mapa.json']);
 rede.atual=edicao(3);
 const b=await a.verificar();
 assert.equal(b.iniciador,'pronto');assert.equal(b.estado,'pronta');
 assert.equal(a.estado().atual,2);
 rede.atual=null;assert.equal((await mapa()).estado().atual,3);
 const cache=join(carpeta,'mapa-publicado-v1.cache'),dados=await readFile(cache,'utf8');
 await writeFile(cache,dados.replace('"publicado":3','"publicado":5'));
 assert.equal((await mapa()).estado().atual,1);
});

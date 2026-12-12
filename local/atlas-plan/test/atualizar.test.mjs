import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {atualizarMapa} from '../atualizar.mjs';
import {abrirAtlas} from '../atlas.mjs';

const origem='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/atlas/';
const b64=s=>Buffer.from(s).toString('base64');
const web={
 'mapa-mental.html':b64('<meta name="atlas-plan-local"><meta name="atlas-progresso-local"><script src="./mapa-mental.js?v=5"></script><link href="./mapa-mental.css">'),
 'mapa-mental.css':b64('body{}'),
 'mapa-sync.js':b64('export const numero=5;')
};
function versao(publicado,extras={}){
 const dados=JSON.stringify({...web,'mapa-mental.js':b64("import {numero} from './mapa-sync.js'; // "+publicado),...extras});
 const m={formato:1,publicado,tamanho:Buffer.byteLength(dados),sha256:createHash('sha256').update(dados).digest('hex'),cliente:'d'.repeat(64)};
 return {dados,m};
}
async function ensaio(t){
 const dir=await mkdtemp(join(tmpdir(),'atlas versao '));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const local=versao(10);
 await writeFile(join(dir,'versao.json'),JSON.stringify(local.m));
 await writeFile(join(dir,'mis-mapas.json'),'{"pages":["anotação privada"]}');
 const rede={chamadas:[],versao:local};
 const fetchImpl=async(url,opts)=>{
  rede.chamadas.push({url,opts});
  if(rede.espera)await rede.espera;
  if(!rede.versao)throw new TypeError('offline');
  if(url===origem+'versao.json')return Response.json(rede.versao.m);
  if(url===origem+'mapa.json')return new Response(rede.versao.dados,{headers:{'content-type':'application/json'}});
  throw Error('URL');
 };
 const abrir=async(opcoes={})=>{
  const cliente=await atualizarMapa({dir,carpeta:dir,fetchImpl,...opcoes});
  t.after(cliente.fechar);
  return cliente;
 };
 return {dir,rede,abrir,local};
}

test('busca só o manifesto quando não há mudança e não envia anotações nem credenciais',async t=>{
 const {abrir,rede}=await ensaio(t);
 const app=await abrir();
 assert.equal(app.estado().estado,'atual');
 assert.equal(app.recursos,null);
 assert.equal(rede.chamadas.length,1);
 const [{url,opts}]=rede.chamadas;
 assert.equal(url,origem+'versao.json');
 assert.equal(opts.redirect,'error');
 assert.equal(opts.credentials,'omit');
 assert.equal(opts.method,'GET');
 assert.ok(!opts.body&&!opts.headers);
});

test('atualização durante o estudo não muda a tela, usa uma consulta e sobrevive à reabertura offline',async t=>{
 const {dir,abrir,rede}=await ensaio(t);
 const app=await abrir();
 rede.versao=versao(20);
 await Promise.all([app.verificar(),app.verificar()]);
 assert.deepEqual(app.estado(),{estado:'pronta',atual:10,disponivel:20,novoCliente:false,
  edicao:versao(10).m.sha256.slice(0,12),preparada:rede.versao.m.sha256.slice(0,12)});
 assert.equal(app.recursos,null);
 assert.equal(rede.chamadas.length,3);
 rede.versao=null;
 const seguinte=await abrir();
 assert.equal(seguinte.estado().estado,'offline');
 assert.equal(seguinte.estado().atual,20);
 assert.match(seguinte.recursos.get('mapa-mental.js').toString(),/20$/);
 assert.equal(await readFile(join(dir,'mis-mapas.json'),'utf8'),'{"pages":["anotação privada"]}');
 assert.equal(JSON.parse(await readFile(join(dir,'versao.json'))).publicado,10);
 assert.deepEqual((await readdir(dir)).sort(),['mapa-publicado-v1.cache','mis-mapas.json','versao.json']);
});

test('uma edição antiga, incompatível ou corrompida não substitui a última edição válida',async t=>{
 const {dir,abrir,rede}=await ensaio(t);
 rede.versao=versao(30);
 const app=await abrir();
 assert.equal(app.estado().atual,30);
 rede.versao=versao(22);
 await app.verificar();
 assert.equal(rede.chamadas.length,3);
 rede.versao=versao(34);rede.versao.m.formato=2;
 assert.equal((await app.verificar()).estado,'incompativel');
 const corrompido=versao(31);corrompido.dados=corrompido.dados.replace('mapa','mopa');
 const grande=versao(32);grande.m.tamanho=9999999999;
 for(const invalida of [corrompido,grande,versao(33,{'atlas.mjs':b64('x')}),versao(35,{'../mis-mapas.json':b64('x')}),
       versao(36,{'mapa-sync.js':undefined}),versao(37,{'mapa-mental.js':'###'}),versao(38,{'mapa-mental.html':b64('sem o mapa')})]){
  rede.versao=invalida;
  assert.equal((await app.verificar()).estado,'erro');
 }
 rede.versao=null;
 assert.equal((await abrir()).estado().atual,30);
 await writeFile(join(dir,'mapa-publicado-v1.cache'),'incompleto');
 assert.equal((await abrir()).estado().atual,10);
});

test('uma conexão lenta não segura o início e o horário periódico identifica a mudança do iniciador',async t=>{
 const {abrir,rede}=await ensaio(t);
 let concluir;
 rede.espera=new Promise(resolve=>{concluir=resolve});
 const guarda=setTimeout(concluir,3000);
 t.after(()=>clearTimeout(guarda));
 const app=await abrir({espera:5,intervalo:20});
 assert.equal(app.estado().estado,'verificando');
 concluir();await app.verificar();
 rede.versao=versao(40);
 rede.versao.m.cliente='a'.repeat(64);
 for(let i=0;i<80&&app.estado().estado!=='pronta';i++)await esperar(10);
 assert.deepEqual(app.estado(),{estado:'pronta',atual:10,disponivel:40,novoCliente:true,
  edicao:versao(10).m.sha256.slice(0,12),preparada:rede.versao.m.sha256.slice(0,12)});
 app.fechar();
});

test('um download confirmado que leva mais tempo pode entrar na primeira abertura',async t=>{
 const {abrir,rede}=await ensaio(t);
 rede.versao=versao(70);
 const app=await abrir({espera:5,esperaPacote:1000,fetchImpl:async url=>{
  if(url.endsWith('/versao.json'))return Response.json(rede.versao.m);
  await esperar(45);
  return new Response(rede.versao.dados,{headers:{'content-type':'application/json'}});
 }});
 assert.equal(app.estado().edicao,rede.versao.m.sha256.slice(0,12));
 assert.equal(app.estado().preparada,null);
 assert.match(app.recursos.get('mapa-mental.js').toString(),/70$/);
});

test('o limite do download não bloqueia a abertura nem troca a edição durante a sessão',async t=>{
 const {abrir,rede}=await ensaio(t);
 rede.versao=versao(80);
 let concluir;
 const pendente=new Promise(resolve=>{concluir=resolve});
 const guarda=setTimeout(concluir,2000);
 t.after(()=>clearTimeout(guarda));
 const app=await abrir({espera:5,esperaPacote:5,fetchImpl:async url=>{
  if(url.endsWith('/versao.json'))return Response.json(rede.versao.m);
  await pendente;
  return new Response(rede.versao.dados,{headers:{'content-type':'application/json'}});
 }});
 assert.equal(app.estado().estado,'verificando');
 concluir();await app.verificar();
 assert.equal(app.estado().atual,10);
 assert.equal(app.estado().disponivel,80);
 assert.equal(app.recursos,null);
 rede.versao=null;
 assert.equal((await abrir()).estado().atual,80);
});

test('o servidor local usa a edição inteira e protege a verificação com a sessão e a origem do navegador',async t=>{
 const {dir,abrir,rede}=await ensaio(t);
 rede.versao=versao(50);
 const {server,entrada,origin}=await abrirAtlas({dir,carpeta:dir,atualizador:()=>abrir(),port:0});
 t.after(()=>{server.closeAllConnections();server.close()});
 const login=await fetch(entrada,{redirect:'manual'});
 const cookie=login.headers.get('set-cookie').split(';')[0];
 const local=path=>fetch(origin+'/'+path,{headers:{cookie}});
 const consultar=(acao,extras={})=>fetch(origin+'/atualizacao/'+acao,{method:'POST',
  headers:{origin,cookie,'content-type':'application/json','X-Atlas':'mapa',...extras},body:'{}'});
 const js=await (await local('mapa-mental.js')).text();
 assert.match(js,/50$/);
 for(const nome of ['versao.json','atualizar.mjs','mapa-publicado-v1.cache','mis-mapas.json']){
  assert.equal((await local(nome)).status,404);
 }
 assert.equal((await consultar('verificar',{cookie:''})).status,403);
 assert.equal((await consultar('verificar',{origin:'https://outra.example'})).status,403);
 assert.equal((await consultar('verificar',{'X-Atlas':''})).status,403);
 assert.equal((await (await consultar('estado')).json()).atual,50);
 rede.versao=versao(60);
 assert.equal((await (await consultar('verificar')).json()).disponivel,60);
 assert.equal(await (await local('mapa-mental.js')).text(),js);
});

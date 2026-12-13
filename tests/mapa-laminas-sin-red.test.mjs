import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {gerarPublicacao} from '../scripts/publicacao-atlas.mjs';

const {assets}=await gerarPublicacao(new URL('../dist/',import.meta.url).pathname);
const codigo=r=>Buffer.from(assets['/'+r.split('?')[0]].base64,'base64').toString();
const base='https://ejemplo.test/juego/';
const pagina='mapa-mental.html';

function entorno({alterar='',pages=false}={}){
 const almacen=new Map(),eventos={},leidos=[];
 let conectado=true;
 const cache={put:async(k,r)=>almacen.set(k,r),match:async k=>almacen.get(k)?.clone()};
 const caches={open:async()=>cache,keys:async()=>[],delete:async()=>{}};
 const self={location:new URL(base+'mapa-sin-red.js'),clients:{claim:async()=>{}},addEventListener:(k,fn)=>eventos[k]=fn};
 const fetch=async (u,opts)=>{
  if(!opts){
   if(!conectado)throw new TypeError('sin red');
   return new Response('en línea',{status:404});
  }
  assert.equal(opts.cache,'force-cache');
  assert.equal(opts.referrerPolicy,'no-referrer');
  assert.equal(opts.redirect,'error');
  assert.equal(opts.mode,'same-origin');
  assert.equal(opts.credentials,'omit');
  assert.ok(u.startsWith(base));
  const nombre=u.slice(base.length);leidos.push(nombre);
  let contenido=codigo(nombre);
  if(nombre===alterar)contenido+='otra edición';
  if(pages&&nombre===pagina)contenido=contenido.replace('</head>','<meta name="atlas-progresso-local">\n</head>');
  return {url:u,type:'basic',status:200,headers:new Headers({'Content-Type':assets['/'+nombre.split('?')[0]].type,'X-Usuario':'privado'}),
   arrayBuffer:()=>new TextEncoder().encode(contenido).buffer};
 };
 runInNewContext(codigo('mapa-sin-red.js'),{self,fetch,caches,URL,crypto,Headers,Response,TextEncoder,TextDecoder});
 const ciclo=k=>new Promise((resolve,reject)=>eventos[k]({waitUntil:p=>p.then(resolve,reject)}));
 function pedir(url,opciones={},clientId='offline'){
  let respuesta;
  eventos.fetch({clientId,resultingClientId:clientId,request:{url,method:'GET',mode:'navigate',destination:'document',headers:new Headers(),...opciones},
    respondWith:r=>respuesta=r});
  return respuesta;
 }
 return {ciclo,pedir,almacen,leidos,cortar:()=>{conectado=false}};
}

test('el respaldo de la web solo usa el documento y los scripts y estilos estáticos solicitados',async()=>{
 const e=entorno();
 await e.ciclo('install');await e.ciclo('activate');
 assert.ok(e.leidos.includes('mapa-laminas.js'));
 assert.ok(!e.leidos.includes('mapa-casos-intestinales.js'));
 assert.ok(e.leidos.every(x=>/^(?:mapa-mental\.html|(?:mapa-[a-z0-9-]+\.(?:css|js)|personajes-estudio\.js)(?:\?v=[a-z0-9.-]+)?)$/.test(x)));
 assert.equal(e.leidos.at(-1),pagina);
 assert.equal((await e.pedir(base+pagina,{},'online')).status,404);
 e.cortar();
 const html=await e.pedir(base+pagina);
 assert.equal(html.headers.get('X-Usuario'),null);
 assert.equal(await html.text(),codigo(pagina));
 const js={mode:'cors',destination:'script'};
 assert.equal(await (await e.pedir(base+'mapa-laminas.js',js)).text(),codigo('mapa-laminas.js'));
 assert.equal(e.pedir(base+'mapa-laminas.js',js,'online'),undefined);
 for(const path of ['api/mapas','api/progresso','mapa-vincular.html','mapa-mental.html?laminas=1','mapa-mental.html?token=abc','guia.pdf','index.html','mapa-laminas.js?texto=a']){
  assert.equal(e.pedir(base+path),undefined);
 }
 assert.equal(e.pedir('https://otro.test/'+pagina),undefined);
 assert.equal(e.pedir(base+pagina,{method:'POST'}),undefined);
 assert.equal(e.pedir(base+pagina,{headers:new Headers({Authorization:'Bearer privado'})}),undefined);
});
test('la instalación exige un conjunto íntegro y reconoce el metadato de Pages',async()=>{
 const roto=entorno({alterar:'mapa-laminas.js'});
 await assert.rejects(roto.ciclo('install'),/Otra edición/);
 assert.ok(!roto.almacen.has(base+pagina));
 const e=entorno({pages:true});
 await e.ciclo('install');
 assert.match(await e.almacen.get(base+pagina).text(),/atlas-progresso-local/);
});
test('el registro espera la página completa, excluye escritorio y nunca cubre al resto del juego',async()=>{
 const registrar=await readFile(new URL('../dist/mapa-cache.js',import.meta.url),'utf8');
 for(const [variante,pc] of [['',false],['?plan=1',false],['#texto',false],['',true],['/otro',false]]){
  const llamadas=[];
  const contexto={isSecureContext:true,location:new URL(base+pagina+variante),
   document:{readyState:'loading',querySelector:s=>s.includes('atlas-plan-local')?pc:true},
   navigator:{serviceWorker:{register:(path,opts)=>llamadas.push([path,opts.scope])}},
   addEventListener:(tipo,fn)=>{assert.equal(tipo,'load');contexto.cargar=fn}};
  runInNewContext(registrar.replace('export function','function')+';prepararSinRed()',contexto);
  assert.equal(llamadas.length,0);
  await contexto.cargar();
  assert.deepEqual(llamadas,variante||pc?[]:[['./mapa-sin-red.js','./mapa-mental.html']]);
 }
});

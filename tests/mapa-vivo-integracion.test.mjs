import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import worker from '../worker/index.js';
import {abrirAtlas} from '../local/atlas-plan/atlas.mjs';
import {crearVinculo} from '../local/atlas-plan/vinculo.mjs';
import {page,rootOf,makeNode} from '../dist/mapa-modelo.js';

const sitio='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const mapas='/api/mapas';

async function base(t){
 const sql=new DatabaseSync(':memory:');
 t.after(()=>sql.close());
 for(const archivo of ['0002_map_books.sql','0003_map_devices.sql']){
  sql.exec(await readFile(new URL('../drizzle/'+archivo,import.meta.url),'utf8'));
 }
 // Usar las consultas reales del Worker. Solo se adapta la interfaz de D1.
 return {
  prepare(texto){
   const stmt=sql.prepare(texto);
   return {bind(...params){
    return {
     first:()=>stmt.get(...params)??null,
     all:()=>({results:stmt.all(...params)}),
     run:()=>({meta:stmt.run(...params)})
    };
   }};
  },
  batch:lista=>lista.map(item=>item.run())
 };
}

function libro(titulo){
 const p=page(titulo);
 return {v:1,current:p.id,pages:[p]};
}

async function datos(res){
 assert.equal(res.status,200);
 return res.json();
}

test('el mapa de escritorio y el sitio comparten revisiones solo mientras el equipo esté vinculado',async t=>{
 const DB=await base(t);
 // Todo el tráfico HTTPS termina en memoria. Ni el navegador ni el proceso
 // local reciben una sesión auténtica de Sites durante la prueba.
 let lecturaDelEquipo;
 const mockWorker=async(input,init)=>{
  const request=new Request(input,init);
  assert.equal(new URL(request.url).origin,sitio);
  if(!lecturaDelEquipo&&request.method==='GET'&&request.headers.has('X-Atlas-Vinculo')){
   lecturaDelEquipo=request.clone();
  }
  return worker.fetch(request,{DB});
 };
 const web=(usuario,method='GET',data,ruta=mapas)=>{
  const headers={Origin:sitio,'Content-Type':'application/json'};
  if(usuario){
   headers['oai-authenticated-user-id']=usuario;
   headers['oai-authenticated-user-email']=usuario+'@example.test';
  }
  return mockWorker(sitio+ruta,{method,headers,body:JSON.stringify(data)});
 };
 const dispositivos=async id=>(await datos(await web(id,'GET',undefined,mapas+'/vinculo/estado'))).dispositivos;
 const carpeta=await mkdtemp(join(tmpdir(),'atlas-vinculo-'));
 t.after(()=>rm(carpeta,{recursive:true,force:true}));
 const {server,origin,entrada}=await abrirAtlas({
  port:0,carpeta,vinculos:op=>crearVinculo({...op,fetchImpl:mockWorker})
 });
 t.after(async()=>{
  const cierre=once(server,'close');
  server.close();
  server.closeAllConnections();
  await cierre;
 });
 assert.equal(origin,'http://127.0.0.1:'+server.address().port);
 const primerAcceso=await fetch(entrada,{redirect:'manual'});
 assert.equal(primerAcceso.status,303);
 const cookie=primerAcceso.headers.get('set-cookie').split(';')[0];
 const local=(ruta=mapas,method='GET',data)=>fetch(origin+ruta,{
  redirect:'manual',method,headers:{cookie,origin,'X-Atlas':'mapa','Content-Type':'application/json'},
  body:JSON.stringify(data)
 });
 const principal=libro('Huevo'),otra=libro('Apuntes de otra cuenta');
 assert.equal((await datos(await web('alfa','PUT',{revision:0,book:principal}))).revision,1);
 assert.equal((await datos(await web('beta','PUT',{revision:0,book:otra}))).revision,1);
 assert.equal((await web(null)).status,401);
 assert.equal((await local()).status,401);

 const inicio=await fetch(origin+'/sincronizar/iniciar',{
  method:'POST',redirect:'manual',headers:{cookie,origin},body:new URLSearchParams()
 });
 assert.equal(inicio.status,303);
 const acceso=new URL(inicio.headers.get('location'));
 assert.equal(acceso.origin,sitio);
 assert.equal(acceso.pathname,'/mapa-vincular.html');
 const estado=acceso.searchParams.get('estado'),validacion=acceso.searchParams.get('validacion');
 assert.match(estado,/^[a-f0-9]{64}$/);
 assert.match(validacion,/^[a-f0-9]{64}$/);
 const autorizar=id=>web(id,'POST',{validacion},mapas+'/vinculo/autorizar');
 assert.equal((await autorizar(null)).status,401);
 const {codigo}=await datos(await autorizar('alfa'));
 assert.match(codigo,/^[a-f0-9]{64}$/);
 const vuelta=await fetch(origin+'/sincronizar/volver?'+new URLSearchParams({estado,codigo}),{
  headers:{cookie},redirect:'manual'
 });
 assert.equal(vuelta.status,303);
 assert.equal(vuelta.headers.get('location'),'/mapa-mental.html?sincronizar=conectado');
 assert.equal((await dispositivos('alfa')).length,1);
 assert.deepEqual(await dispositivos('beta'),[]);

 const desdeSitio=await datos(await local());
 assert.equal(desdeSitio.userId,'alfa');
 assert.equal(desdeSitio.revision,1);
 assert.deepEqual(desdeSitio.book,principal);
 // El vínculo solo autoriza la cuenta elegida. No se reenvía la cookie local.
 assert.ok(lecturaDelEquipo);
 assert.equal(lecturaDelEquipo.headers.has('Cookie'),false);
 const otraCuenta=lecturaDelEquipo.clone();
 otraCuenta.headers.set('oai-authenticated-user-id','beta');
 assert.equal((await worker.fetch(otraCuenta,{DB})).status,401);
 assert.equal((await local(mapas,'PUT',{userId:'beta',revision:1,book:principal})).status,409);
 const p=desdeSitio.book.pages[0];
 makeNode(p,rootOf(p),'Fértil');
 const escrito=await datos(await local(mapas,'PUT',{revision:1,book:desdeSitio.book}));
 assert.equal(escrito.revision,2);
 const desdeEquipo=await datos(await web('alfa'));
 assert.deepEqual(desdeEquipo.book,desdeSitio.book);
 assert.equal(desdeEquipo.revision,2);
 assert.deepEqual((await datos(await web('beta'))).book,otra);

 // La edición del sitio no debe quedar sobrescrita por una pestaña antigua.
 desdeEquipo.book.pages[0].nodes[1].note='Anotación del sitio';
 assert.equal((await datos(await web('alfa','PUT',{revision:2,book:desdeEquipo.book}))).revision,3);
 assert.equal((await local(mapas,'PUT',{revision:2,book:desdeSitio.book})).status,409);
 const actualizado=await datos(await local(mapas+'?revision=2'));
 assert.equal(actualizado.revision,3);
 assert.deepEqual(actualizado.book,desdeEquipo.book);
 const igual=await datos(await local(mapas+'?revision=3'));
 assert.deepEqual(igual,{userId:'alfa',revision:3,unchanged:true});

 const desconectar=await local('/sincronizar/desconectar','POST',{});
 assert.equal((await datos(desconectar)).revocado,true);
 assert.deepEqual(await dispositivos('alfa'),[]);
 assert.equal((await worker.fetch(lecturaDelEquipo,{DB})).status,401);
 assert.equal((await local()).status,401);
 assert.equal((await local(mapas,'PUT',{revision:3,book:principal})).status,401);
 assert.deepEqual((await datos(await web('alfa'))).book,desdeEquipo.book);
 assert.deepEqual((await datos(await web('beta'))).book,otra);
});

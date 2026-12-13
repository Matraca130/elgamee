// El empaquetador inyecta las huellas de la edición antes de firmar el mapa.
// Si falta una sola pieza se conserva la instalación anterior.
const indice=/*INDICE*/null;
const base=new URL('./',self.location.href);
const prefijo='atlas-mapa-web:'+base.pathname+':';
const version=prefijo+indice.firma;
const pagina='mapa-mental.html';
const url=r=>new URL(r,base).href;
const destinos=new Map(Object.keys(indice.archivos).map(r=>[url(r),r]));
const sinRed=new Set();

async function guardar(ruta,cache){
 // Reutilizar la caché HTTP. Si falta un archivo estático (por ejemplo al
 // entrar con ?laminas=1), pedir sólo la ruta pública del índice sin parámetros
 // del alumno, datos de sesión ni referencias a la página de origen.
 const r=await fetch(url(ruta),{mode:'same-origin',cache:'force-cache',
   credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(r.status!==200||r.redirected||r.type!=='basic'||r.url!==url(ruta))throw Error('Recurso no disponible');
 const bytes=await r.arrayBuffer();
 const datos=ruta!==pagina?bytes:new TextEncoder().encode(new TextDecoder().decode(bytes)
   .replace(/<meta name="atlas-edicao" content="[a-f0-9]{12}">\n/,'')
   .replace('<meta name="atlas-progresso-local">\n',''));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',datos)),
   b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==indice.archivos[ruta])throw Error('Otra edición');
 // No copiar cabeceras privadas ni información de la petición original.
 const headers=new Headers();
 for(const k of ['Content-Type','Content-Security-Policy','Referrer-Policy','X-Frame-Options','X-Content-Type-Options']){
  if(r.headers.has(k))headers.set(k,r.headers.get(k));
 }
 await cache.put(url(ruta),new Response(bytes,{headers}));
}

async function instalar(){
 const cache=await caches.open(version);
 const rutas=Object.keys(indice.archivos).filter(r=>r!==pagina);
 // El HTML se escribe al final, una vez verificados los módulos.
 try{
  for(let i=0;i<rutas.length;i+=6){
   await Promise.all(rutas.slice(i,i+6).map(r=>guardar(r,cache)));
  }
  await guardar(pagina,cache);
 }catch(error){
  // Una edición incompleta nunca debe ocupar espacio indefinidamente.
  if(!await cache.match(url(pagina)))await caches.delete(version);
  throw error;
 }
}
self.addEventListener('install',e=>e.waitUntil(instalar()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefijo)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));

async function respaldo(ruta){
 const copia=await (await caches.open(version)).match(url(ruta));
 return copia||Response.error();
}
async function abrir(e){
 try{
  // Una respuesta HTTP (incluso 4xx o 5xx) siempre se respeta.
  return await fetch(e.request);
 }catch{
  if(!e.resultingClientId)return Response.error();
  sinRed.add(e.resultingClientId);
  return respaldo(pagina);
 }
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.headers.has('Authorization')||r.headers.has('Range'))return;
 const ruta=destinos.get(r.url);
 if(!ruta)return;
 if(ruta===pagina){
  if(r.mode==='navigate'&&r.destination==='document')e.respondWith(abrir(e));
  return;
 }
 // Nunca mezclar un módulo de respaldo con un documento traído de la red.
 if(sinRed.has(e.clientId)&&(r.destination==='script'||r.destination==='style')){
  e.respondWith(respaldo(ruta));
 }
});

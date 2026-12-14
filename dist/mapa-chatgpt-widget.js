// Solo se carga en el componente del mapa dentro de ChatGPT. El host aporta
// la identidad; el navegador nunca elige la cuenta ni recibe credenciales.
const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const rutas=new Map([['/api/mapas','mapa'],['/api/mapa-chat','conversacion'],['/api/mapa-tela','pantalla']]);

function abortado(signal){
 if(signal?.aborted)throw new DOMException('Operación cancelada.','AbortError');
}

async function hostDisponible(win,signal){
 const fin=Date.now()+10000;
 while(Date.now()<fin){
  abortado(signal);
  const host=win.openai,meta=host?.toolResponseMetadata;
  const sesion=meta?.mcp_tool_result?._meta?.atlas?.sesion||meta?.call_tool_result?._meta?.atlas?.sesion||
   meta?._meta?.atlas?.sesion||meta?.atlas?.sesion;
  if(typeof host?.callTool==='function'&&typeof sesion==='string'&&sesion.length>0)return {host,sesion};
  await new Promise(resolve=>win.setTimeout(resolve,100));
 }
 throw Error('ChatGPT todavía no pudo conectar la interfaz de Atlas.');
}

export function instalarPuente(win){
 const original=win.fetch.bind(win);
 const interceptor=async(input,options={})=>{
  const raw=typeof input==='string'||input instanceof URL?String(input):input?.url;
  let url;
  try{url=new URL(raw,win.document?.baseURI||win.location.href)}catch{return original(input,options)}
  const recurso=rutas.get(url.pathname);
  if(!recurso||![site,win.location.origin].includes(url.origin))return original(input,options);
  const metodo=String(options.method||input?.method||'GET').toUpperCase();
  const signal=options.signal||input?.signal;
  abortado(signal);
  const args={recurso,metodo};
  if(url.searchParams.has('revision')){
   const revision=url.searchParams.get('revision');
   if(!/^\d+$/.test(revision)||!Number.isSafeInteger(Number(revision)))throw Error('Revisión inválida.');
   args.revision=Number(revision);
  }
  if(options.body!==undefined){
   if(typeof options.body!=='string')throw Error('Formato de datos inválido.');
   args.datos=JSON.parse(options.body);
  }
  const {host,sesion}=await hostDisponible(win,signal);
  args.sesion=sesion;
  const respuesta=await host.callTool('atlas_datos_interfaz',args);
  abortado(signal);
  const datos=respuesta?._meta?.atlas;
  if(respuesta?.isError||!datos||!Number.isInteger(datos.status)||!Object.hasOwn(datos,'body'))
   throw Error('No se pudo acceder a los datos de Atlas desde ChatGPT.');
  return new Response(JSON.stringify(datos.body),{status:datos.status,
   headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 };
 win.fetch=interceptor;
 return ()=>{if(win.fetch===interceptor)win.fetch=original};
}

if(typeof window!=='undefined'){
 instalarPuente(window);
 document.addEventListener('DOMContentLoaded',()=>{
  if(typeof window.openai?.requestDisplayMode!=='function')return;
  const header=document.querySelector('body>header');
  if(!header)return;
  const boton=document.createElement('button');
  boton.type='button';boton.textContent='⛶';boton.title='Ampliar el mapa en ChatGPT';
  boton.setAttribute('aria-label','Ampliar el mapa en ChatGPT');
  boton.onclick=()=>window.openai.requestDisplayMode({mode:'fullscreen'});
  header.insertBefore(boton,header.querySelector('#atlas-version'));
 },{once:true});
}

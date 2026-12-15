import {copiarSessao,receberSessao} from './mapa-revisao-sessao.js';
import {comBase,baseInicial} from './mapa-vivo.js';
// La autorización del plan solo está disponible en la aplicación local.
export const conPlan=Boolean(globalThis.document?.querySelector('meta[name="atlas-plan-local"]'));
const uso='https://chatgpt.com/settings/usage';
const descarga='/Atlas-Plan.zip';
export const sitioAtlas='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
export const enWindows=()=>/^Win/i.test(globalThis.navigator?.userAgentData?.platform||globalThis.navigator?.platform||'')||
 /Windows NT/i.test(globalThis.navigator?.userAgent||'');

async function post(path,datos={},signal){
 const response=await fetch('/plan/'+path,{
  method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',signal,
  headers:{'Content-Type':'application/json','X-Atlas':'mapa'},body:JSON.stringify(datos)
 });
 if(!response.ok){
  const data=await response.json().catch(()=>({}));
  throw Object.assign(Error(data.error||'No pude conectar el mapa con tu cuenta. Volvé a abrir Atlas.'),{status:response.status});
 }
 return response;
}
const pedir=async(...args)=>(await post(...args)).json();
// La cuenta guardada puede haber vencido. Verificamos modelos sin enviar apuntes.
export async function comprobarInicio(){
 try{
  const signal=AbortSignal.timeout(15000);
  const estado=await pedir('estado',{},signal);
  if(!estado.active||!estado.enabled||estado.welcome)return {conectar:true};
  const modelo=await modeloActivo(estado.active,signal);
  return {mensaje:'ChatGPT listo en el mapa · '+(modelo.label||modelo.slug)};
 }catch(e){
  if(e.conectar||[401,403,409].includes(e.status))return {conectar:true};
  return {mensaje:'No pude verificar ChatGPT. Podés seguir estudiando y reintentar en Hablar con IA.'};
 }
}
export async function abrirCopia(){
 const {book}=await pedir('copia');
 return book?JSON.stringify(receberSessao(baseInicial(book))):null;
}
export async function leerRespuesta(stream,parcial){
 const reader=stream.pipeThrough(new TextDecoderStream()).getReader();
 let resto='',full='',final;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   const lines=(resto+value).split('\n');
   resto=lines.pop();
   for(const linea of lines){
    if(!linea)continue;
    const item=JSON.parse(linea);
    if(item.error)throw Object.assign(Error(item.error),{limit:item.limit});
    if(typeof item.delta==='string'){full+=item.delta;parcial(full)}
    if(typeof item.texto==='string')final=item.texto;
   }
  }
  if(resto.trim()||!final?.trim())throw Error('La respuesta se cortó antes de terminar. Probá de nuevo.');
  return final;
 }finally{reader.releaseLock()}
}

// Reutiliza a conta e o modelo escolhidos pelo usuário no painel de conversa.
async function modeloActivo(conta,signal,tutor=false){
 const {models}=await pedir('modelos',{cuenta:conta},signal);
 if(!models?.length)throw Object.assign(Error(tutor?'Tu cuenta no ofreció un modelo compatible. Revisá los permisos de tu plan.':'Sua conta não ofereceu um modelo compatível.'),{conectar:true});
 let preferido;
 try{preferido=localStorage.getItem('atlas-modelo-'+conta)}catch{}
 return models.find(m=>m.slug===preferido)||models[0];
}
export const prepararRevisaoPlano=signal=>prepararPlano(signal,true);
export const prepararConsultaPlano=(signal,{tutor=false}={})=>prepararPlano(signal,false,tutor);
async function prepararPlano(signal,revisao,modoTutor=false){
 const state=await pedir('estado',{},signal);
 if(!state.enabled||state.welcome||!state.active){
  throw Object.assign(Error(modoTutor?'Conectá tu plan y aceptá el aviso de uso para consultar a ChatGPT.':'Conecte o seu plano e confirme o aviso de uso para consultar o ChatGPT.'),{conectar:true});
 }
 const conta=state.active,modelo=await modeloActivo(conta,signal,modoTutor);
 const consultar=async({pergunta,contexto,anterior='',tutor=modoTutor,acao,revisar,signal,parcial=()=>{}})=>{
  const revisarAgora=revisao||revisar===true;
  const editar=!revisarAgora&&acao==='editar';
  const res=await post('responder',{cuenta:conta,model:modelo.slug,pregunta:pergunta,contexto,
   anterior:revisarAgora||editar?'':anterior,revisao:revisarAgora,acao:editar?'editar':undefined,tutor:tutor&&!revisarAgora?true:undefined},signal);
  return leerRespuesta(res.body,parcial);
 };
 consultar.modelo=modelo.label&&modelo.label!==modelo.slug?modelo.label+' ('+modelo.slug+')':modelo.slug;
 return consultar;
}

export function panelPlan(box,{reset,signal,setup,publica,cuenta}){
 box.innerHTML=`<div class="ap-line">
   <button type="button" data-ap="open" aria-expanded="false">Mi plan de ChatGPT</button>
   <a href="${uso}" target="_blank" rel="noopener noreferrer">Gestionar uso</a>
  </div>
  <section data-ap="direct" hidden>
   <p>Usar este modelo no site oficial nesta aba? Cada envio usa seu plano e inclui a pergunta, os apontamentos escolhidos e um resumo do estudo salvo neste navegador. A guia pode buscar outros trechos dos PDFs em consultas adicionais. Na revisão, você escolhe quando enviar os textos e os caminhos dos itens. A conexão termina após 30 minutos sem uso ou ao fechar a aba.</p>
   <button type="button" class="mc-primary" data-ap="pair">Ativar e voltar ao mapa</button>
  </section>
  <section data-ap="settings" hidden>
   <p data-ap="account"></p>
   <p data-ap="message" role="status"></p>
   <form method="post" action="/plan/iniciar">
    <select data-ap="accounts" aria-label="Cuenta de ChatGPT" name="cuenta"></select>
    <button data-ap="login" class="mc-border" type="submit">Continuar con ChatGPT</button>
   </form>
   <label data-ap="models" hidden>Modelo<select aria-label="Modelo de ChatGPT" data-ap="model"></select></label>
   <button data-ap="retry" class="mc-border" hidden>Actualizar modelos</button>
   <button data-ap="logout" class="mc-clear" hidden>Cerrar sesión</button>
  </section>
  <p data-ap="notice" role="status"></p>`;
 const get=k=>box.querySelector('[data-ap="'+k+'"]');
 const btn=get('open'),message=get('message'),picker=get('model'),accounts=get('accounts'),notice=get('notice');
 let state,version=0;
 const abrir=on=>{
  get('settings').hidden=!on;btn.setAttribute('aria-expanded',String(on));
 };
 btn.onclick=()=>abrir(get('settings').hidden);
 const fallar=e=>{
  abrir(true);
  btn.textContent='Revisar conexión con ChatGPT';
  message.textContent=e instanceof TypeError?'No hay conexión con Atlas. Abrí la aplicación local.':e.message;
 };
 function bienvenida(){
  const aviso=document.createElement('dialog');
  aviso.className='ap-welcome';
  aviso.setAttribute('aria-label','Usás tu plan de ChatGPT');
  aviso.innerHTML=`<h2>Usás tu plan de ChatGPT</h2>
   <p>Al preguntar, Atlas enviará a OpenAI el texto, los apuntes elegidos y un resumen del estudio guardado en este navegador. La Guía puede hacer consultas adicionales para buscar otros pasajes. Al pulsar Revisar sessão, enviará los textos editados en esta pestaña con sus temas. Se aplican los límites y ajustes de créditos de tu cuenta.</p>
   <p>Los cambios en las ramas siempre requieren tu autorización.</p>
   <a href="${uso}" target="_blank" rel="noopener noreferrer">Gestionar uso</a>
   <button class="primary">Entendido</button>`;
  document.body.append(aviso);
  aviso.oncancel=e=>e.preventDefault();
  const ok=aviso.querySelector('button');
  ok.onclick=async()=>{
   ok.disabled=true;
   try{state=await pedir('aceptar',{cuenta:state.active},signal);listo=render()}
   catch(e){fallar(e)}
   finally{aviso.close();aviso.remove()}
  };
  signal.addEventListener('abort',()=>aviso.remove(),{once:true});
  aviso.showModal();
 }
 async function render(actualizar=false){
  get("direct").hidden=true;
  const stamp=++version;
  const active=state.accounts.find(a=>a.id===state.active);
  cuenta?.(active?'plan/'+active.id:'local');
  btn.textContent=state.enabled?'Verificando ChatGPT…':'Conectar mi plan de ChatGPT';
  notice.textContent=state.aviso||'';
  get('account').textContent=active?'Cuenta activa · '+active.label:'Autorizá tu suscripción para recibir respuestas en el mapa.';
  message.textContent=state.enabled?'':'Las consultas usan los límites de tu plan o los créditos que hayas autorizado. La sincronización del mapa se configura por separado.';
  accounts.replaceChildren(...state.accounts.map(a=>new Option(a.label,a.id)),new Option('Agregar otra cuenta',''));
  accounts.hidden=!state.accounts.length;
  if(active)accounts.value=active.id;
  get('login').hidden=false;
  get('logout').hidden=!active;
  get('retry').hidden=get('models').hidden=true;
  picker.replaceChildren();
  abrir(!state.enabled||Boolean(state.aviso));
  if(!state.enabled)return;
  if(state.welcome){bienvenida();return}
  try{
   const {models}=await pedir('modelos',{cuenta:state.active,actualizar},signal);
   if(stamp!==version||signal.aborted)return;
   if(!models.length)throw Error('Tu cuenta no ofreció modelos compatibles. Revisá los permisos de tu plan.');
   picker.replaceChildren(...models.map(m=>new Option(m.label,m.slug)));
   let anterior;
   try{anterior=localStorage.getItem('atlas-modelo-'+state.active)}catch{}
   if(models.some(m=>m.slug===anterior))picker.value=anterior;
   get('models').hidden=false;
   get('direct').hidden=!publica;
   if(publica)get('pair').focus();
   btn.textContent='ChatGPT listo · '+(picker.selectedOptions[0]?.textContent||picker.value);
  }catch(e){
   if(signal.aborted||stamp!==version)return;
   get('retry').hidden=false;fallar(e);
  }
 }
 picker.onchange=()=>{
  reset();
  btn.textContent='ChatGPT listo · '+(picker.selectedOptions[0]?.textContent||picker.value);
  try{localStorage.setItem('atlas-modelo-'+state.active,picker.value)}catch{}
 };
 get('pair').onclick=async()=>{
  if(!publica||!state?.enabled||state.welcome||!picker.value)return;
  get('pair').disabled=true;
  try{
   const enlace=await pedir('conectar-site',{cuenta:state.active,model:picker.value,publica},signal);
   if(!/^04[a-f0-9]{128}$/.test(enlace.publica))throw Error('Não foi possível conectar esta aba.');
   location.replace(sitioAtlas+'/mapa-mental.html#atlas-retorno='+enlace.publica);
  }catch(e){if(!signal.aborted)fallar(e)}
  finally{get('pair').disabled=false}
 };
 async function cargar(actualizar=false){
  try{state=await pedir('estado',{},signal);await render(actualizar)}
  catch(e){if(!signal.aborted)fallar(e)}
 }
 let listo=cargar();
 get('retry').onclick=()=>{reset();listo=cargar(true)};
 get('logout').onclick=async()=>{
  reset();version++;
  get('logout').disabled=true;
  try{
   const {revoked}=await pedir('salir',{cuenta:state.active},signal);
   listo=cargar();await listo;
   notice.textContent=revoked?'Sesión cerrada.':'Sesión local cerrada. Revisá la desconexión en los ajustes de ChatGPT.';
  }catch(e){fallar(e)}
  finally{get('logout').disabled=false}
 };
 if(setup)abrir(true);
 return async({pregunta,contexto,anterior,signal,parcial})=>{
  await listo;
  signal.throwIfAborted();
  if(!state?.enabled||state.welcome||!picker.value){
   abrir(true);
   throw Error(state?.enabled?'Revisá tu cuenta y el modelo disponible.':'Tocá «Continuar con ChatGPT» para autorizar tu plan.');
  }
  try{
   const res=await post('responder',{cuenta:state.active,model:picker.value,pregunta,contexto,anterior},signal);
   return await leerRespuesta(res.body,parcial);
  }catch(e){
   if(!signal.aborted){
    if(e.limit)box.querySelector('a').focus();
    else abrir(true);
   }
   throw e;
  }
 };
}

export function ofrecerPlan(box,{local,backup,setup,detener}){
 const base=local?sitioAtlas:'';
 const windows=enWindows();
 const acceso=`<div class="ap-win">
   <a class="mc-primary mc-border" data-ap="windows" href="${base}/Atlas-Windows.bat" download="Atlas-Windows.bat">Descargar Atlas para Windows</a>
   <p>Abrí <strong>Atlas-Windows.bat</strong> con doble clic. Después usá <strong>Atlas Viral</strong> en el escritorio. Dejá la ventana de Atlas abierta.</p>
   ${setup?'<p>La primera vez, autorizá ChatGPT. Para traer los mapas de tu cuenta, elegí «Sincronizar com o site».</p>':''}
  </div>`;
 box.innerHTML=`${windows?acceso:''}<details ${setup&&!windows?'open':''}>
  <summary>${windows?'Otras descargas y copia de mis mapas':'Usar mi plan en la edición de escritorio'}</summary>
  ${windows?'':acceso}
  <p>Si usás el ZIP, extraé toda la carpeta. Abrí ${windows?'<strong>Atlas-Windows.cmd</strong>':'<strong>Atlas-Mac.command</strong> en Mac o <strong>Atlas-Windows.cmd</strong> en Windows'}.</p>
  <button data-ap="download" class="mc-primary" ${local?'hidden':''}>Descargar ZIP con mis mapas</button>
  <p data-ap="info" role="status" ${local?'hidden':''}>Esta copia contiene tus apuntes. Guardala en privado. Los PDF quedan aparte.</p>
  <a class="mc-border" href="${base+descarga}" download>Descargar ZIP sin apuntes</a>
  <p>Para actualizar con el mapa abierto, usá el mismo acceso directo y el mismo perfil del navegador. Si todavía está funcionando el iniciador anterior, cerralo una sola vez con Ctrl+C al terminar y volvé a abrirlo. Atlas prepara Node.js si hace falta y verifica la firma de las actualizaciones al abrir.</p>
 </details>`;
 const info=box.querySelector('[data-ap=info]'),btn=box.querySelector('[data-ap=download]');
 box.querySelector('details').ontoggle=e=>{if(e.target.open)detener()};
 btn.onclick=async()=>{
  btn.disabled=true;
  info.textContent='Preparando tu copia…';
  try{
   const {zipPlan}=await import('./mapa-plan-zip.js');
   const res=await fetch(descarga,{cache:'no-store',credentials:'omit'});
   if(!res.ok)throw Error();
   const bytes=new TextEncoder().encode(JSON.stringify(copiarSessao(comBase(backup()))));
   const pack=zipPlan([['Atlas-Plan/mis-mapas.json',bytes]],new Uint8Array(await res.arrayBuffer()));
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([pack],{type:'application/zip'}));
   a.download='Atlas-Plan-personal.zip';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   info.textContent='Extraé toda la carpeta y abrí '+(windows?'Atlas-Windows.cmd.':'el archivo de tu sistema.');
  }catch{info.textContent='No pude preparar la copia. Descargá Atlas sin apuntes y activá la sincronización.'}
  finally{btn.disabled=false}
 };
}

import {copiarSessao,receberSessao} from './mapa-revisao-sessao.js';
import {comBase,baseInicial} from './mapa-vivo.js';
// La autorización del plan solo está disponible en la aplicación local.
export const conPlan=Boolean(globalThis.document?.querySelector('meta[name="atlas-plan-local"]'));
const uso='https://chatgpt.com/settings/usage';
const descarga='/Atlas-Plan.zip';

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
export async function precisaConectar(){
 try{
  const estado=await pedir('estado');
  return !estado.enabled||estado.welcome;
 }catch{return true}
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
export async function prepararRevisaoPlano(signal){
 const state=await pedir('estado',{},signal);
 if(!state.enabled||state.welcome||!state.active){
  throw Object.assign(Error('Conecte o seu plano e confirme o aviso de uso para revisar seus mapas.'),{conectar:true});
 }
 const conta=state.active;
 const {models}=await pedir('modelos',{cuenta:conta},signal);
 if(!models?.length)throw Object.assign(Error('Sua conta não ofereceu um modelo compatível.'),{conectar:true});
 let preferido;
 try{preferido=localStorage.getItem('atlas-modelo-'+conta)}catch{}
 const modelo=models.find(m=>m.slug===preferido)||models[0];
 const consultar=async({pergunta,contexto,signal,parcial=()=>{}})=>{
  const res=await post('responder',{cuenta:conta,model:modelo.slug,pregunta:pergunta,contexto,anterior:'',revisao:true},signal);
  return leerRespuesta(res.body,parcial);
 };
 consultar.modelo=modelo.label&&modelo.label!==modelo.slug?modelo.label+' ('+modelo.slug+')':modelo.slug;
 return consultar;
}

export function panelPlan(box,{reset,signal,setup}){
 box.innerHTML=`<div class="ap-line">
   <button type="button" data-ap="open" aria-expanded="false">Mi plan de ChatGPT</button>
   <a href="${uso}" target="_blank" rel="noopener noreferrer">Gestionar uso</a>
  </div>
  <section data-ap="settings" hidden>
   <p data-ap="account"></p>
   <p data-ap="message" role="status"></p>
   <form method="post" action="/plan/iniciar">
    <select data-ap="accounts" aria-label="Cuenta de ChatGPT" name="cuenta"></select>
    <button data-ap="login" class="mc-border" type="submit">Continuar com ChatGPT</button>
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
  message.textContent=e instanceof TypeError?'No hay conexión con Atlas. Abrí la aplicación local.':e.message;
 };
 function bienvenida(){
  const aviso=document.createElement('dialog');
  aviso.className='ap-welcome';
  aviso.setAttribute('aria-label','Usás tu plan de ChatGPT');
  aviso.innerHTML=`<h2>Usás tu plan de ChatGPT</h2>
   <p>Al preguntar, Atlas enviará a OpenAI el texto, los apuntes elegidos y el último intercambio. Al pulsar Revisar sessão, enviará los textos editados en esta pestaña con sus temas. Se aplican los límites y ajustes de créditos de tu cuenta.</p>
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
 async function render(){
  const stamp=++version;
  const active=state.accounts.find(a=>a.id===state.active);
  btn.textContent=state.enabled?'Usando mi plan de ChatGPT':'Conectar mi plan de ChatGPT';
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
   const {models}=await pedir('modelos',{cuenta:state.active},signal);
   if(stamp!==version||signal.aborted)return;
   if(!models.length)throw Error('Tu cuenta no ofreció modelos compatibles. Revisá los permisos de tu plan.');
   picker.replaceChildren(...models.map(m=>new Option(m.label,m.slug)));
   let anterior;
   try{anterior=localStorage.getItem('atlas-modelo-'+state.active)}catch{}
   if(models.some(m=>m.slug===anterior))picker.value=anterior;
   get('models').hidden=false;
  }catch(e){
   if(signal.aborted||stamp!==version)return;
   get('retry').hidden=false;fallar(e);
  }
 }
 picker.onchange=()=>{
  reset();
  try{localStorage.setItem('atlas-modelo-'+state.active,picker.value)}catch{}
 };
 async function cargar(){
  try{state=await pedir('estado',{},signal);await render()}
  catch(e){if(!signal.aborted)fallar(e)}
 }
 let listo=cargar();
 get('retry').onclick=()=>{reset();listo=cargar()};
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
   throw Error(state?.enabled?'Revisá tu cuenta y el modelo disponible.':'Tocá «Continuar com ChatGPT» para autorizar tu plan.');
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
 const url=local?'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'+descarga:descarga;
 box.innerHTML=`<details ${setup?'open':''}>
  <summary>Usar mi suscripción de ChatGPT</summary>
  <p lang="pt-BR">Se você usa a versão antiga, baixe este ZIP uma vez. Encerre o Atlas com <strong>Ctrl+C</strong> no Terminal e mantenha o mesmo perfil do navegador para ver seus mapas.</p>
  <p lang="pt-BR">Extraia o ZIP inteiro. Na pasta nova, abra <strong>Abrir-Atlas.command</strong> no Mac ou <strong>Abrir-Atlas.cmd</strong> no Windows. O Atlas prepara o Node.js se necessário.</p>
  <p lang="pt-BR">Depois, use sempre o mesmo atalho. O mapa e o iniciador se atualizam automaticamente ao abrir. O Atlas verifica a assinatura digital antes de instalar um novo iniciador.</p>
  <button data-ap="download" class="mc-primary" ${local?'hidden':''}>Baixar com meus mapas</button>
  <p data-ap="info" role="status" ${local?'hidden':''}>A cópia inclui as anotações deste navegador. Guarde o ZIP em privado. Os PDFs ficam à parte.</p>
  <a class="mc-border" href="${url}" download>Baixar sem anotações</a>
 </details>`;
 const info=box.querySelector('[data-ap=info]'),btn=box.querySelector('button');
 box.querySelector('details').ontoggle=e=>{if(e.target.open)detener()};
 btn.onclick=async()=>{
  btn.disabled=true;
  info.textContent='Preparando o arquivo…';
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
   info.textContent='Tudo pronto. Extraia a pasta inteira e abra o iniciador ao lado de atlas.mjs. Mantenha o Terminal aberto.';
  }catch{info.textContent='Não foi possível preparar a cópia. Baixe sem anotações e use a sincronização.'}
  finally{btn.disabled=false}
 };
}

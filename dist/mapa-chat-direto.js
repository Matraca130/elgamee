import {leerRespuesta,sitioAtlas,conPlan} from './mapa-plan.js?v=gpt-1';

const pc='http://127.0.0.1:47831';
const pendiente='atlas-chat-enlace';
const espera=30*60*1000;
const curva={name:'ECDH',namedCurve:'P-256'};
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
let sesion;
export function hayDirecto(){
 if(sesion&&Date.now()>=sesion.hasta)sesion=null;
 return Boolean(sesion);
}

// Solo viajan las claves públicas. El navegador conserva la parte privada
// durante el viaje de ida y vuelta en esta misma pestaña.
export async function iniciarDirecto(vigente=()=>true){
 if(window.top!==window||location.origin!==sitioAtlas)return;
 const par=await crypto.subtle.generateKey(curva,true,['deriveKey']);
 const publica=hex(await crypto.subtle.exportKey('raw',par.publicKey));
 const privada=await crypto.subtle.exportKey('jwk',par.privateKey);
 if(!vigente())throw Error("La consulta cambió");
 sessionStorage.setItem(pendiente,JSON.stringify({privada,hasta:Date.now()+300000}));
 location.assign(pc+'/mapa-mental.html?plan=site#atlas-aba='+publica);
}
export async function claveDirecta(privada,publica){
 const priv=await crypto.subtle.importKey('jwk',privada,curva,false,['deriveKey']);
 const bytes=Uint8Array.from(publica.match(/../g),s=>parseInt(s,16));
 const pub=await crypto.subtle.importKey('raw',bytes,curva,false,[]);
 return crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,['encrypt']);
}
export async function recibirDirecto(){
 if(window.top!==window)return;
 const enlace=location.hash.match(/^#atlas-(aba|retorno)=(04[a-f0-9]{128})$/);
 if(!enlace)return;
 history.replaceState(null,'',location.pathname+location.search);
 if(conPlan&&location.origin===pc&&enlace[1]==='aba')return {publica:enlace[2]};
 if(location.origin!==sitioAtlas||enlace[1]!=='retorno')return;
 try{
  const datos=JSON.parse(sessionStorage.getItem(pendiente));
  sessionStorage.removeItem(pendiente);
  if(datos?.hasta>Date.now()){
   const key=await claveDirecta(datos.privada,enlace[2]);
   sesion={key,n:0,hasta:Date.now()+espera};
   window.addEventListener('pagehide',()=>{sesion=null},{once:true});
   return {listo:true};
  }
 }catch{}
 return {error:true};
}
export async function cifrarPregunta(key,datos){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const bytes=new TextEncoder().encode(JSON.stringify(datos));
 const cifrado=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes));
 let cadena=String.fromCharCode(...iv);
 for(let i=0;i<cifrado.length;i+=8192)cadena+=String.fromCharCode(...cifrado.subarray(i,i+8192));
 return btoa(cadena);
}
async function enviar(actual,datos,signal){
 const body=await cifrarPregunta(actual.key,{...datos,n:++actual.n});
 return fetch(pc+'/chat-mapa',{method:'POST',body,signal,credentials:'omit',redirect:'error',
  headers:{'Content-Type':'text/plain'},cache:'no-store',referrerPolicy:'no-referrer'});
}
export function cerrarDirecto(){
 const actual=sesion;
 sesion=null;
 if(actual)void enviar(actual,{fin:true},AbortSignal.timeout(3000)).catch(()=>{});
}
export async function consultarDirecto({pregunta,contexto,anterior,tutor,acao,revisao,signal,parcial}){
 if(!hayDirecto())throw Error('Conectá el PC en esta pestaña.');
 const actual=sesion;
 try{
  const datos=revisao===true?{pregunta,contexto,anterior:'',revisao:true}:
   acao==='editar'?{pregunta,contexto,anterior:'',tutor,acao}:{pregunta,contexto,anterior,tutor};
  const res=await enviar(actual,datos,signal);
  if(!res.ok){
   if(res.status===403)sesion=null;
   throw Error(res.status===403?'Conexión vencida. Volvé a conectar el PC.':(await res.json()).error||'No se pudo consultar a ChatGPT.');
  }
  actual.hasta=Date.now()+espera;
  const respuesta=await leerRespuesta(res.body,parcial);
  return respuesta;
 }catch(error){
  if(!signal.aborted&&error instanceof TypeError){
   sesion=null;
   throw Error('No hay conexión directa. Abrí Atlas en tu PC y verificá el permiso del navegador para la red local.');
  }
  throw error;
 }
}

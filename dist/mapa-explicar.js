import {extraerClaves} from './mapa-claves.js';
import {find,rootOf} from './mapa-modelo.js';

const $=s=>document.querySelector(s);
export function explicacionRapida({page,insertKeywords},toggle){
 const panel=$('#recall'),speech=$('#speech'),words=$('#fast-words'),status=$('#ex-result'),undo=$('#ex-undo');
 const label=$('label[for="speech"]'),language=$('#speechLang'),extract=$('#ex-extract');
 const original={label:label.textContent,hint:speech.placeholder};
 const drafts=new Map();
 let active,last,idioma='es-AR',anterior=language.value;
 const abierta=()=>panel.classList.contains('quick-explain');
 function modo(on){
  if(abierta()!==on){
   if(on){anterior=language.value;language.value=idioma}
   else{idioma=language.value;language.value=anterior}
  }
  panel.classList.toggle('quick-explain',on);
  $('#ex-open').setAttribute('aria-expanded',String(on));
  speech.placeholder=on?'Explicá el tema con tus palabras. «Al mapa» organiza las que reconoce.':original.hint;
  language.setAttribute('aria-label',on?'Idioma del dictado':'Idioma do ditado');
  speech.setAttribute('lang',language.value);
  status.textContent='';last=null;
  if(!on)label.textContent=original.label;
 }
 language.addEventListener('change',()=>speech.setAttribute('lang',language.value));
 function draw(){
  const p=page();
  if(active!==p.id){
   if(active&&words.value)drafts.set(active,words.value);
   active=p.id;words.value=drafts.get(active)||'';drafts.delete(active);
   status.textContent='';last=null;
  }
  if(abierta()){
   label.textContent=rootOf(p).title;
   extract.disabled=!speech.value.trim();
   if(last&&!last.canUndo()){last=null;status.textContent=''}
   undo.hidden=!last;
  }
 }
 function insertar(texto){
  last=null;undo.hidden=true;
  if(!texto.trim()){status.textContent='Escribí una palabra clave.';return false}
  const r=insertKeywords(texto,speech.value);
  if(r.error){status.textContent=r.error;return false}
  if(!r.added.length){
   status.textContent=r.duplicates?'Ya está en el mapa.':'Escribí una palabra clave.';
   return !!r.duplicates;
  }
  last=r;undo.hidden=false;
  const paths=new Map();
  for(const n of r.added){
   const parent=find(page(),n.parent);
   if(!paths.has(parent))paths.set(parent,[]);
   paths.get(parent).push(n.title);
  }
  const lineas=[...paths].map(([parent,titles])=>parent.title+' → '+titles.join(', '));
  if(r.duplicates)lineas.push(r.duplicates===1?'Una ya estaba en el mapa.':r.duplicates+' ya estaban en el mapa.');
  status.textContent=lineas.join('\n');
  return true;
 }
 function enviar(){
  if(insertar(words.value))words.value='';
  words.focus();
  status.scrollIntoView({block:'nearest'});
 }
 function desdeTexto(){
  const seleccion=speech.value.slice(speech.selectionStart,speech.selectionEnd).trim();
  const entrada=seleccion||extraerClaves(speech.value).join('\n');
  if(entrada)insertar(entrada);
  else{last=null;undo.hidden=true;status.textContent='Seleccioná una palabra del texto o escribila en Palabras clave.'}
  speech.focus();
 }
 undo.onclick=()=>{
  if(last?.canUndo()){
   last.undo();status.textContent='Se deshizo la última entrada. Tu explicación se conservó.';
  }
  undo.hidden=true;last=null;
 };
 extract.onpointerdown=e=>e.preventDefault();
 extract.onclick=desdeTexto;
 $('#ex-send').onclick=enviar;
 for(const field of [words,speech]){
  field.addEventListener('keydown',e=>{
   if(!abierta()||e.isComposing)return;
   if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation();toggle(false);$('#ex-open').focus();return;
   }
   if(e.key!=='Enter'||e.shiftKey||field===speech&&!(e.ctrlKey||e.metaKey))return;
   e.preventDefault();
   if(!e.repeat)(field===words?enviar:desdeTexto)();
  });
 }
 return {modo,draw,abierta};
}

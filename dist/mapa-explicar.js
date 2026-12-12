import {seleccionEnMapa,textoSeleccionado} from './mapa-seleccion.js';
import {extraerClaves,sugerirClaves,entradaSugerida} from './mapa-claves.js?v=seleccion-1';
import {find,rootOf} from './mapa-modelo.js';
import {tecladoRaton} from './mapa-teclado.js';

const $=s=>document.querySelector(s);
export function explicacionRapida({page,insertKeywords,notify},toggle){
 const panel=$('#recall'),speech=$('#speech'),words=$('#fast-words'),status=$('#ex-result'),undo=$('#ex-undo');
 const label=$('label[for="speech"]'),language=$('#speechLang'),extract=$('#ex-extract'),send=$('#ex-send');
 const original={label:label.textContent,hint:speech.placeholder};
 send.setAttribute('aria-label','Agregar');
 const drafts=new Map(),found=$('#ex-found'),chips=$('#ex-suggestions'),batch=$('#ex-batch');
 let active,last,idioma='es-AR',anterior=language.value,pending,sugerencias=[],current=words;
 const abierta=()=>panel.classList.contains('quick-explain');
 const board=$('#board'),boton=$('#ex-flotante'),target=$('#ex-target');
 let fijo=null;
 function destino(id){
  fijo=id;
  const n=id&&find(page(),id);
  target.hidden=!n;
  $('#ex-help').textContent=n?'Separá con comas. Se agregan al tema elegido.':'Separá con comas. El mapa elige la rama.';
  target.querySelector('strong').textContent=n?.title||'';
  const mensaje=n?'Agregar en '+n.title:'Agregar al mapa';
  boton.querySelector('b').textContent=mensaje;
  boton.setAttribute('aria-label',mensaje);
  for(const el of board.querySelectorAll('.ex-fijo'))el.classList.remove('ex-fijo');
  if(n)document.getElementById('n-'+n.id)?.classList.add('ex-fijo');
 }
 function fijar(id){
  destino(id);sugerencias=[];actualizarSugerencias();
  words.focus();words.scrollIntoView({block:'nearest'});
 }
 target.querySelector('button').onclick=()=>fijar(null);
 function agregarSeleccion(termino,id=fijo){
  const fin=speech.selectionEnd;
  const entrada=id?termino:entradaSugerida(page(),termino,extraerClaves(speech.value));
  const ok=insertar(entrada,id);
  if(ok)speech.setSelectionRange(fin,fin);
  actualizarSeleccion();
  const r=status.getBoundingClientRect();
  if(!abierta()||!r.height||r.bottom>innerHeight||r.top<0)notify(status.textContent);
 }
 const flotante=seleccionEnMapa({speech,board,page,boton,contenedor:$('#rec-scroll'),agregar:agregarSeleccion});
 const keyboard=tecladoRaton({host:$('#ex-keyboard'),words,speech,onSend:field=>field===words?enviar():desdeTexto()});
 const campoBotones=[[words,$('#ex-type-words')],[speech,$('#ex-type-speech')]];
 function indicarTeclado(){
  for(const [field,button] of campoBotones)button.setAttribute('aria-expanded',String(keyboard.isOpen()&&current===field));
 }
 for(const [field,button] of campoBotones){
  button.onpointerdown=e=>e.preventDefault();
  button.onclick=()=>{
   if(keyboard.isOpen()&&current===field)keyboard.close();
   else{current=field;keyboard.open(field)}
   indicarTeclado();
  };
  field.addEventListener('focus',()=>{current=field;indicarTeclado()});
 }
 function modo(on){
  flotante.ocultar();destino(null);sugerencias=[];
  if(abierta()!==on){
   if(on){anterior=language.value;language.value=idioma}
   else{idioma=language.value;language.value=anterior}
  }
  if(!on){
   clearTimeout(pending);keyboard.close();indicarTeclado();
  }
  panel.classList.toggle('quick-explain',on);
  for(const b of [$('#ex-open'),$('#ex-words-open')])b.setAttribute('aria-expanded',String(on));
  speech.placeholder=on?'Explicá el tema o dictalo. También podés seleccionar una frase para agregarla al mapa.':original.hint;
  language.setAttribute('aria-label',on?'Idioma del dictado':'Idioma do ditado');
  speech.setAttribute('lang',language.value);
  status.textContent='';last=null;
  if(!on)label.textContent=original.label;
 }
 language.addEventListener('change',()=>speech.setAttribute('lang',language.value));
 const seleccion=()=>textoSeleccionado(speech.value,speech.selectionStart,speech.selectionEnd);
 function actualizarSeleccion(){
  if(!abierta())return;
  const texto=seleccion()?'Usar selección':'Al mapa';
  if(extract.lastElementChild.textContent!==texto)extract.lastElementChild.textContent=texto;
  extract.setAttribute('aria-label',texto);
  extract.disabled=!speech.value.trim();
 }
 for(const event of ['select','selectionchange','keyup','pointerup'])speech.addEventListener(event,actualizarSeleccion);
 function actualizarSugerencias(){
  clearTimeout(pending);
  if(!abierta())return;
  const {palabras,origen}=sugerirClaves(page(),speech.value,fijo);
  found.hidden=!palabras.length;
  batch.hidden=palabras.length<2;
  $('#ex-from').textContent=origen;
  if(palabras.length===sugerencias.length&&palabras.every((t,i)=>sugerencias[i]===t))return;
  sugerencias=palabras;
  chips.replaceChildren(...palabras.map(texto=>{
   const b=document.createElement('button');
   const entrada=fijo?texto:entradaSugerida(page(),texto,palabras);
   b.type='button';b.textContent=texto;b.title='Agregar «'+entrada.replace('\n',' → ')+'» al mapa';
   b.onclick=e=>{if(e.detail<2)insertar(entrada)};
   return b;
  }));
 }
 batch.onclick=e=>{if(e.detail<2)insertar(sugerencias.join('\n'))};
 function textoCambiado(){
  flotante.ocultar();
  if(!abierta())return;
  actualizarSeleccion();clearTimeout(pending);
  pending=setTimeout(actualizarSugerencias,180);
 }
 function draw(){
  const p=page();
  flotante.actualizar();
  if(fijo&&(!find(p,fijo)||active!==p.id)){destino(null);sugerencias=[]}
  if(fijo)destino(fijo);
  if(active!==p.id){
   if(active&&words.value)drafts.set(active,words.value);
   active=p.id;words.value=drafts.get(active)||'';drafts.delete(active);
   status.textContent='';last=null;
   if(keyboard.isOpen()){keyboard.close();indicarTeclado()}
  }
  if(abierta()){
   label.textContent=rootOf(p).title;
   send.disabled=!words.value.trim();
   actualizarSeleccion();actualizarSugerencias();
   if(last&&!last.canUndo()){last=null;status.textContent=''}
   undo.hidden=!last;
  }
 }
 function insertar(texto,id=fijo){
  last=null;undo.hidden=true;
  if(!texto.trim()){status.textContent='Escribí una palabra clave.';return false}
  const r=insertKeywords(texto,speech.value,id);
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
 words.addEventListener('input',()=>{send.disabled=!words.value.trim()});
 function enviar(){
  if(insertar(words.value)){
   words.value='';words.dispatchEvent(new Event('input',{bubbles:true}));
  }
  words.focus({preventScroll:keyboard.isOpen()});
  if(!keyboard.isOpen())status.scrollIntoView({block:'nearest'});
 }
 function desdeTexto(){
  if(seleccion()){
   flotante.ocultar();agregarSeleccion(seleccion());
   speech.focus({preventScroll:true});return;
  }
  const entrada=extraerClaves(speech.value).join('\n');
  if(entrada)insertar(entrada);
  else{last=null;undo.hidden=true;status.textContent='Seleccioná una palabra del texto o escribila en Palabras clave.'}
  speech.focus({preventScroll:keyboard.isOpen()});
 }
 undo.onclick=()=>{
  if(last?.canUndo()){
   last.undo();status.textContent='Se deshizo la última entrada.';
  }
  undo.hidden=true;last=null;
 };
 extract.onpointerdown=e=>e.preventDefault();
 extract.onclick=desdeTexto;
 send.onclick=enviar;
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
 return {modo,draw,abierta,textoCambiado,fijar};
}

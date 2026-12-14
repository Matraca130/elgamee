import {find} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js';

// La selección puede ser el tema que encabeza la lista o una de sus palabras.
export function origenSecuencia(p,n){
 const padre=find(p,n.parent);
 if(!padre||esCiclo(n))return n;
 if(padre.ciclo?.etapas.some(e=>e.id===n.id)||esCiclo(padre))return padre;
 const hijos=p.nodes.filter(t=>t.parent===n.id).length;
 return hijos>=2||(!padre.parent&&hijos)||!p.nodes.some(t=>t.parent===padre.id&&t!==n)?n:padre;
}

export function ordenarEnMapa({p,n,modal,box,guardar,escape,marcadas,idRuta}){
 let ancla,filas,elegidos,fijos;
 const padre=find(p,n.parent);
 const dos=padre&&p.nodes.some(t=>t.parent===n.id);
 modal('Ordenar en secuencia',`<section id="secuencia" lang="es">
   ${dos?`<div class="se-origen"><button type="button" data-base="hijos">Sus ramas</button><button type="button" data-base="padre">Este nivel</button></div>`:''}
   <div class="row se-cabeza"><strong id="se-titulo"></strong><span class="space"></span><button type="button" id="se-todas"></button></div>
   <div id="se-filas" aria-labelledby="se-titulo"></div>
   <div class="se-ayuda" id="se-ayuda"></div>
   <label id="se-cierre"><input type="checkbox">Conectar la última con la primera</label>
   <div id="se-error" role="alert"></div>
  </section>`,()=>{
   try{
    guardar(ancla,ids(),cierre.checked);
   }catch(err){$('#se-error').textContent=err.message;return false}
  },'Conectar en orden');
 const $=q=>box.querySelector(q),lista=$('#se-filas'),todas=$('#se-todas');
 const aceptar=$('button[type=submit]'),cierre=$('#se-cierre input');
 const ids=()=>filas.filter(t=>elegidos.has(t.id)).map(t=>t.id);
 function empezar(tema){
  ancla=tema;
  const c=tema.ciclo,previas=c?.etapas.map(e=>e.id)||[];
  const hijos=p.nodes.filter(t=>t.parent===tema.id);
  fijos=new Set(previas);
  const seleccion=tema===padre&&marcadas;
  const inicio=seleccion?new Set([...seleccion,...previas]):fijos;
  const porId=new Map(hijos.map(t=>[t.id,t]));
  filas=Array.from(inicio,id=>porId.get(id)).concat(hijos.filter(t=>!inicio.has(t.id)));
  elegidos=new Set(seleccion?inicio:c?previas:filas.map(t=>t.id));
  const libre=seleccion&&idRuta&&p.secuencias?.find(r=>r.id===idRuta);
  cierre.checked=!!(libre?.cerrado||c?.enlaces.some(e=>e.de===previas.at(-1)&&e.a===previas[0]));
  for(const b of box.querySelectorAll('[data-base]'))b.setAttribute('aria-pressed',String((b.dataset.base==='hijos')===(tema===n)));
  $('#se-titulo').textContent=ancla.title;
  pintar();lista.scrollTop=0;
 }
 function pintar(){
  const cantidad=elegidos.size;
  let numero=0;
  $('#se-error').textContent='';
  lista.innerHTML=filas.map((t,i)=>{
   const marcado=elegidos.has(t.id),titulo=escape(t.title);
   return `<div class="se-fila" data-pos="${i}">
    <label><input type="checkbox" aria-label="${titulo}" ${marcado?'checked':''} ${fijos.has(t.id)?'disabled':''}>
    <span class="se-num">${marcado?++numero:'–'}</span><span>${titulo}</span></label>
    <button type="button" data-paso="-1" aria-label="Subir ${titulo}" ${i===0?'disabled':''}>↑</button>
    <button type="button" data-paso="1" aria-label="Bajar ${titulo}" ${i===filas.length-1?'disabled':''}>↓</button>
   </div>`;
  }).join('');
  todas.hidden=fijos.size===filas.length;
  todas.textContent=cantidad===filas.length?(fijos.size?'Solo etapas':'Desmarcar'):'Todas';
  $('#se-cierre').hidden=cantidad<2;
  if(cantidad<2)cierre.checked=false;
  aceptar.textContent=cantidad<2?'Empezar secuencia':'Conectar en orden';
  aceptar.disabled=!!filas.length&&!cantidad;
  $('#se-ayuda').textContent=!filas.length?'Escribí la primera etapa en el mapa. Enter continúa la secuencia.':
   cantidad<2?'Elegí las etapas. Podés seguir escribiendo en el mapa.':
   'Se conectarán '+cantidad+' etapas de arriba abajo. Usá ↑ y ↓ para cambiar el orden.'+(filas.length!==cantidad?' Las demás quedan aparte.':'');
 }
 for(const b of box.querySelectorAll('[data-base]'))b.onclick=()=>empezar(b.dataset.base==='hijos'?n:padre);
 todas.onclick=()=>{elegidos=new Set(elegidos.size===filas.length?fijos:filas.map(t=>t.id));pintar()};
 lista.onchange=e=>{
  const i=Number(e.target.closest('[data-pos]').dataset.pos),id=filas[i].id;
  if(e.target.checked)elegidos.add(id);else elegidos.delete(id);
  pintar();lista.children[i].querySelector('input').focus({preventScroll:true});
 };
 lista.onclick=e=>{
  const b=e.target.closest('[data-paso]');if(!b)return;
  const i=Number(b.closest('[data-pos]').dataset.pos),j=i+Number(b.dataset.paso);
  [filas[i],filas[j]]=[filas[j],filas[i]];
  pintar();
  const fila=lista.children[j],boton=fila.querySelector('[data-paso="'+b.dataset.paso+'"]');
  (boton.disabled?fila.querySelector('button:enabled'):boton)?.focus({preventScroll:true});
  fila.scrollIntoView({block:'nearest'});
 };
 empezar(marcadas?padre:origenSecuencia(p,n));
 aceptar.focus({preventScroll:true});
}

import {icon} from './mapa-icones.js';
import {guardarError,quitarError} from './mapa-errores.js';

// Acercar las dos vistas de la nota al primer cambio, incluso si está al
// final de un párrafo largo. El editor siempre presenta los textos enteros.
function recortes(antes,ahora){
 const a=Array.from(antes),b=Array.from(ahora);
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 let desde=i===a.length&&i===b.length?0:Math.max(0,i-19);
 while(desde>0&&i-desde<34&&!/\s/.test(a[desde-1]))desde--;
 return [a,b].map(t=>{
  const parte=t.slice(desde,desde+88).join('').replace(/\s+/g,' ').trim();
  return (desde?'… ':'')+parte+(desde+88<t.length?'…':'');
 });
}

export function hojasError(n,campo,esc,destino){
 const antes=n.errorInicial?.[campo];
 if(!antes)return '';
 const texto=n[campo],pendiente=!texto||texto===antes,titulo=campo==='title';
 const [original,actual]=titulo?[antes,texto]:recortes(antes,texto||antes);
 const valor=t=>titulo?'<strong><span class="title-text">'+esc(t)+'</span></strong>':'<span class="error-extracto">'+esc(t)+'</span>';
 const nombre=titulo&&destino&&destino.id===n.correccionId?'Ir a la palabra vinculada · '+esc(destino.title):'';
 const enlace=nombre?'<button type="button" class="cor-vinculo" aria-label="'+nombre+'" title="'+nombre+'">'+icon('link')+'</button>':'';
 return '<span class="error-hojas'+(titulo?'':' error-nota')+(pendiente?' error-pendiente':'')+'" data-error-field="'+campo+'" lang="es">'+
  '<span class="error-cara" title="'+(pendiente?'Escribir la corrección':'Corrección')+'">'+
   (pendiente?'Por corregir':valor(actual))+enlace+'</span>'+
  '<span class="error-fondo" title="Mi error inicial · Ver las dos respuestas">'+
   (pendiente?valor(original):'<span class="error-extracto">'+esc(original)+'</span>')+'</span></span>';
}

export function abrirError({n,campo,box,modal,obtener,guardar,palabra,elegir}){
 const datos={title:n.title,note:n.note},marcas={...n.errorInicial};
 const conNota=!!(n.note?.trim()||marcas.note);
 campo=campo||(marcas.note&&!marcas.title?'note':'title');
 const inicial=k=>marcas[k]||datos[k];
 const cambios={};
 for(const k of ['title','note'])cambios[k]=marcas[k]&&datos[k]!==marcas[k]?datos[k]:'';
 const inicio={...cambios},vinculo=n.correccionId;
 if(palabra)cambios.title=palabra;
 modal('Me equivoqué',
  '<section id="error-panel" lang="es">'+
   '<div class="error-campos" role="group" aria-label="Qué querés corregir" '+(conNota?'':'hidden')+'>'+
    '<button type="button" data-campo="title">Palabra</button><button type="button" data-campo="note">Nota</button></div>'+
   '<div class="error-frente"><label for="error-valor">Corrección</label><div id="error-control"></div></div>'+
   '<div class="error-detras"><b>Mi error inicial</b><div id="error-inicial" tabindex="0"></div></div>'+
   '<button type="button" id="error-elegir">'+icon('link')+'Elegir del mapa</button>'+
   '<p id="error-aviso" aria-live="polite"></p>'+
   '<button type="button" id="error-desvincular">Desvincular palabra</button>'+
   '<button type="button" id="error-quitar">Quitar marca</button>'+
  '</section>',()=>aplicar(false),'Guardar corrección');
 const panel=box.querySelector('#error-panel'),aviso=panel.querySelector('#error-aviso');
 const mapa=panel.querySelector('#error-elegir');
 const desvincular=panel.querySelector('#error-desvincular');
 const quitar=panel.querySelector('#error-quitar'),aceptar=box.querySelector('button[type=submit]');
 let entrada;
 function campos(){
  cambios[campo]=entrada.value;
  const modificados=Object.keys(cambios).filter(k=>cambios[k].trim()&&cambios[k].trim()!==inicio[k]);
  return modificados.length?modificados:[campo];
 }
 function aplicar(retirar){
  const actual=obtener(),elegidos=retirar?[campo]:campos();
  if(!actual||(elegidos.includes('title')&&actual.correccionId!==vinculo)||elegidos.some(k=>actual[k]!==datos[k]||actual.errorInicial?.[k]!==marcas[k])){
   aviso.textContent='La palabra o la nota cambió. Volvé a abrirla para revisar la última versión.';
   return false;
  }
  if(!retirar&&aceptar.disabled)return false;
  guardar(()=>{
   if(retirar==='vinculo')delete actual.correccionId;
   else if(retirar)quitarError(actual,campo);
   else for(const k of elegidos)guardarError(actual,k,cambios[k].trim()||inicial(k));
  });
  return true;
 }
 function estado(){
  const elegidos=campos(),[k]=elegidos,respuesta=cambios[k].trim(),pendiente=!respuesta||respuesta===inicial(k);
  aceptar.textContent=elegidos.length>1?'Guardar ambas':k!==campo?(k==='title'?'Guardar palabra':'Guardar nota'):
   pendiente?'Marcar para después':'Guardar corrección';
  aceptar.disabled=elegidos.length===1&&!!marcas[k]&&(!respuesta||respuesta===datos[k]);
  quitar.hidden=!marcas[campo]||elegidos.length>1||k!==campo;
  mapa.hidden=!elegir||campo!=='title'||cambios.note!==inicio.note||cambios.title!==inicio.title;
  desvincular.hidden=!vinculo||campo!=='title'||quitar.hidden||cambios.title!==inicio.title;
  aviso.textContent=!desvincular.hidden?'Desvincular conserva las dos respuestas. Quitar la marca conserva solo la corrección.':elegidos.length>1?'Se guardarán la palabra y la nota.':k!==campo?'Tenés una corrección en la otra pestaña.':
   marcas[campo]?'Quitar la marca conserva el texto actual.':
   pendiente?'Podés marcar el error ahora y corregirlo después.':'Tu primer intento quedará debajo de la corrección.';
 }
 function mostrar(k){
  if(entrada)cambios[campo]=entrada.value;
  campo=k;
  for(const b of panel.querySelectorAll('[data-campo]'))b.setAttribute('aria-pressed',String(b.dataset.campo===campo));
  entrada=document.createElement(campo==='title'?'input':'textarea');
  entrada.id='error-valor';entrada.maxLength=campo==='title'?120:16000;
  entrada.value=cambios[campo];entrada.placeholder='Escribí la respuesta correcta';
  entrada.autocomplete='off';entrada.oninput=estado;
  panel.querySelector('#error-control').replaceChildren(entrada);
  panel.querySelector('#error-inicial').textContent=inicial(campo);
  estado();entrada.focus();entrada.select();
 }
 for(const b of panel.querySelectorAll('[data-campo]'))b.onclick=()=>mostrar(b.dataset.campo);
 mapa.onclick=()=>{
  const actual=obtener();
  if(!actual||actual.title!==datos.title||actual.errorInicial?.title!==marcas.title||actual.correccionId!==vinculo){
   aviso.textContent='La palabra cambió. Volvé a abrirla para corregirla.';return;
  }
  box.close();elegir(actual);
 };
 desvincular.onclick=()=>{if(aplicar('vinculo'))box.close()};
 quitar.onclick=()=>{if(aplicar(true))box.close()};
 mostrar(campo);
}

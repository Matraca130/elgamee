import {registrarIntento,claveSimulacro} from './mapa-preguntas-progreso.js';
import {abrirPreguntas} from './mapa-preguntas.js?v=ia-1';
import {crearSorteo,puntos} from './mapa-parcial-banco.js';
import {icon} from './mapa-icones.js';

const sortear=crearSorteo();
const numero=n=>n.toLocaleString('es-AR');
const total=filas=>filas.reduce((n,f)=>n+puntos(f.marcas),0);
// La práctica se puede cerrar y retomar sin escribir sobre el mapa.
let ronda;
function iniciar(casos=sortear(),reintento=false){
 ronda={indice:0,reintento,filas:casos.map(c=>({c,texto:'',revela:false,marcas:c.criterios.map(()=>false)}))};
}
export function abrirParcial(){
 const abierto=document.getElementById('parcial-atlas');
 if(abierto)return abierto;
 if(!ronda)iniciar();
 const d=document.createElement('dialog');
 d.id='parcial-atlas';d.lang='es';d.setAttribute('aria-labelledby','pa-nombre');
 d.innerHTML=`<div class="pa-cab">${icon('book')}<h2 id="pa-nombre">Simulacro de parcial</h2>
  <button type="button" class="pq-abrir" aria-label="Preguntas por tema" aria-haspopup="dialog">${icon('pages')}<span>Por tema</span></button>
  <button type="button" aria-label="Cerrar simulacro">${icon('close')}</button></div>
  <div class="pa-banda" aria-hidden="true"></div><div class="pa-hoja"></div><div class="pa-pie"></div>`;
 const $=s=>d.querySelector(s),hoja=$('.pa-hoja'),pie=$('.pa-pie');
 function poner(en,tag,contenido,clase=''){
  const x=document.createElement(tag);
  x.className=clase;x.textContent=contenido;en.append(x);return x;
 }
 function accion(etiqueta,fn,primaria=true){
  const b=poner(pie,'button',etiqueta,primaria?'pa-principal':'');
  b.type='button';b.onclick=fn;
 }
 function mostrar(){
  hoja.replaceChildren();pie.replaceChildren();hoja.scrollTop=0;
  const {indice,filas,reintento}=ronda,f=filas[indice],n=filas.length;
  $('.pa-banda').innerHTML=filas.map((_,i)=>'<i class="'+(i<indice?'hecho':i===indice?'ahora':'')+'"></i>').join('');
  const max=n*2;
  const meta=poner(hoja,'div',reintento?'Reintento':'Segundo parcial','pa-meta');
  if(f){
   meta.textContent+=' · Pregunta '+(indice+1)+' de '+n;
   poner(meta,'span','2 puntos');
   poner(hoja,'h3',f.c.situacion);
   poner(hoja,'p',f.c.consigna,'pa-consigna');
   if(!f.revela){
    const label=poner(hoja,'label','Tu respuesta','pa-label');
    label.htmlFor='pa-texto';
    const t=poner(hoja,'textarea','');
    t.id='pa-texto';t.rows=5;t.placeholder='Escribí tu razonamiento o respondé en voz alta.';t.value=f.texto;
    t.oninput=()=>{f.texto=t.value};
    poner(pie,'span','Autocorrección · '+max+' puntos en total');
    accion('Ver criterios',()=>{f.revela=true;mostrar()});
   }else{
    if(f.texto.trim()){
     const detalle=poner(hoja,'details','','pa-propia');
     poner(detalle,'summary','Tu respuesta');
     poner(detalle,'p',f.texto);detalle.open=true;
    }
    const grupo=poner(hoja,'fieldset','');
    poner(grupo,'legend','Marcá lo que explicaste · 0,5 por criterio');
    const nota=poner(pie,'output','');
    const actualizar=()=>{nota.textContent=numero(puntos(f.marcas))+' / 2 puntos'};
    f.c.criterios.forEach((s,i)=>{
     const fila=poner(grupo,'label',''),ch=poner(fila,'input','');
     ch.type='checkbox';ch.checked=f.marcas[i];poner(fila,'span',s);
     ch.onchange=()=>{f.marcas[i]=ch.checked;actualizar()};
    });
    actualizar();poner(hoja,'small',f.c.fuente);
    accion(indice+1===n?'Ver resultado':'Siguiente pregunta',()=>{registrarIntento(claveSimulacro(f.c.tema),puntos(f.marcas)===2);ronda.indice++;mostrar()});
   }
  }else{
   meta.textContent+=' · Autoevaluación';
   const pendientes=filas.filter(x=>puntos(x.marcas)<2);
   poner(hoja,'h3',numero(total(filas))+' de '+max+' puntos','pa-nota');
   poner(hoja,'p',pendientes.length?'Abrí cada tema para revisar los criterios que te faltaron.':'Marcaste todos los criterios. Podés revisar tus respuestas por tema.','pa-consigna');
   for(const x of filas){
    const detalles=poner(hoja,'details','','pa-fila');
    const cab=poner(detalles,'summary',x.c.tema);
    poner(cab,'b',numero(puntos(x.marcas))+' / 2');
    poner(detalles,'p',x.c.situacion+' '+x.c.consigna);
    if(x.texto.trim())poner(detalles,'p',x.texto,'pa-respuesta');
    x.c.criterios.forEach((s,i)=>poner(detalles,'p',(x.marcas[i]?'✓ ':'Para repasar · ')+s,x.marcas[i]?'pa-bien':'pa-falta'));
   }
   accion('Nuevo parcial',()=>{iniciar();mostrar()},!pendientes.length);
   if(pendientes.length)accion('Repasar pendientes · '+pendientes.length,()=>{iniciar(pendientes.map(x=>x.c),true);mostrar()});
  }
  const foco=$('h3');foco.tabIndex=-1;foco.focus({preventScroll:true});
 }
 $('.pa-cab .pq-abrir').onclick=()=>abrirPreguntas();
 $('.pa-cab button:last-child').onclick=()=>d.close();
 d.addEventListener('close',()=>d.remove(),{once:true});
 document.body.append(d);d.showModal();mostrar();
 return d;
}

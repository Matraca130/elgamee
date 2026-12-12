import {icon} from './mapa-icones.js';
import {flechasDelMapa,practicarRuta} from './mapa-predecir.js?v=subciclos-1';

// La jerarquía agrupa palabras. Solo una flecha del ciclo o dos posiciones
// consecutivas de una secuencia permiten preguntar por un paso siguiente.
export function conexionesPalabra(pagina,id){
 const indice=new Map(pagina.nodes.map(n=>[n.id,n]));
 const nodo=indice.get(id);
 if(!nodo)return null;
 const padre=indice.get(nodo.parent);
 const ciclo=padre?.ciclo;
 const etapa=ciclo?.etapas.find(e=>e.id===id);
 const antes=new Map(),despues=new Map(),temas=new Map(),libres=new Map();
 function unir(grupo,destino,tipo,detalle=''){
  const otro=indice.get(destino);
  if(!otro||otro===nodo)return;
  if(!grupo.has(destino))grupo.set(destino,{nodo:otro,relaciones:[]});
  const relaciones=grupo.get(destino).relaciones;
  if(!relaciones.some(r=>r.tipo===tipo&&r.detalle===detalle))relaciones.push({tipo,detalle});
 }
 flechasDelMapa(pagina,(de,a,tipo,texto,i,total)=>{
  if(de===id)unir(despues,a,tipo,i?'Paso '+(i+1)+' de '+total:texto);
  if(a===id)unir(antes,de,tipo,i?'Paso '+i+' de '+total:texto);
 });
 // Una rama puede conservar su pertenencia al tema aun con la línea oculta.
 // Las etapas del tema se pueden visitar sin inventar enlaces entre ellas.
 const etapas=new Set(nodo.ciclo?.etapas.map(e=>e.id));
 for(const e of etapas)unir(temas,e,'Etapa del ciclo');
 for(const n of pagina.nodes)if(n.parent===id&&!etapas.has(n.id))unir(temas,n.id,'Subtema');
 for(const {a,b} of pagina.links??[]){
  if(a===id)unir(libres,b,'Enlace libre');
  if(b===id)unir(libres,a,'Enlace libre');
 }
 return {nodo,etapa,padre,antes:[...antes.values()],despues:[...despues.values()],
  temas:[...temas.values()],libres:[...libres.values()]};
}

export function preguntaPalabra({antes,despues,temas,libres,padre}){
 if(despues.length)return despues.length===1?'¿Qué paso sigue?':'¿Qué caminos siguen desde acá?';
 if(temas.length){
  if(temas.every(t=>t.relaciones[0].tipo==='Etapa del ciclo'))return '¿Qué etapas recordás de este ciclo?';
  return temas.length===1?'¿Qué subtema incluye?':'¿Qué subtemas incluye?';
 }
 if(libres.length)return libres.length===1?'¿Con qué otra palabra la relacionaste?':'¿Con qué palabras la relacionaste?';
 if(antes.length)return antes.length===1?'¿Cuál fue el paso anterior?':'¿Qué pasos llegan hasta acá?';
 return padre?'¿A qué tema pertenece?':'';
}

const nombre=n=>n.title?.trim()||'Sin título';
function elemento(tag,clase,texto){
 const el=document.createElement(tag);
 el.className=clase;
 if(texto)el.textContent=texto;
 return el;
}

function datos({nodo,etapa}){
 const info=elemento('div','xp-datos');
 if(etapa){
  const rasgos=elemento('div','xp-etapa');
  for(const [tipo,valor] of [['Lugar',etapa.lugar],['Hospedador',etapa.hospedador]]){
   if(!valor)continue;
   const item=elemento('span','');
   item.append(elemento('b','',tipo+' '),valor);
   rasgos.append(item);
  }
  if(etapa.infectante)rasgos.append(elemento('strong','','Forma infectante'));
  if(etapa.diagnostica)rasgos.append(elemento('strong','','Forma diagnóstica'));
  if(rasgos.childElementCount)info.append(rasgos);
 }
 if(nodo.note?.trim()){
  const nota=elemento('p','xp-nota',nodo.note.trim());
  if(nodo.note.length>180||nodo.note.split('\n').length>3){
   const detalle=elemento('details','');
   detalle.append(elemento('summary','','Leer mi apunte'),nota);
   info.append(detalle);
  }else info.append(nota);
 }
 return info;
}

export function explorarPalabra({pagina,id,animar=true,arte,repaso,estudar,recorrer=false}){
 if(document.getElementById('explorar-palabra'))return;
 let actual=conexionesPalabra(pagina,id);
 if(!actual)return;
 const dialog=elemento('dialog',animar?'':'mt-estatico');
 dialog.id='explorar-palabra';dialog.lang='es';
 dialog.setAttribute('aria-labelledby','xp-titulo');
 // Solo la plantilla, los iconos y el SVG del catálogo contienen HTML.
 // Los textos de mapas importados siempre se insertan como texto.
 dialog.innerHTML=`
  <div class="xp-barra">
   <button type="button" class="xp-volver">${icon('undo')}Volver</button>
   <strong>Conexiones</strong>
   <button type="button" class="xp-modo" aria-pressed="false" title="Ocultar conexiones y tratar de recordarlas">${icon('hidden')}Anticipar</button>
   <button type="button" class="xp-cerrar" aria-label="Cerrar exploración">${icon('close')}</button>
  </div>
  <div class="xp-cuerpo">
   <div class="xp-centro">
    <button type="button" class="xp-arte" aria-label="Explorar animación" aria-haspopup="dialog"></button>
    <h2 id="xp-titulo" tabindex="-1"></h2>
    <button type="button" class="xp-recorrer">${icon('flow')}Recorrer y predecir</button>
    <button type="button" class="xp-repetir" title="Repetir animación" aria-label="Repetir animación">${icon('play')}</button>
   </div>
   <div class="xp-rutas"></div>
  </div>
  <button type="button" class="xp-simulador" aria-haspopup="dialog">${icon('play')}Abrir simulador</button>`;
 const $=sel=>dialog.querySelector(sel);
 const volver=$('.xp-volver'),modo=$('.xp-modo'),rutas=$('.xp-rutas'),titulo=$('#xp-titulo');
 const historial=[];
 let anticipar=false;
 function explorar(destino,regreso=false){
  const siguiente=conexionesPalabra(pagina,destino);
  if(!siguiente)return;
  if(!regreso)historial.push(actual.nodo.id);
  actual=siguiente;
  pintar(regreso);
  titulo.focus({preventScroll:true});
 }
 function grupo(lista,rotulo,estilo){
  const g=elemento('section','xp-grupo xp-'+estilo);
  g.append(elemento('h3','',rotulo));
  for(const {nodo,relaciones} of lista){
   const boton=elemento('button','xp-palabra');
   boton.type='button';
   boton.append(elemento('span','',nombre(nodo)));
   for(const {tipo,detalle} of relaciones){
    if(tipo==='Subtema')continue;
    const d=elemento('small','',tipo);
    if(detalle)d.append(' · ',detalle);
    boton.append(d);
   }
   boton.onclick=()=>explorar(nodo.id);
   g.append(boton);
  }
  return g;
 }
 function revelar(){
  const {padre,antes,despues,temas,libres}=actual;
  const panel=elemento('div','xp-ramas');
  if(antes.length)panel.append(grupo(antes,antes.length===1?'Paso anterior':'Pasos anteriores','antes'));
  if(despues.length)panel.append(grupo(despues,despues.length===1?'Paso siguiente':'Caminos posibles','despues'));
  if(padre)panel.append(grupo([{nodo:padre,relaciones:[]}],'Pertenece a','padre'));
  if(temas.length)panel.append(grupo(temas,actual.nodo.ciclo?(actual.etapa?'Subciclo y detalles':'Incluye'):temas.length===1?'Subtema':'Subtemas','temas'));
  if(libres.length)panel.append(grupo(libres,'También se relaciona con','libres'));
  rutas.replaceChildren(datos(actual));
  if(panel.childElementCount)rutas.append(panel);
  else rutas.append(elemento('p','xp-vacio','Esta palabra todavía no tiene conexiones en el mapa.'));
 }
 function conexiones(revelado=false){
  const pregunta=preguntaPalabra(actual);
  modo.hidden=!pregunta;
  if(!anticipar||revelado||!pregunta)return revelar();
  const reto=elemento('div','xp-reto');
  const mostrar=elemento('button','','Revelar conexiones');
  mostrar.setAttribute('aria-describedby','xp-pregunta');
  mostrar.type='button';
  mostrar.onclick=()=>{
   revelar();
   const destino=rutas.querySelector('.xp-despues button,.xp-temas button,.xp-libres button')
    ??rutas.querySelector('.xp-palabra');
   destino?.focus();
  };
  const consigna=elemento('h3','',pregunta);
  consigna.id='xp-pregunta';
  reto.append(consigna,mostrar);
  rutas.replaceChildren(reto);
 }
 const puedeRecorrer=()=>actual.despues.length||actual.etapa&&actual.nodo.ciclo;
 function pintar(regreso=false){
  $('.xp-recorrer').hidden=!puedeRecorrer();
  volver.hidden=!historial.length;
  $('.xp-barra strong').hidden=!!historial.length;
  titulo.textContent=nombre(actual.nodo);
  const svg=arte?.(actual.nodo);
  const dibujo=$('.xp-arte');
  dibujo.innerHTML=svg||icon('flow');
  dibujo.disabled=!svg||!estudar;
  dibujo.onclick=()=>estudar?.(actual.nodo,dibujo.querySelector('svg')?.classList[1]?.slice(7));
  $('.xp-repetir').hidden=!svg||!animar;
  $('.xp-repetir').onclick=()=>{$('.xp-arte').innerHTML=svg};
  conexiones(regreso);
  $('.xp-cuerpo').scrollTop=0;
 }
 volver.onclick=()=>{if(historial.length)explorar(historial.pop(),true)};
 modo.onclick=()=>{
  anticipar=!anticipar;
  modo.setAttribute('aria-pressed',String(anticipar));
  conexiones();
  rutas.querySelector('.xp-reto button')?.focus();
 };
 $('.xp-cerrar').onclick=()=>dialog.close();
 $('.xp-simulador').hidden=!repaso;
 if(repaso)$('.xp-simulador').onclick=()=>repaso();
 let cerrarRuta;
 function regresar(){
  cerrarRuta?.();
  cerrarRuta=null;
  $('.xp-recorrer').focus({preventScroll:true});
 }
 function practicar(){
  if(!cerrarRuta&&puedeRecorrer()){
   cerrarRuta=practicarRuta({dialog,pagina,id:actual.nodo.id,animar,anticipar,volver:regresar});
  }
 }
 $('.xp-recorrer').onclick=practicar;
 dialog.onclose=()=>{cerrarRuta?.();dialog.remove()};

 pintar();
 document.body.append(dialog);
 dialog.showModal();
 if(recorrer)practicar();
}

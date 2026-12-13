import {icon} from './mapa-icones.js';
import {rootOf,makeNode,find,setOlvido,tieneOlvido} from './mapa-modelo.js?v=dictado-1';
import {personajes} from './mapa-estudio.js?v=dictado-1';
import {agregarEtapas,agregarRamasLibres,cicloCerrado,conectarEtapas,desconectarEtapas,quitarEtapa} from './mapa-ciclo-modelo.js?v=dictado-1';
import {ejemplo,aplicarPlantilla,plantillas,plantillaDe,leerSecuencia,ramaCiclo,esCicloCelular} from './mapa-ciclo-plantillas.js?v=ramas-1';
import {esc,dibujar,atajosEtapa} from './mapa-ciclo-vista.js?v=ramas-1';

const btn=(accion,figura,texto,clase='',atributos='')=>`<button type="button" data-bc="${accion}" class="${clase}" ${atributos}>${figura?icon(figura):''}${texto}</button>`;
const cerrar=btn('salir','close','','bc-salir','aria-label="Volver al mapa" title="Volver al mapa"');
const lista=(nombre,opciones)=>`<datalist id="${nombre}">${[...new Set(opciones.filter(Boolean))].map(s=>'<option value="'+esc(s)+'"></option>').join('')}</datalist>`;
const campo=(etiqueta,k,v,extra='')=>`<label>${etiqueta}<input maxlength="120" autocomplete="off" data-campo="${k}" value="${esc(v)}" ${extra}></label>`;
const crearAncla=p=>makeNode(p,rootOf(p),'Ciclo biológico','',{icon:'cycle'});
const numero=(c,id)=>c.etapas.findIndex(e=>e.id===id)+1;
const salidas=(c,id)=>c.enlaces.filter(l=>l.de===id);
// La relación es la pertenencia a una etapa, incluso si tiene otro nombre
// o si se abre directamente desde el mapa. Un hijo común no es un subciclo.
function cicloPadre(p,n){
 const padre=n?.parent&&find(p,n.parent);
 if(padre?.ciclo&&numero(padre.ciclo,n.id))return padre;
}

export function editorCiclo({page,paginas,commit,escribir,deshacer,abrirFicha,alSalir,ordenar,reverTermo,escreverTermo,explorar}){
 const dlg=document.createElement('dialog');
 dlg.id='bio-ciclo';dlg.lang='es';dlg.setAttribute('aria-labelledby','bc-titulo');
 document.body.append(dlg);
 const $=q=>dlg.querySelector(q);
 let paginaId,anclaId,actual,modelo,vista,conectando,tipoEntrada,repaso,ediciones,borrador,ultimoCampo,anuncio;
 let localizar,medidas,termoAnterior,antesDeVista,ultimoSubciclo;
 const contexto=()=>{
  if(vista)return vista;
  const p=page(),ancla=find(p,anclaId)||ramaCiclo(p);
  return {p,ancla};
 };
 function guardado(){
  const estado=$('.bc-guardado'),saved=document.getElementById('saved');
  if(!estado||!saved)return;
  estado.textContent=saved.textContent.trim();
  estado.classList.toggle('warn',saved.classList.contains('warn'));
 }
 new MutationObserver(guardado).observe(document.getElementById('saved'),{subtree:true,childList:true,attributes:true});
 function mensaje(texto){
  const el=$('.bc-aviso');if(!el)return;
  clearTimeout(anuncio);el.textContent=texto;el.hidden=false;
  anuncio=setTimeout(()=>el.hidden=true,3600);
 }
 // El texto pendiente pertenece a esta pestaña. Aún no es una etapa del libro.
 const claveBorrador=()=>'atlas-ciclo-borrador-v1:'+paginaId+':'+(anclaId??'');
 const pendientes=new Map();
 let recuperado='';
 function guardarBorrador(clave=claveBorrador(),texto=borrador){
  const dato=texto.trim()?{texto,actual,tipoEntrada}:null;
  try{
   if(dato)sessionStorage.setItem(clave,JSON.stringify(dato));
   else sessionStorage.removeItem(clave);
   pendientes.delete(clave);
  }catch{pendientes.set(clave,dato)}
 }
 function recuperarBorrador(ancla){
  borrador=recuperado='';
  try{
   const clave=claveBorrador();
   const dato=pendientes.has(clave)?pendientes.get(clave):JSON.parse(sessionStorage.getItem(clave));
   if(typeof dato?.texto!=='string'||!dato.texto.trim()||dato.texto.length>16000)return;
   borrador=dato.texto;
   recuperado='Borrador recuperado. Enter para agregar.';
   if(ancla?.ciclo?.etapas.some(e=>e.id===dato.actual)){
    actual=dato.actual;
    // Las pestañas anteriores guardaban la ruta alternativa como un booleano.
    tipoEntrada=dato.tipoEntrada==='libre'?'libre':dato.tipoEntrada==='rama'||dato.rama===true?'rama':'siguiente';
   }else if(!dato.actual&&!ancla?.ciclo&&dato.tipoEntrada==='libre')tipoEntrada='libre';
   else if(dato.actual)recuperado='Borrador recuperado. Revisá dónde insertarlo.';
  }catch{/* Un borrador ilegible no impide abrir el ciclo. */}
 }
 const retornos=new Map();
 function cargarNivel(ancla,id){
  anclaId=ancla?.id;
  actual=ancla?.ciclo?.etapas.some(e=>e.id===id)?id:ancla?.ciclo?.etapas.at(-1)?.id;
  modelo=vista=repaso=ultimoCampo=null;conectando=false;tipoEntrada='siguiente';
  recuperarBorrador(ancla);
 }
 function iniciar(n,origen){
  const p=page(),padre=cicloPadre(p,n);
  paginaId=p.id;ediciones=0;retornos.clear();ultimoSubciclo=null;
  const ancla=origen==='subciclo'&&padre?n:origen==='etapa'&&padre?padre:ramaCiclo(p,n);
  cargarNivel(ancla,ancla===n&&padre?n.ciclo?.etapas[0]?.id:n?.id);
 }
 function abrir(n,clave,origen){
  localizar=undefined;
  iniciar(n,origen);
  if(Object.hasOwn(plantillas,clave))previsualizar(clave);
  else pintar();
  if(!dlg.open)dlg.showModal();
  grafico();mostrarActual();
  if(!contexto().ancla?.ciclo&&innerWidth>760)$('#bc-nueva')?.focus();
 }
 function entrar(n){
  const {p,ancla}=contexto();
  if(vista||conectando||!n||!ancla||cicloPadre(p,n)!==ancla)return;
  if(repaso&&(!repaso.has(n.id)||!n.ciclo))return;
  const practica=repaso;
  retornos.set(ancla.id,{repaso,ediciones,scroll:$('.bc-mapa')?.scrollTop||0});
  cargarNivel(n,n.ciclo?.etapas[0]?.id);
  if(practica){repaso=new Set();actual=n.ciclo.etapas[0].id}
  pintar(true);mostrarActual();
  const foco=n.ciclo?$('[data-etapa][aria-pressed=true]'):$('#bc-nueva');
  foco?.focus?.({preventScroll:true});
 }
 function subir(){
  const {p,ancla}=contexto(),padre=cicloPadre(p,ancla);
  if(vista||!padre)return;
  const retorno=retornos.get(padre.id);
  retornos.delete(padre.id);
  cargarNivel(padre,ancla.id);
  if(retorno?.repaso){
   repaso=new Set(padre.ciclo.etapas.filter(e=>retorno.repaso.has(e.id)).map(e=>e.id));
  }
  // No mover el punto de inserción de un borrador al explorar otra tarjeta.
  if(repaso||!borrador)actual=ancla.id;
  pintar(true);
  if(retorno)$('.bc-mapa').scrollTop=retorno.scroll;
  mostrarActual();
  $('[data-etapa][aria-pressed=true]')?.focus?.({preventScroll:true});
 }
 function previsualizar(clave){
  if(!vista)antesDeVista={actual,tipoEntrada};
  modelo=clave;vista=ejemplo(plantillas[clave]);
  actual=vista.ancla.ciclo.etapas[0].id;
  repaso=null;conectando=false;tipoEntrada='siguiente';pintar();
  mostrarActual();
  $('[data-bc=recorrer]')?.focus({preventScroll:true});
 }
 function volver(){
  if(paginaId!==page().id||anclaId&&!find(page(),anclaId))iniciar();
  else{
   actual=antesDeVista.actual;tipoEntrada=antesDeVista.tipoEntrada;
   modelo=vista=repaso=null;
  }
  pintar();mostrarActual();
  ($('[data-bc=plantillas]')||$('[data-bc=ejemplo]'))?.focus({preventScroll:true});
 }
 function destino(){
  const p=page();
  if(plantillaDe(p)===modelo)return p;
  return paginas().find(q=>plantillaDe(q)===modelo&&ramaCiclo(q)?.ciclo)
   ||paginas().find(q=>plantillaDe(q)===modelo);
 }
 function aplicar(){
  const ficha=destino(),base=plantillas[modelo];
  if(ficha===page()&&ramaCiclo(ficha)?.ciclo){volver();return}
  if(ficha!==page())abrirFicha(ficha,base.personaje);
  iniciar();
  if(!contexto().ancla?.ciclo)sumar(base,'plantilla');
  else pintar();
 }
 function cambiar(fn){
  if(vista||paginaId!==page().id)throw Error('Volvé a abrir el ciclo desde tu mapa.');
  commit(fn);ediciones++;ultimoCampo=null;
 }
 function puedeDeshacer(p,ancla){
  const padre=cicloPadre(p,ancla);
  return ediciones>(retornos.get(padre?.id)?.ediciones||0);
 }
 function sumar(datos,modo,confirmarTexto=false){
  const {p,ancla}=contexto(),clave=claveBorrador();
  if(!ancla?.ciclo&&cicloPadre(p,ancla)&&datos.length>1)modo='cerrado';
  let ids;
  cambiar(()=>{
   const lugar=ancla||crearAncla(p);
   ids=modo==='plantilla'?aplicarPlantilla(p,lugar,datos):agregarEtapas(p,lugar,datos,actual||'',modo);
   anclaId=lugar.id;
   if(cicloPadre(p,lugar))ultimoSubciclo=lugar.id;
  });
  if(confirmarTexto||clave!==claveBorrador())guardarBorrador(clave,'');
  if(confirmarTexto)borrador=recuperado='';
  tipoEntrada='siguiente';conectando=false;actual=modo==='plantilla'?ids[0]:ids.at(-1);
  pintar();mostrarActual();
  if(modo!=='plantilla')$('#bc-nueva')?.focus({preventScroll:true});
  if(confirmarTexto&&escreverTermo){
   for(const id of ids)escreverTermo(find(p,id),undefined,$('[data-etapa="'+id+'"]'));
  }
 }
 function sumarLibres(texto){
  const {p,ancla}=contexto(),clave=claveBorrador();
  const titulos=texto.split(/\r?\n|→|->|⇒|⟶/).map(t=>t.trim()).filter(Boolean);
  if(!titulos.length)throw Error('Escribí al menos una rama.');
  if(titulos.some(t=>t.length>120))throw Error('Usá hasta 120 caracteres por rama.');
  let nuevas;
  cambiar(()=>{
   const lugar=ancla||crearAncla(p);
   const origen=lugar.ciclo?find(p,actual):lugar;
   nuevas=agregarRamasLibres(p,origen,titulos);
   anclaId=lugar.id;
  });
  guardarBorrador(clave,'');
  borrador=recuperado='';
  pintar();mostrarActual();
  $('#bc-nueva')?.focus({preventScroll:true});
  // Confirmar en la propia línea de ayuda, sin cubrir el próximo texto.
  const ayuda=$('.bc-ayuda-libre');
  if(ayuda)ayuda.textContent=(nuevas.length===1?'Rama añadida.':nuevas.length+' ramas añadidas.')+' Enter agrega otra en el mismo punto.';
  for(const n of nuevas)escreverTermo?.(n,undefined,$('[data-rama-id="'+n.id+'"]'));
 }
 function pasoEditable(id){
  if(vista||repaso||conectando||paginaId!==page().id)return;
  const c=find(page(),anclaId)?.ciclo;
  if(c&&numero(c,id))return c;
 }
 const atajos=atajosEtapa(dlg,id=>{
  const c=pasoEditable(id);
  if(!c)return;
  const n=find(page(),id);
  const accion=(clave,simbolo,texto,titulo)=>btn(clave,simbolo,texto,'',
   `data-paso="${id}" title="${titulo}" aria-label="${titulo} · ${esc(n.title)}"`);
  return `<div class="bc-rapidas" role="group" aria-label="Acciones de la etapa ${numero(c,id)}">
   ${accion('siguiente','plus','Etapa','Agregar etapa a continuación')}
   ${accion('subciclo','cycle','Subciclo',n.ciclo?'Abrir subciclo':'Crear subciclo')}
   ${accion('libre','tree','Rama libre','Agregar rama sin secuencia')}
   ${accion('rama','flow','<span>Ruta</span>','Crear una ruta alternativa con etapas')}
   ${c.etapas.length>1?accion('conectar','link','<span>Conectar</span>','Conectar con otra etapa'):''}
  </div>`;
 });
 function grafico(soloTamano=false){
  const mapa=$('.bc-mapa');
  if(!dlg.open||!mapa)return;
  const w=mapa.clientWidth,h=mapa.clientHeight;
  if(!w||!h)return;
  // La primera notificación suele repetir el dibujo recién realizado.
  // No reemplazar el botón que está recibiendo el clic o el foco.
  if(soloTamano&&medidas?.mapa===mapa&&medidas.w===w&&medidas.h===h)return;
  atajos.ocultar();
  medidas={mapa,w,h};
  const {p,ancla}=contexto();
  if(ancla?.ciclo)dibujar(mapa,p,ancla,actual,conectando,repaso);
 }
 function mostrarActual(){
  const el=$('[data-etapa][aria-pressed=true]');
  el?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 const observer=new ResizeObserver(()=>grafico(true));
 function ramasDe(p,n){
  if(!n)return [];
  const etapas=new Set(n.ciclo?.etapas.map(e=>e.id));
  return p.nodes.filter(t=>t.parent===n.id&&!etapas.has(t.id));
 }
 function listaLibre(ramas){
  if(!ramas.length)return '';
  return `<div class="bc-libres"><h4>Ramas libres · ${ramas.length}</h4>
   <div>${ramas.map(n=>btn('ver-rama','scope',esc(n.title),'',
    'data-rama-id="'+n.id+'" title="Ver en el mapa · '+esc(n.title)+'"')).join('')}</div></div>`;
 }
 function entrada(p,ancla){
  const c=ancla?.ciclo,libre=tipoEntrada==='libre',ruta=tipoEntrada==='rama';
  const disponibles=ramasDe(p,ancla);
  const desde=c?numero(c,actual)+' · '+esc(find(p,actual)?.title):esc(ancla?.title||'Ciclo biológico');
  const referencia=libre?'Sin secuencia desde '+desde:ruta?'Rama desde '+desde:c?'Después de '+desde:'Escribí una etapa o pegá una secuencia';
  const modo=(tipo,icono,nombre,ayuda)=>btn(tipo,icono,nombre,'','aria-pressed="'+(tipoEntrada===tipo)+'" title="'+ayuda+'"');
  return `<form class="bc-entrada">
   <div class="bc-fila bc-opciones"><label for="bc-nueva">${referencia}</label>
    <div role="group" aria-label="Cómo agregar">
     ${modo('siguiente','plus',c?'Etapa':'Secuencia','Continuar en orden')}
     ${c?modo('rama','flow','Ruta','Crear una ruta alternativa con etapas'):''}
     ${modo('libre','tree','Rama libre','Agregar sin número ni flecha de secuencia')}
    </div>
   </div>
   <div class="bc-fila"><textarea rows="${c?1:3}" id="bc-nueva" maxlength="16000" placeholder="${libre?'Una rama por línea':c?'Nombre de la etapa':esCicloCelular(ancla)?'G1 → S → G2 → M':'Huevo → Larva → Adulto'}" enterkeyhint="next"></textarea>
   <button type="submit" class="primary">${icon('plus')}${c||libre?'Añadir':'Crear'}</button></div>
   <small class="${libre?'bc-ayuda-libre':''}" aria-live="polite">${libre?'Cada línea sale del mismo punto, sin numeración. Enter agrega otra rama.':ruta?'Abrí un camino alternativo con etapas numeradas. Shift + Enter separa las etapas.':'Enter agrega · Shift + Enter separa etapas · También podés usar <b>Etapa | Lugar | Hospedador</b>'}</small>
   ${!c?listaLibre(disponibles):''}
   ${!libre&&disponibles.length?`<details class="bc-existentes"><summary>Usar subtópicos del mapa (${disponibles.length})</summary>
   <div>${disponibles.map(n=>btn('usar','plus',esc(n.title),'','data-id="'+n.id+'"')).join('')}${disponibles.length>1?btn('todos','check','Añadir los '+disponibles.length,'','data-ids="'+disponibles.map(n=>n.id).join(',')+'"'):''}</div></details>`:''}
  </form>`;
 }
 function inicio(p,ancla,padre){
  if(padre)return `<div class="bc-inicio"><section>
   <h3>Subciclo de «${esc(ancla.title)}»</h3>
   <p>Con Secuencia, dos o más etapas juntas cierran el subciclo. Con Rama libre, cada palabra sale por separado de la etapa.</p>
   ${entrada(p,ancla)}
  </section></div>`;
  const favorita=plantillaDe(p);
  const claves=Object.keys(plantillas).sort((a,b)=>Number(b===favorita)-Number(a===favorita));
  return `<div class="bc-inicio"><section>
   <h3>Armá el recorrido</h3>
   <p>Una secuencia conecta las etapas en orden. También podés crear ramas libres y combinarlas con las etapas cuando quieras.</p>
   ${ancla&&p.nodes.some(t=>t.parent===ancla.id)?`<div class="bc-oferta"><strong>${esc(ancla.title)}</strong>Ya tenés ramas escritas. ${btn('ordenar','cycle','Conectar en orden','bc-ordenar')}</div>`:''}
   ${entrada(p,ancla)}
   <h4>Plantillas editables</h4>
   <div class="bc-modelos">${claves.map(k=>{
    const m=plantillas[k];
    return btn('ejemplo','',`<img alt="" src="./${personajes.get(m.personaje).imagen}"><span><strong>${m.nombre}</strong><small>${m.alias}</small><em>Ver ${m.etapas.length} etapas</em></span>`,'','data-clave="'+k+'"');
   }).join('')}</div>
   </section></div>`;
 }
 function marcas(p,n){
  const olvido=tieneOlvido(p,n);
  return `<div class="bc-fila bc-acciones">
   ${btn('memoria','flag','Memoria','bc-mem','aria-pressed="'+!!n.forgot+'"')}
   ${btn('olvido','doubt',olvido?'Ya lo recuerdo':'No me acuerdo','bc-olv','aria-pressed="'+olvido+'"')}
  </div>`;
 }
 function ficha(p,ancla){
  const c=ancla.ciclo,n=find(p,actual),et=c.etapas.find(e=>e.id===actual);
  const num=numero(c,actual),destinos=salidas(c,actual);
  const leyenda=`<h3>Etapa ${num} <small>de ${c.etapas.length}</small></h3>`;
  const cantidad=n.ciclo?.etapas.length;
  const subciclo=btn('subciclo',cantidad?'cycle':'plus',cantidad?'Abrir subciclo <span>'+cantidad+(cantidad===1?' etapa':' etapas')+'</span>':'Crear subciclo','bc-interno',conectando?'disabled':'');
  if(repaso){
   const mostrada=repaso.has(actual);
   const siguiente=proximaEtapa(c);
   const paso=destinos.some(d=>d.a===siguiente?.id)?'Siguiente':'Otra etapa';
   return `<div class="bc-repaso">${leyenda}<p>${repaso.size} de ${c.etapas.length} reveladas</p>
   <progress max="${c.etapas.length}" value="${repaso.size}"></progress>
   ${mostrada?`<h3>${esc(n.title)}</h3><p>${esc([et.lugar,et.hospedador,n.note].filter(Boolean).join(' · '))}</p>
   ${destinos.map(d=>'<p>'+esc(d.texto||'Sigue')+' → '+numero(c,d.a)+'</p>').join('')||'<p>Esta rama termina acá.</p>'}`:'<p>¿Qué etapa es? Recordá dónde se encuentra y con qué otras etapas se conecta.</p>'}
   ${mostrada&&cantidad&&!vista?subciclo:''}
   ${!vista?marcas(p,n):''}
   ${mostrada?btn('avanzar',siguiente?'play':'cycle',siguiente?paso:'Volver a practicar','primary'):btn('revelar','eye','Revelar etapa','primary')}
   </div>`;
  }
  if(vista){
   const m=plantillas[modelo],dest=destino(),guardado=dest&&ramaCiclo(dest)?.ciclo;
   const accion=guardado?'Abrir mi ciclo':dest===page()?'Usar en esta ficha':dest?'Usar en '+esc(rootOf(dest).title):'Crear ficha de '+m.nombre.split(' ')[0];
   return `<div class="bc-modelo-detalle">
    <h3>Vista previa</h3><p>${guardado?'Ya tenés un ciclo guardado en esta ficha. Podés abrirlo sin reemplazarlo.':'Podés practicar sin guardar. Al usar la plantilla, vas a poder editar las etapas y sus flechas.'}</p>
    ${btn('aplicar','',accion,'primary')}${btn('volver','','Volver a mi mapa')}
    <hr>${leyenda}<h4>${esc(n.title)}</h4><p>${esc([et.lugar,et.hospedador].filter(Boolean).join(' · '))}</p>
    ${destinos.map(d=>'<p>'+esc(d.texto)+' → '+esc(find(p,d.a).title)+'</p>').join('')||'<p>Esta rama termina acá.</p>'}
    <a href="${m.fuente}" target="_blank" rel="noopener">Fuente · CDC DPDx</a></div>`;
  }
  return `<div class="bc-fila">${leyenda}${btn('localizar','scope','Ver en mapa')}</div>
   ${subciclo}
   ${!conectando?listaLibre(ramasDe(p,n)):''}
   ${campo('Forma o etapa','title',n.title,'required')}
   ${campo('Lugar','lugar',et.lugar,'list="bc-lugares" placeholder="Ej. intestino delgado"')}
   ${lista('bc-lugares',[...c.etapas.map(e=>e.lugar),'Suelo','Agua','Intestino delgado','Ciego','Colon','Hígado','Pulmones','Sangre','Músculo','Piel','Heces'])}
   ${campo('Hospedador o ambiente','hospedador',et.hospedador,'list="bc-hosts" placeholder="Ej. humano · definitivo"')}
   ${lista('bc-hosts',[...c.etapas.map(e=>e.hospedador),'Ambiente','Humano · definitivo','Humano · intermediario','Humano · accidental','Hospedador definitivo','Hospedador intermediario','Vector','Reservorio'])}
   <div class="bc-fila bc-acciones">${btn('infectante','','Infectante','bc-inf','aria-pressed="'+et.infectante+'"')}${btn('diagnostica','','Diagnóstica','bc-diag','aria-pressed="'+et.diagnostica+'"')}</div>
   <hr><div class="bc-fila"><h4>Flechas de salida</h4>${btn('conectar','link',conectando?'Cancelar':'Conectar','','aria-pressed="'+conectando+'" '+(c.etapas.length<2?'disabled':''))}</div>
   ${destinos.map(d=>`<div class="bc-fila bc-conexion">${campo('A '+numero(c,d.a)+' · '+esc(find(p,d.a).title),'evento',d.texto,'data-fin="'+d.a+'" placeholder="¿Qué sucede?"')}${btn('desconectar','unlinked','','','data-fin="'+d.a+'" aria-label="Quitar flecha a '+numero(c,d.a)+'" title="Quitar flecha"')}</div>`).join('')}
   ${!destinos.length?'<small>Agregá una etapa o conectá otra del recorrido.</small>':''}
   ${num!==1&&c.etapas.length===c.enlaces.length&&c.etapas.every((e,i)=>c.enlaces.some(l=>l.de===e.id&&l.a===c.etapas[(i+1)%c.etapas.length].id))?btn('inicio','cycle','Empezar el ciclo aquí','bc-inicio-aqui'):''}
   <hr>${marcas(p,n)}
   <details class="bc-nota" ${n.note?'open':''}><summary>Anotación del mapa</summary><textarea rows="3" aria-label="Anotación" maxlength="16000" data-campo="note">${esc(n.note)}</textarea></details>
   ${btn('retirar','minus','Quitar del ciclo','bc-retirar')}<small>El subtópico y sus notas quedan en el mapa.</small>`;
 }
 function proximaEtapa(c){
  const proxima=salidas(c,actual).find(d=>!repaso.has(d.a));
  return proxima?c.etapas.find(e=>e.id===proxima.a):c.etapas.find(e=>!repaso.has(e.id));
 }
 function opcionesCiclo(c,p,padre){
  if(repaso||conectando)return '';
  const haySalida=salidas(c,actual).length||find(p,actual)?.ciclo;
  const recorrido=explorar&&(c.enlaces.length||haySalida)?btn('recorrer','play',haySalida?'Recorrer y predecir':'Recorrer desde el inicio','bc-recorrer','aria-haspopup="dialog"'):'';
  if(padre)return recorrido;
  const opciones=Object.keys(plantillas).map(k=>`<option value="${k}" ${modelo===k?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('');
  return `${recorrido}<select data-bc="plantillas" aria-label="Ver una plantilla"><option value="" disabled ${vista?'':'selected'}>Plantillas</option>${opciones}</select>`;
 }
 function pintar(cambioNivel=false){
  atajos.ocultar();
  observer.disconnect();ultimoCampo=null;
  const {p,ancla}=contexto(),c=ancla?.ciclo;
  const padre=!vista&&cicloPadre(p,ancla);
  if(!vista&&anclaId!==ancla?.id){
   anclaId=ancla?.id;actual=null;tipoEntrada='siguiente';
   recuperarBorrador(ancla);
  }
  if(c&&!c.etapas.some(e=>e.id===actual))actual=c.etapas.at(-1).id;
  if(!c){actual=null;repaso=null;conectando=false;if(tipoEntrada==='rama')tipoEntrada='siguiente'}
  const estado=c&&cicloCerrado(ancla);
  const puedeCerrar=c&&c.etapas.length>=2&&!estado&&!vista&&!repaso;
  const cuerpo=cambioNivel?0:$('.bc-cuerpo')?.scrollTop||0;
  const previo=cambioNivel?0:$('.bc-mapa')?.scrollTop||0;
  const scroll=cambioNivel?0:$('.bc-lateral')?.scrollTop||0;
  dlg.innerHTML=`<div class="bc-cab">
    <div class="bc-insignia">${icon('cycle')}</div>
    <div class="bc-tit"><h2 id="bc-titulo">${padre?'Subciclo':esCicloCelular(ancla)?'Ciclo celular':'Ciclo biológico'}</h2><span>${esc(padre?ancla.title:rootOf(p).title)}</span></div>
    ${c?`<span class="bc-estado ${estado?'cerrado':''}">${estado?'Cerrado':'Abierto'} · ${c.etapas.length} ${c.etapas.length===1?'etapa':'etapas'}</span>`:''}
    <span class="space"></span>
    ${!vista?'<span class="bc-guardado"></span>':''}
    ${!vista&&!repaso?btn('deshacer','undo','','','title="Deshacer" aria-label="Deshacer" '+(puedeDeshacer(p,ancla)?'':'disabled')):''}
    ${c?btn('repaso',repaso?'edit':'eye',repaso?'Terminar':'Repasar','','aria-pressed="'+!!repaso+'"'):''}
    ${cerrar}</div>
   ${padre?`<nav class="bc-vuelta" aria-label="Nivel del ciclo">
    ${btn('subir','cycle','Volver a la etapa '+numero(padre.ciclo,ancla.id),'','title="Volver a '+esc(ancla.title)+' (Esc)"')}
    <span>${esc(padre.title)}</span>
   </nav>`:''}
   ${!c?inicio(p,ancla,padre):`<div class="bc-cuerpo">
    <div class="bc-trabajo">
     <div class="bc-sub"><span>${conectando?'Tocá la etapa de destino':repaso?'Elegí una etapa para recordar':vista?'Plantilla · '+plantillas[modelo].alias:'Tocá una etapa o una transición para editarla'}</span>
      ${opcionesCiclo(c,p,padre)}
      ${!vista&&!repaso&&!conectando?btn('ordenar','cycle','Ordenar','bc-ordenar'):''}
      ${puedeCerrar?btn('cerrar','cycle',padre?'Cerrar subciclo':'Cerrar ciclo','bc-cerrar','title="Unir la última etapa con la primera"'):''}
      ${conectando?btn('conectar','','Cancelar'):''}</div>
     <div class="bc-mapa" role="group" aria-label="Recorrido del ciclo"></div>
     ${vista||repaso?'':entrada(p,ancla)}
    </div>
    <section class="bc-lateral" aria-label="Detalle de la etapa">${ficha(p,ancla)}</section>
   </div>`}
   <div role="status" class="bc-aviso" hidden></div>`;
  const nueva=$('#bc-nueva');
  if(nueva&&borrador){
   nueva.value=borrador;
   guardarBorrador();
   if(recuperado){mensaje(recuperado);recuperado=''}
  }
  guardado();
  const mapa=$('.bc-mapa');
  if(mapa){
   grafico();observer.observe(mapa);mapa.scrollTop=previo;
   $('.bc-cuerpo').scrollTop=cuerpo;
   if(!repaso&&!vista)$('.bc-lateral').scrollTop=scroll;
  }
 }
 function repasar(){
  conectando=false;tipoEntrada='siguiente';
  repaso=new Set();actual=contexto().ancla.ciclo.etapas[0].id;
  pintar();mostrarActual();
 }
 function terminarRepaso(){
  repaso=null;
  if(!vista&&borrador.trim())recuperarBorrador(contexto().ancla);
 }
 function seleccionar(id,fin){
  const {ancla}=contexto();
  if(conectando){
   if(id===actual)return;
   if(!salidas(ancla.ciclo,actual).some(e=>e.a===id))cambiar(()=>conectarEtapas(ancla,actual,id));
   fin=id;conectando=false;
  }else actual=id;
  if(fin||tipoEntrada!=='libre')tipoEntrada='siguiente';
  pintar();
  const lateral=$('.bc-lateral');
  if(lateral)lateral.scrollTop=0;
  if(fin&&!vista&&!repaso)$('[data-campo=evento][data-fin="'+fin+'"]')?.focus();
  else if(innerWidth<850)lateral?.scrollIntoView({block:'nearest'});
 }
 dlg.addEventListener('submit',e=>{
  e.preventDefault();
  try{
   const texto=$('#bc-nueva').value;
   if(tipoEntrada==='libre')sumarLibres(texto);
   else sumar(leerSecuencia(texto),tipoEntrada==='rama'?'rama':'insertar',true);
  }catch(error){mensaje(error.message)}
 });
 dlg.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&atajos.cerrar()){e.preventDefault();return}
  if(e.target.id==='bc-nueva'&&e.key==='Enter'&&!e.shiftKey){
   e.preventDefault();e.target.form.requestSubmit();
  }else if(e.target.dataset.campo&&e.target.tagName==='INPUT'&&e.key==='Enter'){
   e.preventDefault();$('#bc-nueva')?.focus();
  }
 });
 dlg.addEventListener('focusout',e=>{
  if(e.target.dataset.dgPausa)return;
  if(e.target.dataset.campo==='title'&&!e.target.value.trim())e.target.value=find(page(),actual)?.title||'';
  const anterior=ultimoCampo===e.target?termoAnterior:null;
  ultimoCampo=termoAnterior=null;
  if(anterior&&paginaId===page().id&&!vista&&!repaso){
   const n=find(page(),actual);
   if(n&&(n.title!==anterior.title||n.note!==anterior.note))escreverTermo?.(n,anterior,e.target);
  }
 });
 dlg.addEventListener('input',e=>{
  const el=e.target,k=el.dataset.campo;
  if(el.id==='bc-nueva'){
   if(!vista&&!repaso&&paginaId===page().id){borrador=el.value;guardarBorrador()}
   return;
  }
  if(!k||vista||repaso||paginaId!==page().id)return;
  const {p,ancla}=contexto(),c=ancla.ciclo,n=find(p,actual);
  const obj=k==='evento'?salidas(c,actual).find(d=>d.a===el.dataset.fin):
   ['title','note'].includes(k)?n:c.etapas.find(et=>et.id===actual);
  const propiedad=k==='evento'?'texto':k,valor=k==='title'?el.value.trim():el.value;
  if(!obj||(k==='title'&&!valor)||obj[propiedad]===valor)return;
  // El campo registra un solo paso en Deshacer. Se guarda cada pulsación.
  const nuevo=ultimoCampo!==el;
  if(nuevo)termoAnterior=escreverTermo&&obj===n?{title:n.title,note:n.note}:null;
  escribir(()=>obj[propiedad]=valor,nuevo);
  if(nuevo){ediciones++;ultimoCampo=el;$('[data-bc=deshacer]').disabled=false}
  if(k==='title'){
   const prefijo=tipoEntrada==='libre'?'Sin secuencia desde ':tipoEntrada==='rama'?'Rama desde ':'Después de ';
   $('label[for=bc-nueva]').textContent=prefijo+numero(c,actual)+' · '+valor;
  }
  if(k!=='note')grafico();
 });
 dlg.addEventListener('change',e=>{
  const {target}=e;
  if(target.dataset.bc==='plantillas'&&Object.hasOwn(plantillas,target.value))previsualizar(target.value);
 });
 dlg.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {p,ancla}=contexto(),c=ancla?.ciclo,n=find(p,actual);
  const {bc,etapa,evento,fin,paso}=b.dataset;
  try{
   if(etapa||evento){seleccionar(etapa||evento,fin);return}
   if(paso){
    if(!pasoEditable(paso))return;
    // Al entrar en un subciclo dejamos intacta la inserción del nivel anterior.
    if(bc==='subciclo'){entrar(find(p,paso));return}
    actual=paso;tipoEntrada='siguiente';
   }
   switch(bc){
    case 'salir':dlg.close();return;
    case 'subciclo':entrar(b.dataset.id?find(p,b.dataset.id):n);return;
    case 'subir':subir();return;
    case 'ordenar':
     if(!ancla||vista||repaso)return;
     dlg.addEventListener('close',()=>{if(page()===p)ordenar(ancla)},{once:true});
     dlg.close();return;
    case 'ejemplo':previsualizar(b.dataset.clave);return;
    case 'volver':volver();return;
    case 'recorrer':{
     const origenes=new Set(c.enlaces.map(d=>d.de));
     const de=origenes.has(actual)||n.ciclo?actual:c.etapas.find(e=>origenes.has(e.id))?.id;
     if(de)explorar?.(p,de);
     return;
    }
    case 'aplicar':aplicar();return;
    case 'siguiente':case 'rama':case 'libre':
     tipoEntrada=bc;conectando=false;pintar();mostrarActual();$('#bc-nueva').focus();return;
    case 'ver-rama':{
     const origen=c?n:ancla;
     if(ramasDe(p,origen).some(t=>t.id===b.dataset.ramaId)){
      localizar=b.dataset.ramaId;dlg.close();
     }
     return;
    }
    case 'usar':case 'todos':sumar((b.dataset.ids||b.dataset.id).split(',').map(id=>({id})),tipoEntrada==='rama'?'rama':'insertar');return;
    case 'cerrar':cambiar(()=>conectarEtapas(ancla,c.etapas.at(-1).id,c.etapas[0].id));conectando=false;break;
    case 'conectar':conectando=!conectando;tipoEntrada='siguiente';break;
    case 'desconectar':cambiar(()=>desconectarEtapas(ancla,actual,fin));break;
    case 'inicio':{
     const i=numero(c,actual)-1;
     cambiar(()=>c.etapas.push(...c.etapas.splice(0,i)));
     pintar();mostrarActual();return;
    }
    case 'retirar':{
     const i=numero(c,actual);
     cambiar(()=>quitarEtapa(p,ancla,actual));
     actual=c.etapas[Math.max(0,i-2)]?.id;break;
    }
    case 'memoria':cambiar(()=>n.forgot=!n.forgot);break;
    case 'olvido':cambiar(()=>setOlvido(p,n,!tieneOlvido(p,n)));break;
    case 'infectante':case 'diagnostica':{
     const et=c.etapas.find(t=>t.id===actual);
     cambiar(()=>et[bc]=!et[bc]);break;
    }
    case 'deshacer':
     if(!puedeDeshacer(p,ancla))return;
     deshacer();ediciones--;conectando=false;tipoEntrada='siguiente';break;
    case 'localizar':localizar=actual;dlg.close();return;
    case 'repaso':if(!repaso){repasar();return}terminarRepaso();break;
    case 'revelar':repaso.add(actual);break;
    case 'avanzar':{
     const siguiente=proximaEtapa(c);
     if(!siguiente){repasar();return}
     actual=siguiente.id;pintar();mostrarActual();return;
    }
    default:return;
   }
   pintar();
   if(bc==='revelar')reverTermo?.(n,$('.bc-repaso'));
  }catch(error){mensaje(error.message)}
 });
 dlg.addEventListener('cancel',e=>{
  const {p,ancla}=contexto();
  if(!vista&&!conectando&&tipoEntrada==='siguiente'&&cicloPadre(p,ancla)){e.preventDefault();subir();return}
  if(conectando||tipoEntrada!=='siguiente'||repaso){e.preventDefault();conectando=false;tipoEntrada='siguiente';if(repaso)terminarRepaso();pintar()}
 });
 dlg.addEventListener('close',()=>{
  if(dlg.open)return;
  atajos.ocultar();
  observer.disconnect();medidas=null;retornos.clear();dlg.replaceChildren();
  const salida=ediciones&&find(page(),ultimoSubciclo);
  alSalir(localizar,salida?.ciclo?salida.id:anclaId,ediciones>0);
 });
 function actualizar(){
  if(!dlg.open)return;
  ediciones=0;
  ultimoSubciclo=null;
  for(const retorno of retornos.values())retorno.ediciones=0;
  if(vista)return;
  if(paginaId!==page().id){iniciar();pintar();return}
  if(anclaId&&!find(page(),anclaId)){iniciar();pintar();mensaje('La rama cambió en otro dispositivo.');return}
  const campo=dlg.contains(document.activeElement)?document.activeElement:null;
  const key=campo?.dataset.campo,fin=campo?.dataset.fin;
  const inicio=campo?.selectionStart,final=campo?.selectionEnd,id=actual;
  pintar();
  if(id===actual){
   const otra=campo?.id==='bc-nueva'?$('#bc-nueva'):key?$('[data-campo="'+key+'"]'+(fin?'[data-fin="'+fin+'"]':'')):null;
   if(otra){otra.focus({preventScroll:true});otra.setSelectionRange(inicio,final)}
  }
 }
 return {abrir,actualizar};
}

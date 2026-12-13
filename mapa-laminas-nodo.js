// Una entrada representa una lámina completa. El catálogo contiene las partes
// y el dibujo de cada versión. No se persisten respuestas, HTML ni imágenes.
const clave=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id);
export function camposLaminas(n){
 if(!Array.isArray(n?.laminas))return {};
 const ids=new Set(),laminas=[];
 for(const dato of n.laminas){
  const id=dato?.id;
  if(!clave(id)||ids.has(id))continue;
  const version=dato.version??1;
  if(!Number.isSafeInteger(version)||version<1)continue;
  ids.add(id);
  laminas.push({id,version,visible:dato.visible!==false});
 }
 return laminas.length?{laminas}:{};
}

export function editarLamina(n,id,accion,valor){
 if(!n||!clave(id))return false;
 const lista=n.laminas||[],i=lista.findIndex(item=>item.id===id);
 if(accion==='completar'){
  const version=Number.isSafeInteger(valor)&&valor>0?valor:1;
  if(i>=0){
   if(lista[i].version>=version)return false;
   n.laminas=lista.map((x,j)=>j===i?{...x,version}:x);
  }else n.laminas=[...lista,{id,version,visible:true}];
 }else if(accion==='quitar'&&i>=0){
  if(lista.length===1)delete n.laminas;
  else n.laminas=lista.filter(item=>item.id!==id);
 }else if(accion==='visibilidad'&&i>=0&&typeof valor==='boolean'&&lista[i].visible!==valor){
  n.laminas=lista.map((item,j)=>j===i?{...item,visible:valor}:item);
 }else return false;
 return true;
}

// La rama más cercana orienta el dictado. El tema de una página libre
// sirve como pista local, sin vincular esa página con una ficha del curso.
export function contextoLamina(p,n,porId){
 const pistas=[];
 let padre=n?.parent;
 while(padre&&pistas.length<4){
  const rama=porId(padre);
  if(!rama)break;
  pistas.push(rama.title);
  padre=rama.parent;
 }
 // Sólo los dos hermanos inmediatos. No leer notas, respuestas ni otras páginas.
 const posicion=p.nodes.findIndex(q=>q.id===n?.id);
 const antes=posicion<0?p.nodes.length:posicion;
 if(n?.parent){
  for(const j of [antes-1,antes+1]){
   const vecino=p.nodes[j];
   if(vecino?.parent===n.parent&&vecino.title)pistas.push(vecino.title);
  }
 }
 return [...new Set([...pistas,p.nodes[0]?.title,p.personaje].filter(Boolean))].join(' · ');
}

const imagen=f=>typeof f?.imagen==='string'&&/^(?:\.\/)?personajes-estudio\/[\w-]+\.webp$/i.test(f.imagen)?
 '<img class="lamina-mini" src="'+f.imagen+'" alt="" draggable="false">':'';
const icono='<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 4h17v17H3zM7 17l4-6 3 3 3-4M8 8h.5M8 24h15V9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function laminasDeNodo({page,obtener,editor,guardar,sugerir,opcionesDePalabra,miniatura,sinGuardar,esBorrador,fichaLamina,abrirLamina,actualizar,notify}){
 const formularios=new WeakMap();
 function formulario(campo,n,titulo){
  formularios.set(campo,{n,titulo});
 }
 function origen(campo){
  if(campo?.id==='map-title-editor')return obtener(editor());
  if(campo?.dataset?.campo){
   const id=campo.closest('#bio-ciclo')?.querySelector('[data-etapa][aria-pressed=true]')?.dataset.etapa;
   if(id)return obtener(id);
  }
  return formularios.get(campo)?.n;
 }
 // Una nota puede sugerir una lámina pero nunca es el nombre de destino.
 // Leer el título sin confirmar la edición, incluso en una ficha nueva.
 function palabraActual(n,campo,fragmento){
  const titulo=formularios.get(campo)?.titulo;
  const esTitulo=campo?.id==='map-title-editor'||campo?.id==='title'||campo?.dataset?.campo==='title';
  return (titulo?.value??(esTitulo?campo.value??fragmento:undefined)??n?.title??'').trim();
 }
 function sugerencia(n,texto=n?.title){
  if(!n||!texto?.trim())return;
  const ctx=contextoLamina(page(),n,obtener);
  const {opciones,titulo:consulta}=opcionesDePalabra?.(texto,ctx)||{opciones:sugerir(texto,ctx)};
  if(!opciones?.length)return;
  const duda=/\b(mis colics|es colex|escolics|escolix)\b/i.test(texto);
  const titulo=opciones.length===1?opciones[0].titulo:'Elegir entre '+opciones.length+' láminas';
  return {pagina:page().id,nodo:n.id,opciones,consulta,imagen:miniatura?.(opciones[0])||imagen(opciones[0])||icono,
   titulo:consulta?consulta:duda?'¿Escólex? · '+titulo:titulo};
 }
 function insertar(t,s){
  if(!s)return t;
  // La miniatura necesita una identidad aunque el término no tenga clase o simulación.
  const base=t||{id:-(2**36+[...s.opciones[0].id].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,1)),
   tipo:'livre',nome:s.titulo};
  return {...base,lamina:s};
 }
 function consultar(t,n){
  return n?.id?insertar(t,sugerencia(obtener(n.id),n.title)):t;
 }
 function alEscribir(t,campo,texto){
  const n=origen(campo),s=sugerencia(n,texto);
  if(s)s.palabra=palabraActual(n,campo,texto);
  return insertar(t,s);
 }
 function abrir(n,ancla,id,opciones=[],extras={}){
  if(!n)return;
  const pagina=page().id,temporal=formularios.get(ancla)?.n===n;
  const vigente=()=>page().id===pagina&&(temporal?(ancla.isConnected?n:null):obtener(n.id));
  let cambiado=false,cerrado=false;
  function aplicar(clave,accion,valor){
   const actual=vigente();
   if(cerrado||!actual||accion!=='quitar'&&!fichaLamina(clave))return false;
   let hecho=false;
   const cambiar=()=>{hecho=editarLamina(actual,clave,accion,valor)};
   if(temporal)cambiar();
   else guardar(actual,cambiar);
   cambiado||=hecho;
   return hecho;
  }
  function cerrar(){
   if(cerrado)return;
   cerrado=true;
   const actual=vigente();
   if(cambiado&&actual&&!temporal)actualizar(actual);
  }
  // El editor recupera la selección al cerrarse el primer diálogo. Solo
  // entonces se vuelve a suspender para la clase o simulación elegida.
  const despues=fn=>fn&&(()=>{
   const continuar=()=>setTimeout(()=>{if(vigente())fn()},0);
   if(d?.open)d.addEventListener('close',continuar,{once:true});
   else continuar();
  });
  const d=abrirLamina({id,ancla,palabra:extras.palabra??palabraActual(n,ancla),temporal:temporal||!!esBorrador?.(n),consulta:extras.consulta,modoInicial:extras.modoInicial,sinGuardar,claveNodo:pagina+'|'+n.id,guardadas:camposLaminas(n).laminas||[],
   alExplorar:despues(extras.alExplorar),alSimular:despues(extras.alSimular),
   sugerencias:opciones.map(f=>f.id),enfoques:opciones.filter(f=>Number.isInteger(f.enfoque)),alCompletar:k=>aplicar(k,'completar',fichaLamina(k)?.version),
   alVisibilidad:(k,v)=>aplicar(k,'visibilidad',v),alQuitar:k=>aplicar(k,'quitar'),alCerrar:cerrar});
  d?.addEventListener('close',cerrar,{once:true});
  return d;
 }
 function resolver(s,ancla,extras){
  const n=formularios.get(ancla)?.n||obtener(s.nodo);
  if(!n||page().id!==s.pagina||n.id!==s.nodo){
   notify('Elegí una palabra para abrir la lámina.');return;
  }
  return abrir(n,ancla,s.opciones.length===1?s.opciones[0].id:undefined,s.opciones,{...extras,consulta:s.consulta,palabra:palabraActual(n,ancla,s.palabra)});
 }
 function catalogo(n,ancla,id,extras={}){
  const palabra=extras.palabra??palabraActual(n,ancla);
  const s=sugerencia(n,palabra);
  return abrir(n,ancla,id,s?.opciones,{...extras,palabra,consulta:s?.consulta??extras.consulta});
 }
 function boton(n){
  if(!n.laminas?.length)return '';
  const lista=n.laminas,una=lista.length===1,ficha=fichaLamina(lista[0].id);
  const texto=una?'Abrir lámina guardada':'Abrir '+lista.length+' láminas guardadas';
  return '<button type="button" class="lamina-nodo" lang="es" aria-haspopup="dialog" aria-label="'+texto+'" title="'+texto+'">'+
   (imagen(ficha)||icono)+'<span>'+(una?'Lámina':lista.length+' láminas')+'</span></button>';
 }
 function guardadas(n,ancla,extras){
  const lista=n?.laminas;
  if(!lista?.length)return;
  const id=lista.length===1&&fichaLamina(lista[0].id)?lista[0].id:undefined;
  return abrir(n,ancla,id,lista,extras);
 }
 return {formulario,consultar,alEscribir,resolver,catalogo,boton,guardadas};
}

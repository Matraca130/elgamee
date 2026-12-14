import {grupoSecuencia} from './mapa-tramo.js';
import {find,uid} from './mapa-modelo.js';
import {guardarSecuencia,intervaloLibre} from './mapa-secuencias-libres.js?v=orbita-1';
import {arrastreSecuencia} from './mapa-secuencia-arrastre.js?v=toque-2';

export function tramoEnMapa({board,barra,page,grupos,grafo,commit,notify,salir,editar,redibujar,fallo,escribiendo,escribir,escribirRama,enRama,terminarTexto}){
 const $=selector=>barra.querySelector(selector);
 const visible=id=>document.getElementById('n-'+id);
 const aviso=$('output'),lista=$('.tr-lista'),volver=$('.tr-reiniciar'),rutas=$('.tr-rutas');
 const todo=$('.tr-grupo'),listo=$('.tr-conectar'),borrar=$('.tr-borrar');
 const tira=$('.tr-pasos'),nuevo=$('.tr-escribir'),rama=$('.tr-rama');
 const modos={clic:$('.tr-clic'),arrastre:$('.tr-arrastre'),intervalo:$('.tr-intervalo')};
 let pagina,ids=[],marcas=[],grupo=[],modo='clic',sobre=null,idRuta=null;
 const ruta=()=>pagina?.secuencias?.find(r=>r.id===idRuta);
 const arrastre=arrastreSecuencia({board,activo:()=>!pagina||modo==='intervalo'?false:modo==='arrastre'?true:'auto',
  agregar:nuevos=>sumar(nuevos),click:(id,carpeta)=>elegir(find(page(),id),carpeta)});

 // El libro contiene los pasos. En la pestaña sólo se recuerda qué barra
 // reabrir. También se puede recuperar una selección de la edición anterior.
 const clave=p=>'atlas-seleccion-secuencia-1:'+p.id;
 function recordar(){
  try{
   sessionStorage.setItem(clave(pagina),JSON.stringify({idRuta,modo}));
  }catch{}
 }
 function recuperar(){
  const p=page();
  try{
   const dato=JSON.parse(sessionStorage.getItem(clave(p)));
   if(dato?.idRuta===null&&Object.hasOwn(modos,dato.modo))return {ids:[],idRuta:null,modo:dato.modo};
   const actual=p.secuencias?.find(r=>r.id===dato?.idRuta);
   if(actual)return {ids:actual.ids,idRuta:actual.id,modo:dato.modo};
   if(!Array.isArray(dato?.ids)||!dato.ids.length||new Set(dato.ids).size!==dato.ids.length||
    !Array.isArray(dato.padres)||dato.ids.some((id,i)=>!visible(id)||!find(p,id)||find(p,id).parent!==dato.padres[i]))return;
   return {ids:dato.ids,modo:dato.extremos?'intervalo':'clic'};
  }catch{}
 }
 function pintar(pasos,previa=false){
  for(const el of marcas){
   delete el.dataset.trPaso;delete el.dataset.trPrevia;
   el.removeAttribute('aria-pressed');
  }
  marcas=[];
  pasos.forEach((id,i)=>{
   const el=visible(id);
   if(!el)return;
   el.dataset.trPaso=i+1;
   if(previa&&!ids.includes(id))el.dataset.trPrevia='';
   else el.setAttribute('aria-pressed','true');
   marcas.push(el);
  });
 }
 function mostrarRutas(nombres){
  const todas=pagina.secuencias||[];
  rutas.hidden=!todas.length;
  if(rutas.hidden)return;
  const opciones=[new Option('+ Nueva','')];
  for(const [i,r] of todas.entries()){
   const primero=nombres.get(r.ids[0]),ultimo=nombres.get(r.ids.at(-1));
   const texto=(r.nombre?r.nombre+' · ':'')+primero+(r.ids.length>1?' → '+ultimo:'')+' ('+r.ids.length+')';
   opciones.push(new Option((i+1)+'. '+texto,r.id));
  }
  rutas.replaceChildren(...opciones);
  rutas.value=idRuta||'';
  rutas.title=rutas.selectedOptions[0]?.text||'Elegir secuencia';
 }
 // Conservar el foco y el desplazamiento al pasar el puntero por un intervalo.
 let ultimaTira;
 function mostrarPasos(nombres){
  const firma=JSON.stringify(ids.map(id=>[id,nombres.get(id)]));
  if(firma===ultimaTira)return;
  ultimaTira=firma;
  tira.hidden=!ids.length;
  const alFinal=ids.length>tira.childElementCount;
  const scroll=tira.scrollLeft;
  tira.replaceChildren(...ids.map((id,i)=>{
   const b=document.createElement('button'),nombre=nombres.get(id);
   b.type='button';
   b.title='Quitar el paso '+(i+1)+' · '+nombre;
   b.setAttribute('aria-label',b.title);
   b.textContent=(i+1)+'. '+nombre;
   b.onclick=()=>{quitar(id);board.focus({preventScroll:true})};
   return b;
  }));
  tira.scrollLeft=alFinal?tira.scrollWidth:scroll;
 }
 function mostrar(){
  sobre=null;
  pintar(ids);
  const n=ids.length,indice=grupos(),primero=n&&find(pagina,ids[0]);
  volver.hidden=borrar.hidden=!n;
  for(const [tipo,b] of Object.entries(modos))b.setAttribute('aria-pressed',String(tipo===modo));
  lista.hidden=!primero?.parent||!ids.every(id=>find(pagina,id)?.parent===primero.parent);
  grupo=grupoSecuencia(pagina,indice,ids);
  todo.hidden=grupo.length<2||grupo.length===n;
  todo.textContent='Todo el grupo ('+grupo.length+')';
  const nombres=new Map(pagina.nodes.map(n=>[n.id,n.title]));
  mostrarRutas(nombres);mostrarPasos(nombres);
  if(rama){
   rama.hidden=!n||typeof escribirRama!=='function';
   if(!rama.hidden){
    rama.title='Crear una rama libre desde «'+nombres.get(ids.at(-1))+'» sin agregarla a la secuencia';
    rama.setAttribute('aria-label',rama.title);
   }
  }
  const libre=enRama?.(),escribiendoPaso=!libre&&escribiendo?.();
  nuevo.textContent=escribiendoPaso?'Siguiente':'+ Paso';
  nuevo.setAttribute('aria-label',nuevo.textContent);
  nuevo.title=libre?'Retomar la secuencia con un paso nuevo':escribiendoPaso?'Guardar este paso y escribir el siguiente (Enter)':'Escribir un paso nuevo en el mapa';
  const ayuda=libre?'Rama libre · Enter crea otra · + Paso retoma la secuencia':
   escribiendoPaso?'Enter sigue · Enter vacío termina':modo==='intervalo'?(n?'Elegí hasta dónde':'Elegí el inicio y el final'):
   modo==='arrastre'?'Pasá por las palabras sin soltar':n?'Tocá de nuevo para quitar o escribí':'Tocá palabras o escribí el primer paso';
  aviso.textContent=(n?n+(n===1?' paso':' pasos')+' · ':'')+ayuda;
  const estado=$('.tr-estado');
  estado.hidden=!n;
  estado.textContent=fallo?.()?'Sin guardar':'Guardado local';
  estado.classList.toggle('tr-error',!!fallo?.());
 }
 function vigente(){
  const actual=page();
  if(!pagina||pagina.id!==actual.id)return false;
  pagina=actual;
  if(!idRuta)return true;
  const actualizada=ruta();
  if(!actualizada){
   ids=[];idRuta=null;sobre=null;recordar();
   return true;
  }
  ids=[...actualizada.ids];
  return true;
 }
 // Una copia de conflicto puede tener el mismo contenido y otro ID de página.
 function reanudarCopia(p){
  if(!pagina||p.id===pagina.id||JSON.stringify({...p,id:pagina.id})!==JSON.stringify(pagina))return;
  olvidar();pagina=p;recordar();
 }
 // Deshacer la eliminación del último paso también recupera la selección.
 function restaurarRuta(){
  if(!pagina||idRuta||page().id!==pagina.id)return;
  const anteriores=new Set(pagina.secuencias?.map(r=>r.id));
  const restauradas=page().secuencias?.filter(r=>!anteriores.has(r.id));
  if(restauradas?.length===1){
   idRuta=restauradas[0].id;recordar();
  }
 }
 // Confirmar la palabra y su pertenencia en la misma entrada de Deshacer.
 function incorporar(n){
  if(!vigente())return;
  const pasos=[...ids,n.id];
  idRuta=guardarSecuencia(pagina,idRuta,pasos);
  ids=pasos;recordar();
 }
 function cambiar(pasos){
  if(!vigente()){salir();return}
  const anterior=idRuta;
  idRuta=pasos.length?anterior||uid():null;
  try{
   commit(()=>guardarSecuencia(pagina,idRuta||anterior,pasos),false);
  }catch(err){idRuta=anterior;notify(err.message);return}
  if(!vigente()){salir();return}
  if(!idRuta)ids=[];
  recordar();mostrar();redibujar?.();
 }
 function activar(iniciales=[],tipo='clic',existente=null){
  pagina=page();
  modo=Object.hasOwn(modos,tipo)?tipo:'clic';
  idRuta=existente;
  ids=[];
  if(!vigente()){salir();return}
  board.classList.add('tr-activo');barra.hidden=false;
  if(!idRuta&&iniciales.length)cambiar(iniciales);
  else{recordar();mostrar();redibujar?.()}
  board.focus({preventScroll:true});
 }
 function olvidar(){
  try{sessionStorage.removeItem(clave(pagina))}catch{}
 }
 function cancelar(){
  arrastre.cancelar();
  const misma=pagina?.id===page().id;
  pintar([]);ids=[];idRuta=null;
  if(pagina)olvidar();
  grupo=[];sobre=pagina=null;modo='clic';barra.hidden=true;
  board.classList.remove('tr-activo');
  if(misma)redibujar?.();
 }
 function confirmar(){
  terminarTexto?.();salir();board.focus({preventScroll:true});
 }
 function sumar(nuevos){
  if(!vigente()){salir();return}
  const pasos=[...new Set([...ids,...nuevos])];
  if(pasos.length!==ids.length)cambiar(pasos);
 }
 const hasta=id=>intervaloLibre(pagina,grupos(),grafo?.(),ids.at(-1),id);
 function quitar(id){
  if(vigente()&&ids.includes(id))cambiar(ids.filter(paso=>paso!==id));
 }
 function elegir(n,carpeta=false){
  if(!n||!vigente())return;
  if(!find(pagina,n.id)||!visible(n.id)){mostrar();return}
  if(ids.includes(n.id))return quitar(n.id);
  if(modo==='intervalo'&&ids.length){
   sumar(hasta(n.id));return;
  }
  if(modo==='clic'&&carpeta){
   const miembros=grupoSecuencia(pagina,grupos(),[n.id]);
   if(miembros.length)return sumar(miembros);
  }
  sumar([n.id]);
 }
 function repintar(){
  if(!pagina)return;
  if(!vigente()){salir();return}
  const id=sobre;
  mostrar();
  if(modo!=='intervalo'||!ids.length||!id||enRama?.()||ids.includes(id)||!visible(id)||!find(pagina,id))return;
  sobre=id;
  const pasos=[...new Set([...ids,...hasta(id)])];
  pintar(pasos,true);
  aviso.textContent=pasos.length+' pasos · '+find(pagina,ids.at(-1)).title+' → '+find(pagina,id).title;
 }
 function anticipar(e){
  if(modo!=='intervalo'||!ids.length||e.buttons||escribiendo?.()||enRama?.())return;
  const id=e.target.closest('.node')?.dataset.id;
  if(sobre===id)return;
  sobre=id;repintar();
 }
 board.addEventListener('pointerover',anticipar);
 board.addEventListener('focusin',anticipar);
 board.addEventListener('pointerleave',()=>{if(sobre)mostrar()});
 for(const [tipo,b] of Object.entries(modos))b.onclick=()=>{
  arrastre.cancelar();modo=tipo;recordar();mostrar();board.focus({preventScroll:true});
 };
 rutas.onchange=()=>activar([],modo,rutas.value||null);
 volver.onclick=()=>{cambiar(ids.slice(0,-1));board.focus({preventScroll:true})};
 borrar.onclick=()=>{cambiar([]);board.focus({preventScroll:true});notify('Secuencia eliminada. Podés deshacer con Ctrl+Z o ⌘Z.')};
 todo.onclick=()=>{cambiar(grupo);board.focus({preventScroll:true})};
 nuevo.onclick=escribir;
 if(rama)rama.onclick=()=>{if(!rama.hidden&&vigente()&&ids.length)escribirRama()};
 listo.onclick=confirmar;
 lista.onclick=()=>{
  if(!vigente()||!ids.length)return;
  const n=find(pagina,ids[0]),seleccion=ids.slice(),id=idRuta;
  salir();editar(n,seleccion,false,id);
 };
 return {activar,cancelar,elegir,confirmar,vigente,repintar,recuperar,incorporar,reanudarCopia,restaurarRuta,ultimo:()=>ids.at(-1),cantidad:()=>ids.length,ocupado:arrastre.ocupado,activa:()=>idRuta};
}

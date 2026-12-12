import {grupoSecuencia} from './mapa-tramo.js';
import {find,uid} from './mapa-modelo.js';
import {guardarSecuencia,intervaloLibre} from './mapa-secuencias-libres.js';
import {arrastreSecuencia} from './mapa-secuencia-arrastre.js';

export function tramoEnMapa({board,barra,page,grupos,grafo,commit,notify,salir,editar,redibujar,fallo}){
 const $=selector=>barra.querySelector(selector);
 const visible=id=>document.getElementById('n-'+id);
 const aviso=$('output'),lista=$('.tr-lista'),volver=$('.tr-reiniciar'),rutas=$('.tr-rutas');
 const todo=$('.tr-grupo'),listo=$('.tr-conectar'),borrar=$('.tr-borrar');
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
   if(!idRuta)sessionStorage.removeItem(clave(pagina));
   else sessionStorage.setItem(clave(pagina),JSON.stringify({idRuta,modo}));
  }catch{}
 }
 function recuperar(){
  const p=page();
  try{
   const dato=JSON.parse(sessionStorage.getItem(clave(p)));
   const actual=p.secuencias?.find(r=>r.id===dato?.idRuta);
   if(actual)return {ids:actual.ids,idRuta:actual.id,modo:dato.modo};
   if(!Array.isArray(dato?.ids)||!dato.ids.length||new Set(dato.ids).size!==dato.ids.length||
    !Array.isArray(dato.padres)||dato.ids.some((id,i)=>!visible(id)||!find(p,id)||find(p,id).parent!==dato.padres[i]))return;
   return {ids:dato.ids,modo:dato.extremos?'intervalo':'clic'};
  }catch{}
 }
 function pintar(pasos){
  for(const el of marcas){
   delete el.dataset.trPaso;
   el.removeAttribute('aria-pressed');
  }
  marcas=[];
  pasos.forEach((id,i)=>{
   const el=visible(id);
   if(!el)return;
   el.dataset.trPaso=i+1;
   el.setAttribute('aria-pressed','true');
   marcas.push(el);
  });
 }
 function mostrarRutas(){
  const todas=pagina.secuencias||[];
  rutas.hidden=!todas.length;
  if(rutas.hidden)return;
  const nombres=new Map(pagina.nodes.map(n=>[n.id,n.title]));
  const opciones=[new Option('+ Nueva','')];
  for(const [i,r] of todas.entries()){
   const primero=nombres.get(r.ids[0]),ultimo=nombres.get(r.ids.at(-1));
   const texto=primero+(r.ids.length>1?' → '+ultimo:'')+' ('+r.ids.length+')';
   opciones.push(new Option((i+1)+'. '+texto,r.id));
  }
  rutas.replaceChildren(...opciones);
  rutas.value=idRuta||'';
  rutas.title=rutas.selectedOptions[0]?.text||'Elegir secuencia';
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
  mostrarRutas();
  const ayuda=modo==='intervalo'?(n?'Elegí hasta dónde':'Elegí el inicio y el final'):
   modo==='arrastre'?'Pasá por las palabras sin soltar':n?'Seguí o tocá un paso para quitarlo':'Tocá las palabras en orden';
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
  if(!actualizada)return false;
  ids=[...actualizada.ids];
  return true;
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
 function cancelar(){
  arrastre.cancelar();
  const misma=pagina?.id===page().id;
  pintar([]);ids=[];idRuta=null;
  if(pagina)recordar();
  grupo=[];sobre=pagina=null;modo='clic';barra.hidden=true;
  board.classList.remove('tr-activo');
  if(misma)redibujar?.();
 }
 function confirmar(){
  salir();board.focus({preventScroll:true});
 }
 function sumar(nuevos){
  if(!vigente()){salir();return}
  const pasos=[...new Set([...ids,...nuevos])];
  if(pasos.length!==ids.length)cambiar(pasos);
 }
 const hasta=id=>intervaloLibre(pagina,grupos(),grafo?.(),ids.at(-1),id);
 function elegir(n,carpeta=false){
  if(!n||!vigente())return;
  if(!find(pagina,n.id)||!visible(n.id)){mostrar();return}
  if(modo==='intervalo'&&ids.length&&ids.at(-1)!==n.id){
   sumar(hasta(n.id));return;
  }
  if(modo==='clic'&&carpeta){
   const miembros=grupoSecuencia(pagina,grupos(),[n.id]);
   if(miembros.length)return sumar(miembros);
  }
  if(ids.includes(n.id))cambiar(ids.filter(id=>id!==n.id));
  else sumar([n.id]);
 }
 function repintar(){
  if(!pagina)return;
  if(!vigente()){salir();return}
  const id=sobre;
  mostrar();
  if(modo!=='intervalo'||!ids.length||!id||id===ids.at(-1)||!visible(id)||!find(pagina,id))return;
  sobre=id;
  const pasos=[...new Set([...ids,...hasta(id)])];
  pintar(pasos);
  aviso.textContent=pasos.length+' pasos · '+find(pagina,ids.at(-1)).title+' → '+find(pagina,id).title;
 }
 function anticipar(e){
  if(modo!=='intervalo'||!ids.length||e.buttons)return;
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
 volver.onclick=()=>cambiar(ids.slice(0,-1));
 borrar.onclick=()=>{cambiar([]);notify('Secuencia eliminada. Podés deshacer con Ctrl+Z o ⌘Z.')};
 todo.onclick=()=>{cambiar(grupo);board.focus({preventScroll:true})};
 listo.onclick=confirmar;
 lista.onclick=()=>{
  if(!vigente()||!ids.length)return;
  const n=find(pagina,ids[0]),seleccion=ids.slice(),id=idRuta;
  salir();editar(n,seleccion,false,id);
 };
 return {activar,cancelar,elegir,confirmar,vigente,repintar,recuperar,ocupado:arrastre.ocupado,activa:()=>idRuta};
}

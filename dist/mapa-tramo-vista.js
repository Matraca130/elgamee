import {detectarTramo,aplicarTramo,aplicarSeleccion,grupoSecuencia} from './mapa-tramo.js?v=varias-2';
import {find} from './mapa-modelo.js?v=grupos-1';

export function tramoEnMapa({board,barra,page,grupos,commit,notify,salir,editar}){
 const $=selector=>barra.querySelector(selector);
 const visible=id=>document.getElementById('n-'+id);
 const aviso=$('output'),lista=$('.tr-lista'),volver=$('.tr-reiniciar');
 const todo=$('.tr-grupo'),conectar=$('.tr-conectar'),intervalo=$('.tr-intervalo');
 let pagina,ids=[],marcas=[],grupo=[],extremos=false,sobre=null;
 // Los clics aún sin confirmar solo pertenecen a esta pestaña.
 const clave=p=>'atlas-seleccion-secuencia-1:'+p.id;
 function guardar(){
  if(!pagina)return;
  try{
   if(!ids.length){sessionStorage.removeItem(clave(pagina));return}
   const padres=ids.map(id=>find(pagina,id)?.parent);
   sessionStorage.setItem(clave(pagina),JSON.stringify({ids,padres,extremos}));
  }catch{/* El mapa puede utilizarse aunque el navegador bloquee la sesión. */}
 }
 function recuperar(){
  const p=page();
  try{
   const dato=JSON.parse(sessionStorage.getItem(clave(p)));
   if(!Array.isArray(dato?.ids)||!dato.ids.length||new Set(dato.ids).size!==dato.ids.length||
    !Array.isArray(dato.padres)||dato.ids.some((id,i)=>!visible(id)||!find(p,id)||find(p,id).parent!==dato.padres[i]))return;
   return {ids:dato.ids,extremos:dato.extremos===true&&dato.ids.length===1};
  }catch{return}
 }
 function limpiar(){
  for(const el of marcas){
   delete el.dataset.trPaso;
   el.removeAttribute('aria-pressed');
  }
  marcas=[];
 }
 function pintar(pasos){
  limpiar();
  pasos.forEach((id,i)=>{
   const el=visible(id);
   if(el){
    el.dataset.trPaso=i+1;
    el.setAttribute('aria-pressed','true');
    marcas.push(el);
   }
  });
 }
 function mostrar(){
  sobre=null;
  pintar(ids);guardar();
  const n=ids.length,indice=grupos();
  const hermanos=n?indice.filhos.get(find(pagina,ids[0]).parent):[];
  const nivel=new Set(hermanos?.map(t=>t.id));
  volver.hidden=!n;
  intervalo.hidden=n>1;
  intervalo.setAttribute('aria-pressed',String(extremos));
  lista.hidden=!n||extremos||!ids.every(id=>nivel.has(id));
  grupo=grupoSecuencia(pagina,indice,ids);
  todo.hidden=extremos||grupo.length<2||grupo.length===n;
  todo.textContent='Todo el grupo ('+grupo.length+')';
  if(!todo.hidden)todo.title='Seleccionar las palabras de «'+find(pagina,find(pagina,grupo[0]).parent).title+'» en el orden guardado';
  conectar.hidden=extremos||n<2;
  conectar.textContent='Conectar ('+n+')';
  conectar.setAttribute('aria-label',conectar.textContent);
  aviso.textContent=extremos?(n?'Elegí el otro extremo':'Elegí el primer extremo'):
   !n?'Marcá las palabras en orden':n===1?'1 marcada · Elegí la siguiente':n+' marcadas · Seguí o conectá';
 }
 function activar(iniciales=[],intervaloActivo=false){
  // Los accesos antiguos pasan un nodo o null para elegir dos extremos.
  pagina=page();extremos=!Array.isArray(iniciales);
  ids=extremos?(iniciales?[iniciales.id]:[]):[...iniciales];
  if(Array.isArray(iniciales))extremos=intervaloActivo&&ids.length===1;
  board.classList.add('tr-activo');barra.hidden=false;
  if(!disponible())return;
  mostrar();board.focus({preventScroll:true});
 }
 function cancelar(){
  limpiar();ids=[];guardar();grupo=[];sobre=pagina=null;extremos=false;barra.hidden=true;
  board.classList.remove('tr-activo');
 }
 // Mantener los números al redibujar la misma página. No reutilizar una
 // selección si se eliminó una palabra o se movió a otro tema al sincronizar.
 function vigente(){
  const actual=page();
  if(!pagina||pagina.id!==actual.id)return false;
  if(ids.some(id=>!find(actual,id)||find(actual,id).parent!==find(pagina,id)?.parent))return false;
  pagina=actual;
  return true;
 }
 // La visibilidad sólo se comprueba después de reconstruir las etiquetas.
 // Un grupo entero puede incluir hijos que ya estaban plegados al marcarlo.
 function disponible(){
  if(!pagina)return false;
  if(!vigente()){salir();return false}
  if(ids.some(id=>!visible(id)&&(extremos||marcas.some(el=>el.dataset.id===id)))){
   salir();notify('Una palabra marcada ya no está visible. Volvé a elegir el recorrido.');
   return false;
  }
  return true;
 }
 function confirmar(fin){
  if(!disponible())return;
  if(fin&&(!find(pagina,fin)||!visible(fin))){mostrar();return}
  if(!fin&&ids.length<2)return;
  let tramo;
  sobre=null;
  try{
   commit(()=>{tramo=fin?aplicarTramo(pagina,ids[0],fin):aplicarSeleccion(pagina,ids)});
  }catch(err){mostrar();notify(err.message);return}
  salir();board.focus({preventScroll:true});
  notify(tramo.ids.length+' etapas conectadas en «'+tramo.ancla.title+'».');
 }
 function elegir(n,carpeta=false){
  if(!n||!disponible())return;
  n=find(pagina,n.id);
  if(!n||!visible(n.id)){mostrar();return}
  if(extremos&&ids.length&&ids[0]!==n.id)return confirmar(n.id);
  if(!extremos&&!n.parent&&ids.length)return notify('El título central no es una etapa.');
  if(!extremos&&(carpeta||!n.parent)){
   const miembros=grupoSecuencia(pagina,grupos(),[n.id]);
   if(miembros.length<2)return notify('Elegí al menos dos palabras del grupo.');
   ids=miembros;
  }else if(ids.includes(n.id))ids=ids.filter(id=>id!==n.id);
  else ids.push(n.id);
  mostrar();
 }
 function repintar(){
  if(!disponible())return;
  const id=sobre;
  mostrar();
  if(!extremos||!ids.length||!id||id===ids[0]||!visible(id)||!find(pagina,id))return;
  sobre=id;
  try{
   const tramo=detectarTramo(pagina,ids[0],id);
   pintar(tramo.ids);
   aviso.textContent=tramo.ids.length+' etapas · '+find(pagina,tramo.ids[0]).title+' → '+find(pagina,tramo.ids.at(-1)).title;
  }catch{
   pintar(ids);aviso.textContent='Elegí otro extremo de la misma rama';
  }
 }
 function anticipar(e){
  if(!extremos||!ids.length||e.buttons)return;
  const id=e.target.closest('.node')?.dataset.id;
  if(sobre===id)return;
  sobre=id;repintar();
 }
 board.addEventListener('pointerover',anticipar);
 board.addEventListener('focusin',anticipar);
 board.addEventListener('pointerleave',()=>{if(sobre)mostrar()});
 volver.onclick=()=>activar();
 intervalo.onclick=()=>{extremos=!extremos;mostrar()};
 todo.onclick=()=>{ids=grupo;mostrar();board.focus({preventScroll:true})};
 conectar.onclick=()=>confirmar();
 lista.onclick=()=>{
  if(!ids.length||!disponible())return;
  const n=find(pagina,ids[0]),seleccion=ids.length>1?ids:undefined;
  salir();editar(n,seleccion);
 };
 return {activar,cancelar,elegir,confirmar,vigente,repintar,recuperar};
}

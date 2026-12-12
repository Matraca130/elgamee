import {detectarTramo,aplicarTramo} from './mapa-tramo.js?v=grupos-1';
import {find} from './mapa-modelo.js?v=grupos-1';

export function tramoEnMapa({board,barra,page,commit,notify,salir,editar}){
 const aviso=barra.querySelector('output'),lista=barra.querySelector('.tr-lista');
 const volver=barra.querySelector('.tr-reiniciar');
 // Una actualización puede reemplazar tanto los objetos como las etiquetas.
 // Conservar la elección por ID y calcular el recorrido sobre el mapa vigente.
 let paginaId,inicioId,sobre,marcas=[];
 const visible=id=>document.getElementById('n-'+id);
 function vigente(){
  if(!paginaId)return false;
  if(page().id!==paginaId){salir();return false}
  if(inicioId&&(!find(page(),inicioId)||!visible(inicioId))){
   salir();notify('El primer extremo ya no está visible. Volvé a elegir el recorrido.');
   return false;
  }
  return true;
 }
 function limpiar(){
  for(const el of marcas)delete el.dataset.trPaso;
  marcas=[];
 }
 function pintar(ids){
  limpiar();
  ids.forEach((id,i)=>{
   const el=visible(id);
   if(el){el.dataset.trPaso=i+1;marcas.push(el)}
  });
 }
 function mostrar(){
  sobre=null;
  const inicio=find(page(),inicioId);
  lista.hidden=volver.hidden=!inicio;
  if(!inicio){
   limpiar();aviso.textContent='Elegí una palabra del recorrido';
   return;
  }
  pintar([inicio.id]);
  aviso.textContent='«'+inicio.title+'» · Elegí el otro extremo';
 }
 function activar(n){
  paginaId=page().id;inicioId=n?.id;
  board.classList.add('tr-activo');barra.hidden=false;
  if(!vigente())return;
  mostrar();board.focus({preventScroll:true});
 }
 function cancelar(){
  limpiar();inicioId=sobre=paginaId=null;barra.hidden=true;
  board.classList.remove('tr-activo');
 }
 function elegir(n){
  if(!vigente()||!n)return;
  const pagina=page(),fin=n.id;
  if(!find(pagina,fin)||!visible(fin)){mostrar();return}
  if(!inicioId||fin===inicioId){
   inicioId=fin===inicioId?null:fin;mostrar();return;
  }
  let tramo;
  sobre=null;
  try{
   commit(()=>{tramo=aplicarTramo(pagina,inicioId,fin)});
  }catch(err){mostrar();notify(err.message);return}
  const {ancla,ids}=tramo;
  salir();
  board.focus({preventScroll:true});
  notify(ids.length+' etapas en «'+ancla.title+'» · '+find(page(),ids[0]).title+' → '+find(page(),ids.at(-1)).title);
 }
 function repintar(){
  if(!vigente())return;
  const pagina=page();
  if(!sobre||sobre===inicioId||!visible(sobre)||!find(pagina,sobre)){mostrar();return}
  try{
   const {ids}=detectarTramo(pagina,inicioId,sobre);
   pintar(ids);
   aviso.textContent=ids.length+' etapas · '+find(pagina,ids[0]).title+' → '+find(pagina,ids.at(-1)).title;
  }catch{
   pintar([inicioId]);aviso.textContent='Elegí otro extremo del mismo ramo';
  }
 }
 function anticipar(e){
  if(!inicioId||e.buttons)return;
  const id=e.target.closest('.node')?.dataset.id;
  if(sobre===id)return;
  sobre=id;repintar();
 }
 board.addEventListener('pointerover',anticipar);
 board.addEventListener('focusin',anticipar);
 board.addEventListener('pointerleave',()=>{if(sobre)mostrar()});
 volver.onclick=()=>activar(null);
 lista.onclick=()=>{
  if(!inicioId||!vigente())return;
  const n=find(page(),inicioId);salir();editar(n);
 };
 return {activar,cancelar,elegir,repintar};
}

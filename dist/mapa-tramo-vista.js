import {detectarTramo,aplicarTramo} from './mapa-tramo.js?v=grupos-1';
import {find} from './mapa-modelo.js?v=grupos-1';

export function tramoEnMapa({board,barra,page,commit,notify,salir,editar}){
 const aviso=barra.querySelector('output'),lista=barra.querySelector('.tr-lista');
 const volver=barra.querySelector('.tr-reiniciar');
 let pagina,inicio,sobre,marcas=[];
 function limpiar(){
  for(const el of marcas)delete el.dataset.trPaso;
  marcas=[];
 }
 function pintar(ids){
  limpiar();
  ids.forEach((id,i)=>{
   const el=document.getElementById('n-'+id);
   if(el){el.dataset.trPaso=i+1;marcas.push(el)}
  });
 }
 function mostrar(){
  sobre=null;
  lista.hidden=volver.hidden=!inicio;
  if(!inicio){
   limpiar();aviso.textContent='Elegí una palabra del recorrido';
   return;
  }
  pintar([inicio.id]);
  aviso.textContent='«'+inicio.title+'» · Elegí el otro extremo';
 }
 function activar(n){
  pagina=page();inicio=n;
  board.classList.add('tr-activo');barra.hidden=false;
  mostrar();board.focus({preventScroll:true});
 }
 function cancelar(){
  limpiar();inicio=sobre=pagina=null;barra.hidden=true;
  board.classList.remove('tr-activo');
 }
 function elegir(n){
  if(!pagina||page()!==pagina)return salir();
  if(!n)return;
  if(!inicio||n===inicio){
   inicio=n===inicio?null:n;mostrar();return;
  }
  let tramo;
  try{
   commit(()=>{tramo=aplicarTramo(pagina,inicio.id,n.id)});
  }catch(err){mostrar();notify(err.message);return}
  const {ancla,ids}=tramo;
  salir();
  board.focus({preventScroll:true});
  notify(ids.length+' etapas en «'+ancla.title+'» · '+find(page(),ids[0]).title+' → '+find(page(),ids.at(-1)).title);
 }
 function anticipar(e){
  if(!inicio||e.buttons||pagina!==page())return;
  const id=e.target.closest('.node')?.dataset.id;
  if(sobre===id)return;
  if(!id||id===inicio.id){mostrar();return}
  sobre=id;
  try{
   const {ids}=detectarTramo(pagina,inicio.id,id);
   pintar(ids);
   aviso.textContent=ids.length+' etapas · '+find(pagina,ids[0]).title+' → '+find(pagina,ids.at(-1)).title;
  }catch{
   pintar([inicio.id]);aviso.textContent='Elegí otro extremo del mismo ramo';
  }
 }
 board.addEventListener('pointerover',anticipar);
 board.addEventListener('focusin',anticipar);
 board.addEventListener('pointerleave',()=>{if(sobre)mostrar()});
 volver.onclick=()=>activar(null);
 lista.onclick=()=>{const n=inicio;salir();editar(n)};
 return {activar,cancelar,elegir};
}

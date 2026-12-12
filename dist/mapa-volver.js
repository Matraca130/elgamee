// Historial de navegación de esta pestaña. Nunca guarda una copia de los apuntes.
export function navegacionMapa(){
 const visitas=[];
 function registrar(origen){
  if(!origen)return;
  visitas.push(origen);
  if(visitas.length>60)visitas.shift();
 }
 function guardarFicha(id,elegido,vista,tablero){
  registrar({tipo:'mapa',id,elegido,vista:vista&&{...vista},
   ancho:tablero.clientWidth,alto:tablero.clientHeight});
 }
 function volver(libro,tablero){
  while(visitas.length){
   const destino=visitas.pop();
   if(destino.tipo!=='mapa')return destino;
   // Deshacer, borrar o sincronizar puede haber cambiado las fichas disponibles.
   if(destino.id===libro.current||!libro.pages.some(p=>p.id===destino.id))continue;
   if(destino.ancho!==tablero.clientWidth||destino.alto!==tablero.clientHeight)destino.vista=null;
   return destino;
  }
  return {tipo:'lista'};
 }
 return {guardarFicha,registrar,volver};
}

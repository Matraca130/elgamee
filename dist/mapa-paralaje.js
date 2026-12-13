// Un solo disco por galaxia. El marco fija el centro y la perspectiva.
// El lienzo interior contiene juntos el gas, el polvo, los brazos y las estrellas.
const campos=new WeakMap();
function registro(board){
 if(!campos.has(board))campos.set(board,{discos:[],sucio:true});
 return campos.get(board);
}

export function proyectarDisco(marco,tela,angulo,inclinacion,diametro=1,sentido=1){
 marco.style.transform='rotate('+angulo+'rad) scaleY('+inclinacion+') scale('+diametro+')';
 const board=marco.closest?.('#board');
 if(!board)return;
 const grupo=registro(board);
 grupo.discos.push({marco,tela,cos:Math.cos(angulo),sen:Math.sin(angulo),
  inclinacion,diametro,sentido,angulo:0});
 grupo.sucio=true;
}

// Sólo se leen dimensiones al montar, cambiar de tamaño o modificar el mapa.
// El zoom de la cámara no interviene en la proyección del cielo.
function medir(grupo,board){
 const rect=board.getBoundingClientRect();
 for(const disco of grupo.discos){
  const el=disco.marco;
  const estilo=getComputedStyle(el);
  const masa=Number(estilo.getPropertyValue('--masa'))||1;
  const escala=Number(estilo.getPropertyValue('--tamanho-galaxias'))||1;
  disco.radio=el.offsetWidth*masa*escala*disco.diametro*.42;
  disco.cx=rect.left+el.offsetLeft;disco.cy=rect.top+el.offsetTop;
 }
 grupo.sucio=false;
}

// Deshacer la proyección antes de medir el gesto evita activar una galaxia
// al pasar por las esquinas transparentes de su imagen.
export function encontrar(discos,x,y){
 let elegida,mejor=1;
 for(const disco of discos){
  const {radio,cx,cy,cos,sen,inclinacion}=disco;
  if(!radio||Math.abs(x-cx)>radio||Math.abs(y-cy)>radio)continue;
  const dx=(x-cx)/radio,dy=(y-cy)/radio;
  const u=dx*cos+dy*sen,v=(dy*cos-dx*sen)/inclinacion;
  const d=u*u+v*v;
  if(d<mejor){mejor=d;elegida={disco,x:u,y:v}}
 }
 return elegida;
}

// La componente tangencial sigue el sentido de la mano. Un paso por el
// núcleo, donde no existe un ángulo estable, sigue la espiral del disco.
function impulso(a,b){
 if(!a)return b.disco.sentido*.24;
 const dx=b.x-a.x,dy=b.y-a.y;
 const cruz=a.x*dy-a.y*dx;
 const radio2=a.x*a.x+a.y*a.y;
 const radial=Math.max(0,Math.hypot(dx,dy)-Math.abs(cruz)/Math.sqrt(.02+radio2));
 return .66*cruz/(.31+radio2)+b.disco.sentido*.32*radial;
}

export function paralaje(board){
 const doc=board.ownerDocument,grupo=registro(board);
 const contraste=matchMedia('(prefers-contrast: more), (forced-colors: active)');
 const activo=()=>!doc.hidden&&!contraste.matches&&board.matches('.fx-universo.fx-stars.fx-active:not(.fx-hidden,.fx-dense,.dragging,.fx-interacting,.linking,.multi)')&&
  !doc.activeElement?.matches('input,textarea,[contenteditable]:not([contenteditable=false])');
 let actual,anterior,cuadro,ultimo,pendiente=0;
 function apagar(){
  if(cuadro!==undefined)cancelAnimationFrame(cuadro);
  if(actual)actual.tela.style.willChange='';
  cuadro=actual=anterior=ultimo=undefined;
  pendiente=0;
 }
 function revisar(){
  grupo.sucio=true;
  if(!activo()||actual?.marco.hidden)apagar();
 }
 function avanzar(t){
  cuadro=undefined;
  if(!activo()||actual.marco.hidden)return apagar();
  const dt=ultimo===undefined?16:Math.min(48,t-ultimo);
  ultimo=t;
  // La inercia es breve y acotada. Al salir se conserva el ángulo alcanzado.
  const paso=Math.sign(pendiente)*Math.min(dt*.0028,Math.abs(pendiente)*(1-Math.exp(-dt/122)));
  pendiente-=paso;
  actual.angulo+=paso;
  actual.tela.style.transform='rotate('+actual.angulo.toFixed(5)+'rad)';
  if(Math.abs(pendiente)>.0015)cuadro=requestAnimationFrame(avanzar);
  else{
   actual.tela.style.willChange='';
   pendiente=0;ultimo=undefined;
  }
 }
 function salir(){
  anterior=undefined;
  // Al dejar la espiral sólo queda un pequeño impulso de salida.
  pendiente=Math.max(-.105,Math.min(.105,pendiente));
 }
 board.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons||!grupo.discos.length||!activo())return apagar();
  if(e.target!==board&&!e.target.matches('#plane,#nodes,#paths'))return salir();
  if(grupo.sucio)medir(grupo,board);
  const punto=encontrar(grupo.discos,e.clientX,e.clientY);
  if(!punto)return salir();
  if(actual!==punto.disco){apagar();actual=punto.disco}
  const giro=impulso(anterior,punto);
  anterior=punto;
  pendiente=Math.max(-.61,Math.min(.61,pendiente+giro));
  if(cuadro===undefined&&Math.abs(pendiente)>.0015){
   actual.tela.style.willChange='transform';
   cuadro=requestAnimationFrame(avanzar);
  }
 },{passive:true});
 board.addEventListener('pointerleave',salir,{passive:true});
 for(const tipo of ['pointerdown','pointercancel'])board.addEventListener(tipo,apagar,{passive:true});
 window.addEventListener('blur',apagar);
 doc.addEventListener('focusin',()=>{if(!activo())apagar()});
 doc.addEventListener('visibilitychange',revisar);
 contraste.addEventListener('change',revisar);
 return {revisar,apagar};
}

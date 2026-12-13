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
 const previo=grupo.discos.find(d=>d.marco===marco);
 const disco={marco,tela,lejana:marco.parentElement?.id==='galaxias',cos:Math.cos(angulo),sen:Math.sin(angulo),
  inclinacion,diametro,sentido,angulo:0};
 if(previo){
  tela.style.transform='';
  Object.assign(previo,disco);
 }else grupo.discos.push(disco);
 grupo.sucio=true;
}

// Sólo se leen dimensiones al montar, cambiar de tamaño o modificar el mapa.
// El zoom de la cámara no interviene en la proyección del cielo.
function medir(grupo,board,astros){
 const rect=board.getBoundingClientRect(),estrellas=board.matches('.fx-stars');
 for(const astro of astros){
  const {el}=astro;
  astro.cx=rect.left+el.offsetLeft;
  astro.cy=rect.top+el.offsetTop;
  astro.radio=estrellas&&el.offsetWidth?Math.min(310,el.offsetWidth*.74):0;
 }
 for(const disco of grupo.discos){
  if(!estrellas&&!disco.lejana){disco.radio=0;continue}
  const el=disco.marco;
  const estilo=getComputedStyle(el);
  const radio=Number(estilo.getPropertyValue('--radio'))||.52;
  const alcance=Number(estilo.getPropertyValue('--alcance'))||1;
  const escala=Number(estilo.getPropertyValue('--tamanho-galaxias'))||1;
  disco.radio=el.offsetWidth*.5*radio*alcance*escala*disco.diametro;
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

function sistema(el,sentido){
 return {el,sentido,u:0,v:0,tu:0,tv:0,previo:undefined};
}

// El centro del sistema se observa desde un ángulo distinto al de reposo.
// La cámara sigue los dos ejes y pierde influencia suavemente hacia el borde.
function apuntar(c,x,y){
 let u=0,v=0;
 if(c.radio&&x!==undefined){
  const dx=(x-c.cx)/c.radio,dy=(y-c.cy)/c.radio;
  const fuerza=Math.max(0,1-dx*dx-dy*dy)**2;
  u=fuerza*(2.65*dx+.32*c.sentido);
  v=fuerza*(2.65*dy-.26*c.sentido);
 }
 // Ignorar cambios demasiado pequeños para modificar la imagen.
 c.tu=Math.round(256*Math.max(-1,Math.min(1,u)))/256||0;
 c.tv=Math.round(256*Math.max(-1,Math.min(1,v)))/256||0;
 return c.u!==c.tu||c.v!==c.tv;
}

function orientar(c,t,vista){
 if(c.u===c.tu&&c.v===c.tv){c.previo=undefined;return false}
 // Compartir el reloj del cielo, limitando sólo el cálculo de la cámara.
 if(c.previo!==undefined&&t-c.previo<30)return true;
 const dt=c.previo===undefined?16:Math.min(64,t-c.previo);
 const k=1-Math.exp(-dt/(c.tu||c.tv?88:116));
 const acercar=(a,b)=>Math.abs(a-b)<.008?b:a+(b-a)*k;
 c.u=acercar(c.u,c.tu);
 c.v=acercar(c.v,c.tv);
 const seguir=c.u!==c.tu||c.v!==c.tv;
 c.previo=seguir?t:undefined;
 vista(c.el,c.u,c.v);
 return seguir;
}

export function paralaje(board,{sol,planetas,vecino,vista}={}){
 const doc=board.ownerDocument,grupo=registro(board);
 const astros=[];
 if(typeof vista==='function'){
  if(sol)astros.push(sistema(sol,-1));
  if(planetas)astros.push(sistema(planetas,1));
  if(vecino)astros.push(sistema(vecino,-1));
 }
 const contraste=matchMedia('(prefers-contrast: more), (forced-colors: active)');
 const activo=()=>!doc.hidden&&!contraste.matches&&board.matches('.fx-universo.fx-active:not(.fx-hidden,.fx-dense,.dragging,.fx-interacting,.linking,.multi)')&&
  !doc.activeElement?.matches('input,textarea,[contenteditable]:not([contenteditable=false])');
 let actual,anterior,cuadro,ultimo,pendiente=0;
 function pedir(){
  if(cuadro===undefined)cuadro=requestAnimationFrame(avanzar);
 }
 function detenerGiro(){
  if(actual)actual.tela.style.willChange='';
  actual=anterior=undefined;pendiente=0;
 }
 function restablecerAstros(){
  for(const c of astros){
   if(c.u||c.v)vista(c.el,0,0);
   c.u=c.v=c.tu=c.tv=0;
   c.previo=undefined;
  }
 }
 function apagar(){
  if(cuadro!==undefined)cancelAnimationFrame(cuadro);
  cuadro=ultimo=undefined;
  detenerGiro();
  restablecerAstros();
 }
 function revisar(){
  grupo.sucio=true;
  if(!activo()||actual?.marco.hidden)return apagar();
  // La opción de estrellas sólo oculta #stars. El horizonte es independiente.
  if(!board.matches('.fx-stars')){
   if(!actual?.lejana)return apagar();
   restablecerAstros();
  }
 }
 function avanzar(t){
  cuadro=undefined;
  if(!activo()||actual?.marco.hidden)return apagar();
  const dt=ultimo===undefined?16:Math.min(48,t-ultimo);
  let seguir=false;
  for(const c of astros)if(orientar(c,t,vista))seguir=true;
  if(actual&&pendiente){
   // La inercia es breve y acotada. Al salir se conserva el ángulo alcanzado.
   const paso=Math.sign(pendiente)*Math.min(dt*.0028,Math.abs(pendiente)*(1-Math.exp(-dt/122)));
   pendiente-=paso;
   actual.angulo+=paso;
   actual.tela.style.transform='rotate('+actual.angulo.toFixed(5)+'rad)';
   if(Math.abs(pendiente)>.0015)seguir=true;
   else{
    actual.tela.style.willChange='';
    pendiente=0;
   }
  }
  ultimo=seguir?t:undefined;
  if(seguir)pedir();
 }
 function salir(x,y){
  anterior=undefined;
  // Al dejar la espiral sólo queda un pequeño impulso de salida.
  pendiente=Math.max(-.105,Math.min(.105,pendiente));
  for(const c of astros)if(apuntar(c,x,y))pedir();
 }
 board.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons||!activo())return apagar();
  if(e.target!==board&&!e.target.matches('#plane,#nodes,#paths'))return salir();
  if(grupo.sucio)medir(grupo,board,astros);
  const punto=encontrar(grupo.discos,e.clientX,e.clientY);
  if(!punto)return salir(e.clientX,e.clientY);
  if(actual!==punto.disco){
   detenerGiro();
   actual=punto.disco;
  }
  if(!anterior)for(const c of astros)apuntar(c);
  const giro=impulso(anterior,punto);
  anterior=punto;
  pendiente=Math.max(-.61,Math.min(.61,pendiente+giro));
  if(Math.abs(pendiente)>.0015){
   actual.tela.style.willChange='transform';
   pedir();
  }
 },{passive:true});
 board.addEventListener('pointerleave',()=>salir(),{passive:true});
 for(const tipo of ['pointerdown','pointercancel'])board.addEventListener(tipo,apagar,{passive:true});
 window.addEventListener('blur',apagar);
 doc.addEventListener('focusin',()=>{if(!activo())apagar()});
 doc.addEventListener('visibilitychange',revisar);
 contraste.addEventListener('change',revisar);
 return {revisar,apagar};
}

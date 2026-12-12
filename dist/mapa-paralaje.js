// El plano del mapa y los lienzos del cielo conservan su propio zoom. Aquí
// sólo se desplaza la decoración, en píxeles visibles y sin volver a pintarla.
function capa(el,profundidad,giro,enMarco=false){
 return {el,profundidad,giro,enMarco,x:0,y:0,luz:0,angulo:0};
}
function aplicar(c){
 const {el,x,y,luz,angulo,enMarco}=c;
 const disco=enMarco?el.firstElementChild:el;
 // El marco de una galaxia lejana ya tiene una inclinación y una distancia.
 // Girar su textura deja intactos el eje, la inclinación y la rotación automática.
 if(x===0&&y===0)el.style.translate='';
 else if(enMarco)el.style.translate=x+'px '+y+'px';
 else el.style.translate='calc(-50% + '+x+'px) calc(-50% + '+y+'px)';
 disco.style.scale=luz?String(1+luz*(enMarco ? .15 : .105)):'';
 disco.style.rotate=angulo?angulo+'deg':'';
}

export function paralaje(board,{sol,planetas,galaxia,hermana,espirales}){
 const capas=[capa(galaxia,21,1),capa(hermana,13,-1),capa(sol,19,.34),capa(planetas,24,-.46)];
 const contraste=matchMedia('(prefers-contrast: more), (forced-colors: active)');
 // fx-active ya incorpora la preferencia de movimiento reducido y la pausa.
 const activo=()=>!contraste.matches&&board.matches('.fx-universo.fx-active:not(.fx-hidden,.fx-dense)');
 const gesto=()=>board.matches('.dragging,.fx-interacting');
 const escritura=()=>document.activeElement?.matches('input,textarea,[contenteditable]:not([contenteditable=false])');
 let puntero,vista,cuadro,anterior;
 function medir(){
  vista=board.getBoundingClientRect();
  for(const c of capas){
   const caja=c.el.getBoundingClientRect();
   c.cx=caja.left+caja.width/2-c.x;
   c.cy=caja.top+caja.height/2-c.y;
   c.radio=Math.max(90,Math.min(310,caja.width*.74));
  }
 }
 function pedir(){
  if(cuadro===undefined)cuadro=requestAnimationFrame(avanzar);
 }
 function avanzar(t){
  cuadro=undefined;
  if(!activo()||gesto())return revisar();
  // Las dos galaxias del horizonte se montan durante el primer rato libre.
  while(espirales&&capas.length<6&&espirales.children[capas.length-4]){
   const i=capas.length-4;
   capas.push(capa(espirales.children[i],i?4:8,i?-1:1,true));
   vista=null;
  }
  if(puntero&&!vista)medir();
  const dt=anterior===undefined?16:Math.min(48,t-anterior);
  const estrellas=board.classList.contains('fx-stars');
  let pendiente=false;
  for(const c of capas){
   let x=0,y=0,luz=0,angulo=0;
   if(puntero&&(c.enMarco||estrellas)&&vista.width&&vista.height){
    const u=(puntero.x-vista.left)/vista.width*2-1,v=(puntero.y-vista.top)/vista.height*2-1;
    const dx=(puntero.x-c.cx)/c.radio,dy=(puntero.y-c.cy)/c.radio;
    const fuerza=Math.max(0,1-dx*dx-dy*dy)**2;
    const alcance=c.profundidad*Math.min(1,vista.width/820,vista.height/540);
    // La mirada mueve las capas a distinta velocidad. Al cruzar un disco,
    // la zona cercana se amplía y gira suavemente en el sentido del paso.
    x=alcance*(-u+.85*dx*fuerza);
    y=alcance*(-v*.83+.85*dy*fuerza);
    luz=fuerza;
    angulo=c.giro*fuerza*(3+11*dx-6*dy);
   }
   if(c.x===x&&c.y===y&&c.luz===luz&&c.angulo===angulo)continue;
   const k=1-Math.exp(-dt/(puntero?158-c.profundidad*3:145));
   function acercar(a,b,tolerancia){
    if(Math.abs(a-b)<tolerancia)return b;
    pendiente=true;
    return a+(b-a)*k;
   }
   c.x=acercar(c.x,x,.025);
   c.y=acercar(c.y,y,.025);
   c.luz=acercar(c.luz,luz,.001);
   c.angulo=acercar(c.angulo,angulo,.008);
   aplicar(c);
  }
  anterior=pendiente?t:undefined;
  if(pendiente)pedir();
 }
 function salir(){
  if(!puntero)return;
  puntero=null;
  if(activo()&&!gesto())pedir();
 }
 function revisar(){
  vista=null;
  if(activo()&&!gesto()){
   if(puntero||capas.some(c=>c.x||c.y||c.luz||c.angulo))pedir();
   return;
  }
  if(cuadro!==undefined)cancelAnimationFrame(cuadro);
  puntero=cuadro=anterior=undefined;
  // Durante el arrastre se congela la vista. Al soltar vuelve sin saltar.
  if(!activo())for(const c of capas){
   if(!c.x&&!c.y&&!c.luz&&!c.angulo)continue;
   c.x=c.y=c.luz=c.angulo=0;
   aplicar(c);
  }
 }
 board.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons||!activo()||gesto()||escritura())return salir();
  puntero={x:e.clientX,y:e.clientY};
  pedir();
 },{passive:true});
 for(const evento of ['pointerleave','pointercancel','pointerdown'])board.addEventListener(evento,salir,{passive:true});
 window.addEventListener('blur',salir);
 document.addEventListener('focusin',()=>{if(escritura())salir()});
 contraste.addEventListener('change',revisar);
 return {revisar};
}

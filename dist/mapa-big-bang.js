// Una única emisión por cielo. Dos lienzos locales bastan incluso cuando las
// galaxias se encuentran en extremos opuestos de un monitor de alta resolución.
const emisiones=new WeakMap();
const limitar=t=>Math.max(0,Math.min(1,t));
const suave=t=>t*t*(3-2*t);
// Onda esférica, chorros polares, espiral y dos lóbulos de gas.
const paletas=[
 ['#83bcff','#a282ff','#ffad73','#fff9dd'],
 ['#ffb24c','#ff6136','#fff6a2','#fff9e4'],
 ['#4de8e3','#4782ff','#b8ff98','#edffff'],
 ['#ff83c9','#b678ff','#ffdaca','#fff4ff']
];
function lienzo(doc,lado){
 const tela=doc.createElement('canvas');
 tela.width=tela.height=lado;
 return tela;
}
function situar(tela,x,y){
 const mitad=tela.width/2;
 tela.style.transform='translate('+ (x-mitad)+'px,'+(y-mitad)+'px)';
}
function colocar(cielo,tela,x,y,clase){
 tela.className=clase;
 tela.setAttribute('aria-hidden','true');
 Object.assign(tela.style,{position:'absolute',left:'0',top:'0',width:tela.width+'px',height:tela.height+'px',
  pointerEvents:'none',contain:'strict'});
 situar(tela,x,y);
 cielo.append(tela);
}
function brillo(ctx,atlas,i,x,y,r,luz,alto=r){
 if(luz<.007||r<.1)return;
 ctx.globalAlpha=luz;
 ctx.drawImage(atlas,i*48,0,48,48,x-r,y-alto,2*r,2*alto);
}

// Preparar la espuma de la onda y los cuatro tonos una sola vez por emisión.
function preparar(doc,azar,variante){
 const atlas=lienzo(doc,192),frente=lienzo(doc,320);
 atlas.height=48;
 const a=atlas.getContext('2d'),c=frente.getContext('2d');
 if(!a||!c)return;
 const colores=paletas[variante];
 colores.forEach((color,i)=>{
  const x=i*48+24,g=a.createRadialGradient(x,24,0,x,24,24);
  g.addColorStop(0,'#fff');g.addColorStop(.105,color);
  g.addColorStop(.27,color+'88');g.addColorStop(.55,color+'26');g.addColorStop(1,color+'00');
  a.fillStyle=g;a.fillRect(x-24,0,48,48);
 });
 c.translate(160,160);
 c.globalCompositeOperation='lighter';
 if(variante===2){
  // Tres brazos de gas con polvo concentrado en el borde de ataque.
  for(let i=0;i<132;i++){
   const t=Math.floor(i/3)/44,r=16+118*t,a=i%3*2*Math.PI/3+3.9*t+(azar()-.5)*.065;
   const x=Math.cos(a)*r,y=Math.sin(a)*r;
   brillo(c,atlas,i%4?0:1,x,y,16+azar()*14,.25+azar()*.34);
   brillo(c,atlas,i%5?0:2,x+azar()*6-3,y+azar()*6-3,3+azar()*6,.6+azar()*.4);
  }
  return {atlas,frente,variante};
 }
 const gas=c.createRadialGradient(0,0,0,0,0,160);
 const interior=variante?colores[1]:'#865dff',exterior=variante?colores[0]:'#88bcff';
 gas.addColorStop(0,interior+'00');gas.addColorStop(.46,interior+'10');
 gas.addColorStop(.71,interior+'3a');gas.addColorStop(.79,exterior+'69');
 gas.addColorStop(.82,exterior+'19');gas.addColorStop(1,exterior+'00');
 c.fillStyle=gas;c.fillRect(-160,-160,320,320);
 for(let i=0;i<132;i++){
  const a=Math.PI*2*i/132;
  const r=124+4*Math.sin(a*9)+2*Math.cos(a*15)+7*(azar()-.5);
  c.save();c.rotate(a);
  brillo(c,atlas,i%4?0:1,r,0,6+azar()*11,.15+azar()*.4,11+azar()*25);
  brillo(c,atlas,i%5?0:2,r+azar()*4,0,1+azar()*2,.32+azar()*.46,7+azar()*14);
  c.restore();
 }
 return {atlas,frente,variante};
}

function expandir(ctx,{atlas,frente,variante},r,t){
 const luz=1-t;
 if(variante===1){
  ctx.rotate(-.65);
  ctx.globalAlpha=.94*luz;
  ctx.drawImage(frente,-r*.79,-r*.22,r*1.58,r*.44);
  // El gas se abre por los polos del disco hacia dos frentes de choque.
  brillo(ctx,atlas,1,0,0,r*.26,.83*luz,r);
  brillo(ctx,atlas,2,0,0,r*.055,.95*luz,r*.96);
  for(const signo of [-1,1]){
   const y=signo*r*.69;
   brillo(ctx,atlas,0,0,y,r*.21,luz,r*.39);
   ctx.globalAlpha=.78*luz;
   ctx.drawImage(frente,-r*.21,y-r*.085,r*.42,r*.17);
  }
 }else if(variante===2){
  ctx.rotate(-.37);
  ctx.save();
  ctx.scale(1,.66);
  ctx.rotate(1.08*t);
  ctx.globalAlpha=.84*luz;
  ctx.drawImage(frente,-r,-r,2*r,2*r);
  ctx.rotate(.78*t);
  ctx.globalAlpha=.53*luz;
  ctx.drawImage(frente,-r*.69,-r*.69,1.38*r,1.38*r);
  ctx.restore();
 }else if(variante===3){
  ctx.rotate(.49);
  // La burbuja más lejana es más tenue y estrecha.
  const d=.41*r;
  ctx.globalAlpha=.66*luz;
  ctx.drawImage(frente,-d-r*.49,-r*.36,r*.98,r*.72);
  ctx.globalAlpha=.94*luz;
  ctx.drawImage(frente,d-r*.58,-r*.47,r*1.16,r*.94);
  brillo(ctx,atlas,1,0,0,r*.92,.85*luz,r*.3);
  brillo(ctx,atlas,2,0,0,r*.11,.69*luz,r*.72);
 }else{
  ctx.globalAlpha=.91*luz**1.5;
  ctx.drawImage(frente,-r,-r,2*r,2*r);
  ctx.save();ctx.rotate(-.42);
  ctx.globalAlpha=.67*luz;
  ctx.drawImage(frente,-r*.94,-r*.39,r*1.88,r*.78);
  ctx.restore();
 }
}

function estallar(ctx,texturas,polvo,ms){
 const {atlas,variante}=texturas;
 ctx.clearRect(-210,-210,420,420);
 const t=limitar((ms-95)/965),salida=1-(1-t)**3;
 if(t>0){
  ctx.save();
  expandir(ctx,texturas,204*salida,t);
  for(const p of polvo){
   const avance=1-(1-t)**p.velocidad;
   let x=p.x*avance,y=p.y*avance;
   if(variante===2){
    const a=p.angulo+avance*3.9+1.08*t,radio=avance*p.radio;
    x=Math.cos(a)*radio;y=Math.sin(a)*radio*.66;
   }
   const luz=p.luz*(1-t*t);
   if(p.gas)brillo(ctx,atlas,p.tono,x,y,4+avance*15,.32*luz);
   brillo(ctx,atlas,p.tono,x,y,p.r*(1.1-t*.44),luz);
  }
  ctx.restore();
 }
 const nucleo=ms<95?suave(ms/95):Math.exp(-t*5)*(1-t);
 brillo(ctx,atlas,1,0,0,124,nucleo*.7);
 brillo(ctx,atlas,2,0,0,85,nucleo);
 brillo(ctx,atlas,3,0,0,39,nucleo);
 brillo(ctx,atlas,3,0,0,166,nucleo*.93,4);
 brillo(ctx,atlas,0,0,0,4,nucleo*.68,67);
}

export function bigBang(cielo,origen,destino,alFinal,variante=0){
 emisiones.get(cielo)?.();
 const doc=cielo.ownerDocument;
 if(doc.hidden||![origen?.x,origen?.y,destino?.x,destino?.y].every(Number.isFinite))return ()=>{};
 const onda=lienzo(doc,420),chorro=lienzo(doc,252);
 const ctx=onda.getContext('2d'),jet=chorro.getContext('2d');
 if(!ctx||!jet)return ()=>{};
 variante&=3;
 let semilla=1523+variante*193;
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
 const texturas=preparar(doc,azar,variante);
 if(!texturas)return ()=>{};
 const {atlas}=texturas;
 const polvo=Array.from({length:92},(_,i)=>{
  const a=azar()*Math.PI*2,r=43+azar()*149;
  const p={x:Math.cos(a)*r,y:Math.sin(a)*r,velocidad:1.3+azar()*2.2,gas:i%4===0,
   r:1.5+5*azar()**3,luz:.44+azar()*.54,tono:i%7===0?2:i%3?0:3};
  if(variante===1){
   if(i%3){p.x*=.17;p.y=i%2?r:-r}
   else p.y*=.28;
  }else if(variante===2){
   p.angulo=i%3*2*Math.PI/3+azar()*.46-.23;p.radio=r;
  }else if(variante===3){
   p.x=p.x*.54+(i%2?1:-1)*r*.46;p.y*=.46;
  }
  return p;
 });
 const {x,y}=origen,dx=destino.x-x,dy=destino.y-y,d=Math.hypot(dx,dy);
 const curvatura=Math.min(.2,76/(d||1));
 // Desviar la estela hacia el interior si ambos puntos están junto a un borde.
 const signo=dx*(cielo.clientHeight-2*y-dy)-dy*(cielo.clientWidth-2*x-dx)<0?-1:1;
 const ax=-dy*curvatura*signo,ay=dx*curvatura*signo;
 ctx.translate(210,210);jet.translate(126,126);
 ctx.globalCompositeOperation=jet.globalCompositeOperation='lighter';
 colocar(cielo,onda,x,y,'bang-onda');
 colocar(cielo,chorro,x,y,'bang-chorro');
 function viajar(ms){
  const t=suave(limitar((ms-170)/930)),fin=limitar((ms-1100)/400);
  const arco=Math.sin(Math.PI*t);
  const cx=x+t*dx+arco*ax,cy=y+t*dy+arco*ay;
  situar(chorro,cx,cy);
  jet.clearRect(-126,-126,252,252);
  const luz=suave(limitar((ms-170)/120))*(1-suave(fin));
  const longitud=Math.min(t,.4,82/(d||1))*(1-limitar(fin*2.5));
  // Cada hilo sigue la trayectoria de la cabeza con un retraso diferente.
  if(longitud>0)for(let i=0;i<44;i++){
   const u=i/44,s=t-u*longitud,v=Math.sin(Math.PI*s);
   const a=14*u-ms*.012;
   const px=x+s*dx+ax*v-cx,py=y+s*dy+ay*v-cy;
   const intensidad=luz*(1-u)**1.3;
   if(i%3===0)brillo(jet,atlas,0,px,py,14,intensidad*.45);
   const radio=v*(3+9*u);
   if(variante===0){
    brillo(jet,atlas,i%4===0?2:0,px+Math.cos(a)*radio,py+Math.sin(a)*radio,4,intensidad);
    brillo(jet,atlas,3,px,py,2.8,intensidad*.76);
   }else{
    // Las hebras se separan en la dirección normal a la trayectoria.
    const giro=Math.PI*Math.cos(Math.PI*s);
    const tangenteX=dx+ax*giro,tangenteY=dy+ay*giro;
    const distancia=variante===1?u*Math.sin(polvo[i].x)*33:
     variante===2?Math.sin(a)*radio*1.45:Math.sin(Math.PI*u)*v*18;
    const desvio=distancia/(Math.hypot(tangenteX,tangenteY)||1);
    const ox=-desvio*tangenteY,oy=desvio*tangenteX;
    brillo(jet,atlas,0,px+ox,py+oy,5,intensidad);
    if(variante===1)brillo(jet,atlas,2,px,py,4,intensidad);
    else brillo(jet,atlas,variante===2?2:1,px-ox,py-oy,5,intensidad);
   }
  }
  const encender=suave(limitar((ms-990)/130));
  brillo(jet,atlas,0,0,0,26+78*encender,luz);
  brillo(jet,atlas,2,0,0,13+39*encender,luz);
  brillo(jet,atlas,3,0,0,8+14*encender,luz);
  brillo(jet,atlas,3,0,0,89,encender*luz,2.4);
 }
 let inicio,cuadro;
 function cancelar(){
  if(emisiones.get(cielo)!==cancelar)return;
  emisiones.delete(cielo);
  if(cuadro!==undefined)cancelAnimationFrame(cuadro);
  onda.remove();chorro.remove();alFinal?.();
 }
 function animar(t){
  cuadro=undefined;
  inicio??=t;
  const ms=t-inicio;
  if(doc.hidden||ms>=1500)return cancelar();
  if(ms<1060)estallar(ctx,texturas,polvo,ms);
  else onda.hidden=true;
  if(ms>170)viajar(ms);
  cuadro=requestAnimationFrame(animar);
 }
 emisiones.set(cielo,cancelar);
 cuadro=requestAnimationFrame(animar);
 return cancelar;
}

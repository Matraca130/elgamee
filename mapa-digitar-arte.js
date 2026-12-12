import {conIndicio} from './mapa-pistas-parasitos.js';
import {cargarTema,cargarFirma,entradas} from './mapa-curso-indice.js';

// Una luz recorre un segmento por grafema. La órbita y la escena tienen
// relojes independientes para que seguir escribiendo no reinicie la biología.
const tau=Math.PI*2,unidad=tau/12,tinta='#160f2b',oro='#ffcc73',menta='#74f7cf',nieve='#fff8e8';
const colores={Protozoos:menta,Helmintos:oro,Virus:'#86d5ff',Vectores:'#d0abff','Ectoparásitos':'#e1afff'};
const grafemas=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const separa=s=>grafemas?Array.from(grafemas.segment(s),g=>g.segment):Array.from(s);
const limitar=t=>Math.min(1,Math.max(0,t));
function paso(t,a=0,b=1){
 const r=limitar((t-a)/(b-a));return r*r*(3-2*r);
}
function el(c,x,y,rx,ry,color,borde,grosor=3,rot=0){
 if(rx<=0||ry<=0)return;
 c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);
 if(color){c.fillStyle=color;c.fill()}
 if(borde){c.strokeStyle=borde;c.lineWidth=grosor;c.stroke()}
}
const punto=(c,x,y,r,...args)=>el(c,x,y,r,r,...args);
function linea(c,d,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d));
}
function luz(c,x,y,r,desde,hasta){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,desde);g.addColorStop(1,hasta);return g;
}
function estrella(c,x,y,r,col){
 if(r<.1)return;
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;
 c.fill(new Path2D('M0 -1Q.08 -.1 .83 0Q.08 .1 0 1Q-.08 .1 -.83 0Q-.08 -.1 0 -1Z'));c.restore();
}

// Los dos ciclos que no tienen firma central conservan aquí las formas
// y colores de los esquemas de Chagas e hidatidosis del reproductor.
function chagas(c,t,eje,caso){
 const avance=paso(t,0,.87),separar=paso(t,.21,.83);
 if(eje===1&&caso===0){
  el(c,0,1,86,73,luz(c,-20,-24,115,'#85ece1','#24526d'),menta,4);
  el(c,-44,-12,22,34,'#73408c',tinta,3,-.5);
  el(c,-50,-14,9,14,'#bc8ccc');
  for(let i=0;i<4;i++){
   const x=24+(i%2?21:-21)*separar,y=(i<2?1:-1)*25*paso(t,.03,.5);
   const r=22-3*separar;
   punto(c,x,y,r,luz(c,x-6,y-7,27,nieve,oro),tinta,3);
   punto(c,x-4,y+1,7,'#713d84');el(c,x+8,y-5,3,6,'#ac2753');
  }
  return;
 }
 if(eje===1&&caso===2){
  for(const lado of [-1,1]){
   c.save();c.translate(lado*31*separar,2);c.rotate(lado*.18*separar);
   linea(c,'M-4 78Q-46 -2 0 -43Q16 -58 2 -86',menta,5);
   c.fillStyle=luz(c,-5,-8,75,'#bcfa8e','#2ea692');
   c.fill(new Path2D('M-4 78C-14 44 -54 5 0 -43Q18 -12 -4 78Z'));
   el(c,-12,9,10,15,'#624782');punto(c,-7,-17,5,'#c1345a');c.restore();
  }
  return;
 }
 if(!eje&&caso){
  for(const lado of [-1,1]){
   c.save();c.translate(lado*(64-30*avance),lado*19);c.rotate(lado*.43);
   const d='M-27 -32L0 0L27 -32M0 0V45';
   linea(c,d,tinta,20);linea(c,d,caso===1?oro:menta,13);
   linea(c,'M-27 -32L-20 -24M27 -32L20 -24',nieve,13);c.restore();
  }
  return;
 }
 if(eje===2){
  const piel=caso===1?'M-82 34H82':caso===0?'M-82 34H-18L-6 68M11 68L22 34H82':'M-75 36Q0 106 75 36';
  linea(c,piel,'#b04b68',21);linea(c,piel,'#ffb691',9);
 }else for(const [x,y] of [[-35,52],[39,-53],[-58,-35]]){
  el(c,x-17*(1-avance),y,28,19,'#ed6f77','#822849',3,.44);
  el(c,x-17*(1-avance),y,15,9,'#ae3756',null,0,.44);
 }
 c.save();c.translate(-14*(1-avance),eje===2?-32+23*avance:0);c.rotate(-.23+.35*avance);
 const onda=paso(t,.1,.5)-paso(t,.5,.88),h=8-18*onda;
 const cuerpo=new Path2D('M-78 38C-82 -12 -54 -58 1 -24Q29 -3 52 -20Q41 14 2 11Q-51 -9 -78 38Z');
 c.fillStyle=luz(c,-21,-24,89,'#dbff84','#159e86');c.fill(cuerpo);c.strokeStyle=tinta;c.lineWidth=4;c.stroke(cuerpo);
 linea(c,'M-74 23Q-53 -42 -14 -18Q24 '+h+' 52 -20Q87 -44 81 5Q78 31 48 47',menta,5);
 el(c,-21,-6,16,9,'#78488e',tinta,3,.1);punto(c,-66,12,6,'#ed5175',tinta,2);c.restore();
}
function hidatidosis(c,t,eje,caso){
 const mostrar=paso(t,.01,.55);
 if((eje===2||eje===1)&&caso===2){
  const r=66+13*mostrar;
  punto(c,0,0,r,'#893a52',tinta,4);punto(c,0,0,r-12,oro);punto(c,0,0,r-24,nieve);
  for(let j=0;j<30;j++){
   c.rotate(tau/30);linea(c,'M0 '+(r-14)+'V'+(r-4),'#d77f55',5);
  }
  for(let j=0;j<3;j++){
   c.rotate(tau/3);
   for(const signo of [-1,1]){
    c.save();c.scale(signo,1);c.translate(0,-10*paso(t,.34,.84));
    linea(c,'M6 -3Q24 -32 5 -29','#8c4358',5);c.restore();
   }
  }
  return;
 }
 const r=72+12*mostrar;
 punto(c,0,0,r,luz(c,-12,-38,130,nieve,'#c37a71'),tinta,4);
 punto(c,0,0,r-10,luz(c,-16,-26,100,'#61cace','#153454'),menta,4);
 for(let j=0;j<4;j++){
  const brote=paso(t,.05+.08*j,.47+.08*j);
  c.save();c.rotate(.42+j*tau/4);c.translate(0,22*brote-r+13);
  punto(c,0,0,6+17*brote,luz(c,-8,-5,30,'#a8fff5','#3d7d95'),nieve,2);
  for(let k=0;k<3;k++){
   c.rotate(tau/3);
   const v=paso(t,.41+.06*j+.04*k,.68+.06*j+.04*k);
   el(c,0,11,7*v,6*v,oro,'#7a4660',1.6);
   punto(c,0,10,2.4*v,'#b15f44');
  }
  c.restore();
 }
 if(eje===1&&caso===1){
  const y=75-150*paso(t,.37,.91);
  linea(c,'M-60 60L'+(-y)+' '+y,tinta,15);linea(c,'M-60 60L'+(-y)+' '+y,'#ff716d',9);
 }
}

const cache=new Map();
function buscar(tema){
 if(!cache.has(tema)){
  const p=Promise.all([cargarTema(tema),cargarFirma(entradas.get(tema).paquete)]);
  cache.set(tema,p);
  p.catch(()=>cache.delete(tema));
 }
 return cache.get(tema);
}
function estadoBase(texto,hallazgo,anterior){
 const grafos=separa(texto),n=grafos.length;
 const tema=entradas.has(hallazgo?.tema)?hallazgo.tema:'';
 const eje=hallazgo?.eje||0,caso=hallazgo?.caso||0;
 let letra='';
 for(let j=n-1;j>=0;j--)if(grafos[j].trim()){letra=grafos[j];break}
 const acento=colores[entradas.get(tema)?.grupo]||'#b9a5ff';
 return {n,antes:separa(anterior).length,letra,tema,eje,caso,acento};
}
async function completar(d){
 let caso;
 if(d.tema==='chagas')d.firma=(c,t)=>chagas(c,t,d.eje,d.caso);
 else if(d.tema==='hidatidosis')d.firma=(c,t)=>hidatidosis(c,t,d.eje,d.caso);
 else if(d.tema){
  const [datos,arte]=await buscar(d.tema);
  caso=datos.grupos[d.eje]?.casos[d.caso]||datos.grupos[0].casos[0];
  const imagenes={};
  d.firma=(c,t)=>arte.firma(c,d.tema,t,caso,imagenes,true);
 }
 if(d.firma&&entradas.get(d.tema).grupo!=='Virus')
  d.firma=conIndicio(d,caso);
 return d;
}
export function prepararTrazo(texto,hallazgo,anterior=''){
 return completar(estadoBase(texto,hallazgo,anterior));
}

// c es un contexto 2D cuadrado. t normaliza la entrada completa de 0 a 1.
// El reproductor puede dar a la estela un tiempo más corto, independiente.
export function pintarTrazo(c,t,d,estela=t){
 const {letra,n,antes,firma,acento}=d;
 const lado=Math.min(c.canvas.width,c.canvas.height);
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
 c.translate(c.canvas.width/2,c.canvas.height/2);c.scale(lado/256,lado/256);
 c.lineJoin=c.lineCap='round';
 const base=-tau/4,progreso=1-(1-limitar(estela/.95))**3;
 const delta=Math.max(-12,Math.min(12,n-antes)),v=n-delta*(1-progreso);
 const ang=base+v*unidad,r=113,x=r*Math.cos(ang),y=r*Math.sin(ang);
 const pulso=paso(estela,.02,.26)-paso(estela,.28,.98);
 punto(c,0,0,123,luz(c,-27,-40,160,'#2f3e67','#0b1021'),acento+'65',2);
 punto(c,0,0,106,luz(c,12,0,99,acento+'2b',acento+'00'));
 for(let i=0;i<24;i++){
  const a=i*2.4,dist=66+i*29%39;
  punto(c,Math.cos(a)*dist,Math.sin(a)*dist,1+i%3*.32,i%2?'#d5ecff6b':acento+'8f');
 }
 // El arco anterior queda como una constelación de marcas. Al borrar
 // retrocede por el mismo segmento y apaga la última estrella.
 const vueltas=Math.max(0,Math.ceil(v/12)-1),llenos=v-vueltas*12;
 // La vuelta terminada sostiene la siguiente en otro color, también al
 // retroceder de la letra 13 a la 12. Así la corona no destella de golpe.
 const segundo=firma?'#dfdefa':menta;
 const relleno=vueltas%2?segundo:acento;
 const fondo=vueltas?(vueltas%2?acento:segundo):acento+'2f';
 for(let i=0;i<12;i++){
  const a=base+i*unidad;
  c.beginPath();c.arc(0,0,r,a+.045,a+unidad-.045);
  c.strokeStyle=fondo;c.lineWidth=vueltas?4:3;c.stroke();
  const largo=limitar(llenos-i)*(unidad-.09);
  if(largo>0){
   c.beginPath();c.arc(0,0,r,a+.045,a+.045+largo);
   c.strokeStyle=relleno;c.lineWidth=4;c.stroke();
  }
 }
 if(firma){
  const escala=.76+.23*paso(t,.01,.42);
  c.save();c.scale(escala,escala);c.globalAlpha=.08+.92*paso(t,0,.18);
  firma(c,paso(t,.04,.96));c.restore();
 }
 const visible=firma?1-paso(t,.01,.16):1;
 if(visible>0){
  c.save();c.globalAlpha=visible;
  el(c,0,0,92,45,null,'#bfbbff66',2.5,-.43);
  el(c,0,0,87,52,null,'#698bdc99',2.5,.66);
  punto(c,0,0,58,luz(c,-11,-19,85,'#384f7e','#1b2045'),'#a3bdff58',2);
  const a=ang+.46;
  punto(c,81*Math.cos(a),60*Math.sin(a),4.8,menta);
  estrella(c,-62,-51,14+6*pulso,nieve);estrella(c,68,43,11,oro);
  c.font='700 '+(86+5*pulso)+'px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "DejaVu Sans", sans-serif';
  const ancho=letra?c.measureText(letra).width:0;
  const sinFuente=/\p{Extended_Pictographic}/u.test(letra)&&ancho===c.measureText('\u{10ffff}').width;
  if(ancho>0&&!sinFuente){
   c.textBaseline='middle';c.textAlign='center';c.fillStyle='#f5f4ff';c.fillText(letra,0,1,91);
  }else estrella(c,0,0,35,menta);
  c.restore();
 }
 if(pulso>0){
  for(let i=0;i<14;i++){
   const h=ang-(delta<0?-1:1)*i*.053*pulso;
   punto(c,Math.cos(h)*r,Math.sin(h)*r,(8-.47*i)*pulso,acento+'68');
  }
 }
 punto(c,x,y,16,luz(c,x,y,16,acento,acento+'00'));
 punto(c,x,y,6+pulso*2,nieve);
 c.restore();
 return v;
}

export function crearTrazo(canvas,progreso){
 const c=canvas.getContext('2d');
 let fin=false,frame=0,reloj=0,inicio=0,pendiente=0,actual,animado=false,n=0;
 const cancelar=()=>{if(frame)cancelAnimationFrame(frame);frame=0};
 function pintar(ahora){
  frame=0;
  const trazo=animado?limitar((ahora-reloj)/330):1;
  const escena=actual.firma&&animado?limitar((ahora-inicio)/1360):1;
  n=pintarTrazo(c,escena,actual,trazo);
  if(trazo<1||escena<1)frame=requestAnimationFrame(pintar);
  progreso?.(actual.firma?escena:trazo,!!frame);
 }
 function mostrar(){
  cancelar();
  pintar(performance.now());
 }
 function repetir(){
  if(!actual||fin)return;
  actual.antes=Math.max(0,actual.n-12);
  reloj=inicio=performance.now();mostrar();
 }
 async function escribir(texto,hallazgo,animar=true){
  if(fin||!c)return;
  const id=++pendiente;
  const px=Math.round(230*Math.min(3,Math.max(1.5,globalThis.devicePixelRatio||1)));
  if(canvas.width!==px||canvas.height!==px){canvas.width=px;canvas.height=px}
  animado=animar&&typeof requestAnimationFrame==='function'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nuevo=estadoBase(texto,hallazgo,'');
  reloj=performance.now();
  // Al teclear rápido se retoma la posición que llegó a verse en pantalla.
  nuevo.antes=n;
  const igual=actual?.tema===nuevo.tema&&actual.eje===nuevo.eje&&actual.caso===nuevo.caso;
  if(igual&&actual.firma)nuevo.firma=actual.firma;
  actual=nuevo;
  if(!nuevo.tema||nuevo.firma){mostrar();return}
  if(animado)mostrar();
  try{await completar(nuevo)}catch{/* La letra y su trazo funcionan sin el módulo del tema. */}
  if(fin||id!==pendiente)return;
  inicio=performance.now();mostrar();
 }
 function ir(valor){
  if(!actual||fin||!c)return;
  cancelar();const t=limitar(valor);
  n=pintarTrazo(c,t,actual,actual.firma?1:t);progreso?.(t,false);
 }
 function alternar(valor){
  if(!actual||fin||!c)return;
  if(frame){ir(valor);return}
  if(valor>=1){repetir();return}
  const ahora=performance.now();
  reloj=ahora-(actual.firma?330:330*valor);inicio=ahora-1360*valor;mostrar();
 }
 function destruir(){
  fin=true;pendiente++;cancelar();actual=null;
  c?.clearRect(0,0,canvas.width,canvas.height);
 }
 return {escribir,repetir,destruir,ir,alternar};
}

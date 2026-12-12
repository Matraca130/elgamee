import {cruza,ruta,trazo} from './mapa-recorrido.js?v=cruces-1';

// Aproximar únicamente los comandos que emite el mapa. Así se pueden
// reservar también las curvas y las flechas sin medir el SVG en cada arrastre.
function muestrear(d){
 const partes=d.match(/[MLHVQC]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi);
 const puntos=[];
 let i=0;
 const par=()=>({x:+partes[i++],y:+partes[i++]});
 while(i<partes.length){
  const op=partes[i++],a=puntos.at(-1);
  if(op==='M'||op==='L')puntos.push(par());
  else if(op==='H')puntos.push({x:+partes[i++],y:a.y});
  else if(op==='V')puntos.push({x:a.x,y:+partes[i++]});
  else if(op==='C'||op==='Q'){
   const b=par(),c=par(),fin=op==='Q'?c:par();
   const pasos=op==='Q'?4:12;
   for(let k=1;k<=pasos;k++){
    const t=k/pasos,u=1-t;
    const valor=e=>op==='Q'?u*u*a[e]+2*u*t*b[e]+t*t*c[e]:
     u*u*u*a[e]+3*u*u*t*b[e]+3*u*t*t*c[e]+t*t*t*fin[e];
    puntos.push({x:valor('x'),y:valor('y')});
   }
  }
 }
 return puntos;
}
function limites(puntos){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(const p of puntos){
  l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);b=Math.max(b,p.y);
 }
 return {l,r,t,b};
}
const igual=(p,q)=>p.x===q.x&&p.y===q.y;
const lado=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));
function conflicto(p,q,a,b){
 const dx=Math.min(Math.max(p.x,q.x),Math.max(a.x,b.x))-Math.max(Math.min(p.x,q.x),Math.min(a.x,b.x));
 const dy=Math.min(Math.max(p.y,q.y),Math.max(a.y,b.y))-Math.max(Math.min(p.y,q.y),Math.min(a.y,b.y));
 if(dx<0||dy<0)return false;
 const u=lado(p,q,a),v=lado(p,q,b);
 if(!u&&!v)return Math.max(dx,dy)>2;
 return u*v<=0&&lado(a,b,p)*lado(a,b,q)<=0;
}

// Una bifurcación es válida hasta que las ramas se separan. A partir de
// entonces sí se cuentan los cruces, aun cuando ambas salgan del mismo tema.
function interfiere(p,q,origen){
 let i=0,j=0;
 if(origen&&igual(p[0],q[0])){
  while(i+1<p.length&&j+1<q.length&&igual(p[i+1],q[j+1])){i++;j++}
 }
 for(let m=i+1;m<p.length;m++)for(let n=j+1;n<q.length;n++){
  const a=p[m-1],b=p[m],c=q[n-1],d=q[n];
  if(!conflicto(a,b,c,d))continue;
  if(origen&&igual(p[i],q[j])){
   if(m===i+1&&n===j+1)continue;
   if(m===i+1&&n===j+2&&!lado(a,b,c))continue;
   if(n===j+1&&m===i+2&&!lado(c,d,a))continue;
  }
  if((m===1||m===p.length-1)&&(n===1||n===q.length-1)){
   const extremo=(x,k,f)=>k===1&&igual(x,f[0])||k===f.length-1&&igual(x,f.at(-1));
   if([a,b].some(x=>extremo(x,m,p)&&extremo(x,n,q))&&(lado(a,b,c)||lado(a,b,d)))continue;
  }
  return true;
 }
 return false;
}

export function planDeRutas(cajas){
 const trazos=[],libres=[];
 function guardar(linea,puntos){
  linea.puntos=puntos;
  linea.limites=limites(puntos);
  return linea;
 }
 function fija(d,a){
  const linea=guardar({d,a},muestrear(d));
  trazos.push(linea);
  return linea;
 }
 // La curva original conserva sus anclajes si ya está despejada.
 function rama(a,b,d){
  const camino=d?null:ruta(a,b,cajas);
  const linea=guardar({a,b,d:d||trazo(camino),camino},camino||muestrear(d));
  trazos.push(linea);libres.push(linea);
  return linea;
 }
 function cruces(linea,puntos,bloqueos){
  const {l,r,t,b}=limites(puntos);
  let total=0;
  for(const otra of trazos){
   const c=otra.limites;
   if(linea===otra||r<c.l||l>c.r||t>c.b||b<c.t)continue;
   if(interfiere(puntos,otra.puntos,linea.a===otra.a)){
    // Para dos conexiones perpendiculares se puede rodear el extremo
    // de la que ya está fijada, sin salir de la zona de estudio.
    bloqueos?.add(c);
    total++;
   }
  }
  return total;
 }
 function tapa({a,b,puntos,limites:z}){
  return cajas.some(c=>c!==a&&c!==b&&z.l<c.r+2&&z.r>c.l-2&&z.t<c.b+2&&z.b>c.t-2&&
   puntos.some((p,k)=>k&&cruza(puntos[k-1],p,c,2)));
 }
 function calcular({a,b},contar){
  // ruta normaliza los extremos de izquierda a derecha.
  const alReves=a.x>b.x||a.x===b.x&&a.y>b.y;
  return ruta(a,b,cajas,(p,obstaculos)=>contar(alReves?p.slice().reverse():p,obstaculos));
 }
 function resolver(){
  // Primero la diagonal que corta varias ramas. El orden visual no depende
  // de qué palabra se haya creado antes.
  for(const linea of libres){
   linea.choques=cruces(linea,linea.puntos);
   linea.tapa=!linea.camino&&tapa(linea);
  }
  libres.sort((p,q)=>Number(q.tapa)-Number(p.tapa)||q.choques-p.choques||
   Math.abs(q.b.y-q.a.y)-Math.abs(p.b.y-p.a.y)||p.b.x-q.b.x||p.b.y-q.b.y||p.a.x-q.a.x||p.a.y-q.a.y);
  for(const linea of libres){
   if(!linea.choques&&!linea.tapa)continue;
   const contar=(p,b)=>cruces(linea,p,b),antes=contar(linea.puntos);
   if(!antes&&!linea.tapa)continue;
   const camino=calcular(linea,contar);
   if(!linea.tapa&&contar(camino)>=antes)continue;
   guardar(linea,camino);
   linea.camino=camino;linea.d=trazo(camino);
  }
 }
 function enlace(a,b,reservar=false){
  const linea={a,b},puntos=calcular(linea,(p,c)=>cruces(linea,p,c));
  if(reservar)trazos.push(guardar(linea,puntos));
  return {d:trazo(puntos),fin:puntos.at(-1)};
 }
 return {fija,rama,resolver,enlace};
}

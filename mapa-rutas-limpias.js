import {cruza,ruta,trazo} from './mapa-recorrido.js?v=libres-1';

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

// Punto para localizar el conflicto en el plano, también si dos líneas
// coinciden en un tramo en lugar de cortarse en un solo punto.
function interseccion(a,b,c,d){
 const vx=b.x-a.x,vy=b.y-a.y,wx=d.x-c.x,wy=d.y-c.y;
 const det=vx*wy-vy*wx;
 if(det){
  const k=((c.x-a.x)*wy-(c.y-a.y)*wx)/det;
  return {x:a.x+k*vx,y:a.y+k*vy};
 }
 const medio=e=>(Math.max(Math.min(a[e],b[e]),Math.min(c[e],d[e]))+
  Math.min(Math.max(a[e],b[e]),Math.max(c[e],d[e])))/2;
 return {x:medio('x'),y:medio('y')};
}

// Una bifurcación es válida hasta que las ramas se separan. A partir de
// entonces sí se cuentan los cruces, aun cuando ambas salgan del mismo tema.
function interfiere(p,q,origen,localizar=false){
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
  return localizar?interseccion(a,b,c,d):true;
 }
 return false;
}

// Durante un arrastre el orden de dibujo se mantiene. Usar siempre la
// geometría de partida para que volver al mismo punto dé la misma vista.
// Sin plan anterior (también al soltar), resolver todo desde cero.
const originales=new WeakMap();
// Cada geometría conserva sus puntos sólo mientras no se mueva. Las
// comparaciones de curvas fijas sirven para todos los cuadros del gesto.
const interferencias=new WeakMap();
function cruceEstable(p,q){
 const mismoOrigen=p.a===q.a;
 let pares=interferencias.get(p.puntos);
 if(!pares)interferencias.set(p.puntos,pares=new WeakMap());
 const previo=pares.get(q.puntos);
 if(previo?.mismoOrigen===mismoOrigen)return previo.cruza;
 const cruza=interfiere(p.puntos,q.puntos,mismoOrigen);
 pares.set(q.puntos,{mismoOrigen,cruza});
 return cruza;
}
const mismaCaja=(a,b)=>a&&b&&igual(a,b)&&a.l===b.l&&a.r===b.r&&a.t===b.t&&a.b===b.b;
export function planDeRutas(cajas,anterior=null){
 const trazos=[],libres=[];
 const grande=cajas.length>=64,inicio=grande&&originales.get(anterior);
 const base=grande&&!inicio?[]:null;
 const revisadas=inicio&&new Set();
 function anotar(linea,libre=false){
  trazos.push(linea);
  // Guardar la rama antes de resolver los cruces. Partir del desvío
  // final alteraría las prioridades entre dos ramas que no se movieron.
  base?.push(libre?{...linea}:linea);
 }
 function muestra(d){
  const original=inicio?.[trazos.length];
  return original?.d===d&&!original.camino?original.puntos:muestrear(d);
 }
 function despejada(a,b,rodear){
  const original=inicio?.[trazos.length];
  if(!original?.camino||original.rodear!==rodear||
   !mismaCaja(a,original.a)||!mismaCaja(b,original.b))return;
  // Las cajas se reconstruyen en cada cuadro. Excluir los extremos
  // actuales y revisar si una palabra en movimiento ocupa el camino.
  const {puntos,limites}=original;
  if(!obstaculo({a,b,puntos,limites},6))return original;
 }
 function guardar(linea,puntos){
  linea.puntos=puntos;
  linea.limites=limites(puntos);
  return linea;
 }
 function fija(d,a,b,punta){
  const linea=guardar({d,a,b},muestra(d));
  anotar(linea);
  if(punta)anotar(guardar({d:punta,a,b,flecha:linea},muestra(punta)));
  return linea;
 }
 // La curva original conserva sus anclajes si ya está despejada.
 function rama(a,b,d){
  const previa=!d&&despejada(a,b);
  const camino=d?null:previa?.camino||ruta(a,b,cajas);
  const linea=guardar({a,b,d:d||previa?.d||trazo(camino),camino},camino||muestra(d));
  if(previa)revisadas.add(linea);
  anotar(linea,true);libres.push(linea);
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
 function obstaculo({a,b,puntos,limites:z},margen){
  return cajas.find(c=>c!==a&&c!==b&&z.l<c.r+margen&&z.r>c.l-margen&&z.t<c.b+margen&&z.b>c.t-margen&&
   puntos.some((p,k)=>k&&cruza(puntos[k-1],p,c,margen)));
 }
 function calcular({a,b},contar,rodear=false){
  // ruta normaliza los extremos de izquierda a derecha.
  const alReves=a.x>b.x||a.x===b.x&&a.y>b.y;
  return ruta(a,b,cajas,(p,obstaculos)=>contar(alReves?p.slice().reverse():p,obstaculos),rodear);
 }
 // Durante el gesto, descartar filas enteras antes de comparar los
 // segmentos. El orden de resolución y de dibujo se conserva intacto.
 function barrer(){
  const orden=trazos.slice().sort((p,q)=>p.limites.t-q.limites.t);
  for(const linea of libres)linea.choques=0;
  for(let i=0;i<orden.length;i++){
   const p=orden[i],z=p.limites;
   for(let j=i+1;j<orden.length;j++){
    const q=orden[j],w=q.limites;
    if(w.t>z.b)break;
    if(z.r<w.l||z.l>w.r)continue;
    if(p.choques!==undefined&&cruceEstable(p,q))p.choques++;
    if(q.choques!==undefined&&cruceEstable(q,p))q.choques++;
   }
  }
 }
 function resolver(){
  // Primero la diagonal que corta varias ramas. El orden visual no depende
  // de qué palabra se haya creado antes.
  if(grande)barrer();
  for(const linea of libres){
   if(!grande)linea.choques=cruces(linea,linea.puntos);
   linea.tapa=!(inicio&&revisadas.has(linea))&&!!obstaculo(linea,2);
  }
  if(inicio)revisadas.clear();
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
 function enlace(a,b,reservar=false,rodear=false){
  const linea={a,b},previa=reservar&&despejada(a,b,rodear);
  const contar=(p,c)=>cruces(linea,p,c);
  const usar=previa&&!contar(previa.puntos);
  const puntos=usar?previa.puntos:calcular(linea,contar,rodear);
  const d=usar?previa.d:trazo(puntos);
  if(reservar)anotar(guardar({a,b,d,camino:puntos,rodear},puntos));
  return {d,fin:puntos.at(-1),puntos};
 }
 // Se comprueba el dibujo final, no el número de choques previo al
 // desvío. La punta pertenece a su flecha y los troncos comunes son válidos.
 function aviso(){
  const finales=trazos.map(l=>l.camino?.length>2?guardar({...l},muestrear(l.d)):l);
  for(const [i,linea] of finales.entries()){
   const caja=obstaculo(linea,0);
   if(caja)return {x:caja.x,y:caja.y,tipo:'texto'};
   const {l,r,t,b}=linea.limites;
   for(let j=0;j<i;j++){
    const otra=finales[j],z=otra.limites;
    if(r<z.l||l>z.r||t>z.b||b<z.t||linea.flecha===otra)continue;
    const punto=interfiere(linea.puntos,otra.puntos,!!linea.a&&linea.a===otra.a,true);
    if(punto)return {...punto,tipo:'cruce'};
   }
  }
 }
 // Incluir los desvíos en el encuadre y la miniatura, aunque pasen
 // por fuera de la última palabra.
 function incluirTrazos(b){
  for(const {limites:z} of trazos){
   b.left=Math.min(b.left,z.l);b.right=Math.max(b.right,z.r);
   b.top=Math.min(b.top,z.t);b.bottom=Math.max(b.bottom,z.b);
  }
  b.w=b.right-b.left;b.h=b.bottom-b.top;
 }
 function reservarTrazos(z,segmento){
  for(const {limites:{l,r,t,b},puntos} of trazos){
   if(r<z.l||l>z.r||b<z.t||t>z.b)continue;
   for(let i=1;i<puntos.length;i++)segmento(puntos[i-1],puntos[i]);
  }
 }
 const plan={fija,rama,resolver,enlace,aviso,incluirTrazos,reservarTrazos};
 if(grande)originales.set(plan,inicio||base);
 return plan;
}

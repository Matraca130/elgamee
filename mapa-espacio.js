import {caja} from './mapa-recorrido.js?v=essencial-1';
import {direction,vertical} from './mapa-trazos.js';

// El centro del mapa puede haberse arrastrado. La etiqueta y su lado
// guardado no dicen en qué dirección está el espacio exterior.
export const radio=(q,centro)=>Math.hypot(q.x-centro.x,q.y-centro.y);
export function etiqueta(q,map,root,compact){
 const prev=map.get(q.n.parent)?.n.parent;
 const nested=!!prev&&prev!==root;
 const side=q.n.side===1?'right':'left';
 const inline=q.kids.length>0&&q.kids.every(k=>direction(k)!=='auto'&&direction(k)!==side);
 return caja({...q,nested,inline},root,compact);
}

function espacio(q,g,compact){
 const b=etiqueta(q,g.map,g.visible[0].n.id,compact);
 // El puerto de conexión puede estar dentro de la caja del texto. Para
 // ubicar palabras reservamos el alto entero, incluidos los controles.
 const tema=q.n.parent===g.visible[0].n.id&&!q.etapa;
 // La estrella de la hoja con hijos aparece abajo para dejar libre el control.
 const debajo=q.n.pulse&&!tema&&q.n.parent&&!q.etapa&&(q.kids.length||q.n.collapsed);
 const arriba=tema||!q.n.parent?17:q.n.pulse&&!debajo?16:0;
 b.t=Math.min(b.t,q.y-q.h/2-arriba);
 b.b=Math.max(b.b,q.y+q.h/2+(debajo?16:0));
 if(tema){b.l-=12;b.r+=12}
 if(!tema&&!q.etapa&&(q.kids.length||q.n.collapsed)&&q.n.parent){
  if(q.n.side<0)b.l-=9;else b.r+=9;
 }
 return b;
}
const margen=9;
const cruzaX=(a,b)=>a.l<b.r+margen&&a.r>b.l-margen;
const cruzaY=(a,b)=>a.t<b.b+margen&&a.b>b.t-margen;

// Una fila ocupada forma intervalos prohibidos para el centro de la nueva
// tarjeta. Saltar hasta el primer hueco deja libre incluso una fila llena.
function huecos(b,ocupadas,horizontal){
 const intervalos=[];
 for(const c of ocupadas){
  if(horizontal?cruzaY(c,b):cruzaX(c,b)){
   intervalos.push(horizontal?[c.l-b.r-margen,c.r-b.l+margen]:[c.t-b.b-margen,c.b-b.t+margen]);
  }
 }
 intervalos.sort((a,b)=>a[0]-b[0]);
 let min=0,max=0;
 for(const [l,r] of intervalos)if(l<max&&r>max)max=r;
 for(let i=intervalos.length-1;i>=0;i--){
  const [l,r]=intervalos[i];
  if(r>min&&l<min)min=l;
 }
 return [min,max];
}

function libre(q,b,p,centro,ocupadas,manual){
 if(!ocupadas.some(c=>cruzaX(c,b)&&cruzaY(c,b)))return [0,0];
 const [l,r]=huecos(b,ocupadas,true),[t,d]=huecos(b,ocupadas,false);
 // Las etapas siguen en su columna y en el mismo orden.
 if(q.etapa&&!manual)return [0,d];
 let mejor,prioridad=Infinity,precio=Infinity;
 const base=radio(p,centro),lado=direction(q);
 for(const [x,y] of [[l,0],[r,0],[0,t],[0,d]]){
  const punto={x:q.x+x,y:q.y+y};
  const distancia=radio(punto,centro);
  const regresa=distancia<base;
  const invierte=vertical(lado)?(punto.y-p.y)*(q.y-p.y)<0:(punto.x-p.x)*(q.x-p.x)<0;
  const rango=manual?0:regresa?2:invierte?1:0;
  const costo=Math.abs(x+y)+(manual?0:Math.max(0,radio(q,centro)-distancia));
  if(rango<prioridad||rango===prioridad&&costo<precio){
   prioridad=rango;precio=costo;mejor=[x,y];
  }
 }
 return mejor;
}

// La fila vacía entre etapas también pertenece a la secuencia. Conservar
// los extremos libres de una flecha borrada o de dos tarjetas en diagonal.
function reservarColumna(p,ocupadas){
 const enlazadas=new Set(p.n.ciclo.enlaces.map(e=>e.de+'>'+e.a));
 for(let i=1;i<p.n.ciclo.etapas.length;i++){
  const a=p.kids[i-1],b=p.kids[i];
  if(!enlazadas.has(a.n.id+'>'+b.n.id)&&!enlazadas.has(b.n.id+'>'+a.n.id))continue;
  if(Math.abs(a.x-b.x)>Math.min(a.w,b.w)/2)continue;
  const [arriba,abajo]=a.y<b.y?[a,b]:[b,a];
  const t=arriba.y+arriba.h/2,f=abajo.y-abajo.h/2;
  if(f>t)ocupadas.push({l:Math.min(a.x-a.w/2,b.x-b.w/2),
   r:Math.max(a.x+a.w/2,b.x+b.w/2),t,b:f,columna:true});
 }
}

// Si el nudo de una rama invade una secuencia, sacarla entera por el
// extremo más cercano al padre. Así sus hojas no quedan del otro lado.
function apartarRama(q,p,b,ocupadas,limites,area){
 if(!q.kids.length||q.etapa)return;
 const via=ocupadas.find(c=>c.columna&&cruzaX(b,c)&&cruzaY(b,c));
 if(!via)return;
 const zona=limites.get(q);
 const rect={l:zona.l+q.x,r:zona.r+q.x,t:zona.t+q.y,b:zona.b+q.y};
 const opciones=huecos(rect,ocupadas,false).map(y=>[0,y]);
 // Sólo usar un costado si cabe el conjunto del lado de su padre,
 // sin invertir la rama ni dejar una conexión atravesando la columna.
 for(const x of huecos(rect,ocupadas,true)){
  if((q.x+x-p.x)*(q.x-p.x)<0)continue;
  if(p.x<via.l&&rect.r+x<via.l||p.x>via.r&&rect.l+x>via.r)opciones.push([x,0]);
 }
 const costo=([x,y])=>Math.abs(x)+Math.abs(y)+1.5*Math.hypot(q.x+x-p.x,q.y+y-p.y);
 const exceso=([x,y])=>area?Math.max(0,area.l-rect.l-x,rect.r+x-area.r,area.t-rect.t-y,rect.b+y-area.b):0;
 return opciones.sort((a,b)=>exceso(a)-exceso(b)+costo(a)-costo(b))[0];
}

function extension(q,g,compact,limites){
 const b=espacio(q,g,compact);
 for(const hijo of q.kids){
  const a=limites.get(hijo);
  b.l=Math.min(b.l,a.l+hijo.x);b.r=Math.max(b.r,a.r+hijo.x);
  b.t=Math.min(b.t,a.t+hijo.y);b.b=Math.max(b.b,a.b+hijo.y);
 }
 limites.set(q,{l:b.l-q.x,r:b.r-q.x,t:b.t-q.y,b:b.b-q.y});
}

// Después de medir el texto real. El borrador, el minimapa, las líneas y
// el mapa final usan las mismas posiciones. Nada se escribe en el libro.
export function separarMapa(g,compact=false,marco){
 const centro=g.visible[0],ocupadas=[],fijos=new Set(),desplazados=new Map();
 const manual=q=>!!(q.n.dx||q.n.dy);
 // El área de trabajo excluye las barras. Comparar los destinos a la
 // misma escala antes de encuadrar, sin depender del último zoom o paneo.
 let area;
 if(marco){
  const w=marco.w-(compact?27:64),h=marco.h-marco.top-marco.bottom-12;
  const z=Math.min(1,w/g.bounds.w,h/g.bounds.h);
  if(z>0){
   const {left,right,top,bottom}=g.bounds,cx=(left+right)/2,cy=(top+bottom)/2;
   area={l:cx-w/(2*z),r:cx+w/(2*z),t:cy-h/(2*z),b:cy+h/(2*z)};
  }
 }
 // Después de soltar un conjunto, respetar también las posiciones relativas
 // de sus detalles al pasar al otro lado del centro.
 const bloque=new Set(),secuencia=new Set(),limites=new Map();
 for(const q of g.visible){
  if(q.emGrupo&&manual(q)||bloque.has(g.map.get(q.n.parent)))bloque.add(q);
 }
 for(let i=g.visible.length-1;i>0;i--){
  const q=g.visible[i];
  if(q.etapa||secuencia.has(q)){
   secuencia.add(q);secuencia.add(g.map.get(q.n.parent));
  }
  if(q.etapa||manual(q)||bloque.has(q)||fijos.has(q)){
   fijos.add(q);fijos.add(g.map.get(q.n.parent));
  }
 }
 // Primero la columna y sus antepasados, incluso si un tema manual
 // aparece antes en el libro. Los detalles conservan su prioridad habitual.
 const orden=g.visible.filter(q=>secuencia.has(q));
 if(secuencia.size)for(let i=g.visible.length-1;i>0;i--)extension(g.visible[i],g,compact,limites);
 for(const q of g.visible)if(fijos.has(q)&&!secuencia.has(q))orden.push(q);
 for(const q of g.visible)if(!fijos.has(q))orden.push(q);
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const q of orden){
  const p=g.map.get(q.n.parent),x=q.x,y=q.y;
  const movido=desplazados.get(p);
  if(movido){q.x+=movido.x;q.y+=movido.y}
  const a=q.x,b=q.y;
  // En el diseño apilado, al subir sólo la primera etapa puede quedar
  // el propio título entre las dos primeras. Dejar la entrada por debajo.
  if(compact&&q.etapa===1&&q.y<p.y&&p.kids[1]?.etapa===2&&
   p.kids[1].y+(movido?.y||0)>p.y&&Math.abs(q.x-p.x)<p.w/2&&
   Math.abs(p.kids[1].x+(movido?.x||0)-p.x)<p.w/2&&
   p.n.ciclo.enlaces.some(e=>e.de===q.n.id&&e.a===p.kids[1].n.id)){
   q.y=p.y+(p.h+q.h)/2+36;
  }
  if(q.etapa>1&&!manual(q)){
   const anterior=p.kids[q.etapa-2];
   if(!manual(anterior))q.y=Math.max(q.y,anterior.y+(anterior.h+q.h)/2+36);
  }
  if(p&&p!==centro&&!q.etapa&&!manual(q)&&!bloque.has(q)){
   const salida=direction(q),auto=salida==='auto';
   // Al cruzar el centro con una rama, orientar toda su columna hacia fuera.
   if(auto&&(!compact||p.n.parent!==centro.n.id)&&(q.x-p.x)*(p.x-centro.x)<0)q.x=2*p.x-q.x;
   // Al crecer una fila o columna con salida fija, conservar el punto de
   // salida y corregir únicamente el eje perpendicular.
   if(radio(q,centro)<radio(p,centro)){
    if((auto||vertical(salida))&&(q.x-p.x)*(p.x-centro.x)<0)q.x=2*p.x-q.x;
    if(!vertical(salida)&&(q.y-p.y)*(p.y-centro.y)<0)q.y=2*p.y-q.y;
   }
  }
  const caja=espacio(q,g,compact);
  const ajuste=secuencia.size&&!secuencia.has(q)&&apartarRama(q,p,caja,ocupadas,limites,area);
  const [dx,dy]=ajuste||libre(q,caja,p,centro,ocupadas,manual(q));
  q.x+=dx;q.y+=dy;
  q.ajusteX=q.x-a;q.ajusteY=q.y-b;
  if(q.x!==x||q.y!==y)desplazados.set(q,{x:q.x-x,y:q.y-y});
  caja.l+=dx;caja.r+=dx;caja.t+=dy;caja.b+=dy;
  ocupadas.push(caja);
  if(q.etapa&&q.etapa===p.n.ciclo.etapas.length)reservarColumna(p,ocupadas);
  const radioX=q.etapa?q.anchoEtapa/2+38:q.w/2;
  left=Math.min(left,caja.l,q.x-radioX);right=Math.max(right,caja.r,q.x+radioX);
  top=Math.min(top,caja.t);bottom=Math.max(bottom,caja.b);
 }
 g.espacios=ocupadas;
 g.bounds={left,right,top,bottom,w:right-left,h:bottom-top};
 return g;
}

// La barra flotante se mide en píxeles de pantalla, el mapa en unidades
// previas al zoom. Si la fila de arriba está llena, probar también debajo.
export function colocarBarra(g,{x,y,z},centro,ancho,alto,preferido,min,max){
 const b={l:(centro-ancho/2-x)/z,r:(centro+ancho/2-x)/z,
  t:(preferido-alto-y)/z,b:(preferido-y)/z};
 const [arriba,abajo]=huecos(b,g.espacios,false);
 const opciones=[preferido+arriba*z,preferido+abajo*z].filter(v=>v>=min&&v<=max);
 if(!opciones.length)return preferido;
 return opciones.sort((a,b)=>Math.abs(a-preferido)-Math.abs(b-preferido))[0];
}

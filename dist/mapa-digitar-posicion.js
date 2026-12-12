// Coordenadas del viewport. El círculo queda fuera del plano con zoom.
const limitar=(x,min,max)=>Math.max(min,Math.min(x,max));
const caja=r=>r&&r.left<r.right&&r.top<r.bottom&&
 [r.left,r.right,r.top,r.bottom].every(Number.isFinite);

export function posicionTrazo({campo,limites,obstaculos=[],anterior}){
 if(!caja(campo)||!caja(limites))return null;
 const {left,top,right,bottom}=limites;
 const tam=right-left<=640||bottom-top<=400?58:76;
 if(right-left<tam||bottom-top<tam)return null;
 const l=Math.max(left,campo.left),r=Math.min(right,campo.right);
 const a=Math.max(top,campo.top),b=Math.min(bottom,campo.bottom);
 if(l>=r||a>=b)return null;
 const cx=(l+r-tam)/2,cy=(a+b-tam)/2;
 const cerca=anterior?.tam===tam&&anterior.x+tam>l-tam&&anterior.x<r+tam&&
  anterior.y+tam>a-tam&&anterior.y<b+tam;
 const visibles=obstaculos.filter(o=>caja(o)&&o.right>left&&o.left<right&&o.bottom>top&&o.top<bottom);
 // Primero dejamos aire para el foco y el halo. En una pantalla muy llena
 // permitimos que se toquen los bordes de las cajas, sin cubrir texto.
 for(const margen of [5,0]){
  const minX=left+margen,maxX=right-tam-margen,minY=top+margen,maxY=bottom-tam-margen;
  const paso=margen*2;
  const lados=[
   ['derecha',r+paso,cy,r+paso,maxX,minY,maxY,0],
   ['izquierda',l-paso-tam,cy,minX,l-paso-tam,minY,maxY,0],
   ['arriba',cx,a-paso-tam,minX,maxX,minY,a-paso-tam,14],
   ['abajo',cx,b+paso,minX,maxX,b+paso,maxY,22]
  ].map(([lado,x,y,x0,x1,y0,y1,extra])=>({lado,x,y,x0,x1,y0,y1,
   peso:cerca&&anterior.lado===lado?-34:extra
  })).filter(o=>o.x0<=o.x1&&o.y0<=o.y1);
  if(!lados.length)continue;
  // Cada caja excluye un rectángulo de posiciones de la esquina superior
  // izquierda del trazo. Los límites de ese rectángulo están permitidos.
  const zonas=visibles.map(o=>({left:o.left-tam-margen,right:o.right+margen,
   top:o.top-tam-margen,bottom:o.bottom+margen}));
  // En la mayoría de las pulsaciones el lado elegido sigue libre.
  const favorito=cerca&&lados.find(o=>o.lado===anterior.lado)||lados[0];
  const {x,y,lado,x0,x1,y0,y1}=favorito;
  if(x>=x0&&x<=x1&&y>=y0&&y<=y1&&!zonas.some(o=>x>o.left&&x<o.right&&y>o.top&&y<o.bottom))
   return {x,y,lado,tam};
  let mejor,coste=Infinity;
  function hueco(inicio,fin,y){
   for(const o of lados){
    if(inicio>o.x1||fin<o.x0||y<o.y0||y>o.y1||Math.abs(o.y-y)+o.peso>=coste)continue;
    const x=limitar(o.x,Math.max(o.x0,inicio),Math.min(o.x1,fin));
    const valor=Math.sqrt((o.x-x)**2+(o.y-y)**2)+o.peso;
    if(valor<coste){coste=valor;mejor={x,y,lado:o.lado,tam}}
   }
  }
  // Entre dos extremos verticales el espacio disponible nunca cambia.
  // Una sola pasada por altura sirve a los cuatro lados del editor.
  const alturas=new Set(lados.map(o=>limitar(o.y,o.y0,o.y1)));
  // Cada franja consulta únicamente las cajas que pueden cruzar su altura.
  const franja=y=>Math.floor((limitar(y,minY,maxY)-minY)/tam);
  const filas=Array.from({length:franja(maxY)+1},()=>[]);
  zonas.sort((u,v)=>u.left-v.left);
  for(const o of zonas){
   for(let j=franja(o.top),fin=franja(o.bottom);j<=fin;j++)filas[j].push(o);
   if(o.top>=minY&&o.top<=maxY)alturas.add(o.top);
   if(o.bottom>=minY&&o.bottom<=maxY)alturas.add(o.bottom);
  }
  for(const y of alturas){
   if(!lados.some(o=>y>=o.y0&&y<=o.y1&&Math.abs(o.y-y)+o.peso<coste))continue;
   let inicio=minX;
   for(const o of filas[franja(y)]){
    if(y<=o.top||y>=o.bottom||o.right<=inicio)continue;
    if(o.left>=maxX)break;
    if(o.left>=inicio)hueco(inicio,o.left,y);
    inicio=o.right;
    if(inicio>maxX)break;
   }
   if(inicio<=maxX)hueco(inicio,maxX,y);
   if(coste===(cerca?-34:0))return mejor;
  }
  if(mejor)return mejor;
 }
 return null;
}

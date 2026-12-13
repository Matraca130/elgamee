// Todas las medidas pertenecen al plano del mapa, antes del zoom.
// Incluimos el punto de entrada, el botón de la bifurcación y los controles
// de cada palabra. La posición del texto puede diferir del centro de su caja.
export function caja(q,raiz,compacto){
 const {x,y,w,h,n}=q;
 if(q.etapa){
  const margen=(q.kids.length||q.n.collapsed)?(n.parent===raiz?12:38):0;
  return {x,y,l:x-w/2-(n.side<0?margen:0),r:x+w/2+(n.side>0?margen:0),t:y-h/2,b:y+h/2};
 }
 const palabra=n.parent!=null&&n.parent!==raiz;
 const bifurca=palabra&&(q.kids.length||n.collapsed);
 const lado=compacto&&palabra&&!bifurca&&!q.nested?1:n.side;
 const vertical=n.route?.exit==='top'||n.route?.exit==='bottom';
 const entrada=palabra?(compacto?10:12):0;
 const salida=bifurca?(q.inline?14:29):palabra&&vertical?(compacto?50:66):0;
 const centro=palabra&&!bifurca&&!vertical?x-lado*(compacto?25:33):x;
 const alto=palabra&&!n.note&&!n.image&&!n.pulse&&!(n.textSize>100)&&h<=50&&!q.el?.classList?.contains('texto-ampliado')?Math.min(h/2,17):h/2;
 return {
  x:centro,y,l:x-w/2-(lado>0?entrada:salida),r:x+w/2+(lado<0?entrada:salida),
  t:bifurca?y-h/2-16:y-alto,b:y+alto
 };
}
const punto=(x,y)=>({x,y});
const largo=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);

// Recorte por intervalos. Un segmento diagonal también debe respetar
// el espacio de lectura de los temas que quedan entre sus extremos.
export function cruza(a,b,c,margen=6){
 const l=c.l-margen,r=c.r+margen,t=c.t-margen,s=c.b+margen;
 if(Math.max(a.x,b.x)<=l||Math.min(a.x,b.x)>=r||Math.max(a.y,b.y)<=t||Math.min(a.y,b.y)>=s)return false;
 if(a.x===b.x||a.y===b.y)return true;
 const x1=(l-a.x)/(b.x-a.x),x2=(r-a.x)/(b.x-a.x);
 const y1=(t-a.y)/(b.y-a.y),y2=(s-a.y)/(b.y-a.y);
 return Math.max(0,Math.min(x1,x2),Math.min(y1,y2))<Math.min(1,Math.max(x1,x2),Math.max(y1,y2));
}
function puertos(a){
 return {l:punto(a.l,a.y),r:punto(a.r,a.y),t:punto(a.x,a.t),b:punto(a.x,a.b)};
}
export function ruta(a,b,cajas=[],interferencias,rodear=false){
 // Un mismo enlace se ve igual desde cualquiera de sus dos extremos.
 if(a.x>b.x||a.x===b.x&&a.y>b.y)return ruta(b,a,cajas,interferencias,rodear).reverse();
 const p=puertos(a),q=puertos(b);
 const [u,v]=a.x<=b.x?[p.r,q.l]:[p.l,q.r];
 const [j,k]=a.y<=b.y?[p.b,q.t]:[p.t,q.b];
 const horizontal=Math.max(b.l-a.r,a.l-b.r)>5;
 const vertical=Math.max(b.t-a.b,a.t-b.b)>5;
 let mejor,coste=Infinity,tapadas=Infinity,cortes=Infinity,libre=false;
 const bloqueos=new Set();
 function probar(puntos){
  let precio=(puntos.length-2)*10;
  for(let i=1;i<puntos.length;i++)precio+=largo(puntos[i-1],puntos[i]);
  if(libre&&precio>=coste)return;
  let cruces=0;
  for(const c of cajas){
   if(c===a||c===b)continue;
   for(let i=1;i<puntos.length;i++){
    if(!cruza(puntos[i-1],puntos[i],c))continue;
    bloqueos.add(c);cruces++;break;
   }
  }
  // Primero el texto, luego los cruces y recién después la longitud.
  // Un rodeo de más de 320 px también puede ser la única salida limpia.
  if(cruces>tapadas)return;
  const roces=interferencias?.(puntos,bloqueos)||0;
  if(cruces===tapadas&&(roces>cortes||roces===cortes&&precio>=coste))return;
  tapadas=cruces;cortes=roces;coste=precio;mejor=puntos;libre=!cruces&&!roces;
 }
 // La recta visible entre los bordes más cercanos tiene prioridad.
 if(horizontal)probar([u,v]);
 if(vertical)probar([j,k]);
 if(libre&&!bloqueos.size)return mejor;
 // Una rama casi alineada con el borde del padre puede compartir su
 // tronco y girar al final aunque no quepa una recta entre los dos lados.
 if(horizontal&&vertical||interferencias&&k.x-u.x>12&&(k.y-u.y)*Math.sign(b.y-a.y)>12)
  probar([u,punto(k.x,u.y),k]);
 if(horizontal&&vertical||interferencias&&v.x-j.x>12&&(v.y-j.y)*Math.sign(b.y-a.y)>12)
  probar([j,punto(j.x,v.y),v]);
 // Dos codos permiten pasar entre palabras en vez de cortar sus títulos.
 if(horizontal){
  const x=(u.x+v.x)/2;
  probar([u,punto(x,u.y),punto(x,v.y),v]);
 }
 if(vertical){
  const y=(j.y+k.y)/2;
  probar([j,punto(j.x,y),punto(k.x,y),k]);
 }
 if(libre)return mejor;
 // En diagonal puede quedar un pasillo entre dos ramas. Entrar por
 // un costado y salir por arriba o abajo evita rodear la fila completa.
 const sentido=Math.sign(b.y-a.y);
 if(v.x-u.x>32||(k.y-j.y)*sentido>32){
  if(k.x-u.x>20&&(k.y-u.y)*sentido>20){
   const x=u.x+16,y=k.y-sentido*16;
   probar([u,punto(x,u.y),punto(x,y),punto(k.x,y),k]);
  }
  if(v.x-j.x>20&&(v.y-j.y)*sentido>20){
   const x=v.x-16,y=j.y+sentido*16;
   probar([j,punto(j.x,y),punto(x,y),punto(x,v.y),v]);
  }
 }
 if(libre)return mejor;
 // Primero se prueba el desvío corto. Si hay otra fila en el camino,
 // se amplía sólo hasta el siguiente borde, con un límite por fotograma.
 for(let intento=0;intento<3;intento++){
  const prev=bloqueos.size;
  let l=Math.min(a.l,b.l),r=Math.max(a.r,b.r),t=Math.min(a.t,b.t),f=Math.max(a.b,b.b);
  for(const c of bloqueos){l=Math.min(l,c.l);r=Math.max(r,c.r);t=Math.min(t,c.t);f=Math.max(f,c.b)}
  if(Math.abs(a.x-b.x)>4){
   for(const [lado,y] of [['t',t-16],['b',f+16]]){
    probar([p[lado],punto(a.x,y),punto(b.x,y),q[lado]]);
    if(horizontal&&v.x-u.x>44){
     const x=u.x+16,z=v.x-16;
     probar([u,punto(x,u.y),punto(x,y),punto(z,y),punto(z,v.y),v]);
    }
   }
  }
  if(Math.abs(a.y-b.y)>4){
   for(const [lado,x] of [['l',l-16],['r',r+16]]){
    probar([p[lado],punto(x,a.y),punto(x,b.y),q[lado]]);
    if(vertical&&Math.abs(k.y-j.y)>44){
     const paso=16*Math.sign(k.y-j.y),y=j.y+paso,z=k.y-paso;
     probar([j,punto(j.x,y),punto(x,y),punto(x,z),punto(k.x,z),k]);
    }
   }
  }
  // En dos columnas opuestas puede haber palabras debajo de un solo
  // extremo. Salir por fuera de esa columna deja el tronco intacto.
  if(rodear&&!libre&&horizontal){
   const x=l-16,z=r+16;
   for(const [lado,y] of [['t',t-16],['b',f+16]]){
    probar([p.l,punto(x,a.y),punto(x,y),punto(b.x,y),q[lado]]);
    probar([p[lado],punto(a.x,y),punto(z,y),punto(z,b.y),q.r]);
    probar([p.l,punto(x,a.y),punto(x,y),punto(z,y),punto(z,b.y),q.r]);
   }
  }
  if(libre||prev===bloqueos.size)break;
 }
 // Superposición total de los dos tópicos. Dejar una vuelta visible.
 return mejor||[p.t,punto(a.x,a.t-17),punto(b.r+17,a.t-17),punto(b.r+17,b.y),q.r];
}

const par=p=>p.x+' '+p.y;
function hacia(a,b,r){
 const t=r/(largo(a,b)||1);
 return punto(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
}
export function trazo(puntos){
 let d='M'+par(puntos[0]);
 for(let i=1;i<puntos.length-1;i++){
  const a=puntos[i-1],p=puntos[i],b=puntos[i+1];
  const radio=Math.min(9,largo(a,p)/2,largo(p,b)/2);
  d+=' L'+par(hacia(p,a,radio))+' Q'+par(p)+' '+par(hacia(p,b,radio));
 }
 return d+' L'+par(puntos.at(-1));
}

// Las direcciones pertenecen a la conexión, nunca al contenido del tema.
export const axes={top:[0,-1],bottom:[0,1],left:[-1,0],right:[1,0]};
export const vertical=side=>side==='top'||side==='bottom';
export function direction(q){
 return q.n.route?.exit||'auto';
}

// Refleja el lado de los descendientes al cambiar de izquierda a derecha.
// Es una proyección de pantalla. Al restablecer se recupera el mapa original.
export function orientedPage(p){
 if(!p.nodes.some(n=>n.ciclo||n.route?.exit==='right'||n.route?.exit==='left'))return p;
 const inherited=new Map(),etapas=new Map();
 const primera=p.nodes[0].ciclo?.etapas[0]?.id;
 const ladoInicial=primera&&p.nodes.find(n=>n.id===primera)?.side;
 return {...p,nodes:p.nodes.map(n=>{
  // Una secuencia puede reunir temas principales de lados opuestos. La
  // antigua salida al padre no debe separar una etapa del resto de la columna.
  const exit=n.route?.exit;
  const side=etapas.get(n.id)||(exit==='left'?-1:exit==='right'?1:inherited.get(n.parent));
  for(const e of n.ciclo?.etapas??[])etapas.set(e.id,side||n.side||ladoInicial);
  if(!side)return n;
  inherited.set(n.id,side);
  if(etapas.has(n.id)&&n.route)return {...n,side,route:n.route.hidden?{hidden:true}:undefined};
  return side===n.side?n:{...n,side};
 })};
}

// Primero se miden las ramas interiores. Solo se mueven las que tienen una
// salida explícita. Los desplazamientos del usuario siguen siendo relativos.
export function placeRoutes(visible,compact){
 if(!visible.some(q=>q.etapa||direction(q)!=='auto'))return;
 const bounds=q=>({l:q.x-q.w/2,r:q.x+q.w/2,t:q.y-q.h/2,b:q.y+q.h/2});
 const extend=(b,c)=>{b.l=Math.min(b.l,c.l);b.r=Math.max(b.r,c.r);b.t=Math.min(b.t,c.t);b.b=Math.max(b.b,c.b)};
 const boxes=new Map(),byId=new Map(visible.map(q=>[q.n.id,q]));
 function shift(q,x,y){
  q.x+=x;q.y+=y;
  const b=boxes.get(q);b.l+=x;b.r+=x;b.t+=y;b.b+=y;
  for(const k of q.kids)shift(k,x,y);
 }
 for(let i=visible.length-1;i>=0;i--){
  const p=visible[i],box=bounds(p);
  boxes.set(p,box);
  if(!p.kids.length)continue;
  const occupied=[];
  for(const q of p.kids)if(direction(q)==='auto')occupied.push(boxes.get(q));
  for(const side of ['left','right','top','bottom']){
   const kids=p.kids.filter(q=>direction(q)===side);
   if(!kids.length)continue;
   const vert=vertical(side),[sx,sy]=axes[side];
   const gap=vert?78:compact?26:38,space=compact?72:92;
   const span=b=>vert?b.r-b.l:b.b-b.t;
   const width=kids.reduce((w,q)=>w+span(boxes.get(q)),gap*(kids.length-1));
   let start=(vert?p.x:p.y)-width/2;
   // Mantener el corredor vertical de la secuencia libre de anotaciones.
   if(vert&&p.etapa)start=p.x+p.n.side*(p.anchoEtapa/2+48)-(p.n.side<0?width:0);
   for(const q of kids){
    const b=boxes.get(q);
    let dx=vert?start-b.l:p.x+sx*(p.w/2+space)-(sx>0?b.l:b.r);
    let dy=vert?p.y+sy*(p.h/2+space)-(sy>0?b.t:b.b):start-b.t;
    // Avoid siblings on the same side, without disturbing their saved offsets.
    for(let pass=0;pass<occupied.length;pass++){
     const hit=occupied.find(a=>b.l+dx<a.r+14&&b.r+dx>a.l-14&&b.t+dy<a.b+14&&b.b+dy>a.t-14);
     if(!hit)break;
     if(vert)dy=sy>0?hit.b+gap-b.t:hit.t-gap-b.b;
     else dx=sx>0?hit.r+gap-b.l:hit.l-gap-b.r;
    }
    // Al salir hacia atrás, dejá libre la etiqueta de la rama anterior.
    const previous=byId.get(p.n.parent);
    if(previous){
     const a=bounds(previous);
     if(b.l+dx<a.r+16&&b.r+dx>a.l-16&&b.t+dy<a.b+16&&b.b+dy>a.t-16){
      const sign=kids.indexOf(q)<kids.length/2?-1:1;
      if(vert)dx=sign<0?a.l-38-b.r:a.r+38-b.l;
      else dy=sign<0?a.t-38-b.b:a.b+38-b.t;
     }
    }
    shift(q,dx,dy);
    occupied.push(b);start+=span(b)+gap;
   }
  }
  for(const child of p.kids)extend(box,boxes.get(child));
 }
 // Si un hijo se mueve antes de centrar las cajas, cambia también
 // la posición del padre. Aplicá cada arrastre una vez, de raíz a hojas.
 function move(q,x,y){
  x+=q.n.dx||0;y+=q.n.dy||0;
  q.x+=x;q.y+=y;
  for(const child of q.kids)move(child,x,y);
 }
 move(visible[0],0,0);
}

export function edgePort(q,side,outset=0){
 const [dx,dy]=axes[side];
 return [q.x+dx*(q.w/2+outset),q.y+dy*(q.h/2+outset)];
}
export function routePath(from,to,side,style){
 const [x,y]=from,[a,b]=to,vert=vertical(side),[sx,sy]=axes[side];
 const along=(a-x)*sx+(b-y)*sy;
 const across=vert?a-x:b-y;
 const start='M'+x+' '+y;
 if(style==='straight')return start+' L'+a+' '+b;
 // A small dogleg keeps Z visible even for a perfectly aligned pair.
 if(style==='z'){
  const step=along>0?along/2:24;
  if(Math.abs(across)<2){
   const d=Math.min(16,Math.max(6,Math.abs(along)*.17));
   return vert?start+' V'+(y+sy*step*.6)+' H'+(x+d)+' V'+(b-sy*step*.6)+' H'+a+' V'+b:
    start+' H'+(x+sx*step*.6)+' V'+(y-d)+' H'+(a-sx*step*.6)+' V'+b+' H'+a;
  }
  return vert?start+' V'+(y+sy*step)+' H'+a+' V'+b:start+' H'+(x+sx*step)+' V'+b+' H'+a;
 }
 const handle=Math.max(12,Math.abs(along)*.5);
 return start+' C'+(x+sx*handle)+' '+(y+sy*handle)+','+(a-sx*handle)+' '+(b-sy*handle)+','+a+' '+b;
}
export const opposite={left:'right',right:'left',top:'bottom',bottom:'top'};
export function naturalSide(p,q){
 const dx=q.x-p.x,dy=q.y-p.y;
 return Math.abs(dy)-(p.h+q.h)/2>Math.abs(dx)-(p.w+q.w)/2?
  (dy<0?'top':'bottom'):(dx<0?'left':'right');
}

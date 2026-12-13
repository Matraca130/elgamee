import {projetarNos} from './mapa-tutor-projecao.js?v=rutas-2';
import {cruza,ruta,trazo} from './mapa-recorrido.js?v=ramos-2';

const caja=(l,t,r,b)=>({l,t,r,b,x:(l+r)/2,y:(t+b)/2});
const par=p=>p.x+' '+p.y;

// Una curva entre puertos opuestos deja horizontal o vertical la punta.
// Sólo usarla si todo su rectángulo está libre. Para salvar obstáculos
// reutilizamos los mismos desvíos y esquinas redondeadas del mapa.
function flecha(a,b,cajas,dentro,alta){
 const otras=cajas.filter(c=>c!==a&&c!==b);
 function curva(p,q,h){
  const eje=h?'x':'y',delta=q[eje]-p[eje];
  if(Math.abs(delta)<16||!dentro(p)||!dentro(q))return;
  const l=Math.min(p.x,q.x)-3,r=Math.max(p.x,q.x)+3;
  const t=Math.min(p.y,q.y)-3,f=Math.max(p.y,q.y)+3;
  if(otras.some(c=>c.l<r&&c.r>l&&c.t<f&&c.b>t))return;
  const fin={...q,[eje]:q[eje]-Math.sign(delta)*5};
  const mitad=(p[eje]+fin[eje])/2;
  return 'M'+par(p)+' C'+par({...p,[eje]:mitad})+' '+par({...fin,[eje]:mitad})+' '+par(fin);
 }
 if(alta){
  const d=curva(alta.origem,alta.destino,alta.horizontal);
  if(d)return d;
 }
 const puntos=ruta(a,b,cajas,ps=>ps.every(dentro)?0:1,true);
 if(!puntos.every(dentro))return;
 if(puntos.length===2){
  const [p,q]=puntos;
  const d=curva(p,q,p.y===a.y&&q.y===b.y);
  if(d)return d;
 }
 for(let i=1;i<puntos.length;i++){
  if(otras.some(c=>cruza(puntos[i-1],puntos[i],c,3)))return;
 }
 const q=puntos.at(-1),p=puntos.at(-2),dx=p.x-q.x,dy=p.y-q.y;
 const largo=Math.hypot(dx,dy);
 if(largo<10)return;
 puntos[puntos.length-1]={x:q.x+dx*5/largo,y:q.y+dy*5/largo};
 return trazo(puntos);
}

// El índice i siempre apunta a la lista original, aun cuando se intercalan
// altas y conexiones. La interfaz muestra la alternativa compacta si no
// puede representar el conjunto completo sin atravesar texto o controles.
export function proyectarRelacion({pagina,acciones,graph,view,limites}){
 if(!acciones?.length||acciones.length>30||acciones.some(a=>!['criar','conectar'].includes(a?.op)))return null;
 const {x,y,z}=view,{left,right,top,bottom,controles=[]}=limites;
 if(![x,y,z,left,right,top,bottom].every(Number.isFinite)||z<=0||left>=right||top>=bottom)return null;
 const dentro=p=>p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom;
 const visible=[],porId=new Map(),cajas=controles.map(c=>caja(c.left,c.top,c.right,c.bottom));
 for(const q of graph.visible){
  const l=x+(q.box?.l??q.x-q.w/2)*z,r=x+(q.box?.r??q.x+q.w/2)*z;
  const t=y+(q.box?.t??q.y-q.h/2)*z,b=y+(q.box?.b??q.y+q.h/2)*z;
  if(r<left-7||l>right+7||b<top-7||t>bottom+7)continue;
  const c=caja(l,t,r,b);
  cajas.push(c);visible.push(q);
  if(r>left&&l<right&&b>top&&t<bottom)porId.set(q.n.id,c);
  // Acotar la búsqueda de huecos si el zoom reúne cientos de palabras.
  if(visible.length>240)return null;
 }
 const altas=acciones.filter(a=>a.op==='criar');
 const posiciones=altas.length?projetarNos({pagina,acoes:altas,graph:{visible},view,limites})?.nos:[];
 if(!posiciones)return null;
 const nodos=[],flechas=[],tramos=[];
 for(const [i,a] of acciones.entries()){
  if(a.op==='criar'){
   const alta=posiciones[nodos.length],{left,top,width,height}=alta;
   const hijo=caja(left,top,left+width,top+height);
   tramos.push([porId.get(a.pai),hijo,alta]);
   if(a.ref)porId.set(a.ref,hijo);
   cajas.push(hijo);nodos.push({i,left,top,width,height});
  }else tramos.push([porId.get(a.de),porId.get(a.para)]);
 }
 for(const [i,[a,b,alta]] of tramos.entries()){
  if(!a||!b||a===b)return null;
  const d=flecha(a,b,cajas,dentro,alta);
  if(!d)return null;
  flechas.push({i,d});
 }
 return {nodos,flechas};
}

// Si una rama queda fuera de la cámara, proyectar una copia pequeña de sus
// extremos. Los nombres guardados son referencias, nunca acciones nuevas.
export function columnasRelacion(acciones){
 const nodos=new Map(),enlaces=[];
 const poner=id=>{
  if(!nodos.has(id))nodos.set(id,{id,nivel:0});
  return nodos.get(id);
 };
 for(const [i,a] of acciones.entries()){
  if(a.op==='criar'){
   const n=poner(a.ref||'alta-'+i);
   n.i=i;n.padre=a.pai;
   if(nodos.has(a.pai))enlaces.push({i,de:a.pai,para:n.id});
  }else{
   poner(a.de);poner(a.para);
   enlaces.push({i,de:a.de,para:a.para});
  }
 }
 for(let paso=0;paso<nodos.size;paso++){
  let cambio=false;
  for(const {de,para} of enlaces){
   const a=nodos.get(de),b=nodos.get(para);
   if(b.nivel<=a.nivel){b.nivel=a.nivel+1;cambio=true}
   if(b.nivel>2)return null;
  }
  if(!cambio)break;
 }
 if(!enlaces.length||enlaces.some(e=>nodos.get(e.para).nivel!==nodos.get(e.de).nivel+1))return null;
 const columnas=[];
 for(const n of nodos.values())(columnas[n.nivel]??=[]).push(n);
 return {columnas,enlaces};
}

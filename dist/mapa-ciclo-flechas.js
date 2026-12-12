import {cruza,ruta,trazo} from './mapa-recorrido.js';

// Los pasos se alinean por el centro de la tarjeta. El punto lateral de una
// rama corriente incluye el espacio de los controles y desviaría la flecha.
function borde(q){
 const {x,y,w,h}=q;
 const pliegue=(q.kids.length||q.n.collapsed)?q.n.side:0;
 return {x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2,pliegue};
}

export function punta(puntos,compact){
 const {x,y}=puntos.at(-1),p=puntos.at(-2);
 const dx=x-p.x,dy=y-p.y,largo=Math.hypot(dx,dy)||1;
 const escala=Math.min((compact?7:8)/largo,.72);
 const u=dx*escala,v=dy*escala;
 return 'M'+(x-u-v*.7)+' '+(y-v+u*.7)+' L'+x+' '+y+' L'+(x-u+v*.7)+' '+(y-v-u*.7);
}

// Una vuelta, incluso de sólo dos etapas, debe distinguirse de la ida.
// Ensayar ambos laterales antes de usar el desvío general entre obstáculos.
function rodeo(p,q,etapas,cajas,lado,compact,carriles){
 const vertical=Math.abs(p.y-q.y)>=Math.abs(p.x-q.x);
 const eje=vertical?'y':'x';
 const inicio=Math.min(p[eje],q[eje]),fin=Math.max(p[eje],q[eje]);
 if(fin-inicio<12)return;
 const entre=etapas.filter(c=>c[eje]>=inicio&&c[eje]<=fin);
 // Si hay un detalle lateral, el botón para abrirlo ocupa ese carril.
 if(vertical&&entre.some(c=>c.pliegue===lado))lado=-lado;
 for(const signo of [lado,-lado]){
  const borde=vertical?(signo>0?'r':'l'):(signo>0?'b':'t');
  const extremo=entre.reduce((max,c)=>Math.max(max,signo*c[borde]),-Infinity);
  // La conexión del tema principal puede entrar por el centro del primer paso.
  const punto=(c,x)=>vertical?{x,y:c.y+(c.pliegue===signo?16:c===etapas[0]?10:0)}:{x:c.x,y:x};
  for(let i=0;i<3;i++){
   const via=signo*(extremo+(compact?16:19)+i*9);
   if(carriles.some(c=>c.eje===eje&&inicio<c.fin&&fin>c.inicio&&Math.abs(via-c.via)<8))continue;
   const puntos=[punto(p,p[borde]),punto(p,via),punto(q,via),punto(q,q[borde])];
   const bloqueado=cajas.some(c=>c!==p&&c!==q&&(
    cruza(puntos[0],puntos[1],c)||cruza(puntos[1],puntos[2],c)||cruza(puntos[2],puntos[3],c)));
   if(bloqueado)continue;
   carriles.push({eje,inicio,fin,via});
   return puntos;
  }
 }
}

export function flechasCiclo(graph,compact=false){
 const ciclos=graph.visible.filter(q=>!q.n.collapsed&&q.n.ciclo?.enlaces.length);
 if(!ciclos.length)return [];
 const pasos=new Map(),flechas=[];
 for(const {n} of ciclos)for(const {id} of n.ciclo.etapas)pasos.set(id,null);
 const cajas=graph.visible.map(q=>{
  if(!pasos.has(q.n.id))return q.box;
  const c=borde(q);
  pasos.set(q.n.id,c);
  return c;
 });
 for(const {n} of ciclos){
  const {etapas,enlaces}=n.ciclo;
  const orden=new Map(etapas.map((e,i)=>[e.id,i]));
  const columna=etapas.map(e=>pasos.get(e.id)).filter(Boolean);
  const lado=n.side||graph.map.get(etapas[0]?.id)?.n.side||1;
  const carriles=[];
  for(const {de,a} of enlaces){
   const p=pasos.get(de),q=pasos.get(a);
   if(!p||!q)continue;
   const salto=orden.get(a)-orden.get(de),retorno=salto<0;
   const exterior=salto!==1&&rodeo(p,q,columna,cajas,retorno?lado:-lado,compact,carriles);
   const puntos=exterior||ruta(p,q,cajas);
   flechas.push({de,a,d:trazo(puntos),punta:punta(puntos,compact),retorno,ancla:n.id});
  }
 }
 return flechas;
}

// Una sola entrada para el recorrido. En el móvil puede quedar directamente
// debajo del tema. Si se arrastra, volver a buscar un camino libre.
export function entradaCiclo(p,q,cajas){
 const a=p.box,b=q.box,lado=Math.sign(b.x-a.x);
 const borde=lado===1?a.r:a.l,fin=lado===1?b.l:b.r;
 if(lado*(fin-borde)>50&&Math.abs(a.y-b.y)>30){
  const x=borde+(fin-borde)*.44;
  const camino=[{x:borde,y:a.y},{x,y:a.y},{x,y:b.y},{x:fin,y:b.y}];
  if(!cajas.some(c=>c!==a&&c!==b&&camino.some((r,i)=>i&&cruza(camino[i-1],r,c))))return trazo(camino);
 }
 return trazo(ruta(a,b,cajas));
}

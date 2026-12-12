import {layout} from './mapa-modelo.js';
import {caja,cruza} from './mapa-recorrido.js';
import {axes,direction,edgePort,naturalSide,opposite,vertical} from './mapa-trazos.js';

// Un pegado puede sumar varias etiquetas antes de volver a medir el DOM.
// Al recibir su primer hijo, una hoja se contrae al ancho de su texto.
function medidas(p,graph,compact){
 const parents=new Set(p.nodes.map(n=>n.parent)),root=p.nodes[0];
 const width=compact?178:214;
 return new Map(p.nodes.map(n=>{
  const q=graph.map.get(n.id),hasKids=parents.has(n.id);
  const textWidth=(n.title?.length||1)*(compact?10:9);
  const folded=hasKids&&n.parent&&n.parent!==root.id;
  const w=folded&&!q?.kids?.length&&!n.note&&!n.image&&!n.errorInicial
   ?Math.min(width,Math.max(18,textWidth)):q?.w||width;
  const h=q?.h||Math.max(compact?42:50,Math.ceil(textWidth/width)*23+6);
  return [n.id,{w,h}];
 }));
}

// La caja de lectura incluye el botón de la bifurcación y los controles,
// igual que las conexiones móviles. Solo se proyecta el mapa de prueba.
function etiqueta(q,map,root,compact){
 const prev=map.get(q.n.parent)?.n.parent;
 const nested=!!prev&&prev!==root;
 const side=q.n.side===1?'right':'left';
 const inline=q.kids.length>0&&q.kids.every(k=>direction(k)!=='auto'&&direction(k)!==side);
 return caja({...q,nested,inline},root,compact);
}

function recorrido(x,y,u,v,side,style){
 const a={x,y},b={x:u,y:v};
 if(style==='straight')return [a,b];
 if(style==='z'){
  const mid=vertical(side)?{y:(y+v)/2}:{x:(x+u)/2};
  return [a,{...a,...mid},{...b,...mid},b];
 }
 // Aproximamos la curva cúbica de las ramas mediante ocho segmentos.
 const points=[a];
 for(let i=1;i<8;i++){
  const t=i/8,cross=t*t*(3-2*t),along=1.5*t*(1-t)+t*t*t;
  const [tx,ty]=vertical(side)?[cross,along]:[along,cross];
  points.push({x:x+(u-x)*tx,y:y+(v-y)*ty});
 }
 return [...points,b];
}

// Compara las salidas después del reparto de los hermanos, incluidos los
// desplazamientos manuales. El cálculo no modifica la página ni sus etiquetas.
export function elegirSalida({p,parent,node,graph,compact=false}={}){
 if(!parent?.parent||node?.parent!==parent.id||!p?.nodes?.includes(node))return;
 // Las palabras ya arrastradas conservan el enrutamiento móvil de ruta().
 if(node.dx||node.dy||node.route)return;
 const origin=graph?.map?.get?.(parent.id);
 if(!origin?.w||!origin.h||!Number.isFinite(origin.x)||!Number.isFinite(origin.y))return;
 const sizes=medidas(p,graph,compact);
 const root=p.nodes[0].id,nested=parent.parent!==root,stacked=compact&&!nested;
 let best=Infinity,result;
 for(const exit of ['auto',...Object.keys(axes)]){
  const auto=exit==='auto';
  const page=auto?p:{...p,nodes:p.nodes.map(n=>n===node?{...n,route:{exit}}:n)};
  const {map,visible,bounds}=layout(page,sizes,compact);
  const a=map.get(parent.id),b=map.get(node.id),prev=map.get(parent.parent);
  if(!Number.isFinite(b?.x))return;
  const side=auto?(stacked?'bottom':b.n.side===1?'right':'left'):exit;
  const vert=vertical(side),stem=nested&&side===(a.n.side===1?'right':'left');
  const [x,y]=edgePort(a,side,stem?29:0),[u,v]=edgePort(b,opposite[side],vert?0:compact?10:12);
  const across=Math.abs(vertical(side)?x-u:y-v);
  const style=auto?'curve':across<2?'straight':across>96?'z':'curve';
  // La salida móvil natural bordea la columna por fuera de las etiquetas.
  const path=auto&&stacked?[]:recorrido(x,y,u,v,side,style);
  const label=etiqueta(b,map,root,compact);
  // Una palabra tapada pesa más que una línea larga. Ante un empate se
  // conserva el tallo compartido de Auto y el reparto en columnas del móvil.
  let score=Math.hypot(x-u,y-v)+(auto?0:48);
  if(prev&&side===naturalSide(a,prev))score+=600;
  if(compact&&graph.bounds?.w)score+=Math.max(0,bounds.w-graph.bounds.w)*.22;
  for(const q of visible){
   if(q===a||q===b)continue;
   const c=etiqueta(q,map,root,compact);
   if(label.l<c.r+8&&label.r>c.l-8&&label.t<c.b+8&&label.b>c.t-8)score+=3000;
   if(path.some((pt,i)=>i>0&&cruza(path[i-1],pt,c)))score+=1200;
  }
  // La salida natural ya es breve y está despejada.
  if(auto&&score<=(compact?72:92))return;
  if(score<best){
   best=score;
   result=auto?undefined:{exit,style};
  }
 }
 return result;
}

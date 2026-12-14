import {layout} from './mapa-modelo.js?v=lienzo-1';
import {cruza} from './mapa-recorrido.js';
import {axes,edgePort,naturalSide,opposite,vertical} from './mapa-trazos.js';
import {etiqueta,radio} from './mapa-espacio.js';
import {niveisDoMapa,tamanhoBase,escalaDoTitulo} from './mapa-efeitos.js?v=ramos-2';
import {tamanoVisible} from './mapa-tamano.js?v=essencial-1';

// Un pegado puede sumar varias etiquetas antes de volver a medir el DOM.
// Al recibir su primer hijo, una hoja se contrae al ancho de su texto.
function medidas(p,graph,compact,efeitos){
 const niveis=efeitos&&efeitos.sizeMode!=='original'?niveisDoMapa(p.nodes):null;
 const parents=new Set(p.nodes.map(n=>n.parent)),root=p.nodes[0];
 const width=compact?178:214;
 return new Map(p.nodes.map(n=>{
  const anterior=graph.map.get(n.id),hasKids=parents.has(n.id);
  const q=anterior?.n?.title===n.title?anterior:null;
  const base=niveis&&tamanhoBase(efeitos,niveis.get(n.id));
  const {fator:factor}=escalaDoTitulo(base,tamanoVisible(n));
  const textWidth=(n.title?.length||1)*(compact?10:9)*factor;
  const ancho=compact?width:width*Math.max(1,factor);
  const folded=hasKids&&n.parent&&n.parent!==root.id;
  const w=folded&&!q?.kids?.length&&!n.note&&!n.image&&!n.errorInicial
   ?Math.min(ancho,Math.max(18,textWidth)):q?.w||ancho;
  const h=q?.h||Math.max(compact?42:50,Math.ceil(textWidth/ancho)*23*factor+6);
  return [n.id,{w,h}];
 }));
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
export function elegirSalida({p,parent,node,graph,compact=false,efeitos}={}){
 if(!parent?.parent||node?.parent!==parent.id||!p?.nodes?.includes(node))return;
 // Las palabras ya arrastradas conservan el enrutamiento móvil de ruta().
 if(node.dx||node.dy||node.route)return;
 // Un grupo recién creado todavía no tiene elemento en pantalla.
 const origin=graph?.map?.get?.(parent.id)??graph?.map?.get?.(p.nodes[0].id);
 if(!origin?.w||!origin.h||!Number.isFinite(origin.x)||!Number.isFinite(origin.y))return;
 const sizes=medidas(p,graph,compact,efeitos);
 const root=p.nodes[0].id,nested=parent.parent!==root,stacked=compact&&!nested;
 let best,result;
 for(const exit of ['auto',...Object.keys(axes)]){
  const auto=exit==='auto';
  const page=auto?p:{...p,nodes:p.nodes.map(n=>n===node?{...n,route:{exit}}:n)};
  const {map,visible,bounds}=layout(page,sizes,compact);
  const a=map.get(parent.id),b=map.get(node.id),prev=map.get(parent.parent);
  if(!Number.isFinite(b?.x)||b.etapa)return;
  const side=auto?(stacked?'bottom':b.n.side===1?'right':'left'):exit;
  const vert=vertical(side),stem=nested&&side===(a.n.side===1?'right':'left');
  const [x,y]=edgePort(a,side,stem?29:0),[u,v]=edgePort(b,opposite[side],vert?0:compact?10:12);
  const across=Math.abs(vertical(side)?x-u:y-v);
  const style=auto?'curve':across<2?'straight':across>96?'z':'curve';
  // La salida móvil natural bordea la columna por fuera de las etiquetas.
  const path=auto&&stacked?[]:recorrido(x,y,u,v,side,style);
  const label=etiqueta(b,map,root,compact);
  const centro=map.get(root),distancia=radio(a,centro);
  const proyeccion=((b.x-a.x)*(a.x-centro.x)+(b.y-a.y)*(a.y-centro.y))/(distancia||1);
  let tapadas=0,cruces=0,regresan=0;
  let score=Math.hypot(x-u,y-v)+(auto?0:48);
  score+=Math.max(0,-proyeccion);
  if(prev&&side===naturalSide(a,prev))score+=600;
  if(compact&&graph.bounds?.w)score+=Math.max(0,bounds.w-graph.bounds.w)*.22;
  for(const q of visible){
   if(q===b)continue;
   const c=etiqueta(q,map,root,compact);
   if(label.l<c.r+8&&label.r>c.l-8&&label.t<c.b+8&&label.b>c.t-8)tapadas++;
   if(q===a)continue;
   if(path.some((pt,i)=>i>0&&cruza(path[i-1],pt,c)))cruces++;
   // La fila superior o inferior se centra de nuevo al crecer. Contar
   // también a los hermanos que la nueva palabra empujaría hacia adentro.
   if(q.n.parent===a.n.id&&!q.n.dx&&!q.n.dy&&radio(q,centro)<distancia)regresan++;
  }
  // Orden estricto: espacio libre, crecimiento hacia afuera, trazo despejado
  // y, entre opciones equivalentes, la línea más corta.
  const vuelve=radio(b,centro)<distancia?1:0;
  if(auto&&!tapadas&&!vuelve&&!regresan&&!cruces&&proyeccion>=0&&score<=(compact?72:92))return;
  const costo=[tapadas,vuelve,regresan,cruces,score];
  const dif=best?costo.findIndex((x,i)=>x!==best[i]):-1;
  if(!best||dif>=0&&costo[dif]<best[dif]){
   best=costo;
   result=auto?undefined:{exit,style};
  }
 }
 return result;
}

export function ubicarNuevas(p,anteriores,graph,compact,efeitos){
 const mapa=new Map(p.nodes.map(n=>[n.id,n]));
 const pasos=new Set(p.secuencias?.filter(s=>s.nombre).flatMap(s=>s.ids));
 for(const node of p.nodes){
  if(pasos.has(node.id))continue;
  // Un grupo comparte la columna de salida. Sus miembros conservan la
  // orientación automática para seguir al grupo si se mueve después.
  if(!node.parent||node.agrupado||anteriores.get(node.id)===node.parent)continue;
  const parent=mapa.get(node.parent);
  const salida=elegirSalida({p,parent,node,graph,compact,efeitos});
  if(salida)node.route=salida;
 }
}

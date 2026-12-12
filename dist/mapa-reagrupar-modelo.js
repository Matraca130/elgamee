import {makeNode} from './mapa-modelo.js';

export const clave=s=>s.normalize('NFD').replace(/[\p{M}\s]/gu,'').toLowerCase();

// El lector y descendants recorren el mapa una sola vez, de padres a hijos.
// Solo se posponen las partes de las ramas que preceden al nuevo padre.
function ordenar(nodes,primero,grupo,ramas){
 const inicio=nodes.indexOf(primero),fin=nodes.indexOf(grupo);
 if(fin<0){
  const orden=nodes.slice();
  orden.splice(inicio,0,grupo);
  return orden;
 }
 if(fin<inicio)return nodes;
 const antes=nodes.slice(0,inicio),despues=[];
 for(let i=inicio;i<fin;i++){
  const n=nodes[i];
  (ramas.has(n.id)?despues:antes).push(n);
 }
 return antes.concat(grupo,despues,nodes.slice(fin+1));
}

export function reagrupar(p,ids,opciones){
 const {destino,titulo}=opciones??{};
 if(!Array.isArray(p?.nodes)||!Array.isArray(p.links))throw Error('Revisá la página del mapa.');
 if(!Array.isArray(ids)||!ids.length)throw Error('Elegí al menos una rama.');
 if((destino===undefined)===(titulo===undefined))throw Error('Elegí un destino o escribí un título.');

 const porId=new Map(),nivel=new Map();
 for(const n of p.nodes){
  if(!n?.id||porId.has(n.id)||(porId.size?!porId.has(n.parent):n.parent!==null))throw Error('Revisá las ramas del mapa.');
  nivel.set(n.id,n.parent===null?0:nivel.get(n.parent)+1);
  porId.set(n.id,n);
 }
 const mover=new Set(ids);
 if(mover.size!==ids.length||Array.from(mover).some(id=>!porId.has(id)))throw Error('Elegí ramas distintas de esta página.');
 const padre=porId.get(porId.get(ids[0]).parent);
 if(!padre||mover.has(p.nodes[0].id))throw Error('El tema central no se puede mover.');
 if(ids.some(id=>porId.get(id).parent!==padre.id))throw Error('Elegí ramas del mismo tema.');

 let grupo;
 if(titulo!==undefined){
  if(typeof titulo!=='string'||!clave(titulo)||titulo.trim().length>120)throw Error('Escribí un título de hasta 120 caracteres.');
  const nombre=clave(titulo);
  const iguales=p.nodes.filter(n=>n.parent===padre.id&&clave(n.title)===nombre);
  if(iguales.length>1)throw Error('Hay varios temas con ese nombre. Elegí el destino en el mapa.');
  grupo=iguales[0];
 }else{
  grupo=porId.get(destino);
  if(!grupo)throw Error('Elegí un destino de esta página.');
 }
 if(grupo)mover.delete(grupo.id);
 if(!mover.size||grupo===padre)throw Error('Elegí otro destino para mover las ramas.');
 if(padre.ciclo?.etapas.some(e=>mover.has(e.id)))throw Error('Para mover una etapa, retirala primero en Ciclo.');

 const ramas=new Set();
 const cambio=(grupo?nivel.get(grupo.id):nivel.get(padre.id)+1)-nivel.get(padre.id);
 for(const n of p.nodes){
  if(!mover.has(n.id)&&!ramas.has(n.parent))continue;
  if(n===grupo)throw Error('Una rama no puede quedar dentro de sí misma.');
  if(nivel.get(n.id)+cambio>150)throw Error('El mapa admite hasta 150 niveles. Elegí un destino más arriba.');
  ramas.add(n.id);
 }

 // Preparar todo antes de modificar la página. makeNode también expande al padre.
 const primero=p.nodes.find(n=>mover.has(n.id));
 if(!grupo){
  grupo=makeNode({nodes:p.nodes.slice()},{...padre},titulo.trim(),'',{side:primero.side});
 }
 const orden=ordenar(p.nodes,primero,grupo,ramas);
 const links=p.links.filter(({a,b})=>!(a===grupo.id&&mover.has(b)||b===grupo.id&&mover.has(a)));
 for(const n of p.nodes){
  if(ramas.has(n.id)&&grupo.parent!==null)n.side=grupo.side;
  if(!mover.has(n.id))continue;
  n.parent=grupo.id;
  n.dx=n.dy=0;
  delete n.route;
 }
 for(let n=grupo;n;n=porId.get(n.parent))n.collapsed=false;
 p.nodes=orden;
 p.links=links;
 return grupo;
}

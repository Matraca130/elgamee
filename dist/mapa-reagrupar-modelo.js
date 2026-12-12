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

// Um retângulo pode alcançar o ramo e os detalhes dele ao mesmo tempo.
// Cada detalhe acompanha o pai e só as raízes recebem um novo destino.
export function raicesGrupo(p,ids){
 const elegidos=new Set(ids),incluidos=new Set(),raices=[];
 for(const n of p.nodes){
  if(!incluidos.has(n.parent)){
   if(!elegidos.has(n.id))continue;
   raices.push(n);
  }
  incluidos.add(n.id);
 }
 return raices;
}

// Na ordem inversa, cada filho já foi contado ao chegar ao pai. O primeiro
// nó que reúne todas as raízes é o ancestral comum mais próximo.
function padreComun(nodes,raices){
 if(!raices.length)return null;
 const totales=new Map();
 const sumar=(id,cantidad)=>totales.set(id,(totales.get(id)||0)+cantidad);
 for(const n of raices)sumar(n.parent,1);
 for(let i=nodes.length-1;i>=0;i--){
  const n=nodes[i],cantidad=totales.get(n.id);
  if(!cantidad)continue;
  if(cantidad===raices.length)return n;
  sumar(n.parent,cantidad);
 }
 return null;
}

export function origenGrupo(p,ids){
 return padreComun(p.nodes,raicesGrupo(p,ids));
}

// El gesto Shift + arrastre y el selector anterior conservan su contrato.
export function reagrupar(p,ids,opciones){
 return aplicar(p,ids,opciones,false);
}

export function agruparVarias(p,ids,opciones){
 return aplicar(p,ids instanceof Set?[...ids]:ids,opciones,true);
}

function aplicar(p,ids,opciones,varias){
 const fallo=(es,pt)=>{throw Error(varias?pt:es)};
 const {destino,titulo}=opciones??{};
 if(!Array.isArray(p?.nodes)||!Array.isArray(p.links))fallo('Revisá la página del mapa.','Confira a página do mapa.');
 if(!Array.isArray(ids)||!ids.length)fallo('Elegí al menos una rama.','Selecione pelo menos um ramo.');
 if((destino===undefined)===(titulo===undefined))fallo('Elegí un destino o escribí un título.','Escolha um destino ou escreva o nome do grupo.');

 const porId=new Map(),nivel=new Map();
 for(const n of p.nodes){
  if(!n?.id||porId.has(n.id)||(porId.size?!porId.has(n.parent):n.parent!==null))fallo('Revisá las ramas del mapa.','Confira os ramos do mapa.');
  nivel.set(n.id,n.parent===null?0:nivel.get(n.parent)+1);
  porId.set(n.id,n);
 }
 const elegidos=new Set(ids);
 if(elegidos.size!==ids.length||Array.from(elegidos).some(id=>!porId.has(id)))fallo('Elegí ramas distintas de esta página.','Selecione ramos diferentes desta página.');
 if(elegidos.has(p.nodes[0].id))fallo('El tema central no se puede mover.','O tema central não pode ser movido.');
 const raices=raicesGrupo(p,elegidos),padre=padreComun(p.nodes,raices);
 if(!varias&&ids.some(id=>porId.get(id).parent!==padre.id))throw Error('Elegí ramas del mismo tema.');

 let grupo;
 if(titulo!==undefined){
  if(typeof titulo!=='string'||!clave(titulo)||titulo.trim().length>120)fallo('Escribí un título de hasta 120 caracteres.','Escreva um nome de até 120 caracteres.');
  const nombre=clave(titulo);
  const iguales=p.nodes.filter(n=>n.parent===padre.id&&clave(n.title)===nombre);
  if(iguales.length>1)fallo('Hay varios temas con ese nombre. Elegí el destino en el mapa.','Há vários temas com esse nome. Escolha o destino no mapa.');
  grupo=iguales[0];
 }else{
  grupo=porId.get(destino);
  if(!grupo)fallo('Elegí un destino de esta página.','Escolha um destino desta página.');
 }
 // Se o destino já é pai de parte da seleção, mantenha a posição e as
 // ligações desses filhos e mova apenas os outros ramos.
 const mover=new Set(raices.filter(n=>n!==grupo&&n.parent!==grupo?.id).map(n=>n.id));
 if(!mover.size)fallo('Elegí otro destino para mover las ramas.','Escolha outro destino para agrupar os ramos.');
 for(const n of p.nodes)if(n.ciclo?.etapas.some(e=>mover.has(e.id))){
  fallo('Para mover una etapa, retirala primero en Ciclo.','Para mover uma etapa numerada, retire-a primeiro em Ciclo.');
 }

 // Ramos vindos de níveis diferentes chegam à mesma profundidade.
 const ramas=new Map(),inicio=grupo?nivel.get(grupo.id)+1:nivel.get(padre.id)+2;
 for(const n of p.nodes){
  if(!mover.has(n.id)&&!ramas.has(n.parent))continue;
  if(n===grupo)fallo('Una rama no puede quedar dentro de sí misma.','O destino fica dentro de um dos ramos selecionados.');
  const profundidad=mover.has(n.id)?inicio:ramas.get(n.parent)+1;
  if(profundidad>150)fallo('El mapa admite hasta 150 niveles. Elegí un destino más arriba.','O mapa admite até 150 níveis. Escolha um destino mais acima.');
  ramas.set(n.id,profundidad);
 }

 // Preparar todo antes de modificar la página. makeNode también expande al padre.
 const primero=raices.find(n=>mover.has(n.id));
 if(!grupo){
  grupo=makeNode({nodes:p.nodes.slice()},{...padre},titulo.trim(),'',{side:primero.side});
 }
 const orden=ordenar(p.nodes,primero,grupo,ramas);
 const links=p.links.filter(({a,b})=>!(a===grupo.id&&mover.has(b)||b===grupo.id&&mover.has(a)));
 for(const n of p.nodes){
  if(ramas.has(n.id)&&grupo.parent!==null)n.side=grupo.side;
  if(!mover.has(n.id))continue;
  n.parent=grupo.id;
  if(varias)n.agrupado=true;
  else delete n.agrupado;
  n.dx=n.dy=0;
  delete n.route;
 }
 for(let n=grupo;n;n=porId.get(n.parent))n.collapsed=false;
 p.nodes=orden;
 p.links=links;
 return grupo;
}

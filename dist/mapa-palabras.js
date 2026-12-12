import {find,makeNode} from './mapa-modelo.js';

const limpiar=t=>t.trim().replace(/\s+/g,' ');
const clave=t=>limpiar(t).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const error=mensaje=>({error:mensaje,added:[],duplicates:0});

export function agregarPalabras(p,parent,text){
 const destino=parent&&find(p,parent.id);
 if(!destino)return error('Elegí un tema del mapa.');
 const palabras=text.split(/[,;\r\n]+/).map(limpiar).filter(Boolean);
 // Validar el lote antes de expandir el tema o crear el primer subtópico.
 if(palabras.some(t=>t.length>120))return error('Usá hasta 120 caracteres por palabra o frase.');
 const conocidas=new Set(p.nodes.filter(n=>n.parent===destino.id).map(n=>clave(n.title)));
 const nuevas=[];
 for(const palabra of palabras){
  const k=clave(palabra);
  if(conocidas.has(k))continue;
  conocidas.add(k);
  nuevas.push(palabra);
 }
 // Las copias de seguridad admiten hasta 150 niveles.
 if(nuevas.length){
  let nivel=0;
  for(let n=destino;n.parent;n=find(p,n.parent)){
   if(++nivel>=150)return error('Elegí un tema de un nivel superior.');
  }
 }
 const added=nuevas.map(t=>makeNode(p,destino,t));
 return {added,duplicates:palabras.length-added.length};
}

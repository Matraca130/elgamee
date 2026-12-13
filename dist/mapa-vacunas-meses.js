// El texto del usuario y los encabezados del mapa comparten la misma lectura
// de edades. Nunca se extraen edades de las notas con el esquema completo.
import {normalizar} from './mapa-preguntas-indice.js';

const numeros={dos:2,dois:2,tres:3,cuatro:4,quatro:4,cinco:5,seis:6,doce:12,doze:12,quince:15,quinze:15,dieciocho:18,dezoito:18};
// «Dos» también puede ser la contracción portuguesa en «dos três meses».
const cifras=s=>normalizar(String(s).replace(/\bdos\s+(?=\d|dois|tr[eê]s|quatro|cinco|seis|doze|quinze|dezoito)/giu,''))
 .replace(/\b(?:dos|dois|tres|cuatro|quatro|cinco|seis|doce|doze|quince|quinze|dieciocho|dezoito)\b/g,x=>numeros[x]);
const edades=/\b(?:\d{1,2} (?:(?:y|e) (?:(?:a )?los |aos |os )?)?)*\d{1,2} *(?:mes(?:es)?|m)\b/g;
const prefijo=/\bmes(?:es)? (\d{1,2}(?: (?:y |e )?\d{1,2})*)\b/g;
const intervalo=/\b(?:entre (?:los |os )?\d+ (?:meses )?(?:y|e)|\d+ (?:meses )?(?:a|hasta|ate)) (?:los |os )?\d+ *(?:meses|m)\b/;
export function ventanaMeses(texto){
 const s=cifras(String(texto).replace(/(\d)\s*[-–—]\s*(?=\d)/g,'$1 a '));
 const ventana=s.match(intervalo)||s.match(/\b15 (?:meses )?(?:y|e) (?:los |os )?18 meses\b/);
 return ventana?.[0].match(/\d+/g).map(Number);
}
export function mesesEn(texto){
 // Una ventana no describe dos controles independientes.
 if(ventanaMeses(texto))return [];
 const s=cifras(texto);
 const lista=[...s.matchAll(edades),...s.matchAll(prefijo)].flatMap(m=>m[0].match(/\d+/g).map(Number));
 return [...new Set(lista)].sort((a,b)=>a-b);
}

const contenedor=/^(?:meses|por mes(?:es)?|meses de (?:vida|edad)|(?:vacunas?|vacinas?|vacunacion|vacinacao|esquema|calendario) (?:por |en )?(?:mes(?:es)?|edad|idade)|edades y grupos|idades e grupos|por (?:edad|idade)|edades|idades|primer ano(?: de vida)?|primeiro ano(?: de vida)?|lactantes)$/;
export const esContenedorMeses=t=>contenedor.test(normalizar(t));
export function mesDeNodo(titulo,padre=''){
 const texto=cifras(titulo);
 const s=texto.replace(/^(?:vacunas?|vacinas?|vacunacion|vacinacao)(?: de| del)? /,'')
  .replace(/^(?:a los|aos|al|mes|edad|idade|los|os) /,'').replace(/ (?:de (?:edad|vida|idade)|zonas de riesgo)$/,'');
 const m=s.match(/^(\d{1,2})(?: *(?:mes(?:es)?|m))?$/);
 if(!m)return;
 if(s===m[1]&&!esContenedorMeses(padre)&&!/^mes /.test(texto)){
  const conjunto=mesesEn(padre);
  if(conjunto.length<2||!conjunto.includes(Number(m[1])))return;
 }
 return Number(m[1]);
}

// Se conservan las palabras, las notas y la ubicación de cada mes ya escrito.
// Para un mes nuevo, buscar primero un hermano de los meses mencionados.
export function ubicarMeses(p,base,actual,visitas){
 const porId=new Map(p.nodes.map(n=>[n.id,n])),meses=new Map(),carpetas=[],combinados=[];
 const ruta=[];
 for(let n=actual;n;n=porId.get(n.parent))ruta.push(n.id);
 // Una rama reubicada puede figurar antes que su nuevo padre en p.nodes.
 const hijos=new Map();
 for(const n of p.nodes){
  if(!hijos.has(n.parent))hijos.set(n.parent,[]);
  hijos.get(n.parent).push(n);
 }
 const rama=porId.has(base)?[porId.get(base)]:[];
 for(const n of rama){
  rama.push(...(hijos.get(n.id)||[]));
  const mes=mesDeNodo(n.title,porId.get(n.parent)?.title);
  if(mes){
   if(!meses.has(mes))meses.set(mes,[]);
   meses.get(mes).push(n);
  }else if(esContenedorMeses(n.title))carpetas.push(n);
  else if(!/[?¿]/.test(n.title)){
   const lista=mesesEn(n.title);
   if(lista.length>1&&visitas.every(v=>lista.includes(v.mes)))combinados.push(n);
  }
 }
 function unico(lista){
  if(lista.length<=1)return lista[0];
  for(const id of ruta){
   const cerca=lista.filter(n=>n.id===id||n.parent===id);
   if(cerca.length===1)return cerca[0];
  }
  return null;
 }
 const destinos=new Map(),padres=new Set();
 for(const {mes} of visitas){
  const nodo=unico(meses.get(mes)||[]);
  if(nodo===null)return {error:'Hay más de una rama de '+mes+' meses. Seleccioná la que querés completar.'};
  if(nodo){destinos.set(mes,nodo.id);padres.add(nodo.parent)}
 }
 if(destinos.size===visitas.length)return {destinos};
 const conjunto=unico(combinados);
 const directas=carpetas.filter(n=>/mes/.test(normalizar(n.title)));
 const contenedor=unico(directas.length?directas:carpetas);
 const otros=new Set([...meses.values()].flat().map(n=>n.parent));
 const padre=padres.size===1?[...padres][0]:conjunto?.id||contenedor?.id||(otros.size===1?[...otros][0]:undefined);
 if(!padre&&(contenedor===null||conjunto===null||otros.size>1))
  return {error:'Seleccioná la rama de meses que querés completar.'};
 return {destinos,padre};
}

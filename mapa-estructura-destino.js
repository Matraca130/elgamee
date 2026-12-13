import {categoriaTitulo,categoriaConcepto,etiquetaCategoria} from './mapa-estructura-temas.js';

export const eje=n=>categoriaTitulo(n.title)||(etiquetaCategoria(n.ejeEstudio)?n.ejeEstudio:'');
const normal=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[−–]/gu,'-').replace(/[^\p{L}\p{N}+-]+/gu,' ').trim();
const nombre=s=>normal(s).replace(/^(?:el|la|los|las|o|a|os|as) /u,'');
const contiene=(s,t)=>(' '+s+' ').includes(' '+t+' ');
const ambiguo=t=>({error:'Hay varios destinos para «'+t+'». Elegí una rama del mapa para continuar.'});

// Sólo se prefieren estos subtemas si ya existen. No se inventan
// niveles intermedios ni se trasladan apuntes para completar una plantilla.
const subtemas=[
 [/^(?:corticado|descorticado|decorticado)s?$/, /^(?:huevo |ovo )?fertil(?:es)?$/, 2],
 [/^(?:corticado|descorticado|decorticado|embrionado|fertil|infertil|fecundado|no fecundado|cascara|casca)s?$/, /^(?:huevos?|ovos?)$/, 1],
 [/^(?:igm|igg|avidez|anticuerpos?|anticorpos?)$/, /^(?:serologia|sorologia|diagnostico serologico|pruebas serologicas)$/, 1]
];

// Se recorre únicamente el árbol de esta página. Los enlaces y el orden de
// dibujo no son relaciones padre-hijo. Una rama elegida limita la búsqueda.
export function indiceRamas(p){
 const raiz=p.nodes[0],porId=new Map(),hijos=new Map(),datos=new Map();
 for(const n of p.nodes){
  porId.set(n.id,n);
  if(!hijos.has(n.parent))hijos.set(n.parent,[]);
  hijos.get(n.parent).push(n);
  datos.set(n,{clave:nombre(n.title),eje:n.parent?eje(n):''});
 }
 function rama(n){
  const nodos=[n];
  for(let i=0;i<nodos.length;i++)for(const h of hijos.get(nodos[i].id)||[])nodos.push(h);
  return nodos;
 }
 function camino(n){
  const lista=[];
  for(;n&&lista.length<=p.nodes.length;n=porId.get(n.parent))lista.unshift(n);
  return lista;
 }
 function buscar(padre,prueba,preferido){
  const opciones=rama(padre).filter(prueba);
  if(opciones.length<2)return opciones[0];
  const ruta=camino(preferido);
  const propias=opciones.filter(n=>ruta.includes(n));
  if(propias.length)return propias.at(-1);
  if(preferido&&preferido!==padre){
   const locales=new Set(rama(preferido));
   const dentro=opciones.filter(n=>locales.has(n));
   if(dentro.length===1)return dentro[0];
  }
  return ambiguo(opciones[0].title);
 }
 function exacto(padre,titulo,preferido){
  const k=nombre(titulo);
  return buscar(padre,n=>datos.get(n).clave===k,preferido);
 }
 function cabecera(padre,c,preferido){
  return c?buscar(padre,n=>datos.get(n).eje===c,preferido):undefined;
 }
 // Un detalle explícito o una mención completa tiene más peso que la
 // clasificación general. Dos términos hermanos no se desempatan por orden.
 function destino(actual,{categoria='',detalle='',pregunta='',titulo='',nota=''}={}){
  const c=categoria||categoriaConcepto(titulo)||categoriaConcepto(pregunta)||categoriaConcepto(nota);
  const k=nombre(titulo),foco=nombre(detalle),textos=[pregunta,titulo,nota].map(normal);
  const ambito=rama(actual),categorias=new Map(),candidatos=[];
  const afinidades=subtemas.filter(([patron])=>patron.test(k));
  let max=0,duplicado=false;
  for(const n of ambito){
   const {clave:t,eje:seccion}=datos.get(n);
   const grupo=seccion||categorias.get(n.parent)||'';
   categorias.set(n.id,grupo);
   if(n===actual||seccion||!t||/[¿?]/.test(n.title)||c&&grupo&&grupo!==c)continue;
   if(t===k){duplicado=true;continue}
   if(t!==foco&&(t.length<3||/^(?:que|como|con|una|uno|por|para|del|las|los|son|sus|esta|este|dato|tema|rama|grupo|ejemplo|repaso|revision|apuntes)$/.test(t)))continue;
   let puntos=t===foco?6:0;
   if(!puntos){
    const i=textos.findIndex(s=>contiene(s,t));
    if(i>=0)puntos=5-i;
    else puntos=afinidades.find(([,padre])=>padre.test(t))?.[2]||0;
   }
   if(!puntos||puntos<max)continue;
   if(puntos>max){candidatos.length=0;max=puntos}
   candidatos.push(n);
  }
  if(candidatos.length){
   // La coincidencia "Huevo fértil" es más precisa que "Huevo".
   const mejor=candidatos.reduce((a,b)=>datos.get(a).clave.length>=datos.get(b).clave.length?a:b);
   const ruta=camino(candidatos.at(-1));
   if(candidatos.every(n=>ruta.includes(n)))return {padre:ruta.at(-1)};
   const largo=datos.get(mejor).clave;
   if(candidatos.every(n=>n===mejor||datos.get(n).clave!==largo&&contiene(largo,datos.get(n).clave)))return {padre:mejor};
   return ambiguo(candidatos[0].title);
  }
  if(duplicado)return {duplicado:true};
  if(actual!==raiz)return {padre:actual};
  const existente=cabecera(actual,c);
  if(existente?.error)return existente;
  return existente?{padre:existente}:{categoria:c};
 }
 return {camino,buscar,cabecera,exacto,destino};
}

import {find,rootOf} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js';
import {agregarEtapas} from './mapa-ciclo-modelo.js';
import {agregarPalabras} from './mapa-palabras.js';
import {aplicarEstructura,eje,planEstructura} from './mapa-estructura.js';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Al comparar rótulos, conservar signos que distinguen conceptos (ARN+, ARN−).
const clave=s=>normal(s.replace(/\+/g,' positivo ').replace(/[−-](?=\s|$)/g,' negativo '));
const contiene=(s,t)=>t&&(' '+s+' ').includes(' '+t+' ');
// El vocabulario detecta términos escritos. Las secciones se resuelven aparte.
const grupos=[
 ['huevo|huevos|ovo|ovos','corticado|corticados|descorticado|descorticados|decorticado|decorticados|embrionado|embrionados|embrionado infectante|no embrionado|fértil|fértiles|infértil|infértiles|fecundado|no fecundado|cáscara|casca'],
 ['morfología|morfologia|estructura|formas','huevo|huevos|ovo|ovos|larva|larvas|adulto|adultos|quiste|quistes|cisto|trofozoíto|ooquiste|cápside|capsídeo|envoltura|envelope|forma|tamaño|cubierta|cutícula|escólex|flagelo'],
 ['diagnóstico|diagnosis|pruebas|exámenes','PCR|RT-PCR|ELISA|IgM|IgG|Graham|test de Graham|cinta adhesiva|serología|sorologia|antígeno|microscopía|coproparasitológico|examen directo|monotest'],
 ['clínica|cuadro clínico|síntomas|manifestaciones clínicas|sintomas','fiebre|febre|tos|tosse|dolor|dolor abdominal|dor abdominal|diarrea|diarreia|vómitos|vômito|prurito|prurido|cefalea|mialgia|anemia|ictericia|exantema|asintomático'],
 ['transmisión|transmissão|contagio|vía de entrada','vía oral|vía fecal oral|fecal oral|agua contaminada|alimentos contaminados|ingesta|ingestión|ingestão|aerosoles|gotas|contacto|vector|vetor|picadura|transplacentaria'],
 ['hospedadores|hospederos|huéspedes|hospedeiros','hospedador|huésped|hospedeiro|hospedero|definitivo|intermediario|intermedio|intermediário|accidental|reservorio|reservatório'],
 ['ciclo biológico|ciclo de vida|ciclo','muda|mudas|eclosión|migración|migração|monoxeno|heteroxeno|maduración|oviposición|enquistamiento'],
 ['genoma y proteínas|genoma|material genético','ADN|ARN|DNA|RNA|ARN positivo|ARN negativo|proteínas|proteína|segmentado|monocatenario|bicatenario'],
 ['replicación|replicação','entrada|fusión|retrotranscripción|integración|transcripción|traducción|ensamblaje|gemación'],
 ['patogenia|patogénesis|patogênese','inflamación|invasión|adhesión|lesión|obstrucción|virulencia'],
 ['prevención|prevenção|profilaxis|profilaxia','vacuna|vacunación|vacina|vacinação|higiene|lavado de manos|saneamiento|saneamento|inmunización']
].map(([labels,words])=>({labels:new Set(labels.split('|').map(normal)),words:words.split('|').map(normal)}));
const vocabulario=new Set(grupos.flatMap(g=>g.words));

// Conserva las grafías del dictado y da prioridad a expresiones completas.
export function extraerClaves(texto){
 const unicas=new Set();
 const tokens=[...texto.matchAll(/[\p{L}\p{N}\p{M}]+/gu)],out=[];
 for(let i=0;i<tokens.length;i++){
  for(let j=Math.min(i+2,tokens.length-1);j>=i;j--){
   const fin=tokens[j].index+tokens[j][0].length;
   let term=texto.slice(tokens[i].index,fin);
   if(!/^[\p{L}\p{N}\p{M} \t-]+$/u.test(term)||!vocabulario.has(normal(term)))continue;
   if(/^(ARN|RNA|ADN|DNA)$/i.test(term)&&/^[+−-](?!\p{L})/u.test(texto.slice(fin)))term+=texto[fin];
   const nombre=clave(term);
   if(!unicas.has(nombre)){unicas.add(nombre);out.push(term)}
   i=j;break;
  }
 }
 return out;
}

function grupoDe(k){
 return grupos.find(g=>g.words.some(t=>contiene(k,t)));
}

function destino(p,item,frases,originales){
 const {k}=item;
 const frase=frases.find(s=>contiene(s,k))||'';
 const grupo=grupoDe(k);
 let mejor=rootOf(p),max=0;
 for(const n of p.nodes.slice(1)){
  const t=normal(n.title);
  if(!t)continue;
  let puntos=grupo?.labels.has(t)?(grupo===grupos[0]?120:70):0;
  if(n===item.padre)puntos=72;
  if(grupo===grupos[0]&&grupos[1].labels.has(t))puntos=35;
  // Un proceso puede mencionar una forma sin pertenecer a su rama.
  // Los signos de ARN+ y ARN− tampoco convierten uno en padre del otro.
  if(t.length>=3&&(!item.padre||k!==t)&&contiene(k,t)){
   const categoria=item.padre&&categoriaConcepto(t);
   if(!categoria||categoria===item.eje)puntos+=85;
  }
  if(n.note&&contiene(normal(n.note),k))puntos+=75;
  // Las menciones explícitas en la misma oración sirven para ramas propias.
  if(originales.has(n)&&t.length>=3&&contiene(frase,t)&&frase.indexOf(t)<frase.indexOf(k)){
   const distancia=frase.indexOf(k)-frase.indexOf(t)-t.length;
   puntos+=50+Math.max(0,12-distancia);
  }
  if(puntos>max){mejor=n;max=puntos}
 }
 return mejor;
}

// El libro aporta las secciones, nunca palabras de la explicación de otra
// página. La lista de altas sigue contando solo los términos del estudiante.
function prepararSecciones(p,nuevas,paginas,perfil){
 const ejes=new Map(),pedidas=new Map(),faltan=new Map(),agregadas=[];
 function registrar(n){
  const c=eje(n)||(n.parent===rootOf(p).id&&n.ciclo?'ciclo':'');
  if(!c)return;
  const ramas=ejes.get(c)||[];
  ramas.push(n);ejes.set(c,ramas);
 }
 p.nodes.slice(1).forEach(registrar);
 for(const item of nuevas){
  const titulo=categoriaTitulo(item.titulo);
  const grupo=grupoDe(item.k);
  const sugerida=grupo===grupos[0]?'morfologia':grupo&&categoriaTitulo([...grupo.labels][0]);
  item.eje=titulo||categoriaConcepto(item.titulo)||sugerida;
  if(titulo){
   item.cabecera=true;
   if(!pedidas.has(titulo))pedidas.set(titulo,item.titulo);
  }
  if(item.eje&&!ejes.has(item.eje))faltan.set(item.eje,etiquetaCategoria(item.eje,'es',perfil.grupo));
 }
 const base=!perfil.base.some(c=>ejes.has(c));
 const entradas=[...faltan].map(([c,nombre])=>({titulo:pedidas.get(c)||nombre}));
 if(entradas.length||base&&nuevas.some(n=>!n.cabecera)){
  const plan=planEstructura(p,null,entradas,{paginas,base});
  if(plan?.error)return {error:plan.error};
  if(plan){
   const inicio=p.nodes.length;
   aplicarEstructura(p,plan.estructura);
   for(const n of p.nodes.slice(inicio)){
    registrar(n);
    if(pedidas.has(eje(n)))agregadas.push(n);
   }
  }
 }
 for(const item of nuevas){
  if(item.cabecera||!item.eje)continue;
  const ramas=ejes.get(item.eje)||[];
  const principales=ramas.filter(n=>n.parent===rootOf(p).id);
  const opciones=principales.length?principales:ramas;
  if(opciones.length>1)return {error:'Hay varias ramas para «'+item.titulo+'». Elegí el destino en el mapa.'};
  item.padre=opciones[0];
 }
 return {agregadas};
}

export function organizarClaves(p,texto,contexto='',destinoId=null,paginas){
 const entradas=texto.split(/[,;\r\n]+/).map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
 const error=mensaje=>({error:mensaje,added:[],duplicates:0});
 if(entradas.some(t=>t.length>120))return error('Usá hasta 120 caracteres por palabra o frase.');
 if(entradas.length>100)return error('Ingresá hasta 100 palabras por vez.');
 // Un destino indicado con el mouse se aplica a este lote. Solo se
 // evitan los duplicados del mismo tema y el nombre del propio padre.
 if(destinoId){
  const padre=find(p,destinoId);
  if(!padre)return error('Ese tema ya no está en esta página.');
  const usadas=new Set(p.nodes.filter(n=>n===padre||n.parent===destinoId).map(n=>clave(n.title)));
  const nuevas=entradas.filter(t=>{
   const id=clave(t);
   if(!id||usadas.has(id))return false;
   usadas.add(id);return true;
  });
  const continuar=padre.ciclo||esCiclo(padre)&&!p.nodes.some(n=>n.parent===padre.id);
  const r=agregarPalabras(p,padre,nuevas.join('\n'));
  if(r.error)return r;
  if(continuar&&r.added.length)agregarEtapas(p,padre,r.added.map(n=>({id:n.id})));
  if(r.added.length)for(let n=padre;n;n=find(p,n.parent))if(n.collapsed)n.collapsed=false;
  return {added:r.added,duplicates:entradas.length-r.added.length};
 }
 const frases=contexto.split(/[.!?;\n]+/).map(normal).reverse();
 const vistas=new Set(p.nodes.map(n=>clave(n.title)));
 const nuevas=[];
 for(const titulo of entradas){
  const id=clave(titulo);
  if(!id||vistas.has(id))continue;
  vistas.add(id);nuevas.push({titulo,k:normal(titulo)});
 }
 if(!nuevas.length)return {added:[],duplicates:entradas.length};
 const perfil=paginas&&perfilTema(p);
 const automatico=!!perfil?.grupo;
 // Probar el lote completo antes de expandir una rama o guardar cabeceras.
 const mapa=automatico?{...p,nodes:p.nodes.map(n=>({...n}))}:p;
 const originales=new Set(mapa.nodes);
 const secciones=automatico?prepararSecciones(mapa,nuevas,paginas,perfil):{agregadas:[]};
 if(secciones.error)return error(secciones.error);
 // Resolver los términos padre primero, incluso si aparecen al final del lote.
 const orden=k=>grupos[0].labels.has(k)?1:grupos.some(g=>g.labels.has(k))?0:2;
 nuevas.sort((a,b)=>orden(a.k)-orden(b.k));
 const added=secciones.agregadas;
 for(const item of nuevas){
  if(item.cabecera)continue;
  const {titulo,k}=item;
  let padre=destino(mapa,item,frases,originales);
  if(automatico&&padre===rootOf(mapa)&&!['por organizar','a organizar'].includes(k)){
   padre=mapa.nodes.find(n=>n.parent===padre.id&&/^(?:por|a) organizar$/.test(normal(n.title)))||
    agregarPalabras(mapa,padre,'Por organizar').added[0];
  }
  if(!automatico){
   let depth=0;
   for(let n=padre;n.parent;n=find(p,n.parent))depth++;
   if(depth>=150)padre=rootOf(p);
  }
  const r=agregarPalabras(mapa,padre,titulo);
  if(r.error)return error(r.error);
  if(!r.added.length)continue;
  for(let n=padre;n;n=find(mapa,n.parent))if(n.collapsed)n.collapsed=false;
  added.push(r.added[0]);
 }
 if(automatico&&added.length){
  p.nodes.forEach((n,i)=>{if(mapa.nodes[i].collapsed===false)n.collapsed=false});
  p.nodes.push(...mapa.nodes.slice(p.nodes.length));
 }
 return {added,duplicates:entradas.length-added.length};
}

// Las sugerencias solo se convierten en ramas con un clic. Limitar la lectura a
// esta página, sin consultar documentos conectados, otras fichas ni el portapapeles.
export function sugerirClaves(p,explicacion=p.explanation||'',destinoId=null){
 const elegido=destinoId&&find(p,destinoId);
 const usadas=new Set(p.nodes.filter(n=>!elegido||n===elegido||n.parent===elegido.id).map(n=>clave(n.title)));
 const nombres=new Set(p.nodes.map(n=>normal(n.title)));
 const hayHuevo=[...grupos[0].labels].some(t=>nombres.has(t));
 const sugerencias=[];
 function incluir(texto){
  const id=clave(texto);
  if(!id||usadas.has(id)||sugerencias.length>=10)return;
  usadas.add(id);sugerencias.push(texto);
 }
 for(const palabra of extraerClaves(explicacion))incluir(palabra);
 if(elegido?.note)for(const palabra of extraerClaves(elegido.note))incluir(palabra);
 let limite=24000;
 for(const n of p.nodes){
  if(!limite||sugerencias.length>=10)break;
  if(!n.note)continue;
  const fragmento=n.note.slice(0,limite);
  limite-=fragmento.length;
  for(const palabra of extraerClaves(fragmento))incluir(palabra);
 }
 if(sugerencias.length)return {origen:'De tu texto',palabras:sugerencias};
 if(p.libre===true)return {origen:'Sugerencias',palabras:[]};
 // Accesos para el ejemplo de Ascaris cuando no hay un texto escrito.
 const ascaris=p.personaje?.startsWith('ascaris-')||contiene(normal(rootOf(p).title),'ascaris');
 const ejemplo=!p.personaje&&['corticado','descorticado','decorticado'].some(t=>nombres.has(t));
 if(elegido&&!grupos[0].labels.has(normal(elegido.title))){
  if(ascaris&&grupos[1].labels.has(normal(elegido.title)))for(const t of ['huevo','larva','adulto'])incluir(t);
  return {origen:'Sugerencias',palabras:sugerencias};
 }
 if(hayHuevo&&(ascaris||ejemplo||grupos[0].labels.has(normal(rootOf(p).title)))){
  for(const t of ['corticado','descorticado','fértil','infértil','embrionado'])incluir(t);
  return {origen:'Para huevo',palabras:sugerencias};
 }
 if(!hayHuevo&&ascaris)incluir('huevo');
 return {origen:'Sugerencias',palabras:sugerencias};
}

// Si la explicación menciona el huevo y se elige primero una de sus variantes,
// incluir el término de origen en el mismo lote. Deshacer revierte ambos.
export function entradaSugerida(p,termino,opciones){
 if(grupoDe(normal(termino))!==grupos[0])return termino;
 if(p.nodes.some(n=>grupos[0].labels.has(normal(n.title))))return termino;
 const origen=opciones.find(t=>grupos[0].labels.has(normal(t)));
 return origen?origen+'\n'+termino:termino;
}

import {find,rootOf} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js';
import {agregarEtapas} from './mapa-ciclo-modelo.js';
import {agregarPalabras} from './mapa-palabras.js';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Al comparar rótulos, conservar signos que distinguen conceptos (ARN+, ARN−).
const clave=s=>normal(s.replace(/\+/g,' positivo ').replace(/[−-](?=\s|$)/g,' negativo '));
const contiene=(s,t)=>t&&(' '+s+' ').includes(' '+t+' ');
// Vocabulario para reconocer los rótulos del mapa. Solo se insertan palabras escritas.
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

function destino(p,k,frases,originales){
 const frase=frases.find(s=>contiene(s,k))||'';
 const grupo=grupoDe(k);
 let mejor=rootOf(p),max=0;
 for(const n of p.nodes.slice(1)){
  const t=normal(n.title);
  if(!t)continue;
  let puntos=0;
  if(grupo?.labels.has(t))puntos=grupo===grupos[0]?120:70;
  if(grupo===grupos[0]&&grupos[1].labels.has(t))puntos=35;
  if(t.length>=3&&contiene(k,t))puntos+=85;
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

export function organizarClaves(p,texto,contexto='',destinoId=null){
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
 const originales=new Set(p.nodes);
 const vistas=new Set(p.nodes.map(n=>clave(n.title)));
 const nuevas=[];
 for(const titulo of entradas){
  const id=clave(titulo);
  if(!id||vistas.has(id))continue;
  vistas.add(id);nuevas.push({titulo,k:normal(titulo)});
 }
 // Resolver los términos padre primero, incluso si aparecen al final del lote.
 const orden=k=>grupos[0].labels.has(k)?1:grupos.some(g=>g.labels.has(k))?0:2;
 nuevas.sort((a,b)=>orden(a.k)-orden(b.k));
 const added=[];
 for(const {titulo,k} of nuevas){
  let padre=destino(p,k,frases,originales);
  let depth=0;
  for(let n=padre;n.parent;n=find(p,n.parent))depth++;
  if(depth>=150)padre=rootOf(p);
  const [child]=agregarPalabras(p,padre,titulo).added;
  if(!child)continue;
  for(let n=padre;n;n=find(p,n.parent))if(n.collapsed)n.collapsed=false;
  added.push(child);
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

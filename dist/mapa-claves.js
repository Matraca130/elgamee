import {find,rootOf} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js';
import {agregarEtapas} from './mapa-ciclo-modelo.js';
import {agregarPalabras} from './mapa-palabras.js';
import {esCabeceraFamilia,familiaMapa,ramaFamilia,ramasMencionadas,tituloRama} from './mapa-familias.js?v=orden-4';
import {aplicarEstructura,eje,planEstructura} from './mapa-estructura.js?v=orden-4';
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
  const plan=planEstructura(p,null,entradas,{paginas,base,individual:true});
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

// VIH también funciona como tema individual cuando no se distinguen tipos.
function familiaDeClaves(p,texto){
 const familia=familiaMapa(p);
 if(familia==='vih'&&!ramasMencionadas(familia,texto).length&&
    !p.nodes.slice(1).some(n=>esCabeceraFamilia(familia,n.title)))return '';
 return familia;
}

// En un dictado comparativo cada palabra hereda su propia oración. Si
// dos agentes comparten el término, hace falta indicar la rama o la ruta.
function contextoFamilia(familia,contexto){
 // Conservar abreviaturas de especie sin unir «Hepatitis B. Hepatitis C».
 const texto=contexto.replace(/\b(\p{L})\.\s+(\p{L}+)/gu,(s,a,b)=>ramasMencionadas(familia,'de '+s).length?a+' '+b:s);
 const frases=texto.split(/[.!?;\n]+/).filter(Boolean).map(s=>({
  texto:clave(s),rama:ramaFamilia(familia,s),varias:ramasMencionadas(familia,s).length>1
 }));
 const general=ramaFamilia(familia,contexto);
 const ambiguo=!general&&ramasMencionadas(familia,contexto).length>1;
 return titulo=>{
  const k=clave(titulo),ids=new Set();
  for(const f of frases){
   if(!contiene(f.texto,k))continue;
   if(f.varias)return null;
   if(f.rama)ids.add(f.rama);
  }
  return ids.size>1?null:ids.size?[...ids][0]:ambiguo?null:general;
 };
}

function clavesFamilia(p,familia,entradas,contexto){
 const ubicar=contextoFamilia(familia,contexto),rutas=[];
 let rama='';
 for(const texto of entradas){
  const titulo=texto.replace(/\s*›\s*/gu,' > ');
  const cabecera=rama&&/^(?:descripcion general|descricao geral|caracteristicas generales|caracteristicas gerais)$/.test(normal(titulo))
   ?'':esCabeceraFamilia(familia,titulo);
  if(cabecera)rama=cabecera;
  let id='';
  if(!cabecera&&!/ > /.test(titulo)&&!ramasMencionadas(familia,titulo).length){
   id=rama||ubicar(titulo);
   if(id===null)return {error:'Elegí la rama de «'+titulo+'» o escribí su ruta completa.',added:[],duplicates:0};
  }
  rutas.push({titulo:id?tituloRama(familia,id)+' > '+titulo:titulo});
 }
 // Si ya se resolvieron varias ramas, no propagar el eje de una oración a las demás.
 const pregunta=ramasMencionadas(familia,contexto).length>1?'':contexto;
 const plan=planEstructura(p,null,rutas,{auto:true,lista:true,pregunta});
 if(plan.repetidas)return {added:[],duplicates:entradas.length};
 if(plan.error)return {error:plan.error,added:[],duplicates:0};
 // Los encabezados implícitos no cuentan como palabras del estudiante.
 const inicio=p.nodes.length;
 aplicarEstructura(p,plan.estructura);
 const added=plan.estructura.solicitados.map(id=>p.nodes[inicio+Number(id.slice(1))]);
 return {added,duplicates:Math.max(0,entradas.length-added.length)};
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
 const familia=familiaDeClaves(p,texto+' '+contexto);
 if(entradas.length&&familia)return clavesFamilia(p,familia,entradas,contexto);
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
 const familia=!elegido&&familiaDeClaves(p,explicacion);
 const ubicar=familia&&contextoFamilia(familia,explicacion);
 const actual=familia&&(ramaFamilia(familia,explicacion)||familia);
 const porNodo=new Map(),usadas=new Set();
 for(const n of p.nodes){
  if(elegido&&n!==elegido&&n.parent!==elegido.id)continue;
  const rama=familia&&(porNodo.get(n.parent)||n.parent&&esCabeceraFamilia(familia,n.title));
  if(rama)porNodo.set(n.id,rama);
  usadas.add((rama||familia||'')+'|'+clave(n.title));
 }
 const nombres=new Set(p.nodes.map(n=>normal(n.title)));
 const hayHuevo=[...grupos[0].labels].some(t=>nombres.has(t));
 const sugerencias=[];
 function incluir(texto){
  const rama=ubicar&&ubicar(texto);
  if(rama===null)return;
  const id=(rama||familia||'')+'|'+clave(texto);
  if(usadas.has(id)||sugerencias.length>=10)return;
  usadas.add(id);sugerencias.push(texto);
 }
 for(const palabra of extraerClaves(explicacion))incluir(palabra);
 if(elegido?.note)for(const palabra of extraerClaves(elegido.note))incluir(palabra);
 let limite=24000;
 for(const n of p.nodes){
  if(!limite||sugerencias.length>=10)break;
  if(!n.note)continue;
  // El botón envía el dictado activo, no el contexto privado de otra nota.
  if(familia&&(porNodo.get(n.id)||familia)!==actual)continue;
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

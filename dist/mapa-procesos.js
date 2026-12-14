// El modelo describe conceptos. Sólo la página local resuelve sus nombres,
// propone relaciones aditivas y comprueba las flechas que ya existen.
import {apartadosRespuesta} from './mapa-respuesta-esquema.js?v=orbita-1';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {familiaMapa,esCabeceraFamilia} from './mapa-familias.js?v=orden-4';
import {eje} from './mapa-estructura-destino.js';
import {impedimentoFlecha,conectarFlecha} from './mapa-modelo.js?v=orbita-1';
import {guardarSecuencia} from './mapa-secuencias-libres.js?v=orbita-1';
import {alternarEsencial} from './mapa-tamano.js?v=essencial-1';

const clave=s=>s.normalize('NFD').replace(/[\u0300-\u0302\u0308]/gu,'').toLowerCase().replace(/\s+/gu,' ').trim();
const proceso=/\b(?:secuencia|sequencia|pasos|passos|etapas|fases|ciclos?|proceso|processo|cronologia|recorrido|replicacion|replicacao|en orden|em ordem)\b/u;
const flecha=/\s*(?:→|⇒|⟶|->)\s*/u;
const viñeta=/^(?:[-*•–]|\d{1,3}[.)])\s+/u;
export const sinOrden=s=>/\b(?:(?:sin|sem|evita|no uses|nao use|no quiero|nao quero) (?:usar |una |uma |las |as )?(?:flechas?|setas?|secuencias?|sequencias?|numeracion|numeracao)|(?:solo|apenas) (?:ramas|ramos|nodos|nos))\b/u.test(clave(s));
const ciclo=s=>/\b(?:sub)?ciclos?\b/u.test(clave(s));
const nombreRuta=/^(?:rutas?|rotas?|v[ií]as?|camino|trayecto|recorrido|caminho|percurso|ciclo (?:in)?directo|ciclo (?:in)?direto|autoinfecci[oó]n|autoinfec[cç][aã]o)\b/iu;
export const sinCierre=s=>/\b(?:abierto|aberto|sin (?:cerrar|retorno|vuelta)|sem (?:fechar|retorno|volta))\b/u.test(clave(s));
const fuera=/^(?:[Ee]tapas? |[Pp]asos? |[Ff]ases? )?(?:no disponibles?|no documentad[oa]s?|no constan?|no (?:se )?(?:mencionan?|describen?)|no (?:hay|aparece)|sin (?:datos|informaci[oó]n|evidencia|respaldo|detalle)|n[aã]o (?:consta|dispon[ií]v|informad)|sem (?:informa[cç]|dados))/iu;
// Las citas quedan visibles en la respuesta y en la nota, sin agrandar
// el nombre de la vía ni cambiar la identidad de una etapa compartida.
const citaPagina=/\s*[(\[][^()[\]\r\n]{0,130}\b(?:p|pp|p[aá]gs?|p[aá]ginas?)\.?\s*\d+(?:\s*[-–,]\s*\d+)*[)\]]/giu;
// El nombre de la ruta es una etiqueta de la secuencia, no un nivel de
// la jerarquía. Así dos vías bajo la misma cabecera comparten los nodos.
function leerCadena(cadena,pregunta){
 const ruta=cadena.split(/\s*›\s*|\s+>\s+/u);
 const final=ruta.pop(),partes=final.match(/^([^:→]{1,80}):\s+(.+)$/u);
 let nombre='',tramo=final;
 if(partes){
  const titulo=partes[1].trim();
  tramo=partes[2].trim();
  if(nombreRuta.test(titulo)&&(ciclo(pregunta)||ciclo(titulo)||ruta.some(ciclo))){
   nombre=titulo;
   if(!ruta.length)ruta.push('Ciclo');
  }else ruta.push(titulo);
 }
 if(!nombre&&ruta.length>1&&ruta.slice(0,-1).some(ciclo)&&nombreRuta.test(ruta.at(-1)))nombre=ruta.pop();
 const vuelta=/\s*(?:↺|⟳|↻)\s*$/u;
 if(vuelta.test(tramo)&&!nombre)nombre=ruta.at(-1)||'Ciclo';
 return {ruta,nombre,vuelta:vuelta.test(tramo),pasos:tramo.replace(vuelta,'').split(flecha)};
}
const marca=/^(?:secuencia|sequ[eê]ncia|pasos|passos|etapas|orden|ordem)\s*[:·]\s*/iu;
const valida=s=>s.length<=80&&/[\p{L}\d]/u.test(s)&&
 !/[{}<>¿?\[\]\p{C}→⇒⟶↗]|^[$#]\d|^(?:fuentes?|citas?|pdf|nodos|repaso|pista|ejemplo|borr[aá]|elimin[aá]|mov[eé]|ignor[aá]|cre[aá]|agreg[aá])\b/iu.test(s);

// Algunas respuestas traen viñetas en lugar de flechas. Sólo aceptar
// una lista que el texto presenta como pasos o etapas, nunca atributos.
function etapasDeLista(texto){
 let indice=0,sangria=-1;
 return texto.split(/\r?\n/u).map(linea=>{
  if(!linea.trim())return linea;
  if(/^\s*(?:#+\s*)?(?:etapas|fases|pasos|passos)(?:\s+[^:]{1,65})?:\s*$/iu.test(linea.replace(/\*\*/gu,''))){
   indice=0;sangria=linea.search(/\S/u);
   return linea;
  }
  const item=linea.match(/^(\s*)[-*•–]\s+(.+)$/u);
  if(!item||item[1].length<sangria)sangria=-1;
  if(sangria<0)return linea;
  if(!indice)sangria=item[1].length;
  return item[1].length===sangria?item[1]+(++indice)+'. '+item[2]:linea;
 }).join('\n');
}

// Una lista numerada sólo indica orden si describe un proceso. Las líneas
// con sangría se conservan como ramas laterales, fuera de la numeración.
export function leerProceso(texto,pregunta='',sugeridas=[]){
 if(typeof texto!=='string'||!texto||texto.length>16000)return;
 const pedido=ciclo(pregunta);
 if(pedido&&!flecha.test(texto))texto=etapasDeLista(texto);
 if(!/(?:→|⇒|⟶|->|^\s*\d{1,3}[.)]\s)/mu.test(texto))return;
 const filas=[],marcas=new Map(),grupos=[],extras=[],orden=!sinOrden(pregunta);
 let serie;
 const anotar=(linea,grupo,estrella=false)=>{
  const i=filas.length;
  filas.push(linea);
  if(grupo){grupo.push(i);marcas.set(i,{estrella})}
 };
 for(const raw of texto.split(/\r?\n/u)){
  if(!raw.trim())continue;
  const sangria=raw.match(/^\s*/u)[0];
  const limpia=raw.trim().replace(/\*\*|__|\x60/gu,'').replace(/[.!]+$/u,'');
  let linea=limpia.replace(viñeta,'').trim();
  const numero=limpia.match(/^(\d{1,3})[.)]\s/u);
  if(numero){
   if(+numero[1]===1){serie=[];serie.sangria=sangria;grupos.push({serie,numerada:true})}
   if(serie&&+numero[1]===serie.length+1&&serie.sangria===sangria){
    const detalle=pedido&&linea.match(/^([^:]{1,65}):\s+(.+)$/u);
    anotar(detalle?sangria+numero[1]+'. '+detalle[1]+' — '+detalle[2]:raw,serie);continue;
   }
  }
  if(serie&&sangria.length<=serie.sangria.length)serie=null;
  if(linea.includes(' ↗ ')){
   const partes=linea.split(' ↗ ').map(t=>t.trim().replace(/\s+>\s+/gu,' › '));
   if(partes.length===2&&partes.every(t=>t.split(' › ').every(valida)))extras.push({op:'conectar',rutas:partes});
   continue;
  }
  if(!flecha.test(linea)){
   if(!fuera.test(linea.split(/\s*›\s*|\s+>\s+/u).at(-1)))anotar(raw);
   continue;
  }
  const explicita=marca.test(linea);
  linea=linea.replace(marca,'').replace(/^(?:conexi[oó]n|relaci[oó]n)\s*:\s*/iu,'');
  // «Ciclo: A → B» y «Tema > Ciclo > A → B» comparten el mismo padre.
  const [fuente,...nota]=linea.split(/\s+—\s+/u);
  const cadena=fuente.replace(citaPagina,cita=>{nota.push(cita.trim());return ''});
  const {ruta,nombre,vuelta,pasos}=leerCadena(cadena,pregunta);
  if(nombre&&!valida(nombre)||!ruta.every(valida)||!pasos.every(t=>valida(t.replace(/^★\s*/u,''))&&!fuera.test(t)))continue;
  if(pasos.length===2&&!nombre&&!explicita&&!proceso.test(clave(pregunta+' '+ruta.join(' ')))&&!viñeta.test(limpia))continue;
  const tramo=[];
  grupos.push({serie:tramo,nombre,vuelta});
  for(const [j,paso] of pasos.entries()){
   const estrella=paso.startsWith('★'),nombre=paso.replace(/^★\s*/u,'');
   const destinos=!ruta.length?sugeridas.filter(t=>clave(t.split('›').at(-1))===clave(nombre)):[];
   const titulo=destinos.length===1?destinos[0]:[...ruta,nombre].join(' › ');
   anotar(sangria+'- '+titulo+(nota.length&&j===pasos.length-1?' — '+nota.join(' — '):''),tramo,estrella);
  }
 }
 if(!grupos.length)return;
 // Conservar los límites del texto recibido al expandir la notación
 // abreviada. El prefijo de una ruta puede repetirse en muchos pasos.
 const entradas=apartadosRespuesta(filas.join('\n'),marcas);
 const acciones=[];
 for(const {serie,numerada,nombre,vuelta} of grupos){
  const rutas=serie.map(i=>marcas.get(i).ruta);
  if(rutas.length<2||rutas.some(t=>!t||fuera.test(t.split(' › ').at(-1))))continue;
  const padres=rutas.map(r=>r.split(' › ').slice(0,-1).join(' › '));
  if(numerada&&(new Set(padres).size!==1||!proceso.test(clave(padres[0]))&&!proceso.test(clave(pregunta))))continue;
  if(!orden)continue;
  const padre=padres[0].split(' › ').at(-1);
  const principal=nombre||ciclo(padre)||pedido&&(!acciones.length||!padre);
  const deCiclo=principal||rutas.length>30&&padres[0].split(' › ').some(ciclo);
  const retorna=rutas.length>2&&clave(rutas[0])===clave(rutas.at(-1));
  if(deCiclo&&retorna)rutas.pop();
  if(new Set(rutas.map(clave)).size!==rutas.length)continue;
  if(rutas.length>(deCiclo?120:30)){
   if(deCiclo)return {error:'La ruta supera las 120 etapas. Separá los detalles en subciclos para conservar todos los pasos.'};
   continue;
  }
  const datos=deCiclo?{nombre:nombre||padre||'Ciclo',cerrado:!!(vuelta||retorna)&&!sinCierre(pregunta)}:{};
  acciones.push({op:'sequencia',rutas,...datos});
  for(const i of serie)if(marcas.get(i).estrella)acciones.push({op:'essencial',rutas:[marcas.get(i).ruta]});
 }
 if(!acciones.some(a=>a.op==='sequencia')&&orden)return;
 if(orden)acciones.push(...extras);
 // Una línea posterior puede detallar un paso sin crear otra copia.
 const porRuta=new Map();
 for(const e of entradas){
  const k=clave(e.titulo);
  if(!porRuta.has(k)||e.nota)porRuta.set(k,e);
 }
 if(acciones.some(a=>a.nombre)&&acciones.length+porRuta.size>160)
  return {error:'Hay más de 160 cambios en este ciclo. Pedí primero el recorrido principal y después las rutas secundarias.'};
 return {entradas:[...porRuta.values()],acciones};
}

export function comandoSecuencia(texto){
 if(typeof texto!=='string')return;
 const m=texto.trim().match(/^(?:por favor,? )?(?:cre[aá]r?|cri[ae]r?|arm[aá]r?|mont[aeá]r?|hac[eé]|haz|fa[cç]a|us[aáe]) (?:(?:una|uma|la|a) )?(?:secuencia|sequ[eê]ncia)\s*:?\s+(.+)$/isu);
 if(!m||!flecha.test(m[1])||/[?¿;]|\b(?:y|e) (?:marc|conect|agrup|agreg|borr|cri|cre|us)[\p{L}]*\b/iu.test(m[1]))return;
 const datos=leerProceso('Secuencia: '+m[1],texto);
 return datos?.acciones?.length?datos:{error:'Indicá de 2 a 30 pasos distintos, por ejemplo «Inicio → Desarrollo → Cierre».'};
}

// Al prolongar un recorrido abierto se conserva su ID. Un solapamiento
// parcial o en sentido contrario no autoriza a desarmar otra secuencia.
export function revisarSecuencia(p,ids,{nombre,cerrado}={}){
 const previas=p.secuencias||[];
 const contiene=r=>{
  const i=r.ids.indexOf(ids[0]);
  return i>=0&&ids.every((id,j)=>id===r.ids[i+j]);
 };
 const misma=previas.find(r=>r.ids.length===ids.length&&contiene(r));
 if(!nombre&&previas.some(contiene)||misma&&(misma.cerrado||misma.nombre&&!cerrado))
  return {repetida:true};
 const prefijos=previas.filter(r=>!r.cerrado&&(!r.nombre||r.nombre===nombre)&&
  r.ids.length<ids.length&&r.ids.every((id,i)=>id===ids[i]));
 const previa=misma||(prefijos.length===1?prefijos[0]:null);
 // Un curso puede compartir tramos orientados con otra vía del mismo
 // ciclo. Nunca borrar una flecha manual ni invertir una ya dibujada.
 const compartido=(de,a)=>nombre&&previas.some(r=>r.ids.some((id,j)=>id===de&&
  (r.ids[j+1]===a||r.cerrado&&j===r.ids.length-1&&r.ids[0]===a)));
 const hasta=ids.length+Number(!!cerrado);
 for(let i=previa?.ids.length||1;i<hasta;i++){
  const de=ids[i-1],a=ids[i%ids.length],motivo=impedimentoFlecha(p,de,a);
  if(motivo==='sequence'&&(compartido(de,a)||misma&&ids.length===2&&i===ids.length))continue;
  if(motivo)return {error:'Esta secuencia duplicaría una conexión entre los nodos.'};
 }
 return {previa};
}

export function relacionesDeProceso(p,actual,nodos,propuestas,items){
 if(!propuestas?.length)return [];
 const resultado=[],porNombre=new Map(),virtual={nodes:[...nodos.values()],links:[...p.links],secuencias:[...p.secuencias||[]]};
 const estrellas=new Set(),familia=familiaMapa(p);
 const coincide=(a,s)=>clave(a.title)===clave(s)||categoriaTitulo(s)&&eje(a)===categoriaTitulo(s)||
  familia&&esCabeceraFamilia(familia,s)&&esCabeceraFamilia(familia,a.title)===esCabeceraFamilia(familia,s);
 for(const n of virtual.nodes){
  const k=clave(n.title);
  if(!porNombre.has(k))porNombre.set(k,[]);
  porNombre.get(k).push(n);
 }
 function buscar(ruta){
  const partes=ruta.split(' › '),hoja=partes.pop();
  const opciones=(porNombre.get(clave(hoja))||[]).filter(n=>{
   let i=partes.length-1,dentro=false;
   for(let a=n;a;a=nodos.get(a.parent)){
    if(a===actual)dentro=true;
    if(a!==n&&i>=0&&coincide(a,partes[i]))i--;
   }
   return dentro&&i<0;
  });
  if(opciones.length>1)throw Error('Hay varios nodos «'+hoja+'». Elegí una rama o indicá la ruta completa.');
  return opciones[0];
 }
 for(const {op,rutas,nombre,cerrado} of propuestas){
  const datos=nombre?{nombre,cerrado}:{};
  const puntos=rutas.map(buscar);
  if(puntos.some(n=>!n)){
   if(op==='sequencia')throw Error('No pude ubicar cada paso en su rama. Indicá el recorrido completo.');
   continue;
  }
  const ids=puntos.map(n=>n.id);
  if(new Set(ids).size!==ids.length)throw Error('Cada paso de la secuencia debe ser distinto.');
  if(op==='sequencia'){
   const {previa,repetida,error}=revisarSecuencia(virtual,ids,datos);
   if(repetida)continue;
   if(error)throw Error(error);
   guardarSecuencia(virtual,previa?.id,ids,datos);
   const nombres=puntos.map((n,i)=>porNombre.get(clave(n.title)).length>1?rutas[i]:n.title);
   items.push((nombre?'Secuencia · '+nombre+' · ':previa?'Ampliar secuencia · ':'Secuencia · ')+nombres.join(' → ')+(cerrado?' ↺':''));
  }else if(op==='conectar'){
   if(conectarFlecha(virtual,...ids)!=='created')continue;
   items.push('Conectar · '+rutas.join(' → '));
  }else if(op==='essencial'){
   if(puntos[0].pulse||estrellas.has(ids[0]))continue;
   estrellas.add(ids[0]);items.push('Marcar como esencial · '+rutas[0]);
  }else continue;
  resultado.push(Object.freeze({op,ids:Object.freeze(ids),...datos}));
 }
 return Object.freeze(resultado);
}

export function aplicarRelaciones(p,porId,relaciones){
 for(const {op,ids,nombre,cerrado} of relaciones){
  const reales=ids.map(id=>porId.get(id).id);
  if(op==='sequencia'){
   const {previa,error,repetida}=revisarSecuencia(p,reales,{nombre,cerrado});
   if(error||repetida)throw Error(error||'El recorrido ya existe.');
   guardarSecuencia(p,previa?.id,reales,{nombre,cerrado});
  }else if(op==='essencial')alternarEsencial([porId.get(ids[0])]);
  else if(op==='conectar'&&conectarFlecha(p,...reales)!=='created')throw Error('Revisá las conexiones del mapa.');
 }
}

// El modelo describe conceptos. Sólo la página local resuelve sus nombres,
// propone relaciones aditivas y comprueba las flechas que ya existen.
import {apartadosRespuesta} from './mapa-respuesta-esquema.js?v=procesos-1';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {familiaMapa,esCabeceraFamilia} from './mapa-familias.js?v=orden-4';
import {eje} from './mapa-estructura-destino.js';
import {impedimentoFlecha,conectarFlecha} from './mapa-modelo.js?v=dictado-1';
import {guardarSecuencia} from './mapa-secuencias-libres.js?v=entrada-1';
import {alternarEsencial} from './mapa-tamano.js?v=essencial-1';

const clave=s=>s.normalize('NFD').replace(/[\u0300-\u0302\u0308]/gu,'').toLowerCase().replace(/\s+/gu,' ').trim();
const proceso=/\b(?:secuencia|sequencia|pasos|passos|etapas|fases|ciclo|proceso|processo|cronologia|recorrido|replicacion|replicacao|en orden|em ordem)\b/u;
const flecha=/\s*(?:→|⇒|⟶|->)\s*/u;
const viñeta=/^(?:[-*•–]|\d{1,2}[.)])\s+/u;
export const sinOrden=s=>/\b(?:(?:sin|sem|evita|no uses|nao use|no quiero|nao quero) (?:usar |una |uma |las |as )?(?:flechas?|setas?|secuencias?|sequencias?|numeracion|numeracao)|(?:solo|apenas) (?:ramas|ramos|nodos|nos))\b/u.test(clave(s));
const marca=/^(?:secuencia|sequ[eê]ncia|pasos|passos|etapas|orden|ordem)\s*[:·]\s*/iu;
const valida=s=>s.length<=80&&/[\p{L}\d]/u.test(s)&&
 !/[{}<>¿?\[\]\p{C}→⇒⟶↗]|^[$#]\d|^(?:fuentes?|citas?|pdf|nodos|repaso|pista|ejemplo|borr[aá]|elimin[aá]|mov[eé]|ignor[aá]|cre[aá]|agreg[aá])\b/iu.test(s);

// Una lista numerada sólo indica orden si describe un proceso. Las líneas
// con sangría se conservan como ramas laterales, fuera de la numeración.
export function leerProceso(texto,pregunta='',sugeridas=[]){
 if(!texto||texto.length>16000||!/(?:→|⇒|⟶|->|^\s*\d{1,2}[.)]\s)/mu.test(texto))return;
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
  const numero=limpia.match(/^(\d{1,2})[.)]\s/u);
  if(numero){
   if(+numero[1]===1){serie=[];serie.sangria=sangria;grupos.push({serie,numerada:true})}
   if(serie&&+numero[1]===serie.length+1&&serie.sangria===sangria){
    anotar(raw,serie);continue;
   }
  }
  if(serie&&sangria.length<=serie.sangria.length)serie=null;
  if(linea.includes(' ↗ ')){
   const partes=linea.split(' ↗ ').map(t=>t.trim().replace(/\s+>\s+/gu,' › '));
   if(partes.length===2&&partes.every(t=>t.split(' › ').every(valida)))extras.push({op:'conectar',rutas:partes});
   continue;
  }
  if(!flecha.test(linea)){anotar(raw);continue}
  const explicita=marca.test(linea);
  linea=linea.replace(marca,'').replace(/^(?:conexi[oó]n|relaci[oó]n)\s*:\s*/iu,'');
  // «Ciclo: A → B» y «Tema > Ciclo > A → B» comparten el mismo padre.
  const [cadena,...nota]=linea.split(/\s+—\s+/u);
  const ruta=cadena.replace(/^([^:→]{1,60}):\s+/u,'$1 › ').split(/\s*›\s*|\s+>\s+/u);
  const pasos=ruta.pop().split(flecha);
  if(pasos.length<2||pasos.length>30||!ruta.every(valida)||!pasos.every(t=>valida(t.replace(/^★\s*/u,''))))continue;
  if(pasos.length===2&&!explicita&&!proceso.test(clave(pregunta+' '+ruta.join(' ')))&&!viñeta.test(limpia))continue;
  const tramo=[];
  grupos.push({serie:tramo});
  for(const [j,paso] of pasos.entries()){
   const estrella=paso.startsWith('★'),nombre=paso.replace(/^★\s*/u,'');
   const destinos=!ruta.length?sugeridas.filter(t=>clave(t.split('›').at(-1))===clave(nombre)):[];
   const titulo=destinos.length===1?destinos[0]:[...ruta,nombre].join(' › ');
   anotar(sangria+'- '+titulo+(nota.length&&j===pasos.length-1?' — '+nota.join(' — '):''),tramo,estrella);
  }
 }
 if(!grupos.length)return;
 const entradas=apartadosRespuesta(filas.join('\n'),marcas);
 const acciones=[];
 for(const {serie,numerada} of grupos){
  const rutas=serie.map(i=>marcas.get(i).ruta);
  if(rutas.length<2||rutas.length>30||rutas.some(t=>!t)||new Set(rutas.map(clave)).size!==rutas.length)continue;
  if(numerada){
   const padres=rutas.map(r=>r.split(' › ').slice(0,-1).join(' › '));
   if(new Set(padres).size!==1||!proceso.test(clave(padres[0]||pregunta)))continue;
  }
  if(!orden)continue;
  acciones.push({op:'sequencia',rutas});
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
 return {entradas:[...porRuta.values()],acciones};
}

export function comandoSecuencia(texto){
 if(typeof texto!=='string')return;
 const m=texto.trim().match(/^(?:por favor,? )?(?:cre[aá]r?|cri[ae]r?|arm[aá]r?|mont[aeá]r?|hac[eé]|haz|fa[cç]a|us[aáe]) (?:(?:una|uma|la|a) )?(?:secuencia|sequ[eê]ncia)\s*:?\s+(.+)$/isu);
 if(!m||!flecha.test(m[1])||/[?¿;]|\b(?:y|e) (?:marc|conect|agrup|agreg|borr|cri|cre|us)[\p{L}]*\b/iu.test(m[1]))return;
 const datos=leerProceso('Secuencia: '+m[1],texto);
 return datos?.acciones.length?datos:{error:'Indicá de 2 a 30 pasos distintos, por ejemplo «Inicio → Desarrollo → Cierre».'};
}

// Al prolongar un recorrido abierto se conserva su ID. Un solapamiento
// parcial o en sentido contrario no autoriza a desarmar otra secuencia.
export function revisarSecuencia(p,ids){
 const previas=p.secuencias||[];
 const contiene=previas.some(r=>{
  const i=r.ids.indexOf(ids[0]);
  return i>=0&&ids.every((id,j)=>id===r.ids[i+j]);
 });
 if(contiene)return {repetida:true};
 const prefijos=previas.filter(r=>r.ids.length<ids.length&&r.ids.every((id,i)=>id===ids[i]));
 const previa=prefijos.length===1?prefijos[0]:null;
 for(let i=previa?.ids.length||1;i<ids.length;i++){
  if(impedimentoFlecha(p,ids[i-1],ids[i]))return {error:'Esta secuencia duplicaría una conexión entre los nodos.'};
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
 for(const {op,rutas} of propuestas){
  const puntos=rutas.map(buscar);
  if(puntos.some(n=>!n)){
   if(op==='sequencia')throw Error('No pude ubicar cada paso en su rama. Indicá el recorrido completo.');
   continue;
  }
  const ids=puntos.map(n=>n.id);
  if(new Set(ids).size!==ids.length)throw Error('Cada paso de la secuencia debe ser distinto.');
  if(op==='sequencia'){
   const {previa,repetida,error}=revisarSecuencia(virtual,ids);
   if(repetida)continue;
   if(error)throw Error(error);
   guardarSecuencia(virtual,previa?.id,ids);
   const nombres=puntos.map((n,i)=>porNombre.get(clave(n.title)).length>1?rutas[i]:n.title);
   items.push((previa?'Ampliar secuencia · ':'Secuencia · ')+nombres.join(' → '));
  }else if(op==='conectar'){
   if(conectarFlecha(virtual,...ids)!=='created')continue;
   items.push('Conectar · '+rutas.join(' → '));
  }else if(op==='essencial'){
   if(puntos[0].pulse||estrellas.has(ids[0]))continue;
   estrellas.add(ids[0]);items.push('Marcar como esencial · '+rutas[0]);
  }else continue;
  resultado.push(Object.freeze({op,ids:Object.freeze(ids)}));
 }
 return Object.freeze(resultado);
}

export function aplicarRelaciones(p,porId,relaciones){
 for(const {op,ids} of relaciones){
  const reales=ids.map(id=>porId.get(id).id);
  if(op==='sequencia'){
   const {previa,error,repetida}=revisarSecuencia(p,reales);
   if(error||repetida)throw Error(error||'El recorrido ya existe.');
   guardarSecuencia(p,previa?.id,reales);
  }else if(op==='essencial')alternarEsencial([porId.get(ids[0])]);
  else if(op==='conectar'&&conectarFlecha(p,...reales)!=='created')throw Error('Revisá las conexiones del mapa.');
 }
}

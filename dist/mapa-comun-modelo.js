import {entradas} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {identificar} from './mapa-fontes-curso.js';
import {diagnostico} from './mapa-comun-diagnostico.js';
import {vacunacion} from './mapa-comun-vacunacion.js';
import {ciclo} from './mapa-comun-ciclo.js';
import {genomas} from './mapa-comun-genomas.js';

export const ejes=[diagnostico,vacunacion,ciclo,genomas];
export const filtros=['Todos','Virus','Parásitos','Vectores'];
const tipo=t=>['Virus','Vectores'].includes(t.grupo)?t.grupo:'Parásitos';
const normal=s=>s.toLowerCase().replace(/\barn\s*\(?\s*([+−-])\)?/g,(_,signo)=>'arn '+(signo==='+'?'positivo':'negativo')+' ').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9+]+/g,' ').trim();
export const camino=n=>n?[...camino(n.padre),n]:[];

// Cada aparición conserva su propia explicación. Los contadores y el buscador
// se basan en la identidad de la ficha, aun si aparece en varias ramas.
export function construirMapa(filtro='Todos'){
 const indice=new Map(),temas=new Map();
 function agregar(dato,padre,id,eje,nivel){
  const n={...dato,id,eje,nivel,padre,hijos:[],temas:new Set()};
  if(n.tema){
   const entrada=entradas.get(n.tema);
   if(!entrada)throw new Error('Tema fuera de la cursada '+n.tema);
   if(filtro!=='Todos'&&tipo(entrada)!==filtro)return;
   n.entrada=entrada;n.label=entrada.titulo;
   n.temas.add(n.tema);
   if(!temas.has(n.tema))temas.set(n.tema,[]);
   temas.get(n.tema).push(n);
  }else{
   const grupos=dato.children||[],fichas=dato.members||[];
   const hijos=[...grupos,...fichas.map(([tema,note])=>({tema,note}))];
   n.hijos=hijos.map((h,i)=>agregar(h,n,id+'-'+i,nivel===0?i:eje,nivel+1)).filter(Boolean);
   if(!n.hijos.length&&nivel)return;
   for(const h of n.hijos)for(const t of h.temas)n.temas.add(t);
  }
  indice.set(id,n);
  return n;
 }
 const centro=agregar({label:'Microbiología',children:ejes},null,'m',-1,0);
 const buscables=[];
 for(const [,n] of indice){
  if(!n.nivel||n.tema&&temas.get(n.tema)[0]!==n)continue;
  const rutas=n.tema?temas.get(n.tema):[n];
  const alias=n.tema?identificar(n.label)?.termos||[]:[];
  const formas=n.tema?n.entrada.imagenes.map(id=>personajes.get(id)?.busqueda||''):[];
  const palabras=[n.label,...alias,...formas].map(normal);
  const texto=normal(rutas.map(h=>h.note||'').join(' '));
  buscables.push({n,palabras,texto});
 }
 function buscar(consulta){
  const q=normal(consulta);
  if(!q)return [];
  return buscables.map(({n,palabras,texto})=>{
   const score=palabras.includes(q)?1:palabras.some(p=>p.startsWith(q))?2:
    palabras.some(p=>p.includes(q))?3:texto.includes(q)?4:0;
   return {n,score};
  }).filter(x=>x.score).sort((a,b)=>a.score-b.score||a.n.label.localeCompare(b.n.label,'es')).map(x=>x.n);
 }
 return {centro,indice,temas,buscar};
}

export function limites(cajas){
 const iz=Math.min(...cajas.map(c=>c.x-c.w/2)),der=Math.max(...cajas.map(c=>c.x+c.w/2));
 const arriba=Math.min(...cajas.map(c=>c.y-c.h/2)),abajo=Math.max(...cajas.map(c=>c.y+c.h/2));
 return {x:(iz+der)/2,y:(arriba+abajo)/2,w:der-iz,h:abajo-arriba};
}

// Los subárboles ocupan franjas independientes. Dos ejes comparten cada
// lado del núcleo. Cada agente se conecta a su grupo, nunca a otro agente.
export function distribuir(centro,abiertos,medir,vertical=false,estrecho=false){
 const cajas=new Map(),lineas=[];
 const centroCaja={n:centro,w:vertical?160:estrecho?178:196,h:vertical?160:estrecho?178:196,x:0,y:0};
 cajas.set(centro.id,centroCaja);
 function medirRama(n){
  const ancho=medir(n.label,n.nivel);
  let w=n.nivel===1?(vertical?166:estrecho?202:218):n.tema?216:Math.max(170,Math.min(239,Math.ceil(ancho)+83));
  const h=n.nivel===1?(vertical?63:76):n.tema?54:ancho>w-78?62:48;
  const lista=abiertos.has(n.id)?n.hijos.map(medirRama):[];
  const sep=n.nivel===1?20:12;
  const alto=lista.reduce((a,r)=>a+r.alto+sep,-sep);
  return {n,w,h,lista,sep,alto:Math.max(h,alto)};
 }
 function colocar(c,x,y,lado,padre){
  c.x=x;c.y=y;c.lado=lado;
  cajas.set(c.n.id,c);
  const esRaiz=padre.n===centro;
  let x0=padre.x+lado*padre.w/2,x1=x-lado*c.w/2,y0=padre.y;
  if(esRaiz){
   x0=lado*padre.w*.37;y0=Math.sign(y)*padre.h*.31;
  }
  const dx=(x1-x0)*.52;
  const d=esRaiz&&vertical?
   'M0 '+Math.sign(y)*70+' C0 '+Math.sign(y)*115+' '+x+' '+Math.sign(y)*95+' '+x+' '+(y-Math.sign(y)*c.h/2):
   'M'+x0+' '+y0+' C'+(x0+dx)+' '+y0+' '+(x1-dx)+' '+y+' '+x1+' '+y;
  lineas.push({d,c,padre,esRaiz});
  let filaY=y-c.alto/2;
  for(const hijo of c.lista){
   const hueco=estrecho?34:c.n.nivel===1?66:58;
   colocar(hijo,c.x+lado*(c.w/2+hueco+hijo.w/2),filaY+hijo.alto/2,lado,c);
   filaY+=hijo.alto+c.sep;
  }
 }
 const ramas=centro.hijos.map(medirRama);
 for(const c of ramas){
  const lado=c.n.eje<2?-1:1,signo=c.n.eje%2===0?-1:1;
  const y=vertical?Math.max(157,c.alto/2+117):Math.max(149,c.alto/2+29);
  colocar(c,lado*(vertical?89:estrecho?221:277),signo*y,lado,centroCaja);
 }
 return {cajas,lineas,limites:limites([...cajas.values()])};
}

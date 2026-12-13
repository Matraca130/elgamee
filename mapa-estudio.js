import {personajesEstudio} from './personajes-estudio.js';
import {makeNode,page,rootOf} from './mapa-modelo.js?v=dictado-1';

export const personajes = new Map(personajesEstudio.map(f=>[f.id,f]));
const virus=['Morfología','Genoma y proteínas','Transmisión','Replicación','Patogenia','Clínica','Diagnóstico','Prevención'];
const parasitos=['Morfología','Ciclo biológico','Hospedadores','Transmisión','Patogenia','Clínica','Diagnóstico','Prevención'];
const ectos=['Morfología','Ciclo biológico','Hábitat','Transmisión','Lesiones','Clínica','Diagnóstico','Prevención'];
const vectores=['Morfología','Ciclo biológico','Hábitat','Hospedadores','Agentes que transmite','Transmisión','Distribución','Prevención'];
const temas={Virus:virus,Protozoos:parasitos,Helmintos:parasitos,'Ectoparásitos':ectos,Vectores:vectores};
const iconos=['scope','cycle','host','flow','tree','note','book','spark'];
const repetir=new Set(personajesEstudio.filter((f,i,a)=>a.some(g=>f.nombre===g.nombre&&g.id!==f.id)).map(f=>f.nombre));
const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-.]/g,'');
export function fichaNueva(id){
 const f=personajes.get(id);
 if(!f)throw Error('Personaje desconocido');
 const p=page(f.nombre+(repetir.has(f.nombre)?' · '+f.forma:''));
 p.personaje=id;
 // Dos dispositivos que abren la misma ficha vacía generan la misma estructura.
 p.id='estudio-'+id;
 rootOf(p).id='tema-'+id;
 temas[f.grupo].forEach((titulo,i)=>makeNode(p,rootOf(p),titulo,'',{id:'rama-'+i+'-'+id,icon:iconos[i]}));
 return p;
}
const ramas=p=>p.nodes.filter(n=>n.parent===rootOf(p).id);
export function progreso(p){
 const temas=ramas(p),total=temas.length,hechos=temas.filter(n=>n.completo).length;
 return {hechos,total,estado:total>0&&hechos===total?'completo':'curso'};
}
export function marcar(p,n){
 if(n===rootOf(p)){
  for(const t of ramas(p))t.completo=true;
 }else if(n.parent===rootOf(p).id){
  if(n.completo)delete n.completo;else n.completo=true;
 }
 return progreso(p);
}
// Con el mismo avance, es mejor mostrar los apuntes que una ficha vacía.
function anotaciones(p){
 return (p.explanation?.length||0)+(p.olvidos?.length||0)+(p.erroresTutor?.length||0)+(p.links?.length||0)+
  (p.puntosLibres?.length||0)+(p.explicaciones?.length||0)+
  (p.secuencias??[]).reduce((s,r)=>s+r.ids.length,0)+
  (p.memory||[]).reduce((s,m)=>s+1+m.text.length,0)+
  p.nodes.reduce((s,n)=>s+1+n.note.length+(n.image?1:0)+(n.forgot?1:0)+(n.pulse?1:0)+
   (n.ciclo?.etapas.length||0)+(n.errorInicial?1:0),0);
}
// El catálogo abre una ficha real. No suma marcas de versiones diferentes.
function masAvanzada(p,actual){
 const a=progreso(p),b=progreso(actual);
 // Una ficha sin temas cuenta como 0 %. Las completas siempre alcanzan el 100 %.
 const diferencia=a.hechos*(b.total||1)-b.hechos*(a.total||1);
 if(diferencia)return diferencia>0;
 if(a.hechos!==b.hechos)return a.hechos>b.hechos;
 if((a.total===0)!==(b.total===0))return a.total>0;
 const detalle=anotaciones(p)-anotaciones(actual);
 if(detalle)return detalle>0;
 // El orden de llegada puede cambiar al sincronizar. Desempatar por ID estable.
 const original='estudio-'+p.personaje;
 return p.id===original||(actual.id!==original&&p.id<actual.id);
}
export function indiceFichas(pages){
 const indice=new Map();
 for(const p of pages){
  if(!personajes.has(p.personaje))continue;
  const actual=indice.get(p.personaje);
  if(!actual||masAvanzada(p,actual))indice.set(p.personaje,p);
 }
 return indice;
}
export function listar(pages,grupo='',estado='',texto=''){
 const indice=indiceFichas(pages);
 const palabras=normalizar(texto).trim().split(/\s+/);
 const resultados=[];let completos=0;
 for(const f of personajesEstudio){
  const p=indice.get(f.id),avance=p?progreso(p):{estado:'pendiente',hechos:0,total:temas[f.grupo].length};
  if(avance.estado==='completo')completos++;
  if((grupo&&f.grupo!==grupo)||(estado&&avance.estado!==estado))continue;
  const nombres=normalizar([f.nombre,f.forma,f.busqueda,p?rootOf(p).title:''].join(' '));
  if(palabras.every(palabra=>nombres.includes(palabra)))resultados.push({f,...avance});
 }
 return {resultados,completos,total:personajes.size};
}

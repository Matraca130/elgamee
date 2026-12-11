import {personajesEstudio} from './personajes-estudio.js';
import {makeNode,page,rootOf} from './mapa-modelo.js';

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
export function indiceFichas(pages){
 const indice=new Map();
 for(const p of pages)if(personajes.has(p.personaje)&&!indice.has(p.personaje))indice.set(p.personaje,p);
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

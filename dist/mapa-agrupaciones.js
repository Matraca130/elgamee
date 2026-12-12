import {personajes} from './mapa-estudio.js';

// Solo emparejar consignas que no compiten por el mismo nombre. Por ejemplo,
// un mismo helminto puede servir en Löffler, eosinofilia y geohelmintos.
const parejas=[
 ['cestodos','trematodos'],['apicomplejos','libres'],['geohelmintos','heteroxenos'],
 ['monoxenos','ectos'],['flavivirus','lenti']
];
const figura=id=>{
 const {nombre,imagen}=personajes.get(id);
 return {id,nombre,imagen};
};
const genero=id=>{
 const f=figura(id),nombre=f.nombre.split(' ')[0];
 return {...f,id:'genero-'+nombre.toLowerCase(),nombre};
};
// Distractores del catálogo, elegidos por consigna. No usar otros helmintos
// al azar en preguntas clínicas. Referencias en docs/decisoes/mapa-mental.md.
const generos=['ascaris-lumbricoides-adulto','trichuris-trichiura-adulto','necator-americanus','ancylostoma-duodenale'].map(genero);
const protozoos=['giardia-intestinalis-trofozoito','entamoeba-histolytica','trypanosoma-cruzi-tripomastigota','leishmania'].map(genero);
const entericos=['giardia-intestinalis-trofozoito','entamoeba-histolytica','cyclospora-cayetanensis','plasmodium-falciparum'].map(figura);
const virus=['chikungunya','virus-andes','htlv-1','htlv-2'].map(figura);
const distractores={
 cestodos:generos,trematodos:generos,apicomplejos:protozoos,libres:protozoos,
 geohelmintos:['taenia-solium-adulto','taenia-saginata','trichinella-spiralis','fasciola-hepatica'].map(figura),
 heteroxenos:['ascaris-lumbricoides-adulto','enterobius-vermicularis','trichuris-trichiura-adulto','giardia-intestinalis-trofozoito'].map(figura),
 monoxenos:['taenia-solium-adulto','echinococcus-granulosus-adulto','fasciola-hepatica','dioctophyme-renale'].map(figura),
 ectos:['enterobius-vermicularis','necator-americanus','trichuris-trichiura-adulto','trichinella-spiralis'].map(figura),
 loffler:['giardia-intestinalis-trofozoito','trichomonas-vaginalis','entamoeba-coli','balantidium-coli'].map(figura),
 eosinofilia:entericos,flavivirus:virus,lenti:virus,
 oculares:['acanthamoeba','toxoplasma-gondii-taquizoito','leishmania','toxocara-canis-larva'].map(genero),
 hanta:['chikungunya','zika','virus-junin','virus-del-ebola'].map(id=>{
  const tarjeta=figura(id);
  return {...tarjeta,nombre:tarjeta.nombre.replace(/^Virus (del |de la )?/,'')};
 }),
 triatominos:['aedes-aegypti','anopheles','phlebotomus','pulex-irritans','pediculus-humanus'].map(genero)
};

function mezclar(lista,azar){
 const copia=[...lista];
 for(let i=copia.length-1;i>0;i--){
  const j=Math.floor(azar()*(i+1));
  [copia[i],copia[j]]=[copia[j],copia[i]];
 }
 return copia;
}
export function consignasActivas(plan,filtro){
 return plan.consignas.filter(p=>{
  if(!p.activa)return false;
  const viral=p.nombres[0].grupo==='Virus';
  if(filtro==='extras')return p.opciones.some(x=>!x.enClase);
  if(filtro==='parasitos')return !viral;
  if(filtro==='virus')return viral;
  return filtro==='todas';
 });
}
export function crearSesion(plan,filtro='extras',azar=Math.random,repetir=null){
 const incluir=consignasActivas(plan,filtro).filter(p=>!repetir||repetir.includes(p.id));
 const pendientes=new Map(incluir.map(p=>[p.id,p]));
 const rondas=[];
 for(const p of incluir){
  if(!pendientes.delete(p.id))continue;
  const otra=parejas.find(par=>par.includes(p.id))?.find(id=>pendientes.has(id));
  const grupos=otra?[p,pendientes.get(otra)]:[p];
  if(otra)pendientes.delete(otra);
  // La cola de extras se achica al estudiar. El universo de soluciones
  // sigue siendo el banco completo, incluidas las alternativas ya aprendidas.
  const todas=grupos.flatMap(g=>g.nombres.map(x=>({
   id:x.id,nombre:x.nombre,imagen:personajes.get(x.base||x.id)?.imagen
  })));
  const opciones=mezclar(distractores[p.id]||[],azar);
  const limite=grupos.length===2?Math.max(0,9-todas.length):4;
  for(const tarjeta of opciones.slice(0,limite)){
   if(!todas.some(t=>t.id===tarjeta.id||t.nombre===tarjeta.nombre))todas.push(tarjeta);
  }
  rondas.push({
   grupos,tarjetas:mezclar(todas,azar),activa:p.id,resultado:null,
   respuestas:Object.fromEntries(grupos.map(g=>[g.id,[]]))
  });
 }
 return {filtro,rondas:mezclar(rondas,azar),indice:0,total:incluir.length};
}

export function completa(r){
 return r.grupos.every(g=>r.respuestas[g.id].length===g.cantidad);
}
export function colocar(r,id,destino){
 if(r.resultado||!r.tarjetas.some(t=>t.id===id))return false;
 const antes=r.grupos.find(g=>r.respuestas[g.id].includes(id));
 const grupo=r.grupos.find(g=>g.id===destino);
 if(destino!==null&&!grupo||antes===grupo||grupo&&r.respuestas[destino].length>=grupo.cantidad)return false;
 if(antes)r.respuestas[antes.id]=r.respuestas[antes.id].filter(x=>x!==id);
 if(grupo)r.respuestas[destino].push(id);
 const libre=g=>g&&r.respuestas[g.id].length<g.cantidad;
 r.activa=(libre(grupo)?grupo:libre(antes)?antes:r.grupos.find(libre))?.id??null;
 return true;
}
export function corregir(r,revelar=false){
 if(r.resultado)return r.resultado;
 if(!revelar&&!completa(r))return null;
 r.resultado=r.grupos.map(({id,nombres,cantidad})=>{
  const validas=nombres.map(x=>x.id),elegidas=r.respuestas[id];
  const bien=elegidas.filter(x=>validas.includes(x));
  const mal=elegidas.filter(x=>!validas.includes(x));
  const acierto=bien.length===cantidad;
  return {id,acierto,bien,mal,faltan:acierto?[]:validas.filter(x=>!bien.includes(x))};
 });
 return r.resultado;
}

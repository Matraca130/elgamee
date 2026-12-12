import {rootOf,find,page,makeNode} from './mapa-modelo.js';
import {agregarEtapas} from './mapa-ciclo-modelo.js';

// Los textos describen el paso de una etapa a la siguiente, incluido el retorno.
const humano='Humano · definitivo';
const fila=(titulo,lugar,texto,hospedador=humano,marca='')=>({
 titulo,lugar,hospedador,texto,infectante:marca==='i',diagnostica:marca==='d'
});
export const plantillas={
 ascaris:{
  nombre:'Ascaris lumbricoides',personaje:'ascaris-lumbricoides-adulto',alias:'Ascáride',
  fuente:'https://www.cdc.gov/dpdx/ascariasis/index.html',
  etapas:[
   fila('Huevos','Heces','Solo los fecundados maduran','Ambiente','d'),
   fila('Huevo embrionado','Suelo','Ingestión y eclosión','Ambiente','i'),
   fila('Larva liberada','Intestino delgado','Atraviesa la mucosa'),
   fila('Larva migratoria','Circulación portal y sistémica','Migración pulmonar'),
   fila('Larva pulmonar','Alvéolos','Ascenso bronquial'),
   fila('Larva en la faringe','Faringe','Deglución y maduración'),
   fila('Adultos','Intestino delgado','Puesta y eliminación')
  ]
 },
 trichuris:{
  nombre:'Trichuris trichiura',personaje:'trichuris-trichiura-adulto',alias:'Tricocéfalo · whipworm',
  fuente:'https://www.cdc.gov/dpdx/trichuriasis/index.html',
  etapas:[
   fila('Huevo sin embrionar','Heces','Pasa al suelo','Ambiente','d'),
   fila('Huevo en desarrollo','Suelo','Embrionamiento','Ambiente'),
   fila('Huevo embrionado','Suelo','Ingestión','Ambiente','i'),
   fila('Huevo ingerido','Intestino delgado','Eclosión'),
   fila('Larva','Intestino delgado','Migración al colon y maduración'),
   fila('Adultos en la mucosa','Ciego y colon ascendente','Puesta y eliminación')
  ]
 }
};
export function ejemplo(modelo){
 const p=page(modelo.nombre);
 p.personaje=modelo.personaje;
 const ancla=makeNode(p,rootOf(p),'Ciclo biológico');
 agregarEtapas(p,ancla,modelo.etapas,'','cerrado');
 return {p,ancla};
}
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function plantillaDe(p){
 if(p.libre===true)return;
 const nombre=normal(p.personaje||rootOf(p).title);
 if(/\b(ascaris|ascaride|ascariasis)\b/.test(nombre))return 'ascaris';
 if(/\b(trichuris|tricocefalo|whipworm|tricuriasis|trichuriasis)\b/.test(nombre))return 'trichuris';
}
export const esCiclo=n=>!!n.ciclo||/^ciclo(?: biologico| de vida| vital)?$/.test(normal(n.title));
export function ramaCiclo(p,n){
 if(n?.ciclo)return n;
 const padre=n&&find(p,n.parent);
 if(padre&&(padre.ciclo?.etapas.some(et=>et.id===n.id)||!padre.ciclo&&esCiclo(padre)))return padre;
 if(n?.parent&&esCiclo(n))return n;
 return p.nodes.find(t=>t.ciclo)||p.nodes.find(t=>t.parent===rootOf(p).id&&esCiclo(t));
}
export function leerSecuencia(valor){
 const filas=valor.split(/\r?\n|→|->|⇒|⟶/).map(s=>s.trim()).filter(Boolean).map(s=>{
  const [titulo,lugar='',hospedador='',...extra]=s.split('|').map(c=>c.trim());
  if(!titulo||extra.length)throw Error('Usá una etapa por línea, con lugar y hospedador opcionales separados por |.');
  if([titulo,lugar,hospedador].some(s=>s.length>120))throw Error('Cada campo admite hasta 120 caracteres.');
  return {titulo,lugar,hospedador};
 });
 if(!filas.length)throw Error('Escribí al menos una etapa.');
 return filas;
}

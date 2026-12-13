import {rootOf,find,page,makeNode} from './mapa-modelo.js';
import {agregarEtapas,conectarEtapas} from './mapa-ciclo-modelo.js';

// Los textos describen el paso de una etapa a la siguiente, incluido el retorno.
const humano='Humano · definitivo';
const fila=(titulo,lugar,texto,hospedador=humano,marca='')=>({
 titulo,lugar,hospedador,texto,infectante:marca==='i',diagnostica:marca==='d'
});
// En las plantillas ramificadas, cada flecha usa los números de las tarjetas.
// El orden de lectura por sí solo no indica qué destinos son posibles.
const etapa=(titulo,lugar,hospedador,marca)=>fila(titulo,lugar,'',hospedador,marca);
const accidental='Humano · intermediario accidental';
const vector='Vinchuca · vector';
const definitivo='Perro · definitivo';
const intermediario='Oveja · intermediaria';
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
 },
 chagas:{
  nombre:'Trypanosoma cruzi',personaje:'trypanosoma-cruzi-tripomastigota',alias:'Chagas',
  fuente:'https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html',
  etapas:[
   etapa('Tripomastigota metacíclico','Heces',vector,'i'),
   etapa('Piel lesionada','Lesión cutánea','Humano'),
   etapa('Conjuntiva','Mucosa ocular','Humano'),
   etapa('Amastigota','Interior de la célula','Humano'),
   etapa('Tripomastigota sanguíneo','Sangre','Humano','d'),
   etapa('Epimastigota','Intestino medio',vector)
  ],
  enlaces:[
   [1,2,'Entrada por una lesión'],[1,3,'Entrada por una mucosa'],
   [2,4,'Ingreso en células cercanas'],[3,4,'Ingreso en células cercanas'],
   [4,5,'Diferenciación y paso a la sangre'],[5,4,'Invasión de otra célula'],
   [5,6,'Paso al vector y diferenciación'],[6,1,'Diferenciación en el intestino posterior']
  ]
 },
 hidatidosis:{
  nombre:'Echinococcus granulosus',personaje:'echinococcus-granulosus-adulto',alias:'Hidatidosis',
  fuente:'https://www.cdc.gov/dpdx/echinococcosis/index.html',
  etapas:[
   etapa('Adulto en el perro','Intestino delgado',definitivo),
   etapa('Huevos','Heces del perro','Ambiente','i'),
   etapa('Huevo ingerido','Intestino delgado',accidental),
   etapa('Larvas','Pared intestinal',accidental),
   etapa('Hígado','Tejido hepático',accidental),
   etapa('Quiste hidatídico','Tejidos',accidental,'d'),
   etapa('Pulmón','Tejido pulmonar',accidental),
   etapa('Oncosfera en la oveja','Pared intestinal',intermediario),
   etapa('Quiste fértil ovino','Vísceras',intermediario),
   etapa('Protoescólices','Intestino delgado',definitivo)
  ],
  enlaces:[
   [1,2,'Eliminación con las heces'],[2,3,'Ingestión accidental'],[3,4,'Eclosión de la oncosfera'],
   [4,5,'Por la circulación portal'],[4,7,'Por la circulación pulmonar'],
   [5,6,'Desarrollo en el hígado'],[7,6,'Desarrollo en el pulmón'],
   [2,8,'Ingestión y eclosión en la oveja'],[8,9,'Desarrollo en las vísceras'],
   [9,10,'El perro ingiere vísceras con quistes fértiles'],[10,1,'Maduración']
  ]
 }
};
// La vista previa y la ficha editable comparten el recorrido, nunca sus IDs.
export function aplicarPlantilla(p,ancla,modelo){
 const ids=agregarEtapas(p,ancla,modelo.etapas,'','cerrado');
 if(modelo.enlaces){
  ancla.ciclo.enlaces=[];
  for(const [de,a,texto] of modelo.enlaces)conectarEtapas(ancla,ids[de-1],ids[a-1],texto);
 }
 return ids;
}
export function ejemplo(modelo){
 const p=page(modelo.nombre);
 p.personaje=modelo.personaje;
 const ancla=makeNode(p,rootOf(p),'Ciclo biológico');
 aplicarPlantilla(p,ancla,modelo);
 return {p,ancla};
}
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function plantillaDe(p){
 if(p.libre===true)return;
 const nombre=normal(p.personaje||rootOf(p).title).replaceAll('-',' ');
 if(/\b(ascaris|ascaride|ascariasis)\b/.test(nombre))return 'ascaris';
 if(/\b(trichuris|tricocefalo|whipworm|tricuriasis|trichuriasis)\b/.test(nombre))return 'trichuris';
 if(/\b(chagas|(?:tr[yi]panosoma|t\.?)\s+cruzi)\b/.test(nombre))return 'chagas';
 if(/\b(hidatidosis|hidatidose|(?:echinococcus|e\.?)\s+granulosus)\b/.test(nombre))return 'hidatidosis';
}
export const esCicloCelular=n=>!!n&&normal(n.title)==='ciclo celular';
export const esCiclo=n=>!!n.ciclo||n.ejeEstudio==='ciclo'||/^(?:ciclo(?: biologico| celular| de vida| vital| replicativo| de replica(?:cion|cao))?|replica(?:cion|cao)(?: viral)?)$/.test(normal(n.title));
export function ramaCiclo(p,n){
 if(n?.ciclo||(!n?.parent&&esCicloCelular(n)))return n;
 const padre=n&&find(p,n.parent);
 if(padre&&(padre.ciclo?.etapas.some(et=>et.id===n.id)||!padre.ciclo&&esCiclo(padre)))return padre;
 if(n?.parent&&esCiclo(n))return n;
 return p.nodes.find(t=>t.ciclo)||p.nodes.find(t=>t.parent===rootOf(p).id&&esCiclo(t))||(esCicloCelular(rootOf(p))?rootOf(p):undefined);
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

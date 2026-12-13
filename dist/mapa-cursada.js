import {personajes,indiceFichas,progreso} from './mapa-estudio.js?v=dictado-1';
import {nivelRepaso} from './mapa-modelo.js?v=dictado-1';

// Selección de las videoclases del segundo parcial. Una entrada por nombre,
// aunque en el atlas haya varias formas, estadios o serotipos.
export const cursada=[];
function incluir(paginas,ids){
 for(const id of ids.split(' ')){
  const f=personajes.get(id);
  const formas=[...personajes.values()].filter(g=>g.nombre===f.nombre);
  cursada.push({id,nombre:f.nombre,grupo:f.grupo,detalle:f.forma,paginas,formas});
 }
}
incluir('247–266','taenia-solium-adulto echinococcus-granulosus-adulto trichinella-spiralis');
incluir('267–288','toxoplasma-gondii-taquizoito trypanosoma-cruzi-tripomastigota triatoma-infestans');
incluir('226–239','ascaris-lumbricoides-adulto trichuris-trichiura-adulto ancylostoma-duodenale necator-americanus strongyloides-stercoralis');
incluir('240–246','giardia-intestinalis-trofozoito enterobius-vermicularis');
incluir('289–299','sarcoptes-scabiei pediculus-humanus pthirus-pubis pulex-irritans ixodidae argasidae');
incluir('212–225','dengue-1 fiebre-amarilla zika virus-andes aedes-aegypti');
incluir('125–144','influenza-a influenza-b influenza-c virus-sincicial-respiratorio parainfluenza-1 metapneumovirus-humano rinovirus adenovirus sars-cov-2');
incluir('145–164','hepatitis-a hepatitis-b hepatitis-c');
incluir('165–192','vih-1 vih-2');
incluir('193–211','herpes-simple-1 herpes-simple-2 varicela-zoster citomegalovirus herpesvirus-humano-6 herpesvirus-humano-7 epstein-barr herpesvirus-humano-8');
const porId=new Map(cursada.map(n=>[n.id,n]));
for(const [clave,nombre,detalle] of [['dengue','Dengue','DENV 1–4'],['parainfluenza','Parainfluenza','HPIV 1–4']]){
 Object.assign(porId.get(clave+'-1'),{nombre,detalle,formas:[1,2,3,4].map(i=>personajes.get(clave+'-'+i))});
}
for(const n of cursada){
 if(n.formas.length>1&&!n.detalle.includes('1–4'))n.detalle=n.grupo==='Helmintos'?'Helminto':'Protozoo';
 if(n.id==='ixodidae'||n.id==='argasidae')n.detalle='Familia · '+n.detalle;
}
const genero=(nombre,base,...otras)=>({
 id:'genero-'+nombre.toLowerCase(),nombre,base,otras,grupo:personajes.get(base)?.grupo||'Vectores'
});
const subtipo=nombre=>({id:'andes-'+nombre.toLowerCase().replace(' ','-').replace('á','a'),nombre,grupo:'Virus',enClase:true});
const n=id=>porId.get(id);
const ascaris=n('ascaris-lumbricoides-adulto'),trichuris=n('trichuris-trichiura-adulto');
const ancylostoma=n('ancylostoma-duodenale'),necator=n('necator-americanus'),strongyloides=n('strongyloides-stercoralis');
const toxoplasma=n('toxoplasma-gondii-taquizoito'),cruzi=n('trypanosoma-cruzi-tripomastigota');
const cestodos=[n('taenia-solium-adulto'),n('echinococcus-granulosus-adulto')];
const parcial=(id,titulo,cantidad,fuente,nombres,nota='')=>({id,titulo,cantidad,fuente,nombres,nota});
const examen=(p,i)=>'2.º parcial 2025 · p. '+p+' · n.º '+i;

// La fuente de cada consigna y la de las respuestas sugeridas se indican por separado.
// Las alternativas quedan fuera de la cola salvo que ya se conozcan.
export const parciales=[
 parcial('cestodos','géneros de cestodos',4,'Parciales · p. 1 · n.º 3',[
  genero('Taenia',cestodos[0].id,'taenia-saginata'),genero('Echinococcus',cestodos[1].id),
  genero('Hymenolepis','hymenolepis-nana'),genero('Dipylidium','dipylidium-caninum'),
  genero('Diphyllobothrium','diphyllobothrium-latum')
 ],'Taenia solium y Taenia saginata cuentan como un solo género. Ejemplos del Banco de preguntas, pp. 6 y 14.'),
 parcial('trematodos','géneros de trematodos',2,'Parciales · p. 2 · n.º 52',[
  genero('Fasciola','fasciola-hepatica'),genero('Schistosoma','schistosoma')
 ],'Ejemplos del Banco de preguntas, p. 13.'),
 parcial('apicomplejos','protozoos apicomplejos',4,'Parciales · p. 2 · n.º 66',[
  genero('Toxoplasma',toxoplasma.id),genero('Plasmodium','plasmodium','plasmodium-falciparum'),
  genero('Cryptosporidium','cryptosporidium'),genero('Cystoisospora','cystoisospora-belli'),
  genero('Cyclospora','cyclospora-cayetanensis'),genero('Babesia','babesia'),genero('Sarcocystis','sarcocystis')
 ],'Un ejemplo por género. Cystoisospora también aparece como Isospora. Banco de preguntas, p. 20.'),
 parcial('libres','amebas de vida libre',2,examen(7,65),[genero('Acanthamoeba','acanthamoeba'),genero('Naegleria','naegleria'),genero('Balamuthia','balamuthia')],'También llamadas rizopodarios de vida libre.'),
 parcial('geohelmintos','geohelmintos',4,'Parciales · p. 1 · n.º 21 · 2.º parcial 2025 · p. 11 · n.º 91',[ascaris,trichuris,ancylostoma,necator,strongyloides],'Género y especie. Con cuatro también cubrís la variante de tres de Testimonios, pp. 2 y 6.'),
 parcial('loffler','parásitos asociados a Löffler',3,examen(6,55),[ascaris,ancylostoma,necator,strongyloides],'Género y especie.'),
 parcial('ectos','especies de ectoparásitos',4,examen(9,76),['sarcoptes-scabiei','pediculus-humanus','pthirus-pubis','pulex-irritans'].map(n),'Pediculus humanus cuenta una vez. Ixodidae y Argasidae son familias.'),
 parcial('heteroxenos','parásitos heteroxenos',2,examen(1,1),[toxoplasma,cruzi,...cestodos],'Género y especie.'),
 parcial('monoxenos','nematodos monoxenos',2,examen(2,12),[ascaris,n('enterobius-vermicularis'),trichuris,ancylostoma,necator],'Género y especie.'),
 parcial('eosinofilia','parásitos asociados a eosinofilia',3,examen(5,45),[ascaris,n('trichinella-spiralis'),strongyloides,ancylostoma,necator]),
 parcial('flavivirus','flavivirus',3,examen(9,79),['dengue-1','fiebre-amarilla','zika'].map(n),'Los serotipos del dengue cuentan una vez. GP Cursada, p. 212.'),
 parcial('oculares','virus con afectación ocular',3,examen(2,17),['herpes-simple-1','citomegalovirus','adenovirus'].map(n)),
 parcial('lenti','lentivirus',2,examen(10,82),['vih-1','vih-2'].map(n)),
 parcial('hanta','subtipos de hantavirus',3,examen(4,32),['Andes Sur','Orán','Central Plata'].map(subtipo),'Genotipos en GP Cursada, p. 221.'),
 {...parcial('triatominos','géneros de triatominos',3,'Práctica opcional · OPS, manual de Chagas, § 2.2',[
  genero('Triatoma','triatoma-infestans'),genero('Rhodnius'),genero('Panstrongylus')
 ],'Activala solo si te la piden. En la guía figura Triatoma infestans.'),opcional:true}
];

export function planDeEstudio(paginas,repaso={}){
 const fichas=indiceFichas(paginas);
 const finalizadas=new Set([...fichas.values()].filter(p=>p.personaje&&progreso(p).estado==='completo').map(p=>p.personaje));
 const clases=cursada.map(item=>{
  const formas=item.formas.map(f=>f.id);
  const nivel=nivelRepaso(repaso[item.id]??formas.some(id=>finalizadas.has(id)));
  return {...item,nivel,sabe:nivel===3,enClase:true,ficha:formas.find(id=>fichas.has(id))||item.id};
 });
 const aprendidos=new Map(clases.map(c=>[c.id,c]));
 function resolver(item){
  if(aprendidos.has(item.id))return aprendidos.get(item.id);
  const clase=aprendidos.get(item.base);
  const sabe=repaso[item.id]??(!!clase?.sabe||[item.base,...(item.otras||[])].some(id=>finalizadas.has(id)));
  return {...item,sabe,enClase:!!(clase||item.enClase)};
 }
 const pendientes=new Map();
 const consignas=parciales.map(p=>{
  const activa=repaso['incluir-'+p.id]??!p.opcional;
  const nombres=p.nombres.map(resolver);
  const conocidos=nombres.filter(x=>x.sabe),propios=nombres.filter(x=>x.enClase&&!x.sabe);
  // Primero sirven los ya aprendidos, después la cursada. Solo el déficit
  // exige estudiar nombres adicionales, nunca las ocho ramas de una ficha.
  const adicionales=nombres.filter(x=>!x.enClase&&!x.sabe).slice(0,Math.max(0,p.cantidad-conocidos.length-propios.length));
  const hechos=Math.min(p.cantidad,conocidos.length);
  const opciones=nombres.filter(x=>x.enClase||x.sabe||adicionales.includes(x));
  if(activa)for(const x of adicionales)pendientes.set(x.id,{...x,consigna:p.id,titulo:p.titulo});
  const alternativas=adicionales.length?nombres.filter(x=>!opciones.includes(x)):[];
  return {...p,activa,opciones,alternativas,hechos,completa:hechos===p.cantidad};
 });
 return {clases,consignas,pendientes:[...pendientes.values()]};
}

import {entradas,temaPersonaje,temaEnlace} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {bloquesDeCursada} from './mapa-bloques.js';
import {cursada} from './mapa-cursada.js';

// Las claves abreviadas del índice editorial nunca dependen del orden de las fichas.
const claves={
 taenia:'taenia-solium-adulto',trichinella:'trichinella-spiralis',toxo:'toxoplasma-gondii-taquizoito',
 triatoma:'triatoma-infestans',ascaris:'ascaris-lumbricoides-adulto',trichuris:'trichuris-trichiura-adulto',
 ancylostoma:'ancylostoma-duodenale',necator:'necator-americanus',strongyloides:'strongyloides-stercoralis',
 giardia:'giardia-intestinalis-trofozoito',enterobius:'enterobius-vermicularis',
 sarcoptes:'sarcoptes-scabiei',pediculus:'pediculus-humanus',pthirus:'pthirus-pubis',pulex:'pulex-irritans',
 dengue:'dengue-1',amarilla:'fiebre-amarilla',hanta:'virus-andes',aedes:'aedes-aegypti',
 flua:'influenza-a',flub:'influenza-b',fluc:'influenza-c',vsr:'virus-sincicial-respiratorio',
 paraflu:'parainfluenza-1',metapneumo:'metapneumovirus-humano',rino:'rinovirus',adeno:'adenovirus',
 covid:'sars-cov-2',vha:'hepatitis-a',vhb:'hepatitis-b',vhc:'hepatitis-c',vih1:'vih-1',vih2:'vih-2',
 hsv1:'herpes-simple-1',hsv2:'herpes-simple-2',vzv:'varicela-zoster',cmv:'citomegalovirus',
 hhv6:'herpesvirus-humano-6',hhv7:'herpesvirus-humano-7',ebv:'epstein-barr',hhv8:'herpesvirus-humano-8',
 polio:'poliovirus',parvovirus:'parvovirus-b19','toxocara-canis-larva':'toxocara-canis-huevo'
};
export const generales={
 vacunas:'Inmunoprofilaxis y vacunas',diagnostico:'Diagnóstico',inmunologia:'Inmunología',
 virologia:'Virología general',hepatitis:'Hepatitis',vih:'VIH',herpes:'Herpesvirus',
 arbovirus:'Arbovirus',influenza:'Influenza',respiratorios:'Virus respiratorios',
 parasitologia:'Parasitología general',cestodos:'Cestodos',trematodos:'Trematodos',
 helmintos:'Helmintos',geohelmintos:'Geohelmintos',loeffler:'Síndrome de Löffler',uncinarias:'Uncinarias',
 protozoos:'Protozoos',apicomplejos:'Apicomplejos',ectoparasitos:'Ectoparásitos',vectores:'Vectores',
 bacterias:'Bacteriología',hongos:'Micología',bioseguridad:'Bioseguridad',otros:'Otros temas'
};
const incluye={
 cestodos:'taenia hidatidosis taenia-saginata diphyllobothrium-latum hymenolepis-nana dipylidium-caninum',
 trematodos:'fasciola-hepatica schistosoma',geohelmintos:'ascaris trichuris ancylostoma necator strongyloides',
 loeffler:'ascaris ancylostoma necator strongyloides',uncinarias:'ancylostoma necator',
 herpes:'hsv1 hsv2 vzv cmv hhv6 hhv7 ebv hhv8',influenza:'flua flub fluc',vih:'vih1 vih2',
 arbovirus:'dengue amarilla zika aedes',ectoparasitos:'sarcoptes pediculus pthirus pulex ixodidae argasidae',
 respiratorios:'flua flub fluc vsr paraflu metapneumo rino adeno covid',hepatitis:'vha vhb vhc',
 apicomplejos:'toxo plasmodium plasmodium-falciparum cryptosporidium cystoisospora-belli cyclospora-cayetanensis babesia sarcocystis'
};
const clave=k=>Object.hasOwn(claves,k)?claves[k]:temaPersonaje(k)||k;
export const normalizar=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/\bloeffler\b/g,'loffler').replace(/\bcestod(?:os?|es?)\b/g,'cestod').replace(/[^a-z0-9]+/g,' ').trim();
export const nombreTema=t=>generales[t]||entradas.get(t)?.titulo||personajes.get(t)?.nombre;
export const temaValido=t=>Object.hasOwn(generales,t)||entradas.has(t)||personajes.has(t);
export function temaSolicitado(id){
 const t=clave(id);
 return temaValido(t)?t:temaEnlace(id)||'';
}
export const secciones=[['Temas y agrupaciones',Object.keys(generales)],
 ...bloquesDeCursada(cursada).map(b=>[b.titulo,b.clases.map(c=>clave(c.id))]),
 ['Otros personajes',[...new Set([...personajes.keys()].map(clave).filter(k=>!entradas.has(k)))]]];
const terminos=new Map();
for(const f of personajes.values()){
 const id=clave(f.id);
 if(!terminos.has(id))terminos.set(id,new Set());
 terminos.get(id).add(f.busqueda);
}
const sinonimos={chagas:'chagas',hidatidosis:'hidatidosis equinococosis',vih:'hiv sida',
 'virus-andes':'hantavirus',vacunas:'inmunizacion',loeffler:'loffler',cestodos:'cestodes cestos tenias',
 'taenia-solium-adulto':'cisticercosis teniasis',herpes:'herpesviridae',apicomplejos:'apicomplexa',
 'hepatitis-a':'hav','hepatitis-b':'hbv','hepatitis-c':'hcv'};
const palabras=new Map();
for(const [,ids] of secciones)for(const id of ids){
 palabras.set(id,normalizar([id,nombreTema(id),sinonimos[id],...(terminos.get(id)||[]),
  ...Object.keys(claves).filter(k=>claves[k]===id)].join(' ')));
}
// Una pregunta de familia aparece en las especies. El sentido inverso sólo
// agrega el tema de conjunto, nunca transfiere la pregunta a especies hermanas.
const familias=['herpes','hepatitis','influenza','vih','respiratorios','arbovirus','uncinarias','cestodos','trematodos','geohelmintos','apicomplejos','ectoparasitos'];
export const miembros=new Map(familias.map(k=>[k,incluye[k].split(' ').map(clave)]));
function relaciones(tags){
 const temas=new Set(tags.map(clave));
 for(const k of tags)if(Object.hasOwn(incluye,k))for(const t of incluye[k].split(' '))temas.add(clave(t));
 for(const [k,ids] of miembros)if(ids.some(t=>temas.has(t)))temas.add(k);
 for(const t of temas){
  const g=(entradas.get(t)||personajes.get(t))?.grupo;
  if(g&&g!=='Virus')temas.add(normalizar(g));
 }
 return [...temas];
}
export const fuentes={memoria:'Parcial recordado',testimonios:'Testimonios',p25:'Parcial 2025',p24:'Parcial 2024',anteriores:'Parciales anteriores',
 banco100:'Banco de 100',simulacro:'Simulacro UNLP',repaso:'Repaso del segundo parcial',
 'Agrupación':'Agrupaciones',Simulacro:'Simulacro del juego',Caso:'Casos',Oral:'Orales',Aula:'Aulas'};
const historicas=new Set(['memoria','testimonios','p25','p24','anteriores']);
// Para los personajes extra que no tienen un caso propio se enlazan únicamente
// consignas de clasificación o comparación de su grupo. Se muestran como tales.
const enlacesGenerales=[
 ['repaso','p. 2 · Variantes','encefalitis-equina virus-junin virus-de-la-rabia virus-del-ebola coxsackie-a coxsackie-b enterovirus-70 norovirus astrovirus poliomavirus-humano molusco-contagioso vaccinia viruela viruela-bovina'],
 ['p25','41','coxsackie-a coxsackie-b enterovirus-70 norovirus astrovirus'],
 ['p25','99','coxsackie-a coxsackie-b enterovirus-70 norovirus astrovirus poliomavirus-humano'],
 ['p25','62','virus-sin-nombre virus-laguna-negra'],
 ['p25','51','virus-sin-nombre virus-laguna-negra'],
 ['p25','93','phlebotomus anopheles'],
 ['p24','59','toxocara-canis-huevo'],
 ['banco100','34','balantidium-coli entamoeba-coli entamoeba-gingivalis entamoeba-hartmanni endolimax-nana iodamoeba-butschlii filaria dioctophyme-renale'],
 ['banco100','36','balantidium-coli entamoeba-coli entamoeba-hartmanni endolimax-nana iodamoeba-butschlii'],
 ['repaso','p. 3 · Generalidades','filaria dioctophyme-renale phlebotomus']
];
export function indexarPreguntas(filas,juego){
 const porId=new Map(),porTexto=new Map();
 function agregar(q){
  const huella=normalizar(q.pregunta);
  const previa=porId.get(q.id)||porTexto.get(huella);
  if(previa){
   previa.temas.push(...q.temas);
   Object.assign(previa.refs,q.refs);
   if(!previa.respuesta&&q.respuesta)previa.respuesta=q.respuesta;
   if(!previa.opciones&&q.opciones)Object.assign(previa,{opciones:q.opciones,correcta:q.correcta});
   porId.set(q.id,previa);
   return;
  }
  porId.set(q.id,q);porTexto.set(huella,q);
 }
 for(const [id,t,pregunta,refs] of filas)agregar({id,temas:t.split(' '),pregunta,refs:{...refs},respuesta:''});
 for(const p of juego)agregar({...p,temas:[...p.temas],refs:{[p.tipo]:p.fuente,...(p.oral?{Oral:p.fuente}:{})}});
 const lista=[...porTexto.values()];
 for(const q of lista){
  q.temas=relaciones(q.temas);
  q.afines=enlacesGenerales.filter(([k,n])=>q.refs[k]?.split(', ').includes(n))
   .flatMap(([, ,ids])=>ids.split(' ')).filter(k=>!q.temas.includes(k));
  q.temas.push(...q.afines);
  q.origenes=Object.keys(q.refs);
  q.parcial=q.origenes.some(t=>historicas.has(t));
  q.practica=q.origenes.some(t=>!historicas.has(t));
  q.busqueda=normalizar([q.pregunta,...q.temas.map(k=>palabras.get(k)),...q.origenes.map(t=>fuentes[t]+' '+q.refs[t])].join(' '));
 }
 // Orden estable. A igualdad de origen, mantener juntas las preguntas de una mesa.
 return lista.sort((a,b)=>Number(b.parcial)-Number(a.parcial));
}
export function filtrarPreguntas(lista,{tema='',texto='',origen='',estado=''}={},marca=()=>''){
 const partes=normalizar(texto).split(' ').filter(Boolean);
 return lista.filter(q=>(!tema||q.temas.includes(tema))&&
  (!origen||(origen==='parcial'?q.parcial:origen==='practica'?q.practica:q.origenes.includes(origen)))&&
  (!estado||(estado==='pendiente'?!marca(q.id):marca(q.id)===estado))&&partes.every(p=>q.busqueda.includes(p)));
}
let lista;
export function cargarPreguntas(){
 return lista??=Promise.all([import('./mapa-preguntas-fuentes.js'),import('./mapa-preguntas-juego.js')])
  .then(async ([f,j])=>indexarPreguntas(f.consignas,await j.preguntasJuego()))
  .catch(e=>{lista=null;throw e});
}

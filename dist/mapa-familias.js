// La página del conjunto tiene su propio índice. La ficha de un agente,
// aunque comparta el mismo PDF, conserva su estructura de estudio individual.
import {miembros,nombreTema,normalizar} from './mapa-preguntas-indice.js?v=familias-2';

const grupos={
 herpes:['Herpes','Herpesvirus','Herpesviridae','Herpes virus','Herpesvirus humanos','Virus herpes','Virus del herpes','Herpes humanos','Virus herpes humanos','Familia herpesviridae','VHH','HHV'],
 hepatitis:['Hepatitis','Hepatitis virales','Hepatitis viral','Hepatites','Hepatites virais'],
 influenza:['Influenza','Gripe','Virus de influenza'],vih:['VIH','HIV'],
 respiratorios:['Virus respiratorios','Respiratorios','Vírus respiratórios'],
 arbovirus:['Arbovirus','Arbovirosis','Arboviroses'],uncinarias:['Uncinarias','Uncinarios','Ancilostomídeos'],
 cestodos:['Cestodos','Cestodes','Cestoides'],trematodos:['Trematodos','Trematodes'],
 geohelmintos:['Geohelmintos'],apicomplejos:['Apicomplejos','Apicomplexa'],ectoparasitos:['Ectoparásitos']
};
const herpes=['herpes-simple-1','herpes-simple-2','varicela-zoster','epstein-barr','citomegalovirus',
 'herpesvirus-humano-6','herpesvirus-humano-7','herpesvirus-humano-8'];
const titulos=['VHS-1','VHS-2','Varicela-zóster','Epstein-Barr','Citomegalovirus','VHH-6','VHH-7','VHH-8'];
const alias={
 'varicela-zoster':['VVZ','VZV','Varicella zoster','Virus varicela zóster','Virus de la varicela zóster','Herpes zóster','Varicela'],
 'epstein-barr':['VEB','EBV','Virus de Epstein Barr'],citomegalovirus:['CMV','HCMV'],
 'virus-sincicial-respiratorio':['VSR','RSV'],'sars-cov-2':['COVID-19'],
 'fiebre-amarilla':['Febre amarela'],'dengue-1':['DENV'],
 'toxoplasma-gondii-taquizoito':['T. gondii','Toxoplasma'],hidatidosis:['E. granulosus'],
 'taenia-solium-adulto':['T. solium'],'taenia-saginata':['T. saginata'],
 'ancylostoma-duodenale':['A. duodenale','Ancylostoma'],'necator-americanus':['N. americanus','Necator'],
 'ascaris-lumbricoides-adulto':['Ascaris'],'trichuris-trichiura-adulto':['Trichuris']
};
herpes.forEach((id,i)=>{
 const n=i+1;
 alias[id]=[...(alias[id]||[]),'VHH-'+n,'HHV-'+n,'Herpesvirus '+n,'Herpesvirus humano '+n,'Herpesvirus humano tipo '+n,'Herpes '+n];
 if(n<=2)alias[id].push('HSV-'+n,'Herpes simple tipo '+n,'Herpes simples '+n,'Virus del herpes simple tipo '+n);
});
for(const l of 'abcde')alias['hepatitis-'+l]=['VH'+l.toUpperCase(),'H'+l.toUpperCase()+'V','Hepatite '+l.toUpperCase()];
for(const n of [1,2])alias['vih-'+n]=['HIV-'+n];

export function miembrosFamilia(tema){
 if(tema==='herpes')return [...herpes];
 if(tema==='hepatitis')return [...miembros.get(tema),'hepatitis-d','hepatitis-e'];
 return [...(miembros.get(tema)||[])];
}
export function tituloRama(tema,id){
 if(id===tema)return tema==='herpes'?'Herpes general':nombreTema(tema)+' · Generalidades';
 return titulos[herpes.indexOf(id)]||nombreTema(id)||'';
}
export function aliasRama(tema,id){
 if(tema===id)return [...(grupos[tema]||[])];
 return [...new Set([tituloRama(tema,id),nombreTema(id),...(alias[id]||[])].filter(Boolean))];
}

const clave=s=>normalizar(s||'').replace(/\b(hsv|vhs|vhh|hhv|vih|hiv)([1-8])\b/g,'$1 $2');
const centros=new Map(),indices=new Map();
for(const [tema,nombres] of Object.entries(grupos)){
 for(const s of nombres)centros.set(clave(s),tema);
 const indice=[];
 for(const id of miembrosFamilia(tema)){
  for(const s of new Set(aliasRama(tema,id).map(clave)))indice.push([s,id]);
 }
 // «Plasmodium falciparum» es una identificación, no dos agentes distintos.
 indices.set(tema,indice.sort((a,b)=>b[0].length-a[0].length));
}
export function familiaMapa(p){
 // La ficha de origen conserva su vínculo, pero un título colectivo
 // explícito define el alcance actual incluso al reutilizar una ficha.
 // El nombre de un integrante (p. ej. «Herpes simple 1») no coincide.
 const titulo=clave(p?.nodes?.[0]?.title).replace(/ (?:copia|copia de estudio|repaso)(?: \d+)?$/,'').replace(/^(?:mapa (?:mental )?(?:de |da |do )?|repaso de |revisao de )/,'')
  .replace(/ (?:general|generalidades|geral|generalidades y clasificacion)$/,'');
 const familia=centros.get(titulo);
 if(!familia)return '';
 if(p?.personaje&&!p.libre&&clave(nombreTema(p.personaje))===titulo)return '';
 return familia;
}
function identificar(tema,texto){
 const ids=new Set();
 // Las enumeraciones abreviadas conservan ambos agentes.
 const expandido=String(texto||'').replace(/\b(hsv|vhs|vhh|hhv|vih|hiv|hepatitis|influenza)[ -]?([1-8a-e])(?:\s*(?:\/|,| y | e | o )\s*)([1-8a-e])\b/giu,'$1 $2 y $1 $3');
 let resto=' '+clave(expandido)+' ';
 for(const [nombre,id] of indices.get(tema)||[]){
  const termino=' '+nombre+' ';
  while(resto.includes(termino)){
   ids.add(id);resto=resto.replace(termino,' ');
  }
 }
 return {ids:[...ids],resto:resto.trim().replace(/^(?:el|la|los|las|o|a)(?: |$)/,'')};
}
// Un marcador orienta la ubicación de un apunte. No es el nombre de
// una rama. Si hay señales de varios integrantes se conserva la ambigüedad.
export function ramasMencionadas(tema,texto){
 const {ids}=identificar(tema,texto);
 if(tema==='herpes'&&/\b(?:ebna(?:[12])?|vca (?:ig[gm]|igg igm)|ig[gm] (?:anti )?vca)\b/.test(clave(texto))&&!ids.includes('epstein-barr'))ids.push('epstein-barr');
 return ids;
}
const general=/^(?:general(?:idades)?|geral|caracteristicas (?:generales|gerais|comunes|comuns)|rasgos comunes|descripcion general|aspectos generales|lo comun|comun a todos|de la familia)$/;
export function esCabeceraFamilia(tema,texto){
 if(!indices.has(tema)||/[¿?]/.test(texto))return '';
 const {ids,resto}=identificar(tema,texto);
 if(ids.length)return ids.length===1&&!resto?ids[0]:'';
 if(general.test(resto)||centros.get(resto.replace(/^(?:generalidades de (?:los )?)| (?:general|generalidades|geral)$/g,''))===tema)return tema;
 return '';
}
export function ramaFamilia(tema,texto){
 const ids=ramasMencionadas(tema,texto);
 if(ids.length)return ids.length===1?ids[0]:'';
 return esCabeceraFamilia(tema,texto)||(/\b(?:en comun|en general|comunes a todos|todos los herpes|toda la familia|caracteristicas comunes|generalidades)\b/.test(clave(texto))?tema:'');
}

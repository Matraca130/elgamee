// Resolver únicamente los títulos de este turno. No quedan textos ni PDFs
// guardados entre llamadas. El recorte de páginas sigue a cargo de vincular.
import {entradas} from './mapa-curso-indice.js';
import {identificar,semOutrasEspecies} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {aliasRama,miembrosFamilia} from './mapa-familias.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';
import {focoVacunal} from './mapa-tutor-vacunas.js?v=pdf-temas-2';

const clave=s=>normalizar(s||'')
 .replace(/\b(vih|hiv|hhv|vhh|hsv|vhs|covid)(\d+)\b/g,'$1 $2')
 .replace(/\b(hepatitis|hepatite|influenza) ([abc]) (?:y|e|vs) ([abc])\b/g,'$1 $2 y $1 $3');
const nombres=new Map();
// No usar el vocabulario de búsqueda del banco: "virus", "intestinales"
// o un marcador de laboratorio no identifican por sí solos otro agente.
for(const {titulo,tema} of entradas.values()){
 const curso=identificar(titulo);
 if(!curso)continue;
 for(const nombre of [...curso.termos,...aliasRama(null,tema)])nombres.set(clave(nombre),titulo);
}
const colectivos=new Map(['Geohelmintos','Uncinarias'].map(titulo=>[
 titulo,miembrosFamilia(clave(titulo)).map(id=>entradas.get(id)?.titulo)
]));
colectivos.get('Geohelmintos').push('Uncinarias');
for(const titulo of ['VIH','Influenza','Hepatitis','Herpesvirus',...colectivos.keys()]){
 for(const nombre of identificar(titulo).termos)nombres.set(clave(nombre),titulo);
}
// Las claves normalizadas sólo contienen letras, números y espacios.
// Una coincidencia larga (Hepatitis B) consume la corta (Hepatitis).
const palabras=new RegExp('\\b(?:'+[...nombres.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','g');
function especificos(temas){
 // Un encabezado como «Geohelmintos» no ocupa el lugar del tercer agente.
 for(const [grupo,miembros] of colectivos){
  if(temas.has(grupo)&&miembros.some(t=>temas.has(t)))temas.delete(grupo);
 }
 return [...temas].slice(0,3);
}
function menciones(s){
 s=semOutrasEspecies(s);
 const temas=new Set();
 for(const m of s.matchAll(palabras)){
  const titulo=nombres.get(m[0]);
  // Un subtipo ajeno al catálogo no autoriza buscar en toda la familia.
  if((titulo==='Hepatitis'||titulo==='Influenza')&&/^ (?:d\b|e$)/.test(s.slice(m.index+m[0].length)))continue;
  if((titulo==='VIH'||titulo==='Herpesvirus')&&/^ (?:tipo )?\d/.test(s.slice(m.index+m[0].length)))continue;
  temas.add(titulo);
 }
 return especificos(temas);
}

const volver=/\b(?:volv\w*|vuelv\w*|volt\w*|regres\w*|retom\w*|retorn\w*) (?:a |para )?(?:(?:el|al|la|o|ao) )?(?:mapa|tema (?:original|inicial|central|del mapa)|principio|inicio)\b/;
const relacion=/^[ye] co[nm] |\b(?:compar\w*|relac\w*|ass?oci\w*|vincul\w*|conect\w*|conexion|conexao|contrast\w*|diferenc\w*|diferent\w*|distingu\w*|se parece|parecid\w*|semejan\w*|semelhan\w*|simil\w*|igual|frente a|en comun|em comum|tiene que ver con|tem a ver com|versus|vs)\b/;
const sinRelacion=/\b(?:sin|sem|no|nao) (?:(?:lo|la|se|me|quiero|quero) )*(?:compar|relac|vincul|conect|ass?oci)\w*\b/;
const cambio=/\b(?:ahora|agora|cambiemos a|pasemos a|vamos a hablar de|vamos falar de|volvamos a|voltando a)\b/;
const vacunal=s=>focoVacunal({title:s})||/\b(?:refuerzos?|reforcos?|calendario)\b/.test(s);
const esquema=/\b(?:dosis|doses|meses|anos|edad|idade)\b/;

function resolver(s,foco,raiz,vacunas){
 // "Estábamos con A, ahora pasemos a B" reemplaza A, mientras que
 // "Estábamos con A, ahora comparalo con B" conserva ambos.
 const cambioExplicito=cambio.test(s);
 if(cambioExplicito){
  const final=s.split(cambio).at(-1);
  if(!relacion.test(final)&&menciones(final).length)s=final;
 }
 s=s.split(sinRelacion,1)[0].split(/\b(?:y no|e nao|en vez de|em vez de|en lugar de|no lugar de) /,1)[0];
 if(vacunal(s))return [];
 const temas=menciones(s);
 if(!temas.length&&volver.test(s))return raiz?[raiz]:[];
 if(vacunas&&(esquema.test(s)||!cambioExplicito&&!/\b(?:hablemos|falar|diagnostico|ciclo|morfologia|patogen\w*)\b/.test(s)))return [];
 if(!temas.length)return foco;
 if(temas.length===1&&relacion.test(s)){
  const previo=foco.find(t=>t!==temas[0])||(nombres.has(clave(raiz))?raiz:'');
  if(previo&&previo!==temas[0])return especificos(new Set([previo,...temas]));
 }
 return temas;
}

// anterior admite la consulta previa o sus títulos unidos por " y ".
// Sin referencia concreta se conserva la selección habitual de la página.
export function temasPDF({base='',actual='',anterior='',ramo=''}){
 const raiz=identificar(base)?.titulo||menciones(clave(base))[0];
 const rama=menciones(clave(ramo)).at(-1);
 const foco=rama&&rama!==raiz?[rama]:[];
 const vacunas=vacunal(clave(base+' '+ramo));
 const previos=anterior?resolver(clave(anterior),foco,raiz,vacunas):foco;
 return resolver(clave(actual),previos,raiz,vacunas);
}

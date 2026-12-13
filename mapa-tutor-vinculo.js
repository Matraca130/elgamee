import {impedimentoFlecha} from './mapa-modelo.js?v=dictado-1';
import {flechasDelMapa} from './mapa-predecir.js?v=subciclos-1';
import {proporEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';

// Conservá la ñ, los signos de serología y los números de cada subtipo.
const clave=s=>s.toLowerCase().normalize('NFD').replace(/n\u0303/gu,'ñ').replace(/\p{M}/gu,'')
 .normalize('NFC').trim().replace(/\s+/gu,' ');
const frase=s=>typeof s==='string'&&s.length<=650&&!/[¿?;\r\n]/u.test(s)?
 clave(s).replace(/^por favor,? /u,'').replace(/[.!]$/u,'').replace(/,? por favor$/u,''):'';
function orden(s){
 const pedido=s.match(/^(?:(?:podes|puedes|pode|podrias|quiero que|quero que) (?:me )?)?(?:relacion(?:a|ar|e|es)|asociar?|vincul(?:a|ar|e)|conect(?:a|ar|e|es)|unir?|une|lig(?:a|ar|ue)|(?:crea|agrega|traza) (?:una |la )?(?:relacion|conexion|flecha) entre) (.+)$/u)?.[1];
 // La A de «hepatitis A» no es el separador antes de «con».
 return pedido&&(pedido.match(/^(.+?) (?:con|com) (.+)$/u)||pedido.match(/^(.+) (?:y|e|a|ao|para) (.+)$/u));
}
export function pedidoRelacion(texto){
 return !!orden(frase(texto));
}

function extremos(s){
 const pedido=orden(s)||/^(?:(?:yo|eu) )?(?:relaciono|asocio|vinculo|conecto) (.+?) (?:con|com) (.+)$/u.exec(s);
 if(pedido)return pedido.slice(1);
 const lados=s.split(/\s*(?:→|->|=>)\s*/u);
 if(lados.length>1)return lados.length===2?lados:null;
 const directa=s.match(/^(.+?) (?:se (?:relaciona|asocia|vincula|conecta) (?:con|com)|esta (?:relacionad|asociad|vinculad)[oa] (?:con|com)|causa|produce|provoca|genera|induce|origina|desencadena|da lugar a|lleva a|conduce a|resulta en|es causa de) (.+)$/u);
 if(directa)return directa.slice(1);
 const inversa=s.match(/^(.+?) (?:se debe al?|es (?:causad|provocad|producid)[oa] por) (.+)$/u);
 return inversa&&[inversa[2],inversa[1]];
}

function unico(p,nombre,literal=false){
 const candidatos=new Set([nombre]);
 if(!literal){
  const limpio=nombre.replace(/^(?:(?:el|la|los|las|un|una|o|a|os|as) )?(?:(?:nodo|no|rama|ramo) )?/u,'');
  candidatos.add(limpio.replace(/^["'«“](.+)["'»”]$/u,'$1'));
 }
 const nodos=p.nodes.filter(n=>n.title?.trim()&&candidatos.has(clave(n.title)));
 return nodos.length===1?nodos[0]:null;
}

// La pareja de la corrección no autoriza a inferir rótulos ausentes,
// confundir «VIH» con «VIH-1» ni interpretar una enumeración como vínculo.
function mencion(s,nombre){
 const borde=/[\p{L}\p{N}+\-]/u;
 for(let i=s.indexOf(nombre);i>=0;i=s.indexOf(nombre,i+1)){
  if(!borde.test(s[i-1]||'')&&!borde.test(s[i+nombre.length]||''))return i;
 }
 return -1;
}
function parejaEnTexto(s,pareja,explicita){
 if(!Array.isArray(pareja)||pareja.length!==2||![...pareja].every(v=>typeof v==='string'&&v.trim()&&v.length<=120))return null;
 const nombres=pareja.map(clave);
 if(explicita)return nombres;
 const [a,b]=nombres.map(n=>({i:mencion(s,n),n})).sort((x,y)=>x.i-y.i);
 if(a.i<0||b.i<=a.i+a.n.length)return null;
 const entre=s.slice(a.i+a.n.length,b.i).replace(/\b(?:con|com|los|las|una|del|para|por|tambien|entre)\b/gu,' ');
 return /\p{L}{3}/u.test(entre)?nombres:null;
}

// Sólo cuentan las direcciones explícitas. Las ramas no son flechas.
function cierraCiclo(p,de,para){
 const salidas=new Map();
 function unir(a,b){
  if(!salidas.has(a))salidas.set(a,[]);
  salidas.get(a).push(b);
 }
 flechasDelMapa(p,unir);
 for(const link of p.links)if(link.arrow)unir(link.a,link.b);
 const visitados=new Set([para]);
 for(const id of visitados){
  if(id===de)return true;
  for(const otro of salidas.get(id)||[])visitados.add(otro);
 }
 return false;
}

// Una única flecha pendiente. El editor comprueba de nuevo la página y la
// versión en la confirmación, y registra toda la acción en un solo Deshacer.
export function proponerRelacion(p,textoAlumno,parejaValidada){
 const s=frase(textoAlumno);
 if(!s||!Array.isArray(p?.nodes)||!Array.isArray(p.links)||
    /\b(?:nunca|nao|jamas|tampoco|quiza|quizas|tal vez|posiblemente|podria|puede que)\b/u.test(s)||
    (!orden(s)&&/\bno\b/u.test(s))||(s.match(/→|->|=>/gu)||[]).length>1)return null;
 const local=extremos(s)?.map(nombre=>unico(p,nombre));
 let extremosMapa=local;
 if(parejaValidada!=null){
  const pareja=parejaEnTexto(s,parejaValidada,local?.every(Boolean));
  if(!pareja)return null;
  extremosMapa=pareja.map(nombre=>unico(p,nombre,true));
  if(local?.some((n,i)=>n&&n!==extremosMapa[i]))return null;
 }
 const [de,para]=extremosMapa||[];
 if(!de||!para||impedimentoFlecha(p,de.id,para.id)||cierraCiclo(p,de.id,para.id))return null;
 const plano=proporEdicaoTutor(p,[{op:'conectar',de:de.id,para:para.id}]);
 if(plano.error)return null;
 return {de:de.title,para:para.title,plano,cancelar:()=>cancelarEdicaoTutor(plano)};
}

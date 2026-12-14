import {sinOrden,sinCierre} from './mapa-procesos.js?v=lienzo-1';
import {pedidoCiclo} from './mapa-estructura-ciclo.js?v=lienzo-1';
import {referenciaNueva} from './mapa-tutor-edicao.js';
import {accionesDeEstructura,planEstructura} from './mapa-estructura.js?v=lienzo-1';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {indiceRamas} from './mapa-estructura-destino.js';
import {pedidoNodos,proponerRamas} from './mapa-chat-ramas.js?v=lienzo-1';
import {nomesCores} from './mapa-efeitos.js?v=universo-3';
import {familiaMapa} from './mapa-familias.js?v=orden-4';
import {esPedidoOrganizar,organizarFamilia} from './mapa-tutor-organizar.js?v=orden-4';

// Apenas instruções literais escritas pelo aluno. O resultado usa a mesma
// prévia e a mesma confirmação das propostas do ChatGPT, sem alterar a página.
const chave=s=>s.trim().replace(/\s+/gu,' ').toLowerCase().normalize('NFD')
 .replace(/[\u0300-\u0302\u0308]/gu,'').normalize('NFC');
const foco=/^(?:(?:est[ae]|ess[ae]) (?:n[oó]|nodo|ram[oa]|tema|t[oó]pico)|(?:[oa] |el |la )?(?:n[oó]|nodo|ram[oa]|tema|t[oó]pico) selec{1,2}ionad[oa])$/iu;
const citacao=/^\uE000(\d+)\uE000$/u;
const separar=/ *, *(?:(?:e|y) )?| (?:e|y) /iu;
const complemento=/^(?:sobre|acerca|con|com|que|explicando|resumiendo|resumindo|relacionad[oa]s?|algo|outro|otro|un[ao]?|um[a]?|isso|eso|essa?|esta?|a resposta|la respuesta|de acordo|seg[uú]n|a partir|o que|lo que)\b| (?:para|pra|debajo|abaixo|sob|bajo|depois|entonces|em|en|no|na|neste|nesse|dentro|acima|sobre|como|sem|sin|seg[uú]n|com|con|ou|o) /iu;

export function comandoTutor(p,idFoco,pedido){
 const atual=p.nodes.find(n=>n.id===idFoco);
 if(!atual||typeof pedido!=='string'||/\uE000/u.test(pedido))return null;
 if(esPedidoOrganizar(pedido))return organizarFamilia(p);
 // Los pasos escritos por el alumno no necesitan una segunda consulta.
 // Una frase abierta («creá el ciclo de…») sigue hacia el Tutor y el PDF.
 const ciclo=pedidoCiclo(pedido);
 if(ciclo){
  if(ciclo.error)return ciclo;
  const titulo=ciclo.titulo||'Ciclo';
  const iguales=ciclo.titulo&&p.nodes.filter(n=>n.parent===atual.id&&chave(n.title)===chave(titulo));
  if(iguales?.length>1)return {error:'Hay varios ciclos con ese nombre. Seleccioná el que querés ampliar.'};
  const base=ciclo.titulo?(chave(atual.title)===chave(titulo)?atual:iguales[0]):
   atual.parent?atual:indiceRamas(p).cabecera(atual,'ciclo');
  if(base?.error)return base;
  const altas=base?[]:[{op:'criar',pai:atual.id,titulo,ref:'$1'}];
  const ids=ciclo.titulos.map(titulo=>{
   const ref='$'+(altas.length+1);
   altas.push({op:'criar',pai:base?.id||'$1',ref,titulo});
   return ref;
  });
  return ubicarAltas(p,[...altas,{op:'sequencia',ids,nombre:titulo.slice(0,80),cerrado:ciclo.cerrado}],pedido);
 }
 if(/[\r\n]/u.test(pedido))return null;
 if(/se(?:qu[eê]|cue)ncia/iu.test(pedido)&&/(?:→|⇒|⟶|->)/u.test(pedido)){
  const plan=proponerRamas(p,idFoco,pedido);
  if(plan?.estructura?.relaciones)return accionesDeEstructura(plan.estructura);
  return plan?.error?plan:null;
 }
 const alta=pedidoNodos(pedido);
 if(alta){
  // «Hacé los nodos» retoma la charla. «Sobre el ciclo» pide contenido,
  // no es un nombre. Las comillas permiten escribir un título literal.
  if(alta.sinTitulos||alta.anterior||/"\s*"|“\s*”|«\s*»|'\s*'/u.test(alta.pedido))return null;
  const abierto=alta.pedido.replace(/"[^"]*"|“[^”]*”|«[^»]*»|'[^']*'/gu,'_');
  if(/[?"“”«»'¿;!]|\.\s|(?:, *| (?:e|y) )(?:despu[eé]s|depois|conect\w*|borr\w*|marc\w*|elimin\w*|cre\w*|cri\w*|expli\w*|apag\w*)\b/iu.test(abierto)||
   / (?:sobre|para|seg[uú]n|con base|com base|a partir de|a respeito|del pdf|do pdf|que|explicando|resumiendo|resumindo)\b/iu.test(abierto)||
   /chamad[ao] .+ no /iu.test(abierto)||
   /^(?:de |del |da |do |con |com |los |las |principales\b|principais\b|necesarios\b|que\b|relacionados?\b|basad[oa]s?\b)/iu.test(alta.parte||''))return null;
  const plan=proponerRamas(p,idFoco,alta.pedido,{literal:true});
  if(!plan||plan.type==='delete'||plan.estructura?.recorrido)return null;
  if(plan.error)return plan;
  if(plan.estructura)return accionesDeEstructura(plan.estructura);
  const altas=plan.titles.map(titulo=>({op:'criar',pai:plan.parentId,titulo}));
  if(plan.parentId!==p.nodes[0].id||/ (?:debajo de|bajo|dentro de|abaixo de|debaixo de|sob|en|em) /iu.test(abierto))return altas;
  try{return ubicarAltas(p,altas)}
  catch(e){return {error:e.message}}
 }
 // Os separadores de uma lista ou uma preposição podem fazer parte do título.
 const aspas=[];
 const s=pedido.normalize('NFC').trim()
  .replace(/"([^"]+)"|“([^”]+)”|«([^»]+)»|'([^']+)'/gu,
   (_,a,b,c,d)=>'\uE000'+(aspas.push((a??b??c??d).trim())-1)+'\uE000')
  .replace(/\s+/gu,' ').replace(/^por favor,? /iu,'').replace(/[.!]$/u,'').replace(/,? por favor$/iu,'');
 if(!s||/[?"“”«»'¿;!]/u.test(s)||/\. /u.test(s))return null;
 const literal=valor=>{
  const m=valor.match(citacao);
  if(m)return aspas[m[1]];
  if(valor.includes('\uE000')||separar.test(valor)||complemento.test(valor))return null;
  return valor;
 };
 let erro=null;
 function resolver(alvo){
  if(foco.test(alvo))return atual;
  const nome=alvo.replace(/^(?:(?:o|a|el|la) )?(?:n[oó]|nodo|ram[oa]|tema|t[oó]pico) /iu,'');
  const entreAspas=nome.match(citacao);
  if(!entreAspas&&nome.includes('\uE000'))return null;
  const termos=entreAspas?[aspas[entreAspas[1]]]:[nome,alvo];
  const nomes=new Set(termos.map(chave));
  const candidatos=p.nodes.filter(n=>nomes.has(chave(n.title)));
  if(candidatos.length>1)erro={error:'Hay más de un nodo con ese nombre. Seleccioná el que querés y escribí “este nodo”.'};
  return candidatos.length===1?candidatos[0]:null;
 }
 let m=s.match(/^(?:renome(?:ie|ia|ar)|renombr[aá]r?|mud[ae] o nome de|cambi[aá] el nombre de) (.+?) (?:para|pra|a|por) (.+)$/iu);
 if(m){
  const id=resolver(m[1])?.id,titulo=literal(m[2]);
  return id&&titulo?[{op:'renomear',id,titulo}]:erro;
 }
 m=s.match(/^(mov[aée]|mover|mueve|(?:des)?(?:conect(?:e|[aá]r?)|lig(?:a|ue))) (.+?) (?:para|pra|a|ao|com|con|de|do|da|del|sob|bajo|debajo de|abaixo de) (.+)$/iu);
 if(m){
  const de=resolver(m[2])?.id,para=resolver(m[3])?.id;
  if(!de||!para)return erro;
  if(/^m/iu.test(m[1]))return [{op:'mover',id:de,pai:para}];
  return [{op:/^des/iu.test(m[1])?'desconectar':'conectar',de,para}];
 }
 m=s.match(/^(des)?mar(?:que|c[aá]r?) (.+?) (?:como |na |en (?:la )?|para )?(ess?encial|mem[oó]ria)$/iu);
 if(m){
  const id=resolver(m[2])?.id;
  return id?[{op:/^m/iu.test(m[3])?'memoria':'essencial',id,valor:!m[1]}]:erro;
 }
 m=s.match(/^(?:apag(?:ue|ar?)|exclu(?:a|ir)|remov[ae]r?|borr[aá]r?|elimin[aeá]r?) (.+)$/iu);
 if(m){
  if(/^(?:a |la )?nota$/iu.test(m[1]))return [{op:'anotar',id:idFoco,nota:''}];
  const id=resolver(m[1])?.id;
  return id?[{op:'apagar',id}]:erro;
 }
 m=s.match(/^(?:anot[aeá]r?|(?:adicion[ae]r?|agreg[aá]r?) (?:(?:a|uma|la|una) )?nota) *:? (.+)$/iu);
 if(m){
  const linha=literal(m[1]);
  return linha?[{op:'anotar',id:idFoco,nota:[atual.note,linha].filter(Boolean).join('\n')}]:null;
 }
 m=s.match(/^(?:mud[ae]|alter[ae]|ajust[aeá]|cambi[aá]) (?:a |o |el )?(cor|color|tamanho|tamaño) (?:de |do |da |del |d(?=es))(.+?) (?:para|pra|a) (\p{L}+|\d{2,3} ?%)$/iu);
 if(m){
  const id=resolver(m[2])?.id;
  if(!id)return erro;
  if(/^t/iu.test(m[1]))return m[3].endsWith('%')?[{op:'tamanho',id,valor:parseInt(m[3],10)}]:null;
  const valor=nomesCores.findIndex(c=>chave(c)===chave(m[3]));
  return valor<0?null:[{op:'cor',id,valor}];
 }
 const grupo=s.match(/^agrup[aeá]r? (.+?) (?:como|em|en) (.+)$/iu);
 const lista=grupo||s.match(/^(?:cri[ae]r?|cre[aá]r?) (?:(?:uma|una|a|la) )?se(?:qu[eê]|cue)ncia *:? (.+)$/iu);
 if(lista){
  const nomes=lista[1].split(separar);
  if(nomes.length>30)return null;
  const ids=nomes.map(v=>resolver(v)?.id);
  if(ids.length<2||!ids.every(Boolean))return erro;
  if(!grupo)return [{op:'sequencia',ids}];
  const titulo=literal(grupo[2]);
  return titulo?[{op:'agrupar',ids,titulo}]:null;
 }
 return null;
}

// Las altas de la IA pueden invertir la jerarquía (Clínica › VHS-1).
// Reunir cada camino completo para usar el mismo plan que las respuestas.
// Los destinos reales elegidos, permisos y notas no deben perderse.
function altasFamilia(p,acciones,pedido){
 const raiz=p.nodes[0],refs=new Map(),hojas=new Set();
 for(const a of acciones){
  const anterior=refs.get(a.pai);
  if(a.pai!==raiz.id&&!anterior||!a.titulo.trim()||a.titulo.length>120||a.titulo.includes('›')||
     'ref' in a&&(!referenciaNueva(a.ref)||refs.has(a.ref))||
     'nota' in a&&(typeof a.nota!=='string'||a.nota.length>16000)||
     Object.keys(a).some(k=>!['op','pai','titulo','nota','ref'].includes(k)))return acciones;
  if(anterior?.nota)return acciones;
  const hoja={titulo:anterior?anterior.titulo+' › '+a.titulo:a.titulo,nota:a.nota};
  if(a.ref)refs.set(a.ref,hoja);
  hojas.delete(anterior);hojas.add(hoja);
 }
 const plan=planEstructura(p,raiz.id,[...hojas],{tutor:true,auto:true,lista:true,rutasTutor:true,pregunta:pedido,contexto:{pregunta:pedido}});
 if(plan?.error)throw Error(plan.error);
 return plan?.estructura?accionesDeEstructura(plan.estructura):acciones;
}

// Un pedido explícito y los lotes mixtos conservan sus operaciones. En un
// lote de creación, una referencia a un contenedor repetido puede apuntar
// al original. Nunca se reemplazan sus notas ni se ejecuta texto del modelo.
export function ubicarAltas(p,acciones,pedido=''){
 // El editor puede volver a proponer un paso que ya estaba en la rama.
 // Recuperar su ID solamente con padre y nombre inequívocos, sin perder
 // una nota nueva ni redirigir operaciones que muevan o borren contenido.
 if(acciones.some(a=>a.op==='sequencia')&&acciones.every(a=>['criar','sequencia','conectar','essencial'].includes(a.op))){
  const refs=new Map(),usadas=new Set(),lote=[],nuevas=new Map();
  const ciclo=/\b(?:sub)?ciclos?\b/u.test(chave(pedido))||acciones.some(a=>a.op==='sequencia'&&a.nombre);
  const soloRamas=ciclo&&sinOrden(pedido),abierto=ciclo&&sinCierre(pedido);
  let rutas=0;
  for(const a of acciones){
   if(soloRamas&&a.op!=='criar')continue;
   if(a.ref&&usadas.has(a.ref))return acciones;
   if(a.ref)usadas.add(a.ref);
   const b={...a},resolver=id=>refs.get(id)||id;
   for(const k of ['pai','de','para','id'])if(k in b)b[k]=resolver(b[k]);
   if(Array.isArray(b.ids))b.ids=b.ids.map(resolver);
   if(b.op==='sequencia'&&ciclo){
    rutas++;
    if(!Object.hasOwn(b,'nombre'))b.nombre=rutas===1?'Ciclo':'Ruta '+rutas;
    // Sólo una vuelta explícita al primer nodo equivale a un cierre.
    if(Array.isArray(b.ids)&&b.ids.length>2&&b.ids[0]===b.ids.at(-1)&&(!Object.hasOwn(b,'cerrado')||b.cerrado===true)){
     b.ids.pop();b.cerrado=true;
    }
    if(abierto)b.cerrado=false;
   }
   if(a.op==='criar'&&typeof a.titulo==='string'&&referenciaNueva(a.ref)&&
      Object.keys(a).every(k=>['op','ref','pai','titulo','nota'].includes(k))){
    const mismos=p.nodes.filter(n=>n.parent===b.pai&&chave(n.title)===chave(a.titulo));
    if(mismos.length===1&&(a.nota===undefined||a.nota===''||a.nota===mismos[0].note)){
     refs.set(a.ref,mismos[0].id);continue;
    }
    // Una bifurcación puede volver a presentar la etapa común con otra
    // referencia. Unificar sólo dentro del mismo padre y sin perder notas.
    if(ciclo&&!mismos.length){
     const clave=JSON.stringify([b.pai,chave(a.titulo)]),otra=nuevas.get(clave);
     if(otra&&(a.nota===undefined||a.nota===''||otra.nota===a.nota)){
      refs.set(a.ref,otra.ref);continue;
     }
     nuevas.set(clave,b);
    }
   }
   lote.push(b);
  }
  return lote;
 }
 const raiz=p.nodes[0];
 if(!acciones.every(a=>a.op==='criar'&&typeof a.titulo==='string')||
    !acciones.some(a=>a.pai===raiz.id)||/\b(?:centro|central|raiz|raíz|primer nivel|primeiro nivel|principales|principais)\b/iu.test(pedido))return acciones;
 if(familiaMapa(p)){
  if(/\b(?:debajo de|bajo|dentro de|abaixo de|debaixo de|sob|en (?:el nodo|la rama)|no (?:nó|ramo))\s/iu.test(pedido))return acciones;
  if(acciones.some(a=>'ref' in a))return altasFamilia(p,acciones,pedido);
 }
 if(acciones.every(a=>a.pai===raiz.id&&!a.ref&&Object.keys(a).every(k=>['op','pai','titulo','nota'].includes(k))&&
    (a.nota===undefined||typeof a.nota==='string'))){
  const plan=planEstructura(p,raiz.id,acciones,{auto:true,pregunta:pedido});
  if(plan?.error)throw Error(plan.error);
  if(plan?.estructura)return accionesDeEstructura(plan.estructura);
 }
 const indice=indiceRamas(p),refs=new Map(),resultado=[];
 for(const a of acciones){
  const pai=refs.get(a.pai)||a.pai;
  const padre=p.nodes.find(n=>n.id===pai);
  if(!padre){resultado.push(a);continue}
  if(a.ref&&!a.nota&&acciones.some(h=>h.pai===a.ref)){
   const categoria=categoriaTitulo(a.titulo);
   const repetido=categoria?indice.cabecera(padre,categoria):indice.exacto(padre,a.titulo);
   if(repetido?.error)throw Error(repetido.error);
   if(repetido){refs.set(a.ref,repetido.id);continue}
  }
  if(padre===raiz&&!categoriaTitulo(a.titulo)){
   const destino=indice.destino(raiz,{titulo:a.titulo,nota:a.nota,pregunta:pedido});
   if(destino.error)throw Error(destino.error);
   if(destino.padre){resultado.push({...a,pai:destino.padre.id});continue}
  }
  resultado.push({...a,pai});
 }
 return resultado;
}

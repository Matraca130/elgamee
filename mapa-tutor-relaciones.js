import {impedimentoFlecha} from './mapa-modelo.js?v=dictado-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {normalizar} from './mapa-preguntas-indice.js';

// Esta señal sólo indica cuándo merece la pena buscar una propuesta.
// No prueba que el texto del alumno sea correcto ni autoriza una edición.
const vinculo=/\b(?:relacion\w*|relacao|relacoes|vincul\w*|conect\w*|conexion|conexao|asocia\w*|associa\w*|enlaz\w*|ligacao|liga[rm]?|ligue|uni|unir)\b/;
const contraste=/\b(?:compar(?:a|e|ar|acion|acao|ativa?[os]?|ando)|diferenc\w*|diferent\w*|distingu\w*|en cambio|ja [oa]|mientras que|enquanto|versus|vs|(?:[ye]|pero|mas) (?:(?:el|la|[ao]) )?(?:otr|outr)[oa]s?)\b/;
const explicacion=/\b(?:porque|por que|por qual|debido a|se debe a|se deve a|por eso|por isso|causa[nr]?|provoca[nrm]?|producen?|produz|lleva a|leva a|origina[nm]?|explica[nmr]?|da lugar a|resulta en|resulta em|consecuencia|consequencia|como (?:se |isso |esto )?(?:puede|pode|afecta|afeta|influye|influi))\b/;
const duda=/\b(?:no (?:me acuerdo|recuerdo|se (?:si|que|cual))|nao (?:me )?(?:lembro|sei (?:se|que|qual))|al reves|ao contrario|corrig\w*|correg\w*|correccion|correcao|me equivoque|me confundi|confundo|me falta|complet(?:a|e|ar|ame|alo|ala))\b/;
const incompleto=/\b(?:tienen?|tem|tinha|presentan?|apresenta|poseen?|possui|seria|es|son) (?:el|la|los|las|un|una|[oa]s?|um|uma)$/;
const negado=/\b(?:no|nao|sin|sem) (?:se |me |lo |la |o )?(?:quiero |quero |hay |hay que |tiene |tem |esta )?(?:que )?(?:relacion|relacao|vincul|conect|enlaz|compar|corrig|correg|asoci|associ|lig)/;

export function indicioRelacion(texto){
 const s=normalizar(texto||'');
 if(!s.includes(' ')||negado.test(s))return false;
 return vinculo.test(s)||contraste.test(s)||explicacion.test(s)||duda.test(s)||incompleto.test(s)||
  /(?:\.{3}|…)[\s*]*$/u.test(texto)||tema.test(s)&&rasgo.test(s);
}

// Sólo dos extremos inequívocos. No convertir la mera coaparición de
// palabras, ni una hipótesis de causalidad, en una afirmación del Atlas.
function enlaceExplicito(p,foco,texto){
 const clave=t=>String(t).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[−–]/gu,'-')
  .replace(/[^\p{L}\p{N}+-]+/gu,' ').trim().replace(/^(?:la|el|las|los|[ao]s?) /u,'');
 const s=clave(texto).replace(/^(?:como |(?:cual|qual) (?:es la |e a )|quiero |quero |por favor )/,'');
 const partes=s.match(/^(?:relacion|relacao|conexion|conexao|vinculo) entre (.+) (?:y|e) (.+)$/)||
  s.match(/^(?:relaciona|relacione|conecta|conecte|vincula|vincule|enlaza|liga|ligue|uni|unir|conectar|relacionar|vincular) (.+) (?:con|com|a) (.+)$/)||
  s.match(/^(?:(.+) )?(?:se (?:relaciona|vincula|conecta|asocia|associa)|tiene relacion|tem relacao|esta relacionad[oa]) (?:con|com) (.+)$/);
 if(!partes)return null;
 function resolver(nombre){
  const termino=clave(nombre||'');
  if(!termino||/^(?:est[aeo]|es[aeo]|ist[oa]|isso|ess[ae]|(?:este|ese|esse) (?:nodo|no|punto|ponto))$/.test(termino))return foco;
  const nodos=p.nodes.filter(n=>clave(n.title)===termino);
  return nodos.length===1?nodos[0]:null;
 }
 const a=resolver(partes[1]),b=resolver(partes[2]);
 if(!a||!b||a.parent===b.id||b.parent===a.id||impedimentoFlecha(p,a.id,b.id))return null;
 return {mensaje:'Encontré los dos conceptos en tu mapa.',acciones:[{op:'conectar',de:a.id,para:b.id}]};
}

// La comparación local solo está disponible si la explicación está escrita
// en el propio PDF. Otras redacciones requieren una consulta documentada.
const tema=/\b(?:uncinarias?|uncinariasis|ancilostom(?:iase|iasis)|anquilostom(?:iase|iasis)|necator|n americanus|(?:anc[yi]lostoma|anquilostoma|a) duodenale)\b/;
const rasgo=/\b(?:dientes?|dentes?|placas?|laminas?|capsula (?:bucal|oral)|boca)\b/;
const anemia=/^anemia(?: ferropenica| ferropriva| por (?:falta|deficiencia|deficit) de hierro)?$/;
const especies=[
 ['Necator americanus',/^(?:(?:necator|n) americanus|necator)$/, 'placas cortantes',/^(?:placas|laminas)(?: (?:cortantes|de corte))?$/],
 ['Ancylostoma duodenale',/^(?:(?:anc[yi]lostoma|anquilostoma)(?: duodenale)?|a duodenale)$/, 'dos pares de dientes',/^(?:(?:dos|dois|2) pares de )?(?:dientes|dentes)$/]
];
function pasajeComparacion(fonte,clinica){
 const morfologia=/(?:^|[.!;]\s+)(Necator americanus (?:tiene|presenta|posee) placas cortantes\. (?:Los dos pares de dientes son de Ancylostoma duodenale|Ancylostoma duodenale (?:tiene|presenta|posee) dos pares de dientes)\.)( Al fijarse al intestino, ambos pueden causar pérdida crónica de sangre y anemia ferropénica\.)?/iu;
 for(const doc of [fonte,...(fonte?.complementos||[])]){
  if(!doc?.titulo||!Number.isInteger(doc.pagina)||doc.pagina<1)continue;
  const match=doc.snippet?.replace(/\s+/g,' ').trim().match(morfologia);
  if(match&&(!clinica||match[2]))return match[1]+(clinica?match[2]:'')+' · '+doc.titulo+' · p. '+doc.pagina;
 }
}
function uncinarias(p,foco,s,indice,camino,fonte){
 const base=camino.find(n=>tema.test(normalizar(n.title))&&normalizar(n.title).split(' ').length<=5)||p.nodes[0];
 const buscar=(n,patron)=>n&&indice.buscar(n,h=>patron.test(normalizar(h.title)),foco);
 const morfo=indice.cabecera(base,'morfologia',foco);
 if(morfo?.error)return null;
 const capsula=buscar(morfo||base,/^capsula (?:bucal|oral)$/);
 if(capsula?.error)return null;
 const acciones=[];
 function crear(pai,titulo){
  const ref='$'+(acciones.length+1);
  acciones.push({op:'criar',pai,titulo,ref});
  return ref;
 }
 const rama=capsula||morfo;
 const padre=rama?.id||crear(base.id,'Morfología');
 const rasgos=[];
 for(const [nombre,identidad,detalle,patron] of especies){
  const combinado=nombre+' · '+detalle;
  const existente=rama&&indice.exacto(rama,combinado,foco);
  if(existente?.error)return null;
  if(existente){rasgos.push(existente.id);continue}
  const especie=buscar(rama,identidad);
  if(especie?.error)return null;
  const previo=buscar(especie||rama,patron);
  if(previo?.error)return null;
  // Un rasgo suelto bajo la otra especie no sirve de referencia.
  const correcto=previo&&(especie||!indice.camino(previo).some(n=>n!==base&&especies.some(([,re])=>re.test(normalizar(n.title)))));
  const titulo=especie?detalle[0].toUpperCase()+detalle.slice(1):combinado;
  rasgos.push(correcto?previo.id:crear(especie?.id||padre,titulo));
 }
 const efecto=buscar(base,anemia);
 if(efecto?.error)return null;
 const clinica=indice.cabecera(base,'clinica',foco);
 const pideClinica=camino.includes(clinica)||/\b(?:anemia|ferropenia|clinica|sangrado|sangramento|sangre|sangue)\b/.test(s);
 let destino=efecto?.id;
 if(!destino&&pideClinica){
  if(clinica?.error)return null;
  destino=crear(clinica?.id||crear(base.id,'Clínica'),'Anemia ferropénica');
 }
 if(destino){
  const sangrado=buscar(efecto,/^(?:fijacion intestinal y perdida de sangre|(?:perdida|perda) (?:cronica )?de (?:sangre|sangue)|(?:ambas especies provocan )?sangrado|sangramento)(?: persistente| cronico| intestinal)?(?: por los anticoagulantes)?$/);
  if(sangrado?.error)return null;
  const para=sangrado?.id||crear(destino,'Fijación intestinal y pérdida de sangre');
  for(const de of rasgos)if(de.startsWith('$')||para.startsWith('$')||!impedimentoFlecha(p,de,para))acciones.push({op:'conectar',de,para});
 }
 if(!acciones.length)return null;
 const mensaje=pasajeComparacion(fonte,!!destino);
 return mensaje?{mensaje,acciones}:null;
}

// Detectar la intención no alcanza para mostrar una corrección.
export function comparacionLocal(p,focoId,texto){
 const s=normalizar(texto),morfo=/\bmorfo(?:logia)?\b/.test(s);
 if(!rasgo.test(s)&&!morfo)return false;
 if(tema.test(s))return true;
 const foco=p.nodes.find(n=>n.id===focoId);
 if(!foco)return false;
 const camino=indiceRamas(p).camino(foco).map(n=>normalizar(n.title));
 return camino.some(t=>tema.test(t))&&(contraste.test(s)||duda.test(s)||
  morfo&&vinculo.test(s)&&camino.some(t=>anemia.test(t)));
}

export function relacionLocal(p,focoId,texto,fonte){
 if(!indicioRelacion(texto))return null;
 const foco=p?.nodes?.find(n=>n.id===focoId);
 if(!foco)return null;
 const s=normalizar(texto);
 if(fonte&&comparacionLocal(p,focoId,texto)){
  const indice=indiceRamas(p);
  return uncinarias(p,foco,s,indice,indice.camino(foco),fonte);
 }
 return vinculo.test(s)?enlaceExplicito(p,foco,texto):null;
}

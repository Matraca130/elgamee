import {entradas} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {miembros,nombreTema,normalizar,secciones,temaSolicitado} from './mapa-preguntas-indice.js';
import {aliasRama,miembrosFamilia} from './mapa-familias.js?v=orden-4';
import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria} from './mapa-estructura-temas.js';
import {delEje,primerEje,preguntaEnFoco} from './mapa-tutor-foco.js?v=objetivos-2';
import {pesoParcial} from './mapa-tutor-orientar.js?v=orden-4';

// Las rondas de parciales se organizan por consignas, incluso las de grupo.
const materias={
 parasitologia:{
  nombre:'los parásitos',grupos:['Protozoos','Helmintos','Ectoparásitos'],
  temas:['parasitologia','helmintos','protozoos','ectoparasitos','cestodos','trematodos','geohelmintos','uncinarias','apicomplejos','loeffler']
 },
 virologia:{
  nombre:'los virus',grupos:['Virus'],
  temas:['virologia','herpes','hepatitis','vih','arbovirus','influenza','respiratorios']
 }
};
const ejes=['ciclo','morfologia','diagnostico','clinica','patogenia','transmision','prevencion','epidemiologia','tratamiento','hospedadores','genoma','habitat'];
const objetivos=new Map();
for(const [materia,datos] of Object.entries(materias))for(const eje of ejes){
 const titulo=eje==='ciclo'?(materia==='parasitologia'?'Ciclos':'Replicación'):etiquetaCategoria(eje);
 objetivos.set('objetivo:'+materia+':'+eje,{materia,eje,nombre:titulo+' de '+datos.nombre});
}

export const nombreObjetivo=id=>objetivos.get(id)?.nombre||'';

// Exigir un pedido de estudio completo. Una frase dentro de una respuesta,
// una duda o el nombre de una especie no deben redirigir el recorrido.
const inicio=/^(?:(?:ahora|agora|por favor|tutor|quiero|quero|quisiera|gostaria de|me gustaria|vamos a|vamos|podemos|podes|pode|me|que) )*(?:ver|estudiar|estudar|estudiemos|repasar|repasemos|revisar|revisemos|rever|practicar|practiquemos|praticar|treinar|preguntame|preguntarme|pergunte|tomame|repaso de) /;
export function objetivoColectivo(texto){
 if(typeof texto!=='string'||/[¿?]/.test(texto))return '';
 const s=normalizar(texto).replace(/ (?:por favor|desde cero|do zero)$/,'')
  .replace(/ (?:con|com) (?:las |as )?(?:preguntas|perguntas|questoes) (?:de (?:los )?parciales|de (?:las )?pruebas|de provas)(?: anteriores| pasad[oa]s| passadas)?$/,'')
  .replace(/ (?:lo que (?:ya )?(?:tomaron|preguntaron|cayo)|o que (?:ja )?caiu|(?:las )?preguntas (?:de parciales(?: anteriores)?|que (?:ya )?(?:tomaron|cayeron|hicieron))) (?:sobre|de) /,' ');
 if(!inicio.test(s))return '';
 const pedido=s.replace(inicio,'').replace(/^(?:(?:solo|so|sobre|apenas|todos|todas|el|los|la|las|o|os|a|as) )+/,'');
 const partes=pedido.match(/^(.+?) (?:de|dos|das|en|em|para) (?:(?:todos|todas) )?(?:(?:los|os|as|las) )?(parasitos|parasitas|virus)$/);
 if(!partes)return '';
 const materia=partes[2]==='virus'?'virologia':'parasitologia';
 const titulo=partes[1].replace(/^ciclos\b/,'ciclo').replace(/^(ciclo (?:biologico|evolutivo|replicativo|vital))s$/,'$1')
  .replace(/^(diagnostico|morfologia|genoma|patogenia|tratamiento|tratamento)s$/,'$1');
 const eje=categoriaTitulo(titulo);
 const id='objetivo:'+materia+':'+eje;
 return objetivos.has(id)?id:'';
}

function temaDe(q,materia){
 const {grupos,temas}=materias[materia];
 const directos=q.temas.filter(t=>!q.afines?.includes(t));
 const especie=t=>grupos.includes((entradas.get(t)||personajes.get(t))?.grupo);
 const generales=directos.filter(t=>temas.includes(t));
 const agentes=directos.filter(especie);
 // En una consigna de grupo, las especies añadidas por el índice son
 // ejemplos. No elegir una de ellas como si fuera el tema de la consigna.
 if(agentes.length<=1)return agentes[0]||generales[0];
 // Cuando la pregunta compara agentes, abrir el mencionado primero y no
 // el primero según el orden alfabético de las etiquetas del índice.
 const texto=' '+normalizar(q.pregunta).replace(/\bapicomplexa\b/g,'apicomplejos')+' ';
 let tema=generales.includes(materia)?materia:generales[0]||agentes[0],pos=Infinity;
 for(const t of [...agentes,...generales]){
  const nombre=normalizar(nombreTema(t));
  const termino=/ [a-z0-9]$/.test(nombre)?nombre:nombre.match(/^[a-z]{6,}\b/)?.[0]||nombre;
  const indice=texto.indexOf(' '+termino+' ');
  if(indice>=0&&indice<pos){tema=t;pos=indice}
 }
 return tema;
}

function pertinencia(eje,materia,texto){
 if(eje!=='ciclo')return delEje(eje,texto)?1:0;
 const s=normalizar(texto);
 if(/\bciclos?\b/.test(s)&&!(materia==='virologia'&&/\bciclos? (?:celular|selvatico|urbano|de transmision)\b/.test(s)))return /\b(?:describi|reconstrui|explica|desarrolla|recorre|dibuja) (?:el |los |su |sus |distintos )*ciclos?\b/.test(s)?3:2;
 // Una etapa clínica o serológica no es una etapa de la replicación.
 if(materia==='virologia'){
  if(/\b(?:replicacion|infeccion viral productiva)\b/.test(s))return 2;
  return /\b(?:replica[nr]?|retrotranscripcion|transcripcion|gemacion|ensamblaje|desnudamiento|integracion del (?:adn|genoma))\b/.test(s)?1:0;
 }
 return /\b(?:estadios?|formas? (?:evolutivas?|infectantes?)|hospedador(?:es)? (?:definitiv\w*|intermediari\w*|paratenic\w*)|mudas?|eclosion|esporulacion|se multiplica\w*|autoinfeccion|monoxen\w*|heteroxen\w*)\b/.test(s)?1:0;
}

export function preguntasObjetivo(id,banco=[]){
 const objetivo=objetivos.get(id);
 if(!objetivo)return [];
 const {materia,eje}=objetivo;
 const opciones=[];
 for(const q of banco){
  if(!q?.pregunta||q.incompleta||/\[incompleta\]/i.test(q.pregunta)||!q.temas?.length)continue;
  const temaObjetivo=temaDe(q,materia);
  if(!temaObjetivo)continue;
  const peso=pertinencia(eje,materia,q.pregunta);
  if(peso)opciones.push({q,temaObjetivo,peso});
 }
 // El banco ya reunió las fuentes mixtas. La copia conserva la referencia
 // y el ID original sin modificar los filtros de Preguntas por tema.
 return opciones.sort((a,b)=>Number(!!b.q.parcial)-Number(!!a.q.parcial)||b.peso-a.peso)
  .map(({q,temaObjetivo})=>({...q,temaObjetivo}));
}

// Mismo orden que «Preguntas por tema». Una ficha por agente, aunque
// tenga varios estadios. Los vectores tienen su propio recorrido.
const catalogo=[...new Set(secciones.slice(1).flatMap(([,ids])=>ids))];
const tipo=id=>(entradas.get(id)||personajes.get(id))?.grupo;
const grupos=new Map(),nombres=new Map();
const clave=s=>normalizar(s).replace(/\b(hsv|vhs|vhh|hhv|vih|hiv)([1-8])\b/g,'$1 $2');
function incluir(id,titulo,ids,...alias){
 grupos.set(id,{titulo,ids});
 for(const nombre of [titulo,...alias])nombres.set(clave(nombre),id);
}
for(const id of miembros.keys()){
 const ids=miembrosFamilia(id).filter(k=>id!=='arbovirus'||tipo(k)==='Virus');
 incluir(id,nombreTema(id),ids,...aliasRama(id,id));
}
for(const [titulo,ids] of secciones){
 if(titulo==='Arbovirus y hantavirus')incluir('virus-zoonoticos','virus zoonóticos',ids.filter(k=>tipo(k)==='Virus'),titulo);
 if(!['Intestinales','Tisulares','Zoonóticos'].includes(titulo))continue;
 const pt={Intestinales:'intestinais',Tisulares:'teciduais',Zoonóticos:'zoonóticos'}[titulo];
 incluir(clave(titulo),'parásitos '+titulo.toLowerCase(),ids.filter(k=>tipo(k)!=='Vectores'),titulo,pt,'parasitas '+pt);
}
incluir('parasitologia','parásitos',catalogo.filter(k=>['Protozoos','Helmintos','Ectoparásitos'].includes(tipo(k))),'parasitas','parasitología','parasitarios');
incluir('virologia','virus',catalogo.filter(k=>tipo(k)==='Virus'),'virología');
for(const id of ['helmintos','protozoos','vectores']){
 incluir(id,nombreTema(id),catalogo.filter(k=>clave(tipo(k))===id),...({protozoos:['protozoarios'],vectores:['vetores']}[id]||[]));
}
const noNematodos=new Set([...miembros.get('cestodos'),...miembros.get('trematodos')]);
incluir('nematodos','nematodos',grupos.get('helmintos').ids.filter(k=>!noNematodos.has(k)),'nematodes','nematoides');
for(const id of catalogo){
 const titulo=nombreTema(id);
 const curso=entradas.has(id)&&identificar(titulo);
 for(const nombre of [...aliasRama(null,id),...(curso?.termos||[])])nombres.set(clave(nombre),id);
}
// El nombre más largo consume al corto: «virus respiratorios» no significa
// todos los virus, y «hepatitis B» no incluye los demás tipos.
const agentes=new RegExp('\\b(?:'+[...nombres.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).join('|')+')\\b','g');
const prefijo=/^(?:(?:ahora|agora|hoy|hoje|por favor|tutor|atlas|yo|eu|bueno|entonces|mi objetivo es|meu objetivo e) )+/;
const estudiar=/^(?:(?:quiero|quisiera|necesito|quero|preciso|me gustaria|gostaria de|vamos a|vamos|podemos) )?(?:(?:que (?:voce )?me (?:guies|guie|ayudes|ajude) (?:a|para)|ayudame a|me ajude a|guiame para) )?(?:estudiar|estudar|estudiemos|repasar|repasemos|revisar|revisemos|ver|veamos|aprender|practicar|praticar|practiquemos|treinar|recorrer|dominar|memorizar|guiame|me guie|preguntame|pergunte|repaso de|revisao de) /;
const otroPedido=/\b(?:parcial(?:es)?|provas?|vacun\w*|vacin\w*|preguntas|perguntas|pista|dica|respuesta|resposta|corregime|mapa|nodos?|ramas?|ramos?|agreg\w*|adicion\w*|crea\w*|cria\w*|organiz\w*|borr\w*|elimin\w*|conect\w*)\b/;
const total=/\b(?:tod[oa]s?|cada|complet[oa]s?)\b/;
const rotulo=/^(?:(?:tod[oa]s|de|del|das?|dos?|la|los|las|el|as|os|a|o|e|y|con|com|cursada|atlas|pdf|apuntes|guia|incluidos?|extras?|biologic[oa]s?|evolutiv[oa]s?|vitales?|vida|clinicas?|diagnosticos?|ciclos?|transmision|transmissao|morfologias?|replicacion|replicacao|estructuras?|estruturas?|sintomas|hospedadores|huespedes|estadios|etapas|formas|infectantes?|evolutivas?|genomas?|proteinas?|patogenia|patogenesis|patogenese|epidemiologia|prevencion|prevencao)(?: |$))+$/;
function pedido(texto){
 if(typeof texto!=='string'||!texto.trim())return;
 const s=clave(texto).replace(prefijo,'')
  .replace(/^(?:(?:quiero|quisiera|necesito) que me (?:guies|lleves) (?:por|con)|(?:guiame|llevame) (?:por|con)|(?:quiero que me )?(?:hagas|haceme|hazme) preguntas (?:sobre|de)|quiero que me preguntes (?:sobre|por)) /,'preguntame ')
  .replace(/^quiero (?:que )?repasemos /,'repasemos ')
  .replace(/\bcada parasit[oa]\b/g,'todos los parasitos')
  .replace(/\b(hepatitis|influenza|vih|hiv) ([1-8abcde]) (?:y|e) ([1-8abcde])\b/g,'$1 $2 y $1 $3')
  .replace(/\bvirus (?:de la|da|de) (hepatitis|hepatite|influenza)\b/g,'$1');
 const accion=estudiar.test(s);
 if(!accion&&!/^(?:tod[oa]s|(?:los |las |os |as )?(?:ciclos|diagnosticos|morfologias|formas|etapas) de tod[oa]s)\b/.test(s))return;
 // Los pedidos explícitos de examen pertenecen a la cola de parciales.
 if(otroPedido.test(s)||/\b(?:lo que (?:ya )?(?:tomaron|preguntaron|cayo)|o que (?:ja )?caiu|questoes de provas)\b/.test(s))return;
 const [incluir,excluir='']=s.split(/\b(?:excepto|salvo|exceto|sin incluir|sem incluir|excluyendo|excluindo) /);
 const [principal,primero='']=incluir.split(/\b(?:empezando|comenzando|comecando|empeza|empecemos|comecemos|arranquemos) (?:por|con|com) /);
 const seleccion=new Set();
 const resto=principal.replace(estudiar,'').replace(agentes,nombre=>{
  seleccion.add(nombres.get(nombre));return ' ';
 }).replace(/\s+/g,' ').trim();
 if(!seleccion.size)return;
 // Un encabezado colectivo puede ser un objetivo. Una afirmación como
 // «todos los parásitos tienen ...» sigue siendo una respuesta.
 if(!accion&&(!rotulo.test(resto)||/[¿?]/.test(texto)))return;
 const eje=/\b(?:formas?|estadios?) (?:infectantes?|infectivos?)\b/.test(resto)?'transmision':primerEje(resto)||categoriaConcepto(resto);
 if(!eje&&/\b(?:documentos?|pdfs?|fuentes?|temas?|apuntes?|notas?|sugerencias?|sugestoes)\b/.test(resto))return;
 const [grupo]=seleccion,conjunto=grupos.get(grupo);
 if(seleccion.size===1&&!eje&&!total.test(resto)&&!conjunto)return;
 if(/\b(?:desde cero|de cero|do zero)\b/.test(s)&&!(total.test(s)&&eje))return;
 const extras=/\b(?:extras?|todo el atlas|todo o atlas|del atlas|do atlas|fuera de (?:la )?cursada|fora da cursada)\b/.test(s)&&!/\b(?:sin|sem|no|nao) (?:incluir |incluso |los |os )*extras?\b/.test(s);
 const ids=new Set();
 for(const id of seleccion){
  const bloque=grupos.get(id);
  const cursada=bloque?.ids.filter(k=>entradas.has(k));
  for(const k of !bloque?[id]:extras||!cursada.length?bloque.ids:cursada)ids.add(k);
 }
 for(const nombre of excluir.match(agentes)||[]){
  const id=nombres.get(nombre);
  for(const k of grupos.get(id)?.ids||[id])ids.delete(k);
 }
 if(!ids.size)return;
 // Las preguntas puntuales usan el foco normal de la rama existente.
 if(ids.size===1&&!total.test(resto)&&/^(?:preguntame|pergunte) /.test(s))return;
 const pedidoInicial=nombres.get(primero.match(agentes)?.[0]);
 const inicio=ids.has(pedidoInicial)?pedidoInicial:'';
 const lista=[...ids],virus=lista.every(k=>tipo(k)==='Virus');
 const accionEje=eje==='ciclo'&&!virus?'Ciclos':etiquetaCategoria(eje,'es',virus?'Virus':'')||'Repaso';
 const asunto=seleccion.size>1?'temas elegidos':grupo==='vih'?'VIH':conjunto?.titulo.toLowerCase()||nombreTema(grupo);
 const alcance=lista.every(k=>entradas.has(k))?'Cursada':lista.some(k=>entradas.has(k))?'Cursada y extras':'Extras';
 return {texto:texto.trim(),grupo:seleccion.size>1?'seleccion':grupo,eje,titulo:accionEje+' de '+asunto+' · '+alcance,lista,inicio};
}

export function esObjetivo(texto){return !!pedido(texto)}

// La pertenencia a una familia también hereda preguntas de otras especies.
// Usar únicamente consignas del agente y eje elegidos, sin copiar el pedido
// ni presentar una práctica local como si hubiera aparecido en un parcial.
function preguntasPorTema(banco,lista,eje){
 const temas=new Set(lista),seleccion=new Map();
 for(const q of banco){
  if(!q?.pregunta||q.incompleta||/\[incompleta\]/i.test(q.pregunta)||!q.temas?.some(k=>temas.has(k)))continue;
  const fichas=q.temas.filter(k=>tipo(k)&&!q.afines?.includes(k));
  // El ciclo de un parásito puede llevar la etiqueta de su vector.
  const ids=fichas.length>1?fichas.filter(k=>tipo(k)!=='Vectores'):fichas;
  if(ids.length!==1||!temas.has(ids[0]))continue;
  const materia=tipo(ids[0])==='Virus'?'virologia':'parasitologia';
  if(!pertinencia(eje,materia,q.pregunta))continue;
  const id=ids[0],s=clave(q.pregunta);
  const central=eje&&primerEje(s)===eje;
  const ciclo=eje==='ciclo'&&/\b(?:ciclos?|replicacion)\b/.test(s);
  const puntos=pesoParcial(q)+(central?18:0)+(ciclo?24:0)+(s.includes(clave(nombreTema(id)))?12:0)-Math.min(10,s.length/35);
  if(!seleccion.has(id)||puntos>seleccion.get(id).puntos)seleccion.set(id,{q,puntos});
 }
 return seleccion;
}
function consigna(nombre,id,eje,q){
 if(q&&!q.opciones&&q.pregunta.length<=140&&clave(q.pregunta).includes(clave(nombre))){
  const inciso=q.pregunta.split(/(?:,| [ye]) (?=explicá|diferenciá|clasificá|describí|señalá|mencioná|justificá|indicá)|(?<=[.?])\s+(?=[¿A-ZÁÉÍÓÚÑ])/u)[0];
  if(delEje(eje,inciso)&&clave(inciso).includes(clave(nombre))&&inciso.length>nombre.length+8)
   return inciso.replace(/([^.?])$/,'$1.');
 }
 if(eje==='ciclo'){
  if(tipo(id)==='Virus')return '¿Cómo comienza el ciclo de replicación de '+nombre+' en la célula?';
  if(['Ectoparásitos','Vectores'].includes(tipo(id)))return '¿Cómo se ordenan los estadios del ciclo de '+nombre+'?';
  return '¿Con qué forma de '+nombre+' empieza el ciclo en el hospedador?';
 }
 const guia=eje&&preguntaEnFoco({foco:{eje}});
 return guia?nombre+' · '+guia:'¿Cómo identificarías a '+nombre+' a partir de sus características?';
}
export function planObjetivo(texto,{tema='',banco=[]}={}){
 const meta=pedido(texto);
 if(!meta)return null;
 const {lista,inicio,...plan}=meta,actual=inicio||temaSolicitado(tema);
 if(lista.includes(actual))lista.unshift(...lista.splice(lista.indexOf(actual),1));
 const elegidas=preguntasPorTema(banco,lista,plan.eje);
 const pasos=lista.map(id=>{
  const nombre=nombreTema(id),q=elegidas.get(id)?.q||null;
  const foco=[nombre,etiquetaCategoria(plan.eje,'es',tipo(id))].filter(Boolean).join(' · ');
  return {tema:id,nombre,foco,pregunta:consigna(nombre,id,plan.eje,q),q};
 });
 return {...plan,pasos};
}

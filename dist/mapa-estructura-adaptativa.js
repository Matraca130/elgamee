// Un encabezado repetido sólo identifica una sección dentro de su rama.
// Los títulos provienen del mapa o del turno actual. No se copian notas
// de otras ramas ni se reescriben apuntes para ajustarlos al esquema.
import {esDevolucion} from './mapa-respuesta-esquema.js?v=previa-1';
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria} from './mapa-estructura-temas.js';
import {eje} from './mapa-estructura-destino.js';
import {esCabeceraFamilia,miembrosFamilia,ramaFamilia,ramasMencionadas,tituloRama} from './mapa-familias.js?v=orden-4';

const clave=t=>normalizar(t||'').replace(/^(?:el|la|los|las|un|una) /,'');
const contiene=(s,k)=>(' '+s+' ').includes(' '+k+' ');
const unica=(opciones,nombre)=>{
 if(opciones.length>1)throw Error('Hay varios destinos para «'+nombre+'». Elegí la rama antes de agregar el dato.');
 return opciones[0];
};
const contenedor=/^(?:(?:por|a) organizar|repaso|revision|revisao|respuesta de la ia|clave de repaso|otros|varios|pendientes?)$/;
export function esCharla(titulo){
 return esDevolucion(titulo)||/^no sé(?:\s|$|[.,])/iu.test(titulo)||/^(?:no (?:me acuerdo|recuerdo|estoy seguro)|nao (?:lembro|sei)|vamos a (?:ver|hablar|estudiar)|primero vamos|quiero (?:saber|ver|que)|me (?:podes|podrias)|podemos seguir|segui preguntando|me parece que|bueno entonces|no tengo claro)\b/.test(clave(titulo));
}

// En un tema libre, reconocer el ámbito mencionado antes de buscar un
// subtítulo. «Lunas de Marte» no debe ir a Tierra aunque sea el único
// planeta que ya tenga una rama «Lunas». También sirve para etapas y casos.
export function ambitoDeRuta(indice,actual,partes,pregunta){
 if(!pregunta||partes.length<2)return;
 const texto=clave(pregunta),primera=clave(partes[0]);
 const aludido=indice.buscar(actual,n=>{
  const nombre=clave(n.title);
  return n!==actual&&!eje(n)&&nombre.length>=3&&!contenedor.test(nombre)&&
   !/[?¿]/.test(n.title)&&nombre!==primera&&contiene(texto,nombre)&&
   !partes.slice(1).some(t=>clave(t)===nombre);
 });
 if(!aludido||aludido.error||indice.camino(aludido).some(n=>clave(n.title)===primera))return;
 // Una rama indicada en la ruta tiene prioridad sobre la pregunta global.
 const directo=indice.exacto(actual,partes[0]);
 if(directo&&!directo.error&&(directo.parent===aludido.parent&&contiene(texto,primera)||directo.parent===actual.id&&!eje(directo)))return;
 return aludido;
}

// Completar estructura en temas libres aprovecha los títulos compartidos por
// al menos dos ramas hermanas. Por ejemplo, una tercera obra puede adoptar
// «Autor» y «Año» del resto sin llevarse sus valores.
export function rutaAprendida(p,actual,pregunta,titulo){
 if(!pregunta||p.nodes.length<4||/[¿?]/.test(titulo))return;
 const texto=clave(pregunta),raiz=p.nodes[0],padres=p.nodes.filter(n=>n.parent===raiz.id);
 const ramas=actual===raiz?padres.filter(n=>contiene(texto,clave(n.title))):[actual];
 if(ramas.length!==1||ramas[0].parent!==raiz.id)return;
 const padre=ramas[0],padresId=new Set(padres.map(n=>n.id));
 const opciones=new Map();
 for(const n of p.nodes){
  const k=clave(n.title);
  if(!padresId.has(n.parent)||k.length<3||k===clave(titulo)||!contiene(texto,k)||esCharla(n.title)||contenedor.test(k))continue;
  if(!opciones.has(k))opciones.set(k,{titulo:n.title,padres:new Set()});
  opciones.get(k).padres.add(n.parent);
 }
 const candidatas=[...opciones.values()].filter(o=>o.padres.size>1||o.padres.has(padre.id));
 if(candidatas.length!==1)return;
 return [padre.title,candidatas[0].titulo,titulo].join(' › ');
}

export const tituloVacunas=/^(?:vacunas?|vacinas?|vacunacion|vacinacao|esquema de vacunacion|inmunoprofilaxis(?: y vacunas)?|imunoprofilaxia|inmunizacion|imunizacao)$/;
export const tituloCalendario=/^calendario(?: nacional)?(?: de (?:vacunacion|vacinacao|vacunas|vacinas))?(?: argentino)?(?: 2026)?$/;

// Al abrir un tema sin nodos sólo se proponen secciones, nunca respuestas.
// Las cabeceras del calendario coinciden con las que busca la guía por edad.
function iniciarLibre(raiz,agregar,idioma){
 const tema=clave(raiz.title),pt=/^pt/i.test(idioma);
 const secciones=(es,br)=>{for(const t of (pt?br:es))agregar(raiz,t)};
 const calendario=tituloCalendario.test(tema)&&tema!=='calendario'&&/vacun|vacin|argentino/.test(tema);
 if(tituloVacunas.test(tema)||calendario){
  if(!calendario){
   if(/profilaxi|inmunizacion|imunizacao/.test(tema))agregar(raiz,pt?'Imunização ativa e passiva':'Inmunización activa y pasiva');
   secciones(['Tipos de vacunas','Componentes','Contraindicaciones'],['Tipos de vacinas','Componentes','Contraindicações']);
  }
  const padre=calendario?raiz:agregar(raiz,pt?'Calendário':'Calendario');
  agregar(padre,pt?'Idades e grupos':'Edades y grupos');
  agregar(padre,pt?'Doses e reforços':'Dosis y refuerzos');
  return;
 }
 if(/^(?:virologia|virus)(?: general| geral)?$/.test(tema))
  return secciones(['Clasificación','Morfología','Genoma y proteínas','Replicación','Patogenia'],['Classificação','Morfologia','Genoma e proteínas','Replicação','Patogênese']);
 if(/^sindrome (?:de |del |da |do )?\w/.test(tema))
  return secciones(['Descripción general','Causas','Patogenia','Clínica','Diagnóstico'],['Descrição geral','Causas','Patogênese','Aspectos clínicos','Diagnóstico']);
 if(/^(?:inmunologia|imunologia|sistema inmune|sistema imunologico)(?: general| geral)?$/.test(tema))
  return secciones(['Generalidades','Inmunidad innata','Inmunidad adaptativa'],['Generalidades','Imunidade inata','Imunidade adaptativa']);
 if(/^(?:bacteriologia|micologia|bacterias|hongos|fungos)(?: general| geral)?$/.test(tema))
  return secciones(['Generalidades','Clasificación','Características','Diagnóstico'],['Generalidades','Classificação','Características','Diagnóstico']);
 if(/^(?:diagnostico|metodos diagnosticos|diagnostico de laboratorio|diagnostico laboratorial)$/.test(tema))
  return secciones(['Muestras','Métodos directos','Métodos indirectos','Interpretación'],['Amostras','Métodos diretos','Métodos indiretos','Interpretação']);
 if(/^(?:bioseguridad|biosseguranca)$/.test(tema))
  return secciones(['Riesgos','Prevención','Procedimientos'],['Riscos','Prevenção','Procedimentos']);
 if(/^(?:malaria|paludismo)$/.test(tema))
  return secciones(['Morfología','Patogenia','Clínica','Ciclo biológico'],['Morfologia','Patogênese','Aspectos clínicos','Ciclo biológico']);
 // Reconocer la forma del título también en temas que no están en la cursada.
 const par=raiz.title.trim().match(/^(?:comparaci[oó]n (?:entre|de)|diferencias entre|compara[cç][aã]o entre|diferen[cç]as entre) (.+?) (?:y|e|vs\.?) (.+)$/iu)
  ||raiz.title.trim().match(/^(.+?) (?:vs\.?|versus) (.+)$/iu);
 if(par&&par.slice(1).every(t=>t.length<=60&&!/[?¿]/.test(t)&&!/(?:^| )(?:y|e|vs\.?) /i.test(t))&&clave(par[1])!==clave(par[2]))
  return secciones(['En común',par[1],par[2]],['Em comum',par[1],par[2]]);
 if(/^(?:proceso|processo|ciclo|etapas|fases|procedimiento|procedimento) (?:de|del|da|do) /.test(tema))
  return secciones(['Condiciones iniciales','Etapas','Resultado'],['Condições iniciais','Etapas','Resultado']);
 if(/^(?:historia|evolucion|evolucao|cronologia) (?:de|del|da|do) /.test(tema))
  return secciones(['Antecedentes','Períodos','Consecuencias'],['Antecedentes','Períodos','Consequências']);
 return secciones(['Conceptos clave','Relaciones','Ejemplos'],['Conceitos principais','Relações','Exemplos']);
}

export function completarLibre(raiz,hijosDe,agregar,idioma){
 const ramas=hijosDe(raiz);
 if(!ramas.length)return iniciarLibre(raiz,agregar,idioma);
 const frecuencia=new Map();
 for(const n of ramas){
  const vistos=new Set();
  for(const h of hijosDe(n)){
   const k=clave(h.title);
   if(!k||vistos.has(k)||h.title.length>48||/[?¿]/.test(h.title)||esCharla(h.title)||contenedor.test(k))continue;
   if(!hijosDe(h).length&&!h.note)continue;
   vistos.add(k);
   const item=frecuencia.get(k)||{titulo:h.title,total:0};
   item.total++;frecuencia.set(k,item);
  }
 }
 let cantidad=0;
 for(const [k,{titulo,total}] of frecuencia){
  if(total<2||total*2<ramas.length)continue;
  for(const n of ramas){
   if(n.note||n.ciclo||n.agrupado||esCharla(n.title)||/[?¿]/.test(n.title)||contenedor.test(clave(n.title)))continue;
   if(!hijosDe(n).some(h=>clave(h.title)===k)&&cantidad<30){agregar(n,titulo);cantidad++}
  }
 }
}

const generales=/^(?:caracteristicas|caracteristicas generales|descripcion|descripcion general|generalidades|rasgos generales|aspectos generales|caracteristicas gerais|descricao geral)$/;
const especial=s=>/\blatencia\b/.test(clave(s))?'Latencia':'';
const igual=(a,b)=>clave(a)===clave(b)&&a.replace(/[^+−-]/g,'').replace(/−/g,'-')===b.replace(/[^+−-]/g,'').replace(/−/g,'-');
const errorAmbiguo='La información menciona varios agentes. Elegí la rama de cada uno o separá los datos en rutas.';
export function planFamilia({tema,p,actual,entradas,base,contexto,pregunta,idioma,etiqueta,agregar,hijosDe,indice,altas,lista,tutor}){
 const raiz=p.nodes[0],miembros=miembrosFamilia(tema);
 const cabecera=s=>esCabeceraFamilia(tema,s);
 const nombre=id=>tituloRama(tema,id);
 const camino=indice.camino(actual).slice(1);
 const principal=camino.find(n=>cabecera(n.title));
 const seleccion=principal&&cabecera(principal.title);
 const consultada=contexto.pregunta||pregunta||'';
 const foco=miembros.includes(contexto.tema)?contexto.tema:'';
 const solicitados=new Set();
 let omitidas=0;
 function pedir(n){
  if(altas.includes(n)&&!solicitados.has(n.id))solicitados.add(n.id);
  else omitidas++;
 }
 function rama(id,nota=''){
  const existente=unica(hijosDe(raiz).filter(h=>cabecera(h.title)===id),nombre(id));
  if(existente)return existente;
  // No copiar una rama mal colocada ni seguir alimentando el árbol viejo.
  const antiguas=p.nodes.slice(1).filter(h=>h.parent!==raiz.id&&cabecera(h.title)===id&&
   (id!==tema||!generales.test(clave(h.title))));
  if(antiguas.length){
   if(base)return;
   throw Error('«'+nombre(id)+'» ya está dentro de otra rama. Revisá la organización en Tutor › Editar mapa o seleccioná su encabezado.');
  }
  return agregar(raiz,nombre(id),nota);
 }
 if(base)for(const id of [tema,...miembros])rama(id);
 for(const entrada of entradas){
  const dato=entrada.nota||'';
  const partes=(lista?entrada.titulo.split(/\s*›\s*|\s+>\s+/u):[entrada.titulo]).map(t=>t.trim().replace(/^\*\*(.+?)\*\*$/,'$1'));
  if(partes.length>6||partes.some(t=>!t||t.length>120))throw Error('Revisá los nombres de la ruta. Usá hasta seis niveles.');
  if(partes.length>1&&clave(partes[0])===clave(raiz.title))partes.shift();
  if(partes.some(esCharla)||tutor&&partes.some(t=>/[¿?]/.test(t)))throw Error('Elegí un concepto breve como título. La pregunta puede quedar en la nota.');
  const final=partes.at(-1),mencion=ramasMencionadas(tema,partes.join(' '));
  if(mencion.length>1){
   if(partes.length===1&&!dato&&/^[^:;]+$/.test(final)&&!categoriaConcepto(final)&&
      final.split(/\s+(?:y|e)\s+|[,/]/iu).every(s=>cabecera(s))){
    for(const id of mencion)pedir(rama(id));
    continue;
   }
   throw Error(errorAmbiguo);
  }
  const aludidos=ramasMencionadas(tema,consultada);
  const notaIds=ramasMencionadas(tema,dato);
  const comun=partes.some(s=>cabecera(s)===tema&&!generales.test(clave(s)));
  // Un nombre en el dato o en la ruta prevalece sobre la materia general
  // del chat. Una comparación sin atribución nunca se reparte por posición.
  const concreto=mencion[0]||(!comun&&notaIds.length===1&&notaIds[0]);
  const pedido=ramaFamilia(tema,consultada);
  if(!concreto&&!comun&&(aludidos.length>1||notaIds.length>1)&&!seleccion)throw Error(errorAmbiguo);
  const id=concreto||(comun?tema:pedido||foco||seleccion||tema);
  if(seleccion&&id!==seleccion&&seleccion!==tema&&actual!==raiz)
   throw Error('Elegí «'+nombre(id)+'» o el centro del mapa para agregar ese dato.');
  const titulos=[];
  for(const s of partes){
   if(contenedor.test(clave(s))||cabecera(s)===id||cabecera(s)===tema&&!generales.test(clave(s)))continue;
   const par=s.match(/^(.{2,64}?)\s*[:·—]\s*(.+)$/u);
   titulos.push(par&&cabecera(par[1])===id?par[2].trim():s);
  }
  if(!titulos.length&&!mencion.length&&!comun)continue;
  const ancla=seleccion===id?principal:rama(id,!titulos.length?dato:'');
  if(!titulos.length){pedir(ancla);continue}
  let padre=ancla;
  if(seleccion===id&&actual!==principal){
   padre=actual;
   for(const n of camino.slice(camino.indexOf(principal)+1)){
    const c=categoriaTitulo(titulos[0]);
    if(igual(n.title,titulos[0])||c&&eje(n)===c)titulos.shift();
    if(!titulos.length)break;
   }
  }
  if(!titulos.length){omitidas++;continue}
  // En una lista agrupada el primer título puede ser un caso, una fase
  // o un subtipo. Mantener esos grupos dentro del aspecto de la consulta.
  if(tutor&&padre===ancla&&titulos.length>=2&&titulos.length<5&&
     !titulos.some(categoriaTitulo)&&!generales.test(clave(titulos[0]))&&!especial(titulos[0])){
   const seccion=categoriaConcepto(consultada)||contexto.eje;
   const evidencia=categoriaConcepto(titulos.join(' '));
   if(seccion&&seccion===evidencia&&etiqueta(seccion)){
    if(seccion==='diagnostico'&&/\b(?:serologia|sorologia)\b/u.test(clave(consultada))&&
       !titulos.some(t=>/^(?:serologia|sorologia)$/u.test(clave(t))))titulos.unshift('Serología');
    titulos.unshift(etiqueta(seccion));
   }
  }
  const c=categoriaTitulo(titulos[0]);
  const detalle=titulos.at(-1);
  if(padre===ancla&&titulos.length===1&&!c&&!generales.test(clave(detalle))&&!especial(detalle)){
   const especifica=especial(dato)||(!categoriaConcepto(detalle)&&aludidos.length<=1&&especial(consultada));
   const categoria=categoriaConcepto(detalle)||contexto.eje||categoriaConcepto(consultada)||categoriaConcepto(dato);
   if(!altas.includes(padre)){
    const local=indice.destino(padre,{pregunta:consultada,titulo:detalle,detalle:contexto.detalle,categoria});
    if(local.error)throw Error(local.error);
    if(local.duplicado){omitidas++;continue}
    if(local.padre&&local.padre!==padre)padre=local.padre;
   }
   if(padre===ancla)titulos.unshift(especifica||etiqueta(categoria)||'Características');
  }
  // Mantener la misma categoría bajo dos agentes es válido. Buscar siempre
  // desde el agente elegido, incluso dentro de los grupos que ya creó el alumno.
  for(const [i,t] of titulos.entries()){
   const ultimo=i===titulos.length-1,cat=categoriaTitulo(t);
   const coincide=n=>igual(n.title,t)||cat&&(n.categoria||eje(n))===cat||generales.test(clave(t))&&generales.test(clave(n.title));
   if(coincide(padre)){if(ultimo)omitidas++;continue}
   let existente=unica(hijosDe(padre).filter(coincide),t);
   if(!existente&&!altas.includes(padre)){
    existente=indice.buscar(padre,n=>n!==padre&&coincide(n),actual);
    if(existente?.error)throw Error(existente.error);
   }
   padre=existente||agregar(padre,t,ultimo?dato:'',cat);
   if(ultimo)pedir(padre);
  }
 }
 return {omitidas,solicitados:Object.freeze([...solicitados])};
}

import {descendants,find,makeNode,removeBranch,rootOf} from './mapa-modelo.js?v=lienzo-1';

import {aplicarEstructura,pideEstructura,planEstructura,tituloDeRespuesta} from './mapa-estructura.js?v=lienzo-1';
import {contenidoEstudio} from './mapa-respuesta-esquema.js?v=orbita-1';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {comandoSecuencia} from './mapa-procesos.js?v=lienzo-1';
import {pedidoCiclo} from './mapa-estructura-ciclo.js?v=lienzo-1';

// La IA y el dictado solo aportan texto. Los destinos se resuelven contra el
// mapa local y los efectos se cuentan antes de ofrecer la autorización.
const limpio=s=>s.trim().replace(/\s+/gu,' ');
const clave=s=>limpio(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').normalize('NFC');
const cantidad=(n,uno,muchos=uno+'s')=>n+' '+(n===1?uno:muchos);
const pendientes=new WeakMap();
const firma=p=>JSON.stringify([p.id,p.personaje,p.nodes,p.links,p.memory,p.olvidos,p.secuencias,p.explicaciones]);
function propuesta(p,plan){
 for(const lista of [plan.items,plan.titles,plan.ids])Object.freeze(lista);
 pendientes.set(plan,firma(p));
 return Object.freeze(plan);
}
function seleccionar(p,id){
 return id==null?rootOf(p):find(p,id);
}

function crear(p,id,nombres,note='',notas=[],opciones={}){
 const padre=seleccionar(p,id);
 if(!padre)return {error:'El tema seleccionado ya no existe. Elegí otro.'};
 let nivel=0;
 for(let n=padre;n?.parent;n=find(p,n.parent)){
  if(++nivel>=150)return {error:'Elegí un tema menos profundo del mapa.'};
 }
 if(!Array.isArray(nombres)||!nombres.length||nombres.some(s=>typeof s!=='string'||!s.trim()||limpio(s).length>(opciones.rutasTutor?260:120))){
  return {error:'Cada rama necesita un nombre de hasta 120 caracteres.'};
 }
 const titles=nombres.map(limpio);
 if(!Array.isArray(notas)||notas.length&&(notas.length!==titles.length||notas.some(n=>typeof n!=='string'||n.length>16000))){
  return {error:'Revisá las notas. Cada rama admite hasta 16.000 caracteres.'};
 }
 const entradas=titles.map((titulo,i)=>({titulo,nota:notas[i]??note}));
 const plan=planEstructura(p,id,entradas,{...opciones,nota:note});
 if(plan)return plan.error?plan:propuesta(p,plan);
 const usados=new Set(p.nodes.filter(n=>n.parent===padre.id).map(n=>clave(n.title)));
 for(const titulo of titles){
  if(usados.has(clave(titulo)))return {error:'«'+titulo+'» se repite en «'+padre.title+'». Elegí otro nombre.'};
  usados.add(clave(titulo));
 }
 const items=titles.map((t,i)=>'Crear «'+t+'»'+(notas[i]?' — '+notas[i]:note?' con la respuesta como nota':''));
 if(p.personaje&&!padre.parent)items.push('Las ramas nuevas contarán como temas pendientes en la ficha.');
 return propuesta(p,{type:'create',parentId:padre.id,titles,ids:[],items,note,notas:Object.freeze([...notas]),
  summary:'Voy a crear '+cantidad(titles.length,'rama')+' en «'+padre.title+'».'});
}
export function proponerTitulos(p,selectedId,titles,notas,opciones={}){
 return crear(p,selectedId,titles,'',notas,{...opciones,lista:true});
}
export function proponerTutor(p,pai,titulo,nota,eixo,paginas,contexto={}){
 const plan=crear(p,pai.id,[titulo],'',[nota],{pregunta:eixo,idioma:'es',tutor:true,paginas,contexto});
 if(plan.error?.includes('ya están'))return {error:'Este nodo ya está en el mapa.'};
 return plan;
}
export function proponerBase(p,opciones={}){
 const plan=planEstructura(p,null,[],{...opciones,base:true});
 return plan.error?plan:propuesta(p,plan);
}
export function proponerCiclo(p,id,ciclo,opciones={}){
 if(ciclo.error)return ciclo;
 const plan=planEstructura(p,id,[],{...opciones,ciclo});
 return plan.error?plan:propuesta(p,plan);
}
export function proponerNota(p,selectedId,texto,opciones={}){
 const note=contenidoEstudio(texto);
 if(!note||note.length>16000)return {error:'Elegí una respuesta de hasta 16.000 caracteres.'};
 const padre=seleccionar(p,selectedId);
 const nombre=tituloDeRespuesta(note,opciones.pregunta,padre?.title);
 if(!nombre)return {error:'No pude identificar un concepto breve. Elegí una rama y precisá el tema de la respuesta.'};
 return crear(p,selectedId,[nombre],note,[],opciones);
}

function borrar(p,ramas){
 const raiz=rootOf(p);
 if(ramas.includes(raiz))return {error:'El tema central se conserva. Elegí una de sus ramas.'};
 const items=[],todos=new Set(),ids=ramas.map(n=>n.id);
 for(const n of ramas){
  const grupo=descendants(p,n.id);
  for(const id of grupo){
   if(todos.has(id))return {error:'Hay ramas repetidas o incluidas dentro de otra. Pedime solo las principales.'};
   todos.add(id);
  }
  items.push('Borrar «'+n.title+'» de «'+find(p,n.parent).title+'»'+
   (grupo.size>1?' con '+cantidad(grupo.size-1,'subrama'):''));
 }
 const nodos=p.nodes.filter(n=>todos.has(n.id));
 const efectos=[
  [nodos.filter(n=>n.note).length,'nota'],
  [(p.explicaciones??[]).filter(e=>todos.has(e.nodo)).length,'explicación','explicaciones'],
  [nodos.filter(n=>n.image).length,'imagen','imágenes'],
  [nodos.filter(n=>n.forgot).length,'bandera de Memoria','banderas de Memoria'],
  [nodos.filter(n=>n.completo).length,'marca de completado','marcas de completado'],
  [(p.olvidos??[]).filter(o=>todos.has(o.topic)).length,'marca de Olvidos','marcas de Olvidos'],
  [p.links.filter(e=>todos.has(e.a)||todos.has(e.b)).length,'conexión','conexiones'],
  [(p.secuencias??[]).reduce((s,r)=>s+r.ids.filter(id=>todos.has(id)).length,0),'paso de secuencia','pasos de secuencia'],
  [p.nodes.reduce((s,n)=>s+(n.ciclo?.etapas.filter(e=>todos.has(e.id)).length??0),0),'etapa de ciclo','etapas de ciclo'],
  [p.nodes.reduce((s,n)=>s+(n.ciclo?.enlaces.filter(e=>todos.has(e.de)||todos.has(e.a)).length??0),0),'flecha de ciclo','flechas de ciclo']
 ].filter(([n])=>n).map(([n,uno,muchos])=>cantidad(n,uno,muchos));
 if(efectos.length)items.push('También voy a eliminar '+efectos.join(', ')+'.');
 const libres=(p.memory??[]).filter(r=>todos.has(r.topic)).length;
 if(libres)items.push('Se conserva'+(libres===1?'':'n')+' '+cantidad(libres,'apunte')+' de Memoria sin enlace.');
 if(p.personaje&&ramas.some(n=>n.parent===raiz.id))items.push('Se recalculará el progreso de la ficha.');
 return propuesta(p,{type:'delete',parentId:ramas.every(n=>n.parent===ramas[0].parent)?ramas[0].parent:raiz.id,
  titles:ramas.map(n=>n.title),ids,items,summary:'Voy a borrar '+cantidad(todos.size,'rama')+' en total.'});
}

// No se aceptan operaciones construidas por el servidor ni autorizaciones
// repetidas. El reloj de estudio puede seguir avanzando durante la consulta.
export function aplicarRamas(copia,plan){
 if(!pendientes.has(plan)||pendientes.get(plan)!==firma(copia)){
  throw Error('El mapa o la propuesta cambió. Volvé a pedir el cambio para revisarlo.');
 }
 pendientes.delete(plan);
 if(plan.estructura)return aplicarEstructura(copia,plan.estructura);
 const padre=find(copia,plan.parentId);
 if(plan.type==='delete'){
  for(const id of plan.ids)removeBranch(copia,id);
  return padre.id;
 }
 for(let n=padre;n;n=find(copia,n.parent))n.collapsed=false;
 const nuevas=plan.titles.map((t,i)=>makeNode(copia,padre,t,plan.notas[i]??plan.note,{icon:'note'}));
 return nuevas[0].id;
}

const inicio=/^[¿¡]?(?:(?:ahora|agora|por favor)[, ]+)*(?:(?:quiero|quero|necesito|gostar[ií]a de|me gustar[ií]a) (?:que (?:me |voc[eê] )?)?|(?:me |voc[eê] )?(?:puedes|pod[eé]s|podr[ií]as|pode|poderia) (?:me )?|me )?/iu;
const alta=/^(?:cre[aá]r?|cre[aá]me|créame|crees?|cri[ae]r?|arm[aá](?:r|me)?|gener[aá](?:r|me)?|gen[eé]rame|mont[ae]r?|agreg[aá](?:r|me)?|agrégame|agregues?|a[nñ]ad[eií]r?|a[nñ]adas?|adicion[ae]r?|inclu[ií]r?|incluye|inclua|sum[aá]r?|pon(?:er)?|haz(?:me)?|hac[eé](?:r(?:me)?|me|s)?|hagas?|faz(?:er)?|fa[cç]a) /iu;
const baja=/^(?:borr[aá](?:r|me)?|bórrame|borremos|borres?|elimin[aá]r?|elimines?|apag[aá]r?|apagues?|quit[aá]r?|quites?|remov[ae]r?|exclu(?:ir|a|i)) /iu;
const objeto=/^(?:(?:la|las|el|los|un[ao]?s?|uma?s?|a|as|o|os|estas?|este|estos?|esas?|esos?|essas?|esses?|aquellos) )?(?:(dos|duas|dois|tr[eê]s|cuatro|quatro|cinco|\d+) )?(?:nuev[oa]s? |nov[oa]s? )?((?:sub)?(?:ram[ao]s?|temas?|t[oó]picos?|nodos?|nós?|galhos?))(?=[\s,:]|$)[ ,:]*/iu;
const llamada=/^(?:llamad[oa]s?|chamad[oa]s?|con (?:el |los )?nombres?(?: de)?|com (?:o )?nome(?: de)?) *:? +/iu;
const separadorPadre=/[,:]| (?:llamad[oa]s?|chamad[oa]s?|con (?:el |los )?nombres?(?: de)?|com (?:o )?nome(?: de)?) *:? +/iu;
const lugar=/(?:^| )(?:(?:debajo|abajo|dentro|debaixo|abaixo|hijas?) del?|bajo|en|al|em|na|sob|no ramo|no t[oó]pico|no tema) (?:(?:la |el |a |o )?(?:rama|ramo|nodo|nó|tema|t[oó]pico) )?/iu;
const cantidades={dos:2,dois:2,duas:2,tres:3,cuatro:4,quatro:4,cinco:5};
const seleccionado=/^(?:esta rama|este (?:ramo|tema|t[oó]pico|nodo)|essa rama|esse ramo|(?:la |el |o |a )?(?:rama|ramo|tema|t[oó]pico|nodo) selec{1,2}ionad[oa])$/iu;
const ejemplo='Indicá un nombre. Por ejemplo, «Creá ramas A y B» o «Borrá la rama A».';
function buscar(p,nombre,padre){
 const candidatos=p.nodes.filter(n=>(!padre||n.parent===padre.id)&&clave(n.title)===clave(nombre));
 if(!candidatos.length)return {error:'No encontré «'+nombre+'»'+(padre?' en «'+padre.title+'»':'')+'. Revisá el nombre.'};
 if(candidatos.length>1)return {error:'Hay varios temas llamados «'+nombre+'». Seleccioná el que querés y pedí el cambio sin repetir ese nombre.'};
 return candidatos[0];
}

// El chat y el globo deben entender el mismo pedido. Usar únicamente el
// texto enviado por la persona, nunca una frase extraída de los apuntes.
const limpiarPedido=texto=>limpio(texto.normalize('NFC')).replace(inicio,'').replace(/[.?!, ]+$/u,'').replace(/[, ]+por favor$/iu,'');
export function pedidoNodos(texto){
 if(typeof texto!=='string')return null;
 const pedido=limpiarPedido(texto).replace(/^para /iu,'');
 const verbo=pedido.match(alta);
 if(!verbo)return null;
 const resto=pedido.slice(verbo[0].length);
 const nombre=resto.match(objeto);
 if(!nombre){
  if(lugar.test(resto)&&/\b(?:nodos?|ram[ao]s?|nós?)\s/iu.test(resto))return {pedido};
  return null;
 }
 const parte=resto.slice(nombre[0].length);
 const s=clave(parte);
 const anterior=/^(?:correspondientes? a |correspondentes? a |con |com |de |da |a partir de |en base a |basad[oa]s? en )?(?:eso|esto|ello|isso|isto|(?:la |a |esa |esta |essa |tu |sua |tua |mi |minha )?(?:respuesta|resposta|lista|explicacion|explicacao|informacion|informacao|sugerencia|sugestao)(?: anterior| de mi pregunta| da minha pergunta)?|lo anterior|lo que (?:dijiste|me dijiste|me explicaste))$/.test(s);
 const sinTitulos=!parte||/^(?:aqui|aca|ahora|agora|en esta rama|en este nodo|en (?:el|mi) mapa|no (?:meu )?mapa|sugeridos|correspondientes|que (?:sugeriste|propusiste))$/.test(s);
 return {pedido,anterior,sinTitulos,cantidad:cantidades[clave(nombre[1]||"")]||Number(nombre[1])||0,parte};
}

export function proponerRamas(p,selectedId,texto,opciones={}){
 if(typeof texto!=='string')return null;
 if(pideEstructura(texto))return proponerBase(p,opciones);
 const secuencia=comandoSecuencia(texto);
 if(secuencia){
  if(secuencia.error)return secuencia;
  // El pedido literal conserva la selección, incluso en mapas libres.
  const {entradas,acciones}=secuencia;
  const plan=planEstructura(p,selectedId,entradas,{...opciones,lista:true,rutasTutor:true,tutor:true,
   literal:true,pregunta:"",herramientas:acciones});
  return plan.error?plan:propuesta(p,plan);
 }
 // Una instrucción compuesta debe llegar a la IA entera.
 if(/\b(?:secuencias?|sequ[eê]ncias?)\b/iu.test(texto.replace(/"[^"]*"|«[^»]*»|“[^”]*”/gu,''))&&
    /\b(?:us[aáe]|en|em|con|com|combin\w*|mezcl\w*|mistur\w*|marc\w*|conect\w*|agrup\w*)\b/iu.test(clave(texto)))return null;
 const ciclo=pedidoCiclo(texto);
 if(ciclo)return proponerCiclo(p,selectedId,ciclo,opciones);
 const pedido=limpiarPedido(texto);
 const eliminar=baja.test(pedido);
 const accion=pedido.match(eliminar?baja:alta);
 if(!accion)return null;
 const actual=seleccionar(p,selectedId);
 // Conservar nombres entre comillas aunque incluyan comas, “y” o “en”.
 const citados=[];
 if(pedido.includes('\uE000'))return null;
 let resto=pedido.slice(accion[0].length).replace(/"([^"]*)"|«([^»]*)»|“([^”]*)”|'([^']*)'/gu,
  (_,a,b,c,d)=>'\uE000'+(citados.push(a??b??c??d)-1)+'\uE000');
 const leer=s=>s.trim().replace(/\uE000(\d+)\uE000/gu,(_,i)=>citados[i]).trim();
 if(eliminar&&seleccionado.test(resto)){
  return actual?borrar(p,[actual]):{error:'Seleccioná la rama que querés borrar.'};
 }
 const destinoNombrado=nombre=>{
  if(!eliminar&&/^(?:(?:la|a|el|o) )?(?:raiz|centro|nucleo)(?: (?:del|do) mapa)?$/.test(clave(nombre)))return rootOf(p);
  const nodo=buscar(p,nombre);
  const categoria=!eliminar&&categoriaTitulo(nombre);
  return nodo.error&&categoria?{categoria}:nodo;
 };
 let objetoPedido=resto.match(objeto),padre;
 if(!objetoPedido){
  // También «creá debajo de Huevo las ramas Fértil y No fértil».
  const prefijo=resto.match(lugar);
  if(prefijo?.index===0){
   const linea=resto.slice(prefijo[0].length);
   for(const sep of linea.matchAll(/[, ]+/gu)){
    const sufijo=linea.slice(sep.index+sep[0].length);
    if(!objeto.test(sufijo))continue;
    padre=destinoNombrado(leer(linea.slice(0,sep.index)));
    resto=sufijo;
    objetoPedido=resto.match(objeto);
    break;
   }
  }
  if(!objetoPedido&&!eliminar){
   // «Creá A y B debajo de X» también especifica un destino.
   if(!prefijo?.index||!/debajo|abajo|bajo|dentro|debaixo|abaixo|sob/iu.test(prefijo[0]))return null;
  }else if(!objetoPedido){
   if(!p.nodes.some(n=>clave(n.title)===clave(leer(resto))))return null;
   const n=buscar(p,leer(resto));
   return n.error?n:borrar(p,[n]);
  }
 }
 if(padre?.error)return padre;
 if(objetoPedido)resto=resto.slice(objetoPedido[0].length);
 // «La morfo de trypa» pide contenido. Las comillas y «llamada» siempre indican un título literal.
 if(!eliminar&&!llamada.test(resto)&&!resto.includes('\uE000')){
  const tema=clave(resto);
  if(/^(?:con|com|sobre|para|acerca de|en base a|a partir de) /.test(tema)||
     /^(?:(?:de|del|da|do) )?(?:(?:la|el|los|las|a|o|as|os) )?(?:morfo(?:logia)?|ciclo(?: de vida| biologico)?|formas?|estructura|estrutura|patogen(?:ia|ese|esis)|patologia|clinica|diagnostico|sintomas|tratamiento|tratamento|prevencion|prevencao|transmision|transmissao|epidemiologia|caracteristicas|resumen|resumo|fases|etapas|funcion|funcao) (?:de|del|do|da|dos|das|sobre|para) /.test(tema))return null;
 }
 const literal=llamada.test(resto);
 if(objetoPedido)resto=resto.replace(llamada,'');
 if(!eliminar&&/^(?:con eso|con (?:esa|la|tu) respuesta|com isso|com (?:essa |a )?resposta|a partir de |sobre |en base a |para |de (?:esta|la|tu) respuesta)/iu.test(resto))return null;
 if(/["«»“”]/u.test(resto))return {error:'Cerrá las comillas de cada nombre.'};
 // «No fértil» es un nombre habitual. Solo tomar «no» como preposición
 // en portugués si la orden mencionó un ramo.
 const destino=resto.match(lugar)??(/ramo/iu.test(objetoPedido?.[2])?resto.match(/(?:^| )no /iu):null)
  ??(separadorPadre.test(resto)?resto.match(/^de /iu):null);
 if(destino&&!padre){
  let nombre=resto.slice(destino.index+destino[0].length);
  if(destino.index===0){
   const corte=nombre.match(separadorPadre);
   if(!corte)return {error:ejemplo};
   resto=nombre.slice(corte.index+corte[0].length).trim().replace(llamada,'');
   nombre=nombre.slice(0,corte.index).trim();
  }else resto=resto.slice(0,destino.index).replace(/,$/u,'');
  padre=seleccionado.test(nombre)?actual:destinoNombrado(leer(nombre));
  if(!padre)return {error:'Elegí un tema para la operación.'};
  if(padre.error)return padre;
 }
 if(!resto||/^(?:todas?|todos?|todo el mapa|seleccionad[ao]|selecionad[ao])$/iu.test(resto))return {error:ejemplo};
 if(/(?:[,;] *| +(?:y|e) +)(?:por favor )?(?:borr|crea|cria|apag|elimin|quit|agreg|remov|exclu)\w* +/iu.test(resto)){
  return {error:'Pedime una acción por vez para que puedas revisar cada cambio.'};
 }
 const plural=!objetoPedido||/s$/iu.test(objetoPedido[2])||/ (?:y|e) (?:la |el |o |a )?ram[ao] /iu.test(resto);
 if(!eliminar||!plural)resto=resto.replace(/^de /iu,'');
 const partes=resto.split(plural?/[;,]\s*(?:(?:y|e)\s+)?|\s+(?:y|e)\s+/iu:/[;,]/u);
 const nombres=partes.map((s,i)=>leer(i?s.trim().replace(objeto,''):s));
 const numero=clave(objetoPedido?.[1]??'');
 const cuantas=cantidades[numero]??parseInt(numero,10);
 if(Number.isFinite(cuantas)&&cuantas!==nombres.length)return {error:'Escribí un nombre por rama y separalos con comas.'};
 if(nombres.some(s=>!s))return {error:ejemplo};
 if(!eliminar){
  const id=padre?.categoria?rootOf(p).id:padre?.id??selectedId;
  return crear(p,id,nombres,'',[],{...opciones,pregunta:'',literal:opciones.literal||literal||Boolean(padre?.id),destino:padre?.categoria,desde:actual?.id});
 }
 const ramas=nombres.map(nombre=>buscar(p,nombre,padre));
 return ramas.find(n=>n.error)??borrar(p,ramas);
}

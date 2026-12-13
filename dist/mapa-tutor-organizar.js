// Propuesta local para mapas de conjunto ya escritos. Conservar cada nodo y
// su nota. Sólo los títulos automáticos antiguos admiten un nombre nuevo.
import {familiaMapa,miembrosFamilia,tituloRama,ramasMencionadas,esCabeceraFamilia} from './mapa-familias.js?v=orden-4';
import {eje} from './mapa-estructura-destino.js';
import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';
import {tituloDeRespuesta} from './mapa-estructura.js?v=orden-4';
import {gruposVisuais} from './mapa-grupo-visual.js';
import {clave} from './mapa-reagrupar-modelo.js?v=grupos-1';

export function accionOrganizar(p){
 const tema=familiaMapa(p);
 return !tema?'':['herpes','hepatitis','influenza','vih','respiratorios'].includes(tema)?
  'Organizar por virus':'Organizar por agente';
}
export function esPedidoOrganizar(texto){
 return typeof texto==='string'&&/^(?:por favor,? )?(?:re)?organi(?:z[aá]r?|ze|ce) (?:(?:el |o )?(?:mapa|ramas|ramos|nodos|nós) )?por (?:virus|vírus|agentes?)[.!]?$/iu.test(texto.trim().replace(/\s+/gu,' '));
}

export function organizarFamilia(p){
 const tema=familiaMapa(p);
 if(!tema)return {error:'Elegí un mapa que reúna varios agentes del mismo tema.'};
 const raiz=p.nodes[0],otros=p.nodes.slice(1),acciones=[],destino=new Map();
 const {membros,filhos,destinos}=gruposVisuais(p.nodes);
 const etapas=new Set(p.nodes.flatMap(n=>n.ciclo?.etapas.map(e=>e.id)||[]));
 const cabeceras=new Map(),menciones=new Map();
 const titulos=new Map(),movidos=new Set();
 const libre=n=>!membros.has(n.id)&&!etapas.has(n.id)&&!n.ciclo&&!/[¿?]/u.test(n.title)&&!esCharla(n.title);
 // Sólo rescatar ramas dentro de secciones reconocidas. Una comparación,
 // un grupo manual o un capítulo con nombre libre conserva su contexto.
 const seccion=n=>!!eje(n)||/^(?:(?:por|a) organizar|repaso|revis[aã]o|generalidades|caracter[ií]sticas comunes)$/iu.test(n.title.trim());
 const abierta=new Set([raiz.id]);
 for(const n of otros){
  const id=esCabeceraFamilia(tema,n.title);
  if(id&&(id!==tema||abierta.has(n.parent))){
   if(!cabeceras.has(id))cabeceras.set(id,[]);
   cabeceras.get(id).push(n);
  }
  if((id===tema||!id&&seccion(n))&&abierta.has(n.parent)&&libre(n))abierta.add(n.id);
  // Las notas descartan traslados ambiguos. Sólo las respuestas con el
  // antiguo título automático usan la nota para determinar el destino.
  const ids=new Set(id?(id===tema?[]:[id]):ramasMencionadas(tema,n.title));
  const titulo=ids.size===1?[...ids][0]:'';
  if(n.note)for(const k of ramasMencionadas(tema,n.note))if(k!==tema)ids.add(k);
  menciones.set(n.id,ids);
  titulos.set(n.id,{id,titulo,propias:ids.size});
 }
 for(let i=otros.length-1;i>=0;i--){
  const n=otros[i],padre=menciones.get(n.parent);
  if(padre)for(const id of menciones.get(n.id))padre.add(id);
 }
 const ocupados=new Map();
 const nombreNodo=n=>eje(n)?'eje:'+eje(n):clave(n.title);
 function nombres(pai){
  if(!ocupados.has(pai))ocupados.set(pai,new Set((filhos.get(pai)||[]).map(nombreNodo)));
  return ocupados.get(pai);
 }
 function mover(n,pai){
  if(!pai||pai===n.parent||pai===n.id||!libre(n)||destinos.has(pai)||acciones.length>=30)return false;
  // Convertir una conexión manual en parentesco la reemplazaría.
  if(p.links.some(({a,b})=>a===n.id&&b===pai||b===n.id&&a===pai))return false;
  const usados=nombres(pai),nombre=nombreNodo(n);
  if(usados.has(nombre))return false;
  usados.add(nombre);
  acciones.push({op:'mover',id:n.id,pai});movidos.add(n.id);return true;
 }
 for(const id of [tema,...miembrosFamilia(tema)]){
  const opciones=cabeceras.get(id)||[],principales=opciones.filter(n=>n.parent===raiz.id);
  if(principales.length){
   if(principales.length===1)destino.set(id,principales[0].id);
  }else if(opciones.length){
   // Si hay más de una cabecera equivalente no fusionar, borrar ni
   // duplicar las notas. Dar prioridad a la única de una sección abierta.
   const claras=opciones.filter(n=>abierta.has(n.parent)&&[...menciones.get(n.id)].every(k=>k===id));
   if(claras.length===1&&mover(claras[0],raiz.id))destino.set(id,claras[0].id);
  }else if(acciones.length<30){
   const ref='$'+(acciones.length+1);
   acciones.push({op:'criar',pai:raiz.id,titulo:tituloRama(tema,id),ref});
   destino.set(id,ref);
  }
 }
 for(const n of otros){
  const {id,titulo}=titulos.get(n.id);
  if(id||!titulo||!abierta.has(n.parent)||menciones.get(n.id).size!==1)continue;
  mover(n,destino.get(titulo));
 }
 // Una sección íntegra dedicada al mismo agente conserva su identidad.
 // Si es compartida, trasladar sólo la respuesta a la sección equivalente.
 const secciones=new Map();
 for(const padre of otros){
  const categoria=eje(padre);
  if(!categoria||!abierta.has(padre.id)||destinos.has(padre.id)||movidos.has(padre.id)||titulos.get(padre.id).propias||
     padre.parent!==raiz.id&&padre.parent!==destino.get(tema))continue;
  const hijos=filhos.get(padre.id)||[];
  const respuestas=hijos.filter(n=>/^(?:Respuesta de la IA|Resposta da IA)(?: \d+)?$/iu.test(n.title.trim())&&
   libre(n)&&!esCharla(n.note)&&titulos.get(n.id).propias===1&&menciones.get(n.id).size===1);
  const completa=respuestas.length===hijos.length&&!padre.note&&menciones.get(padre.id).size===1;
  for(const n of respuestas){
   const [agente]=menciones.get(n.id),rama=destino.get(agente);
   if(!rama||destinos.has(rama)||acciones.length>28)continue;
   const key=rama+'|'+categoria;
   let seccion=secciones.get(key);
   if(!seccion){
    const existentes=(filhos.get(rama)||[]).filter(h=>eje(h)===categoria);
    if(existentes.length>1||existentes.length&&!libre(existentes[0]))continue;
    seccion=existentes[0]?.id;
    if(!seccion){
     if(completa){
      if(!mover(padre,rama))continue;
      seccion=padre.id;
     }else{
      if(acciones.length>27||nombres(rama).has(nombreNodo(padre)))continue;
      seccion='$'+(acciones.length+1);
      acciones.push({op:'criar',pai:rama,titulo:padre.title,ref:seccion});
      nombres(rama).add(nombreNodo(padre));
     }
    }
    secciones.set(key,seccion);
   }
   if(seccion!==padre.id&&!mover(n,seccion))continue;
   if(n.correccionId||n.errorInicial||acciones.length>=30)continue;
   const titulo=tituloDeRespuesta(n.note,'',padre.title);
   if(!titulo||titulo.length>120||esCabeceraFamilia(tema,titulo)||esCharla(titulo)||/[¿?]/u.test(titulo))continue;
   const nombre=nombreNodo({title:titulo}),usados=nombres(seccion);
   if(usados.has(nombre))continue;
   acciones.push({op:'renomear',id:n.id,titulo});
   usados.delete(nombreNodo(n));usados.add(nombre);
  }
 }
 // Al mover primero los ejemplos se puede conservar la sección completa,
 // con sus notas, bajo las generalidades. No arrastrar ejemplos dudosos.
 for(const n of otros){
  if(n.parent!==raiz.id||!eje(n)||titulos.get(n.id).id||movidos.has(n.id))continue;
  if(titulos.get(n.id).propias||(filhos.get(n.id)||[]).some(h=>!movidos.has(h.id)&&menciones.get(h.id).size))continue;
  mover(n,destino.get(tema));
 }
 return acciones.length?acciones:{error:'No hay cambios claros para proponer. Las ramas ambiguas se conservan en su lugar.'};
}

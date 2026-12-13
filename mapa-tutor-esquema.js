// La propuesta se prepara en el dispositivo sin consultar la IA ni escribir en
// el mapa. Se comparte entre la creación, la barra del mapa y el Tutor.
import {familiaMapa,miembrosFamilia,esCabeceraFamilia,tituloRama} from './mapa-familias.js?v=orden-4';
import {accionOrganizar,organizarFamilia} from './mapa-tutor-organizar.js?v=orden-4';
import {accionesDeEstructura,planEstructura,eje} from './mapa-estructura.js?v=orden-4';
import {etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';
import {nombreTema,normalizar} from './mapa-preguntas-indice.js?v=familias-2';
import {mapaLibre} from './mapa-modelo.js?v=dictado-1';
import {proporEdicaoTutor,aplicarEdicaoTutor} from './mapa-tutor-edicao.js';

function propuesta(acciones,texto='Ver estructura sugerida'){
 if(!acciones.length||acciones.length>30)return;
 return {acciones,texto,detalle:[...new Set(acciones.map(a=>a.titulo).filter(Boolean))].join(' · ')};
}

// Abrir sólo el nivel que se está estudiando. No multiplicar todas las
// secciones por todos los integrantes cuando se abre el centro.
function seccionesDeIntegrante(p,no,familia){
 if(!familia||no.parent!==p.nodes[0].id)return;
 const id=esCabeceraFamilia(familia,no.title);
 if(!id)return;
 const perfil=perfilTema({nodes:[{title:nombreTema(id)||no.title}]});
 const hijos=p.nodes.filter(n=>n.parent===no.id);
 if(hijos.some(n=>n.agrupado||n.ciclo)||no.ciclo)return;
 const usadas=new Set(hijos.map(eje));
 const titulos=new Set(hijos.map(h=>normalizar(h.title)));
 const secciones=[];
 const esGeneral=id===familia;
 if(!esGeneral&&!hijos.length)secciones.push('Descripción general');
 // Si el estudiante ya viene comparando dos o más integrantes, seguir los
 // aspectos que usa en ambos. Importar sólo los encabezados, sin sus notas.
 const hermanos=new Set(p.nodes.filter(h=>h!==no&&h.parent===no.parent&&
  miembrosFamilia(familia).includes(esCabeceraFamilia(familia,h.title))).map(h=>h.id));
 const frecuencia=new Map();
 for(const h of p.nodes){
  if(!hermanos.has(h.parent)||h.agrupado||h.ciclo)continue;
  const c=eje(h)||(/^latencia$/i.test(h.title)?'latencia':'');
  if(!c)continue;
  if(!frecuencia.has(c))frecuencia.set(c,new Set());
  frecuencia.get(c).add(h.parent);
 }
 const patron=[...frecuencia.keys()].filter(c=>frecuencia.get(c).size>=2);
 const base=esGeneral?(familia==='herpes'?['morfologia','genoma','ciclo','latencia']:['morfologia','transmision']):
  patron.length?patron:familia==='herpes'?['transmision','latencia','clinica','diagnostico']:
  perfil.grupo==='Vectores'?[...perfil.base,'agentes']:[...perfil.base,'transmision','diagnostico'];
 for(const c of new Set(base)){
  if(usadas.has(c))continue;
  const titulo=c==='latencia'?'Latencia':etiquetaCategoria(c,'es',familia==='herpes'?'Virus':perfil.grupo);
  if(c==='latencia'&&hijos.some(h=>/\blatencia\b/.test(normalizar(h.title))))continue;
  if(titulo&&!titulos.has(normalizar(titulo)))secciones.push(titulo);
 }
 return propuesta(secciones.map(titulo=>({op:'criar',pai:no.id,titulo})),'Ver secciones de '+tituloRama(familia,id));
}

export function esquemaAutomatico(p,no=p.nodes[0]){
 const familia=familiaMapa(p);
 if(no?.parent)return seccionesDeIntegrante(p,no,familia);
 if(familia&&p.nodes.length>1){
  const acciones=organizarFamilia(p);
  if(!Array.isArray(acciones))return;
  const movimientos=acciones.filter(a=>a.op==='mover').length;
  if(!movimientos){
   // Una respuesta pudo crear sólo el primer integrante. Ofrecer los demás
   // sin volver a pedir el nombre de la familia ni duplicar el ya creado.
   if(!p.nodes.some(n=>n.parent===p.nodes[0].id&&esCabeceraFamilia(familia,n.title)))return;
   if(acciones.every(a=>a.op==='criar'))return propuesta(acciones,'Completar ramas principales');
   return;
  }
  return {pedido:accionOrganizar(p),texto:'Revisar organización',acciones,
   detalle:'Hay '+movimientos+(movimientos===1?' rama que se puede reubicar.':' ramas que se pueden reubicar.')};
 }
 if(p.nodes.length>1&&perfilTema(p).grupo)return;
 const plan=planEstructura(p,null,[],{base:true,tutor:true});
 if(plan.estructura)return propuesta(accionesDeEstructura(plan.estructura));
}

// Antes de crear la página, mostrar la jerarquía real y sólo proponer una
// plantilla inicial cuando hay señales del tema. El usuario puede omitirla.
export function inicioDeMapa(titulo){
 if(!titulo?.trim())return;
 const p=mapaLibre(titulo.trim()),inicio=esquemaAutomatico(p);
 if(!inicio||inicio.acciones[0]?.titulo==='Conceptos clave')return;
 return {p,acciones:inicio.acciones};
}

export function listaDeRamas(p,acciones){
 const raices=[],subramas=new Map();
 for(const a of acciones){
  if(a.op!=='criar')continue;
  if(a.pai===p.nodes[0].id)raices.push(a);
  else{
   if(!subramas.has(a.pai))subramas.set(a.pai,[]);
   subramas.get(a.pai).push(a.titulo);
  }
 }
 return raices.map(a=>a.titulo+(subramas.has(a.ref)?' › '+subramas.get(a.ref).join(' · '):''));
}

export function revisionDeMapa(p){
 const propuesta=esquemaAutomatico(p);
 if(!propuesta?.acciones)return;
 const plan=proporEdicaoTutor(p,propuesta.acciones);
 if(plan.error||plan.destrutivo)return {error:plan.error||'Revisá las conexiones antes de mover ramas.'};
 return {plan,titulo:propuesta.pedido||propuesta.texto};
}

export function crearConEsquema(inicio){
 const {p,acciones}=inicio;
 const plan=proporEdicaoTutor(p,acciones);
 if(plan.error)throw Error(plan.error);
 aplicarEdicaoTutor(p,plan);
 return p;
}

// El aviso de reparación no depende de que el Tutor tenga una pregunta
// abierta. No recorrer los textos de las notas en cada movimiento de cámara.
export function sugerenciaDeBarra(p){
 const familia=familiaMapa(p);
 if(!familia||p.nodes.length<2)return;
 const raiz=p.nodes[0],miembros=new Set();
 let ejeSuelto=false;
 for(const n of p.nodes){
  if(n.parent!==raiz.id)continue;
  const id=esCabeceraFamilia(familia,n.title);
  if(id)miembros.add(id);
  else if(eje(n)||/^(?:por|a) organizar$/.test(normalizar(n.title)))ejeSuelto=true;
 }
 if(!ejeSuelto&&miembros.size>=1+miembrosFamilia(familia).length)return;
 if(!ejeSuelto&&!miembros.size&&!p.nodes.some(n=>n.parent!==raiz.id&&n.parent&&esCabeceraFamilia(familia,n.title)))return;
 const revision=esquemaAutomatico(p);
 return revision?.pedido||revision?.texto;
}

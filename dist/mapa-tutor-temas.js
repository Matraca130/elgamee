import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaConcepto,etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';
import {indiceRamas} from './mapa-estructura-destino.js';
import {comparteConcepto,pesoParcial} from './mapa-tutor-orientar.js?v=centro-1';
import {repeticionReciente} from './mapa-tutor-variar.js?v=centro-1';

// Un pedido de opciones no es una tentativa ni una orden de cambiar de tema.
export function pedidoTemas(texto){
 const s=normalizar(texto||'').replace(/^(?:(?:ahora|agora|por favor|por fa|bueno|entonces|tutor|atlas|y) )+/,'');
 if(!s||/\b(?:pista|dica|respuesta|resposta|explicacion|explicacao) (?:de|para|sobre|a) (?:este|ese|esse|el|o) tema\b/.test(s))return false;
 if(/\b(?:no|nao|sin|sem) (?:me |quiero |quero |que |mas )*(?:sugi|suge|recom|propo|d[eai]s? |temas|ideas)/.test(s))return false;
 const objeto=/\b(?:subtemas?|temas?|topicos?|asuntos?|assuntos?|puntos?|pontos?|ideas?|ideias?|ramas?|ramos?|conceptos?|conceitos?)\b/;
 const pedir=/\b(?:suger\w*|sugier\w*|sugi\w*|recom[ie]\w*|propon\w*|propoe|proponga\w*|aconselh\w*|aconsej\w*|dame|dime|decime|me da|me de|mostra\w*|das|tirame)\b/;
 if(/^(?:mi respuesta|minha resposta|la respuesta|la pregunta|el resultado|el cuadro|la clinica|los sintomas|estos datos)\b/.test(s))return false;
 return objeto.test(s)&&pedir.test(s)||
  /^(?:me |que me |podes |puedes |puede |podrias |pode |poderia |voce |quiero |quero |que )*(?:suger\w*|sugier\w*|sugi\w*|recom[ie]\w*|propon\w*) (?:que |como |con que |por donde )?(?:mas )?(?:relacionar|seguir|continuar|estudiar|repasar|estudar|revisar)\b/.test(s)||
  /^(?:(?:quiero|quero|otras?|mas|mais) )*(?:sugerencias|sugestoes|temas relacionados|ideas para repasar|ideias para revisar)(?: de temas)?$/.test(s)||
  /^(?:con |com |o )?que (?:otros? |outr[oa]s? )?(?:temas? |puntos? |assuntos? |topicos? |mas |mais )(?:me |se |lo |esto |eso |eu |puedo |podria |deberia |debo |posso |podemos |podemos ir |podes |da para )*(?:relacion\w*|vincul\w*|conect\w*|asoci\w*|repas\w*|estud\w*|revis\w*|practic\w*|agreg\w*|falta\w*|seguir|continuar)\b/.test(s);
}

const estructura=/\b(?:dientes?|dentes?|(?:placas?|laminas?) cortantes?|capsula bucal)\b/;
function ejeDe(texto){
 return estructura.test(normalizar(texto))?'morfologia':categoriaConcepto(texto);
}

// Una consigna pendiente tiene prioridad. La coincidencia de un detalle
// concreto permite intercalar una práctica sin atribuirle fuente de examen.
export function temasSugeridos({p,no,tema,pedido='',anterior='',actual,visible,pendientes=[],practica=[],usadas=new Set()}){
 const perfil=perfilTema(p),ruta=indiceRamas(p).camino(no);
 const rama=ruta.slice(1,-1).reverse().map(n=>n.title);
 const contexto=[pedido,no.title,anterior,...rama,visible].filter(Boolean);
 const detalle=[pedido,no.title,anterior].join(' ');
 const compara=estructura.test(normalizar(detalle));
 const foco=contexto.map(ejeDe).find(Boolean);
 const vistas=new Set([actual?.id]),opciones=[];
 for(const q of [...pendientes,...practica]){
  if(!q?.pregunta||vistas.has(q.id)||q.incompleta||/\[incompleta\]/i.test(q.pregunta))continue;
  vistas.add(q.id);
  const eje=ejeDe(q.pregunta);
  const coincide=eje&&foco===eje;
  const frase=normalizar(q.pregunta);
  const especifico=compara&&estructura.test(frase);
  const afin=s=>s&&comparteConcepto(s,q.pregunta,tema);
  const afinidad=afin(pedido)?40:afin(no.title)?30:afin(anterior)?22:rama.some(afin)?18:afin(visible)?5:0;
  const puntos=pesoParcial(q)+(coincide?14:0)+afinidad+(especifico?40:0)-(usadas.has(q.id)?55:0);
  const titulo=estructura.test(frase)&&/\b(?:uncinarias?|ancylostoma|necator|capsula bucal)\b/.test(frase)?'Morfología · Cápsula bucal':
   etiquetaCategoria(eje,'es',perfil.grupo)||(/\bgenero y especie\b/.test(frase)?'Género y especie':'');
  opciones.push({q,eje,puntos,texto:q.pregunta,titulo});
 }
 opciones.sort((a,b)=>b.puntos-a.puntos);
 // Conservá espacio para parciales diferentes aunque varios ejercicios
 // coincidan con la rama. Si faltan originales, completá con otras prácticas.
 const lista=[],ejes=new Set();
 for(const paso of ['distintos','pendientes','libre'])for(const op of opciones){
  if(lista.includes(op)||paso==='distintos'&&ejes.has(op.eje))continue;
  if(paso!=='libre'&&!op.q.parcial&&lista.some(item=>!item.q.parcial))continue;
  if(repeticionReciente(op.texto,[visible,actual?.pregunta,...lista.map(x=>x.texto)].filter(Boolean)))continue;
  lista.push(op);ejes.add(op.eje);
  if(lista.length===3)return lista;
 }
 if(lista.length)return lista;
 // Mapas libres y bancos no disponibles. Formular preguntas sobre la rama,
 // sin inventar enunciados históricos ni presentar una respuesta de la IA.
 const nombre=no.title.slice(0,64);
 return [
  {titulo:'Relaciones',texto:'¿Con qué otro concepto del mapa relacionarías «'+nombre+'» y por qué?'},
  {titulo:'Comparación',texto:'¿Con qué se podría confundir «'+nombre+'»? ¿Qué dato los distingue?'},
  {titulo:'Aplicación',texto:'¿En qué ejemplo concreto usarías «'+nombre+'»?'}
 ];
}

export function borradorTemas(p,focoId,opciones){
 const indice=indiceRamas(p),foco=p.nodes.find(n=>n.id===focoId);
 const base=pedidoTemas(foco.title)?p.nodes.find(n=>n.id===foco.parent)||foco:foco;
 const acciones=[],titulos=new Set();
 for(const {eje,titulo,texto} of opciones){
  const cabecera=eje&&indice.cabecera(p.nodes[0],eje,base);
  if(cabecera?.error)continue;
  const pai=cabecera||base;
  const nombre=titulo.includes(' · ')?titulo.split(' · ').at(-1):cabecera||!titulo?texto:titulo;
  if(nombre.length>120||titulos.has(nombre)||indice.exacto(pai,nombre,base))continue;
  titulos.add(nombre);
  acciones.push({op:'criar',pai:pai.id,titulo:nombre,ref:'$'+(acciones.length+1)});
 }
 return {acciones,mensaje:acciones.length?'Elegí qué temas querés agregar al mapa.':
  'Para seguir con esta rama, probá con esta pregunta. '+opciones[0].texto};
}

import {planEstructura,accionesDeEstructura} from './mapa-estructura.js?v=orden-4';
import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';
import {focoFamilia,ramaDePregunta,ordenFamilia,cabeceraFamilia} from './mapa-tutor-familias.js?v=orden-4';
import {familiaMapa,miembrosFamilia,tituloRama,ramaFamilia} from './mapa-familias.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaConcepto,etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';
import {indiceRamas} from './mapa-estructura-destino.js';
import {comparteConcepto,pesoParcial} from './mapa-tutor-orientar.js?v=orden-4';
import {repeticionReciente} from './mapa-tutor-variar.js?v=parciales-2';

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
 const {familia,rama:seleccion}=focoFamilia(p,ruta);
 const general=familia&&normalizar(pedido).includes(normalizar(tituloRama(familia,familia)));
 const seccion=familia&&(ramaFamilia(familia,pedido)||general&&familia||seleccion||miembrosFamilia(familia).includes(tema)&&tema);
 const rama=ruta.slice(1,-1).reverse().map(n=>n.title);
 const detalle=[pedido,no.title,anterior].join(' ');
 const compara=estructura.test(normalizar(detalle));
 const foco=ejeDe(pedido)||no.ejeEstudio||ejeDe(no.title)||
  ruta.slice(1,-1).reverse().map(n=>n.ejeEstudio||ejeDe(n.title)).find(Boolean)||ejeDe(anterior)||ejeDe(visible);
 const porRamas=familia&&!seccion&&!ejeDe(pedido)&&!compara;
 const ordenar=ordenFamilia(familia);
 const vistas=new Set([actual?.id]),opciones=[];
 for(const q of [...pendientes,...practica]){
  if(!q?.pregunta||vistas.has(q.id)||q.incompleta||/\[incompleta\]/i.test(q.pregunta))continue;
  vistas.add(q.id);
  const grupo=ramaDePregunta(familia,q);
  if(seccion&&grupo!==seccion)continue;
  const eje=ejeDe(q.pregunta);
  const coincide=eje&&foco===eje;
  const frase=normalizar(q.pregunta);
  const especifico=compara&&estructura.test(frase);
  const afin=s=>s&&comparteConcepto(s,q.pregunta,tema);
  const afinidad=afin(pedido)?40:afin(no.title)?30:afin(anterior)?22:rama.some(afin)?18:afin(visible)?5:0;
  const puntos=pesoParcial(q)+(coincide?14:0)+afinidad+(especifico?40:0)-(usadas.has(q.id)?55:0);
  const titulo=estructura.test(frase)&&/\b(?:uncinarias?|ancylostoma|necator|capsula bucal)\b/.test(frase)?'Morfología · Cápsula bucal':
   etiquetaCategoria(eje,'es',perfil.grupo)||(/\bgenero y especie\b/.test(frase)?'Género y especie':'');
  const nombre=grupo?tituloRama(familia,grupo):'';
  const preferida=especifico?2:q.parcial&&!usadas.has(q.id)&&(!foco||coincide||afin(pedido)||afin(no.title))?1:0;
  opciones.push({q,eje,puntos,preferida,texto:q.pregunta,grupo,titulo:[nombre,titulo].filter(Boolean).join(' · ')});
 }
 opciones.sort((a,b)=>(porRamas&&no.parent&&foco&&Number(b.eje===foco)-Number(a.eje===foco))||
  (porRamas&&ordenar(a.q)-ordenar(b.q))||b.preferida-a.preferida||b.puntos-a.puntos);
 // Conservá espacio para parciales diferentes aunque varios ejercicios
 // coincidan con la rama. Si faltan originales, completá con otras prácticas.
 const lista=[],ejes=new Set();
 for(const paso of ['distintos','pendientes','libre'])for(const op of opciones){
  const clave=porRamas?op.grupo:op.eje;
  if(lista.includes(op)||paso==='distintos'&&ejes.has(clave))continue;
  if(!porRamas&&paso!=='libre'&&!op.q.parcial&&lista.some(item=>!item.q.parcial))continue;
  if(repeticionReciente(op.texto,[visible,actual?.pregunta,...lista.map(x=>x.texto)].filter(Boolean)))continue;
  lista.push(op);ejes.add(clave);
  if(lista.length===3)return lista;
 }
 if(lista.length)return lista;
 // Mapas libres y bancos no disponibles. Formular preguntas sobre la rama,
 // sin inventar enunciados históricos ni presentar una respuesta de la IA.
 const nombre=seccion?tituloRama(familia,seccion):no.title.slice(0,64);
 if(!perfil.grupo&&!familia&&p.nodes.length>1){
  // Reutilizar el patrón que ya comparten las ramas hermanas. Las notas
  // de los otros ejemplos no forman parte de estas preguntas.
  const plan=planEstructura(p,p.nodes[0].id,[],{base:true});
  const faltan=plan?.estructura?.altas.filter(n=>n.parent===no.id).slice(0,3);
  if(faltan?.length)return faltan.map(({title})=>({titulo:title,
   texto:'¿Qué recordás sobre «'+title+'» en «'+nombre+'»?'}));
  const hijos=p.nodes.filter(n=>n.parent===no.id&&!esCharla(n.title)&&!/[¿?]/.test(n.title)&&n.title.trim()).slice(0,3);
  if(hijos.length)return hijos.map(n=>({titulo:n.title,existente:true,
   texto:'¿Cómo se relaciona «'+n.title.slice(0,64)+'» con «'+nombre+'»?'}));
 }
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
 const familia=familiaMapa(p),ruta=indice.camino(base);
 const perfil=perfilTema(p);
 if(familia){
  // La pregunta sigue en el globo. Pasar los encabezados al mismo
  // planificador que usa la vista previa de la respuesta del Tutor.
  const entradas=[];
  for(const {eje,grupo} of opciones){
   if(!grupo)continue;
   const rama=cabeceraFamilia(p,familia,grupo,indice,base);
   if(rama?.error)continue;
   const nombre=tituloRama(familia,grupo);
   const categoria=rama&&etiquetaCategoria(eje,'es',perfil.grupo);
   entradas.push({titulo:categoria?nombre+' › '+categoria:nombre});
  }
  if(entradas.length){
   const plan=planEstructura(p,p.nodes[0].id,entradas,{tutor:true,lista:true,rutasTutor:true});
   if(plan?.estructura)acciones.push(...accionesDeEstructura(plan.estructura));
   else if(plan?.error&&!plan.repetidas)return {acciones,mensaje:plan.error};
  }
 }else for(const {eje,titulo,existente} of opciones){
  if(existente)continue;
  // En mapas libres con dos secciones homónimas, conservar la elegida.
  const local=ruta[1]&&indice.cabecera(ruta[1],eje,base);
  const cabecera=eje&&(local||(!ruta[1]||perfil.grupo)&&indice.cabecera(p.nodes[0],eje,base));
  if(cabecera?.error)continue;
  const pai=cabecera||base;
  // El texto íntegro de la consigna queda disponible en el globo.
  const nombre=titulo.includes(' · ')?titulo.split(' · ').at(-1):cabecera?'':titulo;
  if(!nombre||esCharla(nombre)||/[¿?]/.test(nombre))continue;
  if(nombre.length>120||titulos.has(nombre)||indice.exacto(pai,nombre,base))continue;
  titulos.add(nombre);
  acciones.push({op:'criar',pai:pai.id,titulo:nombre,ref:'$'+(acciones.length+1)});
 }
 return {acciones,mensaje:acciones.length?'Elegí qué temas querés agregar al mapa.':
  'Para seguir con esta rama, probá con esta pregunta. '+opciones[0].texto};
}

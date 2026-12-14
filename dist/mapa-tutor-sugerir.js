import {contenidoEstudio} from './mapa-respuesta-esquema.js?v=procesos-1';
import {familiaMapa} from './mapa-familias.js?v=orden-4';
import {esCharla,tituloCalendario,tituloVacunas} from './mapa-estructura-adaptativa.js?v=orden-4';
import {citasDelTurno} from './mapa-tutor-evidencia.js?v=pdf-temas-2';
// La sugerencia es local. Solo se crean intenciones para la vista previa:
// ningún texto de la respuesta del chat puede convertirse en una operación.
import {focoReciente,propuestaRutas} from './mapa-tutor-rutas.js?v=procesos-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {planEstructura,accionesDeEstructura} from './mapa-estructura.js?v=procesos-1';
import {intencaoTutor} from './mapa-tutor-resposta.js?v=orden-4';
import {listaDeRespuesta} from './mapa-nodos-respuesta.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';
import {clave as claveTitulo} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {categoriaTitulo,categoriaConcepto} from './mapa-estructura-temas.js';
import {calendario,enlaceCalendario} from './mapa-calendario-ar.js';
import {lecturaTutor,temaTutor,caminhoTutor} from './mapa-tutor-estudo.js?v=procesos-1';
import {alternativasTutor} from './mapa-tutor-alternativas.js?v=rutas-2';
import {repetida} from './mapa-tutor-rotacao.js?v=objetivos-2';
import {preguntaPertinente} from './mapa-tutor-foco.js?v=procesos-1';
import {esContenedorMeses,mesesEn,ubicarMeses,ventanaMeses} from './mapa-vacunas-meses.js?v=rutas-2';

const recienNacido=/\b(?:rn|recien nacidos?|recem nascidos?|nacimiento|nascimento|neonatal|al nacer|ao nascer)\b/;
const nombres=new Map(calendario.map(v=>[v.nombre,[v.nombre,...v.alias].map(normalizar)]));
const nombre=n=>normalizar(n.title);
const esFicha=(n,ficha)=>nombres.get(ficha.nombre)?.includes(nombre(n).replace(/^(?:vacuna|vacina) (?:contra (?:la |el )?)?/,''));
const mayuscula=s=>s.charAt(0).toUpperCase()+s.slice(1);
const grupos={
 'al recién nacido':'Recién nacido','durante el embarazo':'Embarazo',
 'a los 15 meses y qué ventana comienza ahí':'15 meses',
 'a los 18 meses en zonas de riesgo de fiebre amarilla':'18 meses · zonas de riesgo',
 'a quienes cumplen 5 años en 2026':'5 años · 2026','a partir de los 65 años':'65 años o más',
 'en la adultez':'Adultos','al personal de salud':'Personal de salud','en el puerperio':'Puerperio'
};

// Sólo una confirmación inequívoca permite recuperar como respuesta las
// palabras del alumno. Una corrección o una pista no validan su intento.
const acierto=/^(?:si|(?:si )?(?:correct[oa](?: asi es)?|exacto|exactamente|muy bien|bien|perfecto|asi es|tal cual|esta bien|es correcto|tu respuesta es correcta|acertaste|excelente))$/;
const limpio=s=>typeof s==='string'&&!/[<>{}\p{Cc}\p{Cf}]|\b(?:NODOS|REPASO)\s*[:=]/iu.test(s)&&!!normalizar(s);
const respuestaLimpia=s=>typeof s==='string'&&limpio(s.replace(/\r?\n/gu,' '));
const clave=s=>claveTitulo(s.replace(/^(?:el|la|los|las)\s+/i,'').replace(/[.!]+$/,''));
const sinPregunta=s=>s.trim().replace(/\s+¿[^¿?]+\?$/u,'');

// Una devolución no es por sí misma un apunte. No confundir el aviso
// de falta de fuentes con una afirmación negativa de la materia.
function comentario(texto){
 const s=normalizar(texto);
 return !s||esCharla(texto)||acierto.test(s)||
  /^(?:no|todavia no|incorrect[oa]|es incorrect[oa]|casi|no exactamente|no es (?:la )?respuesta correcta|falta algo|pero no del todo)$/.test(s)||
  /^(?:eso es|vas bien|vas por buen camino|buen intento|segui asi|bien hecho|muy buena respuesta|respuesta correcta|concepto clave|clave de repaso|excelente trabajo|es un buen comienzo)$/.test(s)||
  /^(?:no (?:tengo|puedo|dispongo|encontre|veo|hay datos|hay informacion)|falta (?:el|la) (?:fuente|apunte|pdf)|te (?:falto|falta)|tu respuesta|pensa|recorda|revisa|intenta|pista|compara|proba|volvamos)\b/.test(s)||
  /^no sé(?!\p{L})/iu.test(texto)||/\bno (?:se )?(?:pued[eo]|permite|alcanza) (?:verificar|confirmar|comprobar)\b/.test(s);
}
function respuesta(t){
 if(!t.respondido||t.rotulo!=='ChatGPT'||!t.exibido||t.pendenteIA)return '';
 // Quitar sólo la evaluación separada por puntuación y una eventual
 // pregunta posterior. No cambiar “No se obtiene…” ni la polaridad.
 let nota=contenidoEstudio(sinPregunta(t.exibido))
  .replace(/^¡?(?:muy bien|exact[oa]|correct[oa]|incorrect[oa]|perfecto|casi|no exactamente|sí|bien|excelente)[!.,:]+\s*/iu,'')
  .replace(/^No (?:es|son) [^,.]+, (?=(?:es|son) )/iu,'');
 if(t.acao==='resposta'){
  nota=nota.replace(/^No[.,:]\s+/iu,'');
  const partes=nota.match(/^(.+?)[.:]\s+(.+)$/u);
  // Un aviso sobre la fuente o una pista invalida la propuesta entera.
  if(partes&&/^(?:te falto|te falta|buen intento|vas bien|tu respuesta es incompleta)\b/.test(normalizar(partes[1])))nota=partes[2];
 }
 if(!respuestaLimpia(nota)||/[¿?]/.test(nota)||comentario(nota))return '';
 return nota;
}

function concepto(t,actual,nota){
  // Preferir el término del ejercicio si realmente aparece en la explicación.
  const palabra=[t.lacuna?.palavra,t.pendente].find(s=>s&&normalizar(nota).split(' ').includes(normalizar(s)));
  const sujeto=nota.match(/^(?:(?:El|La|Los|Las) )?([\p{L}\d-]+(?: [\p{L}\d-]+){0,3}?) (?:es|son|tiene|tienen|se |permite|produce|presenta|aparece|forma|contiene|puede|pueden|está|están)\b/u)?.[1];
  const eje=t.foco?.eje||categoriaConcepto(t.eixo?.[0]||nota);
  const titulo=[palabra,sujeto,'Clave de repaso'].find(s=>s&&!/\bno$/iu.test(s)&&normalizar(s)!==nombre(actual)&&(!eje||categoriaTitulo(s)!==eje));
  return titulo?.length<=52?mayuscula(titulo):'';
}

export function contextoRama(t){
 return {tema:t.pedidoFoco?.tema||t.tema,eje:t.pedidoFoco?.eje||t.foco?.eje||categoriaTitulo(t.eixo?.[0]),
  detalle:t.pedidoFoco?.detalle||t.foco?.detalle,pregunta:focoReciente(t)};
}

// Fijar y la sugerencia automática comparten el plan de la página. El texto
// del modelo nunca indica IDs. Las referencias solo existen en esta previa.
function borradoresDeRama(p,t,entradas,paginas=[]){
 if(!entradas.length)return [];
 const contexto=contextoRama(t);
 const plan=planEstructura(p,t.no.id,entradas,{tutor:true,paginas,contexto});
 if(!plan?.estructura)return [];
 return accionesDeEstructura(plan.estructura);
}

// El calendario conserva su vista de consulta manual. En una devolución
// del Tutor solo se usa su vocabulario para reconocer nombres y destinos.
// Ni la lista de vacunas de cada edad ni las notas se toman del calendario.
function vacunasDelApunte(t,nota){
 const citas=citasDelTurno(t);
 if(!nota||!citas.length)return null;
 const fuente=[...new Set(citas.map(({pagina:p})=>p.titulo+' · p. '+p.pagina))].join(' · ');
 const enPDF=' '+normalizar(citas.map(r=>r.cita).join(' '))+' ';
 function menciones(frase){
  const texto=' '+normalizar(frase)+' ';
  return calendario.flatMap(f=>{
   const formas=[f.nombre,f.nombre.split(' (')[0],f.nombre.match(/\(([^)]+)\)/)?.[1]].filter(Boolean);
   const nombre=formas.find(n=>[texto,enPDF].every(t=>t.includes(' '+normalizar(n)+' ')));
   return nombre?[{nombre,esquema:frase.trim()}]:[];
  });
 }
 const v=t.vacunas;
 if(v.visitas){
  const partes=nota.split(/(?=(?:[Aa] los |[Aa]os )?\b(?:\d+|tres|seis|doce) meses\b)/u);
  const visitas=v.visitas.map(({mes})=>{
   const seccion=partes.find(s=>mesesEn(s).includes(mes));
   return {mes,calendario:menciones(seccion||'')};
  }).filter(x=>x.calendario.length);
  if(!visitas.length)return null;
  return {...v,visitas,calendario:visitas.flatMap(x=>x.calendario),fuente};
 }
 const fichas=menciones(nota);
 return fichas.length?{...v,calendario:fichas,fuente}:null;
}

export function sugerirMapa(p,t){
 const raiz=p.nodes[0],actual=p.nodes.find(n=>n.id===t?.no?.id);
 if(!actual||t.pagina&&t.pagina!==p.id||t.titulo&&t.titulo!==actual.title)return null;
 const acoes=[];
 let ambiguo=false;
 const hijo=(id,prueba)=>p.nodes.find(n=>n.parent===id&&prueba(n));
 function crear(pai,titulo,nota=''){
  const existente=hijo(pai,n=>nombre(n)===normalizar(titulo));
  if(existente)return existente.id;
  const ref='$'+(acoes.length+1);
  acoes.push({op:'criar',pai,titulo,ref,...(nota?{nota}:{})});
  return ref;
 }
 const sugerir=(titulo,motivo)=>acoes.length&&!ambiguo?{titulo:'Agregar '+titulo,motivo,acoes}:null;
 const nota=respuesta(t);
 const v=t.vacunas&&t.marcasPDF&&!t.vacunas.extra?vacunasDelApunte(t,nota):t.vacunas;
 if(!v){
  if(nota.length<12||p.nodes.some(n=>n.note&&normalizar(n.note)===normalizar(nota)))return null;
  const lectura=lecturaTutor(p,actual,t.pedidoFoco);
  if(lectura.virtual){
   // Un pedido puede cambiar de tema sin cambiar de página. Ofrecer la
   // parte que falta sólo si el destino pertenece a este mapa y es único.
   if(!lectura.mismaPagina)return null;
   const prefijo=lectura.p.nodes.slice(1).map(n=>n.title);
   if(!familiaMapa(p)||/→|⇒|⟶/u.test(nota)){
    const propuesta=propuestaRutas(p,raiz,t,nota,{...contextoRama(t),prefijo},[],
     titulo=>limpio(titulo)&&!comentario(titulo));
    if(propuesta!==undefined)return propuesta;
   }
   if(familiaMapa(p)){
    const titulo=lectura.p.nodes.slice(1).map(n=>n.title).join(' › ');
    const plan=planEstructura(p,raiz.id,[{titulo,nota}],{tutor:true,lista:true,rutasTutor:true,contexto:contextoRama(t)});
    if(!plan.estructura)return null;
    acoes.push(...accionesDeEstructura(plan.estructura));
    return sugerir(lectura.no.title,'Revisá el destino y la nota.');
   }
   let padre=raiz.id;
   for(const n of lectura.p.nodes.slice(1)){
    const existe=p.nodes.find(real=>real===n);
    padre=existe?existe.id:crear(padre,n.title,n===lectura.no?nota:'');
   }
   return sugerir(lectura.no.title,'Podés guardar este punto en su rama junto con la explicación.');
  }
  if(t.pedidoFoco&&lectura.no.id!==actual.id)return null;
  const titulo=concepto(t,actual,nota);
  if(!titulo)return null;
  const acciones=borradoresDeRama(p,t,[{titulo,nota}]);
  if(!acciones.length)return null;
  acoes.push(...acciones);
  return sugerir(titulo,'Podés recordar la idea a partir del título y abrir la nota para comprobarla.');
 }

 if(v.fuera)return null;
 const fichas=v.calendario;
 const unica=fichas.length===1&&fichas[0].nombre===v.asunto?fichas[0]:null;
 const camino=caminhoTutor(p,actual);
 // Al iniciar el banco se practica con el recién nacido. No convertir una
 // consulta general sobre vacunas en un pedido de ese grupo en particular.
 const pedido=t.pedidoVacunal||camino.map(n=>n.title).join(' ');
 const general=v.general||v.asunto==='al recién nacido'&&!recienNacido.test(normalizar(pedido))&&
  (!t.respondido||t.pergunta===t.pedidoVacunal);
 const esVacunas=n=>tituloVacunas.test(nombre(n))||tituloCalendario.test(nombre(n))||
  v.visitas&&/^(?:vacunas?|vacinas?|vacunacion|vacinacao|calendario)\b/.test(nombre(n))&&
   (esContenedorMeses(n.title)||mesesEn(n.title).length>1);
 const tema=temaTutor({...p,nodes:[raiz]});
 const propio=unica&&tema!=='influenza-c'&&(esFicha(raiz,unica)||esFicha({title:tema},unica)||/^influenza-[ab]$/.test(tema)&&unica.nombre==='Antigripal');
 const indice=indiceRamas(p);
 function dentro(id,prueba){
  const padre=p.nodes.find(n=>n.id===id);
  if(!padre)return;
  const nodo=indice.buscar(padre,n=>n!==padre&&prueba(n),actual);
  if(nodo?.error){ambiguo=true;return}
  return nodo;
 }
 // Una consulta sobre el calendario en la página de otro agente no equivale
 // a una vacuna contra ese agente. Evitar su rama de prevención.
 const aparte=tema&&!['vacunas','inmunologia','virologia','otros'].includes(tema)&&!propio;
 let base=aparte?dentro(raiz.id,n=>nombre(n)==='repaso general')?.id||crear(raiz.id,'Repaso general'):raiz.id;
 const vacunaCentral=propio&&(tema==='vacunas'||!tema)&&esFicha(raiz,unica);
 const rama=(!aparte&&(esVacunas(raiz)||vacunaCentral)?raiz:null)||
  dentro(base,n=>tituloVacunas.test(nombre(n)))||dentro(base,esVacunas);
 if(rama)base=rama.id;
 else if(propio)base=dentro(base,n=>(n.ejeEstudio||categoriaTitulo(n.title))==='prevencion')?.id||crear(base,'Prevención');
 else base=crear(base,'Vacunas');

 if(v.extra){
  // Una advertencia de falta de evidencia no es una nota de estudio.
  if(t.respondido&&t.rotulo==='ChatGPT'&&/\b(?:no (?:se )?(?:pued[eo]|permite|alcanza) (?:verificar|confirmar|comprobar)|(?:sin|falta) (?:el |la )?(?:extracto|apunte|evidencia|pdf)|no (?:tengo|hay) (?:acceso|evidencia))\b/.test(normalizar(t.exibido||'')))return null;
  const titulo=mayuscula(v.extra);
  if(fichas.length===1&&!vacunaCentral)base=dentro(base,n=>esFicha(n,fichas[0]))?.id||crear(base,fichas[0].nombre);
  crear(base,titulo,nota||v.variantes[0]);
  return sugerir(titulo,nota?'Guardá la explicación en «'+titulo+'» para repasarla.':'Guardá la pregunta en «'+titulo+'» para practicarla.');
 }
 const cabecera=base,cal=dentro(base,n=>tituloCalendario.test(nombre(n)));
 if(cal)base=cal.id;
 const existente=prueba=>dentro(cabecera,prueba);
 if(general){
  // Si una respuesta general enumeró vacunas, rescatar solo nombres del
  // calendario, sin inferir de la primera pregunta ni la edad ni las dosis.
  const texto=' '+normalizar([nota,...(t.sugestoes||[])].join(' '))+' ';
  const citadas=v.fuente?fichas:calendario.filter(f=>[f.nombre,f.nombre.split(' (')[0],f.nombre.match(/\(([^)]+)\)/)?.[1]]
   .some(s=>s&&texto.includes(' '+normalizar(s)+' '))).slice(0,5);
  if(citadas.length){
   for(const f of citadas)if(!existente(n=>esFicha(n,f)))crear(base,f.nombre,f.esquema+'\n'+(v.fuente||'Argentina 2026 · '+f.fuente));
   return sugerir('vacunas de la respuesta',v.fuente?'Guardá los nombres y la referencia del PDF.':'Al guardar cada vacuna con su esquema podés comparar las dosis y los refuerzos.');
  }
  if(!cal&&!tituloCalendario.test(nombre(rama||raiz)))base=crear(base,'Calendario argentino · 2026','¿Qué previene cada vacuna?\n'+enlaceCalendario);
  if(!existente(n=>['idades e grupos','edades y grupos'].includes(nombre(n))))crear(base,'Edades y grupos','¿A quiénes les corresponde y a qué edad?');
  if(!existente(n=>['doses e reforcos','dosis y refuerzos'].includes(nombre(n))))crear(base,'Dosis y refuerzos','¿Cuándo se inicia y cuándo se refuerza cada esquema?');
  return sugerir(rama?'guía de vacunación':'Vacunas','Así podés repasar qué previene cada vacuna, a quién se aplica y cuándo se refuerza.');
 }
 if(!fichas.length)return null;
 const fuente=v.fuente||'Argentina 2026 · '+v.enlace;
 // En una práctica elegida por el alumno, la vista previa inicial no
 // debe resolver la pregunta de memoria antes de que intente contestarla.
 const practica=!t.respondido;
 if(v.visitas){
  if(t.acao==='pista')return null;
  const {destinos,padre,error}=ubicarMeses(p,cabecera,actual,v.visitas);
  if(error)return null;
  const varios=v.visitas.length>1;
  const carpeta=padre||(varios&&destinos.size<v.visitas.length?crear(base,'Edades y grupos'):base);
  function mismaFicha(n,f){
   const titulo=nombre(n).replace(/ (?:primera|segunda|tercera|[123] ?a?) dos(?:is|e)$/,'');
   return esFicha({title:titulo},f)||titulo===normalizar(f.nombre.split(' (')[0])||
    titulo==='meningococo acwy'&&f.nombre.includes('ACWY');
  }
  for(const {mes,calendario} of v.visitas){
   const titulo=mes+' meses';
   const pregunta=varios?'¿Qué vacunas corresponden a los '+titulo+'?':t.pergunta;
   const destino=destinos.get(mes)||crear(carpeta,titulo,practica?pregunta:'');
   if(practica)continue;
   // Una misma vacuna puede figurar en varios controles con dosis distintas.
   // Sólo buscar equivalencias en la rama de la visita correspondiente.
   for(const f of calendario){
    if(!dentro(destino,n=>mismaFicha(n,f)))crear(destino,f.nombre,f.esquema+'\n'+fuente);
   }
  }
  return sugerir('vacunas '+v.asunto,practica?
   'Intentá recordar las vacunas de cada mes antes de ver las respuestas.':
   'Cada dosis queda en el mes correspondiente, junto a tus apuntes.');
 }
 if(unica){
  const nodo=(vacunaCentral?raiz:null)||existente(n=>esFicha(n,unica))||
   (propio&&rama?rama:null);
  if(nodo&&(practica||nodo.note?.includes(unica.esquema)))return null;
  const titulo=nodo?(v.fuente?'Esquema del apunte':'Esquema · Argentina 2026'):propio?'Vacuna · '+unica.nombre:unica.nombre;
  crear(nodo?.id||base,titulo,practica?t.pergunta:unica.esquema+'\n'+fuente);
  if(practica)return sugerir(titulo,'Te queda la pregunta en la nota para intentar responderla de memoria.');
  return sugerir(nodo?'esquema de vacunación':titulo,'El esquema queda junto a la vacuna para que puedas comprobar las dosis al repasar.');
 }
 const grupo=grupos[v.asunto]||mayuscula(v.asunto.replace(/^a los /,''));
 const ventana=ventanaMeses(grupo);
 const yaExiste=n=>nombre(n)===normalizar(grupo)||grupo==='Recién nacido'&&recienNacido.test(nombre(n))||
  ventana&&ventanaMeses(n.title)?.join('-')===ventana.join('-');
 const previo=existente(yaExiste);
 const edades=previo?null:existente(n=>['idades e grupos','edades y grupos'].includes(nombre(n)));
 const destino=previo?.id||crear(edades?.id||base,grupo,practica?t.pergunta:'');
 if(practica)return sugerir(grupo,'Podés intentar recordar las vacunas del grupo antes de agregar la respuesta.');
 for(const f of fichas){
  if(!dentro(destino,n=>esFicha(n,f)))crear(destino,f.nombre,f.esquema+'\n'+fuente);
 }
 return sugerir('vacunas · '+grupo,'Al agruparlas por etapa podés recordar cuáles corresponden y distinguir las dosis de los refuerzos.');
}

function respuestaConfirmada(texto){
 const dato=texto.replace(/[, ]*¿?(?:está bien|es correcto|acerté|acertei|tá certo)\?$/iu,'').trim();
 return !/[¿?]/.test(dato)&&!comentario(dato)&&intencaoTutor(dato)==='resposta'?dato:'';
}
function tituloCorto(dato){
 // Si el texto es largo queda íntegro en la nota. El título es sólo una
 // referencia a esa nota, nunca una afirmación recortada sin aviso.
 const s=dato.replace(/[.!]+$/u,'');
 if(s.length<=80)return s;
 const corte=s.slice(0,65).lastIndexOf(' ');
 return corte>0?s.slice(0,corte)+'…':'';
}

function proponerRamas(p,actual,t,dato,contexto,paginas,visto,intento){
 const corregido=/^(?:no|incorrect[ao]|casi|te falto|no exactamente|en realidad)\b/.test(visto);
 return propuestaRutas(p,actual,t,dato,contexto,paginas,
  titulo=>limpio(titulo)&&!comentario(titulo)&&!(corregido&&clave(titulo)===clave(intento)));
}

// Una solicitud explícita vuelve a la devolución de este turno, incluso
// después de cerrar el borrador o de volver a la consigna. Nunca rescata
// respuestas de otro nodo ni añade la próxima pregunta de práctica.
export function nodosDeRespuesta(p,t,paginas=[]){
 const ultima=t?.falas?.at(-1);
 const texto=t?.rotulo==='ChatGPT'?t.exibido:
  t?.rotulo==='Pregunta'&&ultima?.de==='ChatGPT'?ultima.texto:'';
 if(!texto||!t.respondido||t.pendenteIA||!['explicar','resposta'].includes(t.acao)){
  return {error:'Todavía no hay una respuesta del Tutor en este nodo. Hacé una pregunta primero.'};
 }
 const actual=p.nodes.find(n=>n.id===t.no?.id);
 const sinRama={error:'No pude identificar la rama de esa respuesta. Seleccioná el nodo donde hiciste la pregunta.'};
 if(!actual||t.pagina!==p.id||actual.title!==t.titulo)return sinRama;
 const turno={...t,rotulo:'ChatGPT',exibido:texto};
 const visto=normalizar(sinPregunta(texto));
 const intento=t.falas?.findLast(f=>f.de==='Vos')?.texto||t.ultimaTentativa||'';
 const acerto=t.acao==='resposta'&&acierto.test(visto);
 const dato=acerto&&limpio(intento)?respuestaConfirmada(intento):respuesta(turno);
 if(!dato||!respuestaLimpia(texto))return {error:'No encontré una respuesta concreta para guardar. Pedime una explicación en este nodo.'};
 const lectura=lecturaTutor(p,actual,t.pedidoFoco);
 const familia=familiaMapa(p);
 if(familia&&!t.vacunas&&(!lectura.virtual&&lectura.no.id===actual.id||lectura.mismaPagina)){
  const resultado=proponerRamas(p,actual,turno,dato,contextoRama(t),paginas,visto,intento);
  if(resultado!==undefined)return resultado||{error:'Revisá si el dato ya existe o elegí la rama del agente.'};
 }
 if(lectura.virtual)return sugerirMapa(p,turno)||sinRama;
 if(lectura.no.id!==actual.id){
  if(!t.pedidoFoco||t.vacunas)return sinRama;
  // La conversación puede cambiar a otra rama de la misma página sin
  // que el usuario deba seleccionar su encabezado antes de continuar.
  return nodosDeRespuesta(p,{...turno,no:lectura.no,titulo:lectura.no.title,pedidoFoco:null,
   foco:{...t.foco,...t.pedidoFoco}},paginas);
 }

 const repetida={error:'Estos conceptos ya están en la rama. Se conservaron tus notas.'};
 if(t.vacunas&&(t.marcasPDF||t.vacunas.visitas))return sugerirMapa(p,turno)||repetida;
 const porRamas=familia&&!t.vacunas?undefined:proponerRamas(p,actual,turno,dato,contextoRama(t),paginas,visto,intento);
 if(porRamas!==undefined)return porRamas||repetida;
 const indice=indiceRamas(p);
 const ficha=t.vacunas?.calendario?.length===1?t.vacunas.calendario[0]:null;
 const vacuna=ficha&&indice.buscar(actual,n=>esFicha(n,ficha),actual);
 if(vacuna?.error)return vacuna;
 const padre=vacuna||actual;
 const contexto=contextoRama(t);
 if(t.acao==='explicar'&&intento.includes('?'))contexto.pregunta=intento;
 const corregido=/^(?:no|incorrect[ao]|casi|te falto|no exactamente|en realidad)\b/.test(visto);
 const etiquetas=(t.sugestoes||[]).filter(s=>limpio(s)&&!/[¿?]/.test(s)&&!comentario(s)&&
  !(corregido&&clave(s)===clave(intento)));
 const lista=listaDeRespuesta(dato);
 const titulos=lista.length>etiquetas.length?lista:etiquetas;
 if(!titulos.length){
  if(indice.buscar(padre,n=>n.note&&clave(n.note)===clave(dato)))return repetida;
  const directo=dato.replace(/^(?:Es|Son|La respuesta(?: correcta)? es) (?:la |el |las |los )?/iu,'');
  titulos.push(tituloCorto(directo));
 }
 const usados=new Set(indice.camino(padre).map(n=>clave(n.title)));
 const entradas=[];
 for(const titulo of titulos){
  if(!limpio(titulo)||usados.has(clave(titulo)))continue;
  usados.add(clave(titulo));
  entradas.push({titulo});
 }
 if(!entradas.length)return repetida;
 // Planificar sin la nota compartida. Mencionar todos los elementos de
 // una lista en cada nota no convierte un hermano ya guardado en su padre.
 if(familia&&!t.vacunas&&entradas.length===1)entradas[0].nota=dato;
 const plan=planEstructura(p,padre.id,entradas,{tutor:true,paginas,contexto});
 if(plan.error)return {error:plan.error};
 const acoes=accionesDeEstructura(plan.estructura);
 const fuente=t.vacunas?.enlace&&!t.vacunas.extra&&!t.vacunas.fuera&&
  /\b(?:dosis|refuerzo|esquema|meses|anos|semanas)\b/.test(normalizar(dato))?
   '\nArgentina 2026 · '+t.vacunas.enlace:'';
 for(const a of acoes){
  if(!entradas.some(e=>e.titulo===a.titulo))continue;
  if(fuente||clave(a.titulo)!==clave(dato))a.nota=dato+fuente;
  else if(/^¿[^¿?]{3,118}\?$/.test(contexto.pregunta))a.nota=contexto.pregunta;
 }
 return {titulo:'Nodos de la respuesta',acoes};
}

export function sugerirEstudio(p,t,paginas=[]){
 if(!t||t.omitida||t.acao==='pista')return null;
 // El calendario conoce las fichas, sus fuentes y las etapas que faltan.
 if(t.vacunas)return sugerirMapa(p,t);
 if(!t.respondido||t.pendenteIA||t.rotulo!=='ChatGPT'||!['resposta','explicar'].includes(t.acao)||!respuestaLimpia(t.exibido))return null;
 const actual=p.nodes.find(n=>n.id===t.no?.id);
 if(!actual||t.pagina&&t.pagina!==p.id||t.titulo&&t.titulo!==actual.title)return null;
 const lectura=lecturaTutor(p,actual,t.pedidoFoco);
 const visto=normalizar(sinPregunta(t.exibido));
 const correcto=t.acao==='resposta'&&acierto.test(visto);
 const nota=correcto?'':respuesta(t);
 if(!correcto&&!nota)return null;
 if(familiaMapa(p)||!lectura.virtual&&(lectura.no.id!==actual.id||listaDeRespuesta(nota).length>1)){
  // La misma ruta y las mismas dependencias al sugerir, pedir o volver a
  // abrir la respuesta. Las preguntas de práctica siguen en el globo.
  const propuesta=nodosDeRespuesta(p,{...t,pagina:p.id,titulo:actual.title},paginas);
  return propuesta?.acoes?propuesta:null;
 }
 if(lectura.virtual)return sugerirMapa(p,t);
 if(lectura.no.id!==actual.id)return null;

 const ultimo=t.falas?.findLast(f=>f.de==='Vos')?.texto;
 const reciente=ultimo??t.ultimaTentativa;
 const intento=limpio(reciente)?reciente.trim():'';
 const escrito=intento===[actual.title,actual.note].filter(Boolean).join(' — ');
 const confirmado=correcto&&!escrito?respuestaConfirmada(intento):'';
 const respaldo=nota.length>=12?concepto(t,actual,nota):'';
 const contexto=contextoRama(t);
 const corregido=/^(?:no|incorrect[ao]|casi|te falto|no exactamente|en realidad)\b/.test(visto);
 const porRamas=proponerRamas(p,actual,t,nota||confirmado,contexto,paginas,visto,intento);
 if(porRamas!==undefined)return porRamas;
 const ubicacion=indiceRamas(p).destino(actual,{...contexto,categoria:contexto.eje,
  titulo:t.sugestoes?.[0]||confirmado||respaldo,nota});
 if(ubicacion.error)return null;
 const destino=ubicacion.padre||actual,pai=destino.id;
 const usados=new Set(caminhoTutor(p,destino).map(n=>clave(n.title)));
 for(const n of p.nodes)if(n.parent===pai)usados.add(clave(n.title));
 const acoes=[];
 function agregar(titulo,dato){
  if(!limpio(titulo)||titulo.length>120||usados.has(clave(titulo)))return;
  usados.add(clave(titulo));
  acoes.push({op:'criar',pai,titulo,...(dato&&clave(dato)!==clave(titulo)?{nota:dato}:{})});
 }
 const pregunta=t.perguntaVisivel||t.pergunta;
 const consigna=limpio(pregunta)&&/^¿[^¿?]{3,118}\?$/.test(pregunta)?pregunta:'';
 const anteriores=[...(t.historico||[]),{pergunta:pregunta||''}];
 const nueva=q=>limpio(q)&&preguntaPertinente({...t,aporte:t.ultimaTentativa},q)&&!repetida(q,anteriores)&&!usados.has(clave(q));
 // Si la próxima pregunta ya está en el globo no duplicarla en un
 // borrador. Sin ese control se conserva el par seleccionable habitual.
 const enGlobo=t.proximaPregunta==='';
 const candidata=t.proximaPregunta??t.repaso;
 const repaso=nueva(candidata)?candidata:'';
 const conceptos=Array.isArray(t.sugestoes)?t.sugestoes:[];
 const yaEscrito=dato=>dato&&p.nodes.some(n=>(n.parent===pai||n.id===pai)&&n.note&&clave(n.note)===clave(dato));
 const repetido=yaEscrito(nota||confirmado);
 if(!repetido)for(const titulo of conceptos){
  if(!limpio(titulo)||/[¿?]/.test(titulo)||comentario(titulo)||corregido&&clave(titulo)===clave(intento))continue;
  const dato=nota||(confirmado&&clave(confirmado)!==clave(titulo)?confirmado:consigna);
  agregar(titulo,acoes.length?'':dato);
  if(acoes.length===(repaso||enGlobo?1:2))break;
 }
 if(!repetido&&!acoes.length){
  const directo=nota.match(/^(?:No[.,] )?(?:Es|Son|La respuesta(?: correcta)? es) (?:la |el |las |los )?([\p{L}\d+-]+(?: [\p{L}\d+-]+){0,3})\.?$/iu)?.[1];
  const dato=confirmado||nota;
  const titulo=directo?mayuscula(directo):respaldo&&respaldo!=='Clave de repaso'?respaldo:tituloCorto(dato);
  if(titulo)agregar(titulo,directo||clave(titulo)===clave(dato)?consigna:dato);
 }
 const yaGuardada=candidata&&usados.has(clave(candidata));
 if(!enGlobo&&!yaGuardada&&acoes.length<2&&(acoes.length||correcto||nota||repaso)){
  // La pregunta nueva no hereda la solución de la anterior. Si el modelo
  // omitió el repaso, se puede conservar la consigna que se acaba de resolver.
  const alternativa=!repaso&&t.foco?.eje&&alternativasTutor(p,destino,t)
   .find(a=>!t.vistos?.includes(a.objetivo)&&nueva(a.pergunta));
  if(repaso||alternativa)agregar(repaso||alternativa.pergunta);
  else if(consigna&&!repetido)agregar(consigna,nota||confirmado);
  else if(acoes.length||correcto){
   const tema=acoes[0]?.titulo||actual.title;
   if(!/[¿?]/.test(tema))agregar('¿Cómo explicarías «'+tema+'» en una frase?');
  }
 }
 const propuestas=borradoresDeRama(p,t,acoes,paginas);
 return propuestas.length?{titulo:'Agregar al mapa',motivo:'Elegí qué querés guardar para repasar.',acoes:propuestas}:null;
}

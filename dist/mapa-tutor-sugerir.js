// La sugerencia es local. Solo se crean intenciones para la vista previa:
// ningún texto de la respuesta del chat puede convertirse en una operación.
import {normalizar} from './mapa-preguntas-indice.js';
import {clave as claveTitulo} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {categoriaTitulo,categoriaConcepto,etiquetaCategoria} from './mapa-estructura-temas.js';
import {calendario,enlaceCalendario} from './mapa-calendario-ar.js';
import {lecturaTutor,temaTutor,caminhoTutor} from './mapa-tutor-estudo.js?v=fontes-3';
import {alternativasTutor} from './mapa-tutor-alternativas.js?v=fontes-3';
import {repetida} from './mapa-tutor-rotacao.js?v=fontes-3';
import {preguntaPertinente} from './mapa-tutor-foco.js?v=fontes-3';

const tituloVacunas=/^(?:vacunas?|vacinas?|vacunacion|vacinacao|inmunoprofilaxis(?: y vacunas)?|imunoprofilaxia|inmunizacion|imunizacao)$/;
const tituloCalendario=/^calendario(?: nacional)?(?: de (?:vacunacion|vacinacao|vacunas|vacinas))?(?: argentino)?(?: 2026)?$/;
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

function respuesta(t){
 if(!t.respondido||t.rotulo!=='ChatGPT'||!t.exibido||t.pendenteIA)return '';
 // Solo quitar saludos separados por puntuación. Conservar negaciones.
 const nota=t.exibido.trim().replace(/^¡?(?:muy bien|exacto|correcto|casi|sí|bien)[!.,:]+\s*/iu,'');
 if(!nota||/[¿?{}]/.test(nota)||/^(?:no (?:tengo|puedo|dispongo|encontré|veo)|te (?:faltó|falta)|tu respuesta|pensá|recordá)\b/iu.test(nota))return '';
 return nota;
}

export function sugerirMapa(p,t){
 const raiz=p.nodes[0],actual=p.nodes.find(n=>n.id===t?.no?.id);
 if(!actual||t.pagina&&t.pagina!==p.id||t.titulo&&t.titulo!==actual.title)return null;
 const acoes=[];
 const hijo=(id,prueba)=>p.nodes.find(n=>n.parent===id&&prueba(n));
 function crear(pai,titulo,nota=''){
  const existente=hijo(pai,n=>nombre(n)===normalizar(titulo));
  if(existente)return existente.id;
  const ref='$'+(acoes.length+1);
  acoes.push({op:'criar',pai,titulo,ref,...(nota?{nota}:{})});
  return ref;
 }
 const sugerir=(titulo,motivo)=>acoes.length?{titulo:'Agregar '+titulo,motivo,acoes}:null;
 const nota=respuesta(t),v=t.vacunas;
 if(!v){
  if(nota.length<12||p.nodes.some(n=>n.note&&normalizar(n.note)===normalizar(nota)))return null;
  const lectura=lecturaTutor(p,actual,t.pedidoFoco);
  if(lectura.virtual){
   // Un pedido puede cambiar de tema sin cambiar de página. Ofrecer la
   // parte que falta sólo si el destino pertenece a este mapa y es único.
   if(!lectura.mismaPagina)return null;
   let padre=raiz.id;
   for(const n of lectura.p.nodes.slice(1)){
    const existe=p.nodes.find(real=>real===n);
    padre=existe?existe.id:crear(padre,n.title,n===lectura.no?nota:'');
   }
   return sugerir(lectura.no.title,'Podés guardar este punto en su rama junto con la explicación.');
  }
  if(t.pedidoFoco&&lectura.no.id!==actual.id)return null;
  // Preferir el término del ejercicio si realmente aparece en la explicación.
  const palabra=[t.lacuna?.palavra,t.pendente].find(s=>s&&normalizar(nota).split(' ').includes(normalizar(s)));
  const sujeto=nota.match(/^(?:(?:El|La|Los|Las) )?([\p{L}\d-]+(?: [\p{L}\d-]+){0,3}?) (?:es|son|tiene|tienen|se |permite|produce|presenta|aparece|forma|contiene|puede|pueden|está|están)\b/u)?.[1];
  const eje=t.foco?.eje||categoriaConcepto(t.eixo?.[0]||nota);
  const rama=actual.parent?actual:hijo(raiz.id,n=>eje&&(n.ejeEstudio||categoriaTitulo(n.title))===eje)||raiz;
  const titulo=[palabra,sujeto,etiquetaCategoria(eje),'Clave de repaso'].find(s=>s&&!/\bno$/iu.test(s)&&normalizar(s)!==nombre(rama));
  if(!titulo||titulo.length>52||hijo(rama.id,n=>nombre(n)===normalizar(titulo)))return null;
  crear(rama.id,mayuscula(titulo),nota);
  return sugerir(mayuscula(titulo),'Podés recordar la idea a partir del título y abrir la nota para comprobarla.');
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
 const esVacunas=n=>tituloVacunas.test(nombre(n))||tituloCalendario.test(nombre(n));
 const tema=temaTutor({...p,nodes:[raiz]});
 const propio=unica&&tema!=='influenza-c'&&(esFicha(raiz,unica)||esFicha({title:tema},unica)||/^influenza-[ab]$/.test(tema)&&unica.nombre==='Antigripal');
 const prevencion=hijo(raiz.id,n=>(n.ejeEstudio||categoriaTitulo(n.title))==='prevencion');
 // Una consulta sobre el calendario en la página de otro agente no equivale
 // a una vacuna contra ese agente. Evitar su rama de prevención.
 const aparte=tema&&!['vacunas','inmunologia','virologia','otros'].includes(tema)&&!propio;
 let base=aparte?crear(raiz.id,'Repaso general'):raiz.id;
 const vacunaCentral=propio&&(tema==='vacunas'||!tema)&&esFicha(raiz,unica);
 const rama=(!aparte&&(esVacunas(raiz)||vacunaCentral)?raiz:null)||hijo(base,esVacunas)||
  (!aparte&&prevencion&&hijo(prevencion.id,esVacunas));
 if(rama)base=rama.id;
 else if(propio)base=prevencion?.id||crear(base,'Prevención');
 else base=crear(base,'Vacunas');

 if(v.extra){
  // Una advertencia de falta de evidencia no es una nota de estudio.
  if(t.respondido&&t.rotulo==='ChatGPT'&&/\b(?:no (?:se )?(?:pued[eo]|permite|alcanza) (?:verificar|confirmar|comprobar)|(?:sin|falta) (?:el |la )?(?:extracto|apunte|evidencia|pdf)|no (?:tengo|hay) (?:acceso|evidencia))\b/.test(normalizar(t.exibido||'')))return null;
  const titulo=mayuscula(v.extra);
  if(fichas.length===1)base=hijo(base,n=>esFicha(n,fichas[0]))?.id||crear(base,fichas[0].nombre);
  crear(base,titulo,nota||v.variantes[0]);
  return sugerir(titulo,nota?'Guardá la explicación en «'+titulo+'» para repasarla.':'Guardá la pregunta en «'+titulo+'» para practicarla.');
 }
 const cabecera=base,cal=hijo(base,n=>tituloCalendario.test(nombre(n)));
 if(cal)base=cal.id;
 const existente=prueba=>hijo(base,prueba)||(base!==cabecera&&hijo(cabecera,prueba));
 if(general){
  // Si una respuesta general enumeró vacunas, rescatar solo nombres del
  // calendario, sin inferir de la primera pregunta ni la edad ni las dosis.
  const texto=' '+normalizar([nota,...(t.sugestoes||[])].join(' '))+' ';
  const citadas=calendario.filter(f=>[f.nombre,f.nombre.split(' (')[0],f.nombre.match(/\(([^)]+)\)/)?.[1]]
   .some(s=>s&&texto.includes(' '+normalizar(s)+' '))).slice(0,5);
  if(citadas.length){
   for(const f of citadas)if(!existente(n=>esFicha(n,f)))crear(base,f.nombre,f.esquema+'\nArgentina 2026 · '+f.fuente);
   return sugerir('vacunas de la respuesta','Al guardar cada vacuna con su esquema podés comparar las dosis y los refuerzos.');
  }
  if(!cal&&!tituloCalendario.test(nombre(rama||raiz)))base=crear(base,'Calendario argentino · 2026','¿Qué previene cada vacuna?\n'+enlaceCalendario);
  if(!existente(n=>['idades e grupos','edades y grupos'].includes(nombre(n))))crear(base,'Edades y grupos','¿A quiénes les corresponde y a qué edad?');
  if(!existente(n=>['doses e reforcos','dosis y refuerzos'].includes(nombre(n))))crear(base,'Dosis y refuerzos','¿Cuándo se inicia y cuándo se refuerza cada esquema?');
  return sugerir(rama?'guía de vacunación':'Vacunas','Así podés repasar qué previene cada vacuna, a quién se aplica y cuándo se refuerza.');
 }
 if(!fichas.length)return null;
 const fuente='Argentina 2026 · '+v.enlace;
 // En una práctica elegida por el alumno, la vista previa inicial no
 // debe resolver la pregunta de memoria antes de que intente contestarla.
 const practica=!t.respondido;
 if(unica){
  const nodo=(vacunaCentral?raiz:null)||existente(n=>esFicha(n,unica))||
   (propio&&rama?rama:null);
  if(nodo&&(practica||nodo.note?.includes(unica.esquema)))return null;
  const titulo=nodo?'Esquema · Argentina 2026':propio?'Vacuna · '+unica.nombre:unica.nombre;
  crear(nodo?.id||base,titulo,practica?t.pergunta:unica.esquema+'\n'+fuente);
  if(practica)return sugerir(titulo,'Te queda la pregunta en la nota para intentar responderla de memoria.');
  return sugerir(nodo?'esquema de vacunación':titulo,'El esquema queda junto a la vacuna para que puedas comprobar las dosis al repasar.');
 }
 const grupo=grupos[v.asunto]||mayuscula(v.asunto.replace(/^a los /,''));
 const yaExiste=n=>nombre(n)===normalizar(grupo)||grupo==='Recién nacido'&&recienNacido.test(nombre(n));
 const destino=existente(yaExiste)?.id||crear(base,grupo,practica?t.pergunta:'');
 if(practica)return sugerir(grupo,'Podés intentar recordar las vacunas del grupo antes de agregar la respuesta.');
 for(const f of fichas){
  if(!hijo(destino,n=>esFicha(n,f)))crear(destino,f.nombre,f.esquema+'\n'+fuente);
 }
 return sugerir('vacunas · '+grupo,'Al agruparlas por etapa podés recordar cuáles corresponden y distinguir las dosis de los refuerzos.');
}

// Sólo una confirmación inequívoca permite recuperar como respuesta las
// palabras del alumno. Una corrección o una pista no validan su intento.
const acierto=/^(?:si|(?:si )?(?:correct[oa]|exacto|exactamente|muy bien|bien|perfecto|asi es|tal cual|esta bien|es correcto|tu respuesta es correcta|acertaste|excelente))$/;
const limpio=s=>typeof s==='string'&&!/[<>{}\p{Cc}\p{Cf}]|\b(?:NODOS|REPASO)\s*[:=]/iu.test(s)&&!!normalizar(s);
const clave=s=>claveTitulo(s.replace(/^(?:el|la|los|las)\s+/i,'').replace(/[.!]+$/,''));
function intentoBreve(texto){
 const titulo=texto.replace(/[, ]*¿?(?:está bien|es correcto|acerté|acertei|tá certo)\?$/iu,'').replace(/[.!]+$/u,'').trim();
 return titulo.length<=80&&!/[¿?]/.test(titulo)?titulo:'';
}

export function sugerirEstudio(p,t){
 if(!t||t.omitida||t.acao==='pista')return null;
 // El calendario conoce las fichas, sus fuentes y las etapas que faltan.
 if(t.vacunas)return sugerirMapa(p,t);
 if(!t.respondido||t.pendenteIA||t.rotulo!=='ChatGPT'||!['resposta','explicar'].includes(t.acao)||!limpio(t.exibido))return null;
 const actual=p.nodes.find(n=>n.id===t.no?.id);
 if(!actual||t.pagina&&t.pagina!==p.id||t.titulo&&t.titulo!==actual.title)return null;
 const lectura=lecturaTutor(p,actual,t.pedidoFoco);
 const visto=normalizar(t.exibido);
 if(/^(?:no (?:tengo|puedo|dispongo|encontre|veo|hay datos|hay informacion)|falta (?:el|la) (?:fuente|apunte|pdf))\b/.test(visto)||
    /^no sé(?!\p{L})/iu.test(t.exibido)||/^(?:no|incorrect[oa]|es incorrect[oa]|casi|no exactamente)$/.test(visto))return null;
 if(lectura.virtual)return sugerirMapa(p,t);
 if(lectura.no.id!==actual.id)return null;

 const correcto=t.acao==='resposta'&&acierto.test(visto);
 const intento=limpio(t.ultimaTentativa)?t.ultimaTentativa.trim():'';
 const escrito=intento===[actual.title,actual.note].filter(Boolean).join(' — ').slice(0,350);
 const breve=correcto&&!escrito?intentoBreve(intento):'';
 const nota=correcto?'':respuesta(t);
 const respaldo=!correcto&&nota?sugerirMapa(p,t)?.acoes[0]:null;
 const pai=respaldo?.pai||actual.id;
 const destino=p.nodes.find(n=>n.id===pai);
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
 const nueva=q=>limpio(q)&&preguntaPertinente(t,q)&&!repetida(q,anteriores)&&!usados.has(clave(q));
 const repaso=nueva(t.repaso)?t.repaso:'';
 const conceptos=Array.isArray(t.sugestoes)?t.sugestoes:[];
 const corregido=/^(?:no|incorrect[ao]|casi|te falto)\b/.test(visto);
 for(const titulo of conceptos){
  if(!limpio(titulo)||/[¿?]/.test(titulo)||corregido&&clave(titulo)===clave(intento))continue;
  const dato=nota||(breve&&clave(breve)!==clave(titulo)?breve:consigna);
  agregar(titulo,acoes.length?'':dato);
  if(acoes.length===(repaso?1:2))break;
 }
 if(!acoes.length){
  // Respuestas cortas como «Es la Luna.» no llegan a formar una nota.
  const directo=nota.match(/^(?:No[.,] )?(?:Es|Son) (?:la |el |las |los )?([\p{L}\d+-]+(?: [\p{L}\d+-]+){0,3})\.?$/iu)?.[1];
  if(breve)agregar(breve,consigna);
  else if(directo)agregar(mayuscula(directo),consigna);
  else if(respaldo)agregar(respaldo.titulo,respaldo.nota);
 }
 const yaGuardada=t.repaso&&usados.has(clave(t.repaso));
 if(!yaGuardada&&acoes.length<2&&(acoes.length||correcto||nota||repaso)){
  // La pregunta nueva no hereda la solución de la anterior. Si el modelo
  // omitió el repaso, se puede conservar la consigna que se acaba de resolver.
  const alternativa=!repaso&&t.foco?.eje&&alternativasTutor(p,destino,t)
   .find(a=>!t.vistos?.includes(a.objetivo)&&nueva(a.pergunta));
  if(repaso||alternativa)agregar(repaso||alternativa.pergunta);
  else if(consigna)agregar(consigna,nota||breve);
  else if(acoes.length||correcto){
   const tema=acoes[0]?.titulo||actual.title;
   if(!/[¿?]/.test(tema))agregar('¿Cómo explicarías «'+tema+'» en una frase?');
  }
 }
 return acoes.length?{titulo:'Agregar al mapa',motivo:'Elegí qué querés guardar para repasar.',acoes}:null;
}

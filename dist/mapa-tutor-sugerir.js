// La sugerencia es local. Solo se crean intenciones para la vista previa:
// ningún texto de la respuesta del chat puede convertirse en una operación.
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaTitulo,categoriaConcepto,etiquetaCategoria} from './mapa-estructura-temas.js';
import {calendario,enlaceCalendario} from './mapa-calendario-ar.js';
import {lecturaTutor,temaTutor,caminhoTutor} from './mapa-tutor-estudo.js?v=rotacao-1';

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
  const titulo=mayuscula(v.extra);
  if(fichas.length===1)base=hijo(base,n=>esFicha(n,fichas[0]))?.id||crear(base,fichas[0].nombre);
  crear(base,titulo,nota||v.variantes[0]);
  return sugerir(titulo,'Te queda el punto que preguntaste separado de los esquemas por edad.');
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

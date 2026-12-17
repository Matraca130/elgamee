import {fuenteObjetivo} from './mapa-tutor-fuentes-objetivo.js';
import {leerMeta,guardarMeta,borrarMeta,iniciarMeta,pasoActual,contextoMeta,preguntaDeMeta,posponerMeta,evaluarMeta,ramasDeMeta} from './mapa-tutor-meta.js';
import {elegirSinFuente} from './mapa-tutor-planificar.js';
import {consultarPDF} from './mapa-consulta-pdf.js?v=pdf-temas-2';
import {temasPDF} from './mapa-temas-pdf.js?v=pdf-temas-2';
import {identificar as cursoPDF} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {esquemaAutomatico} from './mapa-tutor-esquema.js?v=orden-4';
import {familiaMapa} from './mapa-familias.js?v=orden-4';
import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';
import {leerRespaldo,marcasPDF,citasDelTurno} from './mapa-tutor-evidencia.js?v=pdf-temas-2';
import {orientarParcial,pedidoOrientacion,comparteConcepto} from './mapa-tutor-orientar.js?v=orden-4';
import {leerEvaluacion} from './mapa-tutor-correccion.js?v=objetivos-2';
import {variaciones} from './mapa-tutor-variar.js?v=objetivos-2';
import {pedidoRelacion,proponerRelacion} from './mapa-tutor-vinculo.js?v=centro-1';
import {bancoTutor} from './mapa-tutor-banco.js?v=objetivos-2';
import {esObjetivo,planObjetivo,objetivoColectivo,nombreObjetivo,preguntasObjetivo} from './mapa-tutor-objetivo.js?v=objetivos-2';
import {registroParciales,textoParcial,pedidoParciales} from './mapa-tutor-parciales.js?v=objetivos-2';
import {pedidoTemas,temasSugeridos,borradorTemas} from './mapa-tutor-temas.js?v=objetivos-2';
import {trazoTutor} from './mapa-tutor-trazo.js?v=pdf-temas-2';
import {indicioRelacion,relacionLocal,comparacionLocal} from './mapa-tutor-relaciones.js?v=pdf-voz-1';
import {memoriaMapa} from './mapa-tutor-memoria.js?v=orden-4';
import {preguntaCentro} from './mapa-tutor-centro.js?v=orden-4';
import {percursoTutor} from './mapa-tutor-percurso.js?v=orden-4';
import {elegirPunto,enunciado,proponerPaso,preguntaPropuesta,conPregunta} from './mapa-tutor-continuar.js?v=objetivos-2';
import {categoriaTitulo,categoriaConcepto,perfilTema} from './mapa-estructura-temas.js';
import {pediuReformular,reformulacionValida,siguienteTurno,repetida} from './mapa-tutor-rotacao.js?v=objetivos-2';
import {contextoRama,nodosDeRespuesta} from './mapa-tutor-sugerir.js?v=lienzo-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {previaProativa} from './mapa-tutor-visual.js?v=lienzo-1';
import {preguntaPertinente} from './mapa-tutor-foco.js?v=lienzo-1';
import {pedidoVacunas,practicaVacunas} from './mapa-tutor-vacunas.js?v=lienzo-1';
import {icon} from './mapa-icones.js';
import {voz} from './mapa-chat-control.js?v=lienzo-1';
import {posicaoTutor,resumoNo,previstoComoResposta,ramoDaPergunta} from './mapa-tutor-nos.js?v=lienzo-1';
export {posicaoTutor};
import {cargarPreguntas,nombreTema,secciones,normalizar} from './mapa-preguntas-indice.js';
import {registroPreguntas} from './mapa-preguntas-progreso.js';
import {conPlan,prepararConsultaPlano,sitioAtlas} from './mapa-plan.js?v=gpt-1';
import {hayDirecto,consultarDirecto} from './mapa-chat-direto.js';
import {chatAppDisponible,consultarChatApp} from './mapa-chatgpt-app.js';
import {confirmarNoMapa} from './mapa-aviso.js';
import {tutorVinculadoPC,modeloPC} from './mapa-revisao-pc.js?v=lienzo-1';
import {prioridadesTutor} from './mapa-tutor-prioridade.js?v=objetivos-2';
import {observarNos} from './mapa-tutor-presenca.js?v=rutas-2';
import {editarComTutor} from './mapa-tutor-proposta.js?v=lienzo-1';
import {querEditarMapa} from './mapa-tutor-pedido.js?v=lienzo-1';
import {querExplicacao,intencaoTutor,separarRetorno,esEco,preguntaEco} from './mapa-tutor-resposta.js?v=orbita-1';
import {microSessao} from './mapa-tutor-sessao.js?v=lienzo-1';
import {admiteSeleccion,titulosNovos,seleccionNodos} from './mapa-tutor-previa.js?v=orbita-1';
import {pedidoNodos,proponerBase} from './mapa-chat-ramas.js?v=lienzo-1';
import {accionesDeEstructura} from './mapa-estructura.js?v=lienzo-1';
import {comandoTutor} from './mapa-tutor-comandos.js?v=lienzo-1';
import {comPrazo} from './mapa-revisao-estado.js';
import {pedidoDeFoco,lecturaTutor,tituloPDF,lacunaPDF,temaTutor,lerMudanca,escolherPergunta,origemTutor,perguntaLivre,fonteTutor,consultaTutor,panoramaTutor,caminhoTutor} from './mapa-tutor-estudo.js?v=lienzo-1';
import {pideNodosRespuesta} from './mapa-nodos-respuesta.js?v=orden-4';

function errorDelTutor(e){
 if(e.limit||e.status===429)return 'Alcanzaste el límite de tu plan. Volvé a intentarlo más tarde.';
 if(e.name==='TimeoutError')return 'ChatGPT tardó demasiado. Volvé a intentarlo.';
 if(e instanceof TypeError)return 'No pude conectar con ChatGPT. Revisá tu conexión y volvé a intentarlo.';
 if(e instanceof SyntaxError)return 'La respuesta llegó incompleta. Volvé a intentarlo.';
 if(e instanceof DOMException)return 'No pude establecer la conexión. Volvé a intentarlo.';
 return e.message||'Volvé a conectarte a ChatGPT.';
}

export function tutorMapa({board,autorizar=confirmarNoMapa,page,paginas,selecionado,vista,revelar,docs,fontesProntas,conectado,abrirPDF,abrirPagina,abrirBanco,guardarError,abrirErrores,configurar,confirmar,planejar,fixar,editar,escrever,edicion,cerrarBorrador,permitido,notify}){
 const $=s=>document.querySelector(s),botao=$('#tutor-toggle'),editor=$('#map-title-editor');
 const caixa=document.createElement('aside');
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 caixa.id='tutor-mapa';caixa.hidden=true;caixa.setAttribute('aria-label','Nodo temporal del tutor');
 caixa.lang='es-AR';
 caixa.innerHTML=`
  <div class="tu-status"><span role="status"></span><button class="tu-ia"></button>
   <button class="tu-outra" title="Otra pregunta sobre este punto" aria-label="Otra pregunta sobre este punto">Otra</button></div>
  <div class="tu-indice" hidden><span role="status"></span><button type="button" title="Abrir la consigna original en Preguntas por tema">Fuente</button><button type="button" class="tu-idea-libre" title="Contá lo que recordás o planteá un caso, sin puntuar esta pregunta">Idea libre</button></div>
  <button type="button" class="tu-devolucion" aria-live="polite" hidden></button>
  <div class="tu-roteiro" hidden>
   <button class="tu-anterior" aria-label="Punto anterior">‹</button>
   <span></span><button class="tu-seguinte" aria-label="Punto siguiente">›</button>
  </div>
  <div class="tu-linha">
   <button class="tu-resumo" aria-expanded="false" aria-controls="tu-opcoes">${icon('spark')}<span aria-live="polite" dir="auto"></span></button>
   <button class="tu-mini" aria-label="Ocultar pregunta" title="Ocultar pregunta">${icon('close')}</button>
  </div>
   <button type="button" class="tu-error-memoria" aria-controls="errores" hidden></button>
   <button class="tu-pdf">${icon('book')}<span></span></button>
  <div id="tu-acoes">
   <button class="tu-responder" title="Responder, preguntar o pedir nodos">Responder</button>
   <button class="tu-explicar" title="Pedirle una explicación directa a ChatGPT">No me acuerdo</button>
   <button class="tu-continuar" hidden>Seguir</button>
   <button class="tu-mais" aria-label="Más opciones del tutor" aria-expanded="false" aria-controls="tu-opcoes" title="Editar mapa, pedir pistas o ver fuentes">${icon('more')}</button>
  </div>
  <section class="tu-temas" aria-label="Temas sugeridos" hidden>
   <div class="tu-elegir-tema">Elegí un tema<button type="button" class="tu-cerrar-temas">Volver</button></div>
   <div class="tu-lista-temas" aria-live="polite"></div>
  </section>
  <div class="tu-autoevaluar" hidden>
   <button type="button" class="tu-repasar" hidden>Volver a practicar</button>
   <button type="button" class="tu-contar" hidden>La respondí bien</button>
  </div>
  <div class="tu-relacion" hidden>
   <span dir="auto"></span>
   <button type="button" class="tu-descartar-flecha">Descartar</button>
   <button type="button" class="tu-conectar-flecha">Conectar</button>
  </div>
  <button type="button" class="tu-guardar-pregunta" hidden>${icon('plus')}Guardar pregunta</button>
  <section class="tu-idea" aria-label="Sugerencia de Atlas" aria-live="polite" hidden>
   <div class="tu-rotulo">Borradores · Tocá para elegir</div>
   <div class="tu-arbol" hidden></div>
   <details hidden><summary>Ver notas</summary><div></div></details>
   <p></p>
   <div class="tu-decision">
    <button type="button" class="tu-omitir">Descartar</button>
    <button type="button" class="tu-incorporar"></button>
   </div>
  </section>
  <button type="button" class="tu-proxima" hidden><strong></strong><span dir="auto"></span></button>
  <div class="tu-fin" hidden role="status"></div>
  <form class="tu-tentativa" hidden>
   <input aria-label="Responder, preguntar o pedir nodos" autocomplete="off" maxlength="650" placeholder="Respuesta o pedido…" required>
   <button type="submit" aria-label="Enviar al tutor">↑</button>
   <output class="tu-ciclo-rapido" hidden></output>
   ${Speech?`<div class="tu-voz">
    <button type="button" class="tu-mic" title="Dictar al Tutor" aria-label="Dictar al Tutor" aria-pressed="false">${icon('mic')}</button>
    <select class="tu-idioma" aria-label="Idioma del dictado"><option value="es-AR">ES</option><option value="pt-BR">PT</option></select>
    <span class="tu-dictado" role="status"></span>
   </div>`:''}
  </form>
  <div id="tu-opcoes" hidden>
   <button type="button" class="tu-sugerir-temas">Sugerime temas</button>
   <button class="tu-nodos" hidden>${icon('plus')}Nodos de la respuesta</button>
   <button class="tu-editar" aria-haspopup="dialog">${icon('edit')} Editar mapa</button>
   <div class="tu-atalhos tu-alternativas">
    <button class="tu-novo" aria-label="Responder con un nodo nuevo" title="Escribí en la rama y presioná Enter para guardar el nodo">${icon('plus')}Nodo</button>
    <button class="tu-apontar" title="Elegí un nodo del mapa como respuesta" aria-pressed="false">Señalar</button>
    <button class="tu-pista">Pista</button>
   </div>
   <button class="tu-fixar" aria-haspopup="dialog">${icon('plus')}Fijar en el mapa</button>
   <button class="tu-reformular" hidden>Reformular con ChatGPT</button>
   <button class="tu-voltar" hidden>Volver a la pregunta</button>
   <button class="tu-historia" hidden>Ver conversación</button>
   <button class="tu-inteira">Leer todo</button>
   <button class="tu-origem" aria-haspopup="dialog"></button>
   <button class="tu-calendario" hidden>Calendario argentino · 2026</button>
   <button class="tu-tema" aria-label="Elegir el tema del tutor" title="Elegir tema"></button>

  </div>
  <div class="tu-fonte" hidden><strong></strong><p dir="auto"></p><button class="otra-fuente" hidden></button><button class="revisar-pdf" hidden>Revisar con este PDF</button><button class="ler-pdf" aria-haspopup="dialog" hidden>Leer página en el mapa</button><a target="_blank" rel="noopener noreferrer" title="Abrir en otra pestaña" hidden>Abrir fuente oficial ↗</a></div>`;
 const obter=s=>caixa.querySelector(s),el=k=>obter('.tu-'+k);
 const painel=obter('#tu-acoes'),opcoes=obter('#tu-opcoes'),fonte=el('fonte'),texto=el('resumo').querySelector('span');
 const fio=document.createElementNS('http://www.w3.org/2000/svg','svg');
 fio.id='tutor-fio';fio.setAttribute('aria-hidden','true');
 fio.innerHTML='<path/><circle r="3"/>';
 board.after(fio,caixa);
 const podePC=!conPlan&&window.location.origin===sitioAtlas&&window.top===window;
 const podeApp=!conPlan&&chatAppDisponible();
 const ajustes=$('#tu-ajustes'),menu=$('#tu-menu'),hover=$('#tu-hover'),geral=$('#tu-geral'),ordem=$('#tu-ordem');
 const campo=el('tentativa').querySelector('input');
 const guia=$('#tu-guia'),progreso=$('#tu-progreso'),proxima=el('proxima'),recorrido=memoriaMapa();
 const parciales=registroParciales(),iniciar=$('#tu-parciales'),cero=$('#tu-cero'),cuenta=$('#tu-cuenta');
 let meta;
 let ronda,variar,pausaRepaso,relacion,temaRonda='',listaRonda=[],confirmarCero=false;
 let bancoActual=[],marcaActual,visita,registroLocal;
 const memoria=microSessao(undefined,(pagina,id,tema)=>{
  if(turno?.meta||turno?.parciales||turno?.pagina!==pagina||turno.no.id!==id||turno.tema!==tema||pedido||edicao)return;
  if(campo.value||apontando||esperaNo)return;
  limpar();presenca.limpar();
 });
 const abrir=$('#tu-abrir'),proativo=$('#tu-proativo'),auto=$('#tu-auto');
 // Preferencias locales. Ni la autorización de IA ni la lectura de todo
 // el mapa pueden activarse a partir de los valores guardados.
 const clave='atlas.tutor.preferencias.1';
 try{
  const v=JSON.parse(window.localStorage.getItem(clave));
  if(typeof v?.proativo==='boolean')proativo.checked=v.proativo;
  if(typeof v?.auto==='boolean')auto.checked=v.auto;
  if(typeof v?.hover==='boolean')hover.checked=v.hover;
  if(Array.from(ordem.options).some(o=>o.value===v?.ordem))ordem.value=v.ordem;
 }catch{}
 function preferencias(){
  try{window.localStorage.setItem(clave,JSON.stringify({proativo:proativo.checked,auto:auto.checked,hover:hover.checked,ordem:ordem.value}))}catch{}
 }
 const previa=previaProativa({caixa,page,paginas,
  descartar(t){
   if(!valido(t))return;
   t.sugerir=false;t.omitida=true;recordar(page(),t);previa.limpar();mostrarSugestoes();posicionar();el('responder').focus({preventScroll:true});
  },
  aceitar:incorporar
 });
 function incorporar(t,plano,total){
  if(!valido(t)||fixando||edicao||!permitido()||!editor.hidden||pedido||apontando||aberto||recolhido)return;
  fixando=true;t.sugerir=false;
  try{
   const antes=new Set(page().nodes.map(n=>n.id));
   editar(plano);
   if(!t.meta&&!t.parciales&&resuelto(t)&&!lecturaTutor(page(),t.no,t.pedidoFoco).virtual&&(!t.pedidoVacunal||temaTutor(page(),t.no)==='vacunas')){
    const agregados=page().nodes.filter(n=>!antes.has(n.id)&&!n.ejeEstudio&&!/[¿?]/.test(n.title));
    if(agregados.length)recorrido.concluir(page(),agregados.map(n=>n.id));
    const anterior=visita?.paso;
    prepararPaso(t);
    if(anterior&&visita?.paso?.no.id===anterior.no.id)visita.paso=anterior;
   }
   t.no=page().nodes.find(n=>n.id===t.no.id);
   t.omitida=true;recordar(page(),t);
   notify((total==null?'Mapa organizado.':total===1?'Nodo agregado.':total+' nodos agregados.')+' Ctrl+Z para deshacer.');
  }catch(e){notify(e.message)}
  finally{fixando=false;previa.limpar();mostrarSugestoes();posicionar()}
 }
 function resuelto(t){
  return t?.rotulo==='ChatGPT'&&['resposta','explicar'].includes(t.acao)&&!t.pendenteIA&&!!citasDelTurno(t).length;
 }
 function ruta(t){
  const hechos=recorrido.respondidos(page());
  if(t.noDaPergunta)hechos.add(t.noDaPergunta);
  return percursoTutor(page(),t.no,hechos,{roteiro,aplazados,visivel:id=>vista().graph.map.get(id)?.el?.isConnected});
 }
 function puntoDelCentro(p,tema,anterior,vez,datos){
  const opcion=preguntaCentro(p,tema,{...datos,anterior,repaso:parciales.leer(p.id,tema)});
  if(opcion)return {opcion:{...opcion,total:listaRonda.length},historico:recorrido.recentes(p),vez};
 }
 function candidato(t,destino){
  if(t.centro&&!destino&&!t.no.parent&&!t.pedidoFoco&&!t.pedidoVacunal){
   const vez=t.vez+1;
   const punto=puntoDelCentro(page(),t.tema,t.perguntaVisivel,vez,{banco:bancoActual,marca:marcaActual,usadas,memoria:recorrido});
   if(punto)return {no:t.no,tema:t.tema,punto,vez,op:{},texto:punto.opcion.pergunta,cambia:false};
  }
  return proponerPaso(page(),t,destino,{banco:bancoActual,marca:marcaActual,memoria:recorrido,usadas,temaManual});
 }
 function recordar(p,t){
  // Un turno de examen no debe reemplazar la conversación del nodo al pausar.
  if(!t.parciales&&!t.meta)memoria.guardar(p,t);
 }
 function temaParaRonda(p,no){
  const base=temaTutor(p);
  return temaManual==='-'?'':temaManual||parciales.elegido(p.id,base)||temaTutor(p,no);
 }
 // Un objetivo tiene su propia cola. El avance por el mapa y el repaso
 // de parciales no pueden puntuar ni sustituir las preguntas de esa cola.
 const enMeta=()=>!!meta&&meta.pagina===page().id&&!meta.pausa;
 $('#tu-objetivo').onclick=()=>{
  if(!valido(turno)||edicao)return;
  if(board.clientWidth<680)exibirMenu(false);
  el('responder').onclick();turno.entradaObjetivo=true;campo.placeholder='Quiero estudiar…';
 };
 function panelMeta(){
  const panel=$('#tu-meta');
  panel.hidden=!meta||meta.pagina!==page().id;
  $('#tu-ronda').hidden=!!enMeta();
  $('#tu-objetivo').hidden=!!enMeta();
  if(panel.hidden)return;
  const completa=!meta.orden.length,actual=pasoActual(meta);
  $('#tu-meta-titulo').textContent=meta.titulo;
  $('#tu-meta-estado').textContent=(completa?'Objetivo cumplido · ':'')+meta.hechos.length+' de '+meta.temas.size+' completados'+
   (actual?' · '+actual.nombre:'')+(meta.pausa?' · En pausa':'');
  $('#tu-meta-lista').textContent=meta.orden.map(k=>meta.temas.get(k).nombre+(meta.fallos[k]?' (reforzar)':'')).join(' · ');
  $('#tu-meta-detalle').hidden=completa;
  $('#tu-meta-pausa').textContent=completa?'Volver a practicar':meta.pausa?'Retomar objetivo':'Pausar objetivo';
  $('#tu-meta-salir').textContent=completa?'Cerrar':'Salir';
 }
 function dejarMeta(pausa){
  if(!meta)return;
  if(pausa){meta.pausa=true;guardarMeta(meta)}else{borrarMeta(meta.pagina);meta=null}
  panelMeta();
  const id=page().nodes.find(n=>!esObjetivo(n.title))?.id||page().nodes[0].id;
  agendar(id,0,0,null,{sinMeta:true,nova:true,direto:true});
 }
 $('#tu-meta-salir').onclick=()=>dejarMeta(false);
 $('#tu-meta-pausa').onclick=()=>{
  if(!meta)return;
  if(!meta.orden.length){activarMeta(meta.texto,meta.ancla,true);return}
  if(meta.pausa){meta.pausa=false;guardarMeta(meta);seguirMeta();return}
  dejarMeta(true);
 };
 function activarMeta(texto,id,reiniciar=false){
  if(!ativo||edicao||fixando)return;
  presenca.limpar();trazo.cancelar();
  if(ronda){ronda.pausar();ronda=variar=null}
  agendar(id,0,0,null,{objetivo:texto,reiniciar,direto:true});
 }
 function seguirMeta(devolucion,pregunta){
  if(!enMeta()||!meta.orden.length)return;
  if(ronda){ronda.pausar();ronda=variar=null}
  presenca.limpar();
  agendar(meta.ancla,0,0,null,{meta,objetivo:meta.texto,devolucion,pregunta,direto:true});
 }
 function mostrarMeta(p,no,op,plan,banco){
  if(ronda){ronda.pausar();ronda=variar=null}
  const anterior=op.reiniciar?null:meta?.pagina===p.id?meta:leerMeta(p.id);
  meta=op.meta||iniciarMeta(plan,p.id,no.id,temaTutor(p,no),anterior);
  meta.pausa=false;guardarMeta(meta);
  const paso=pasoActual(meta)||meta.pasos.at(-1);
  const activo=p.nodes.find(n=>normalizar(n.title)===normalizar(paso.nombre));
  no=activo||p.nodes[0];
  const pregunta=op.pregunta||paso.pregunta;
  const pendiente=!!pasoActual(meta),eje=meta.eje;
  const t=turno={no,pagina:p.id,titulo:no.title,tema:paso.tema,q:paso.q,vez:0,
   pedidoFoco:{tema:paso.tema,eje,accion:'inicio'},foco:{eje,etiqueta:paso.foco},meta:pendiente?contextoMeta(meta):{},
   pergunta:pregunta,base:{texto:paso.q?.pregunta||paso.pregunta,eje,qid:paso.q?.id,origen:paso.q?origemTutor(paso.q):undefined},falas:[],pistas:0,acao:'inicio',
   pendenteIA:pendiente&&!op.pregunta?'inicio':null,origemPasso:op.pregunta?'ChatGPT':'Atlas',devolucion:op.devolucion};
  bancoActual=banco;forcado=true;recolhido=false;
  caixa.classList.add('tu-meta-activa');
  caixa.hidden=false;caixa.style.visibility='hidden';caixa.scrollTop=0;
  t.ancora=caminhoTutor(p,no).reverse().find(n=>vista().graph.map.get(n.id)?.el?.isConnected)?.id||p.nodes[0].id;
  revelar?.(t.ancora);
  actualizarPanel();referencias(t);mostrarRoteiro(p,t);
  const ultima=op.devolucion;
  if(ultima){
   const b=el('devolucion');
   b.hidden=false;b.textContent=ultima.texto;b.title='Ver respuesta y citas de '+ultima.nombre;
   b.onclick=()=>{if(valido(t))detalhe(ultima.nombre,ultima.detalle)};
  }
  escreverBalao(t,pendiente?pregunta:'Objetivo cumplido. Podés seguir practicando.',pendiente?'Pregunta':'Atlas');
  mostrarMotor();
  if(pendiente)carregarFonte(t);
  else{el('pdf').querySelector('span').textContent='Ver fuentes';el('pdf').disabled=false}
 }
 function previaDeMeta(t){
  const respuesta=t.devolucion?.turno;
  if(!respuesta||!proativo.checked||t.omitida||t.respondido||t.pistas||pedido||previa.activa()||
     !valido(t)||!respuesta.rutas?.length&&!respuesta.sugestoes?.length||!citasDelTurno(respuesta).length)return;
  if(previa.mostrar(t,undefined,false,respuesta)){presenca.limpar();mostrarSugestoes();posicionar()}
 }
 function avanzarMeta(t,ev,alumno,curto){
  const citas=citasDelTurno(t);
  if(!enMeta()||!valido(t)||!citas.length)return;
  const nombre=pasoActual(meta).nombre;
  const resultado=evaluarMeta(meta,t.perguntaVisivel,alumno,ev);
  const detalle=[t.perguntaVisivel,'Vos · '+alumno,curto,...citas.map(({pagina,cita})=>pagina.titulo+' · p. '+pagina.pagina+'\n«'+cita+'»')].join('\n\n');
  const devolucion={nombre,texto:curto,detalle,turno:{...t,devolucion:undefined}};
  panelMeta();
  if(resultado.fin){
   mostrarRoteiro(page(),t);mostrarSugestoes();sugerir(t,true);return;
  }
  seguirMeta(devolucion,resultado.pregunta);
 }
 function actualizarPanel(){
  panelMeta();
  const datos=ronda?.datos;
  const tema=ronda?.tema||temaRonda;
  const historicas=datos?.historicas||listaRonda.filter(q=>q.parcial);
  const filas=datos?.preguntas||(historicas.length?historicas:listaRonda);
  const estado=ronda?.estado(),previo=tema&&parciales.leer(page().id,tema);
  const hechas=new Set(previo?.hechas);
  const total=filas.length,n=estado?.hechas??filas.filter(q=>hechas.has(q.id)).length;
  const inicio=previo?.cola?.length||n>0,terminado=total>0&&n===total;
  $('#tu-materia').textContent='Repaso continuo'+(tema?' · '+(nombreObjetivo(tema)||nombreTema(tema)):'');
  const errores=estado?.errores??Object.keys(previo?.revisiones||{}).length;
  const intentos=estado?.intentos??previo?.intentos??0;
  const pendientes=total-n;
  const base=historicas.length?' de parcial':' de práctica';
  const texto=(intentos?intentos+(intentos===1?' respuesta':' respuestas')+' · ':'')+
   (terminado?'Práctica continua':pendientes+(pendientes===1?' pendiente':' pendientes')+base)+
   (errores?' · '+errores+' para reforzar':'');
  const info=estado&&!estado.guardado?' · Solo en esta pestaña':datos?.fuente==='local'?' · Copia local':'';
  const nota=!historicas.length&&total?'Sin parciales registrados. ':'';
  cuenta.textContent=!tema?'Elegí un tema del banco.':!total?'Banco sin cargar. Volvé a intentarlo.':
   nota+texto+info;
  iniciar.textContent=!tema?'Elegir tema':!total?'Abrir banco':estado?.activo?'Pausar':
   inicio?'Retomar':'Repasar desde cero';
  cero.hidden=!tema||!total||!inicio;
  cero.textContent=confirmarCero?'¿Reiniciar?':'Desde cero';
  cero.title='Reiniciar solo las preguntas de este repaso';
  for(const control of [guia,geral,ordem])control.disabled=!!ronda;
  guia.disabled=!!ronda||!!enMeta();
  progreso.textContent=enMeta()?'El objetivo guía el repaso.':ronda?'En pausa durante el repaso de preguntas.':'Conecta la respuesta con el próximo nodo.';
 }
 function pedirParciales(modo,solicitado){
  if(!ativo||edicao||apontando||fixando)return;
  const tema=solicitado||ronda?.tema||temaRonda||temaParaRonda(page(),selecionado()||page().nodes[0]);
  if(!tema){assunto();return}
  confirmarCero=false;
  liberarEspaco();presenca.limpar();
  agendar(page().nodes[0].id,0,0,null,{ronda:modo,temaRonda:tema});
 }
 function pausarParciales(){
  if(ronda&&turno?.parciales){
   pausaRepaso={pagina:ronda.pagina,tema:ronda.tema,memoria:variar.pausa(),
    propuesta:turno.contestada?turno.siguiente:turno.variante};
  }
  ronda?.pausar();ronda=variar=null;confirmarCero=false;
  const id=turno?.no.id||page().nodes[0].id;
  agendar(id,0,0,null,{direto:true,nova:true});
 }
 iniciar.onclick=()=>{
  if(ronda){pausarParciales();return}
  pedirParciales('retomar');
 };
 cero.onclick=()=>{
  if(!confirmarCero){confirmarCero=true;actualizarPanel();return}
  pedirParciales('reiniciar');
 };
 function continuarParciales(responder=false,propuesta){
  if(!ronda?.estado().activo)return;
  confirmarCero=false;
  liberarEspaco();presenca.limpar();
  agendar(page().nodes[0].id,0,0,null,{ronda:'seguir',responder,propuesta});
 }
 async function mostrarParcial(p,no,v,op){
  if(op.ronda!=='seguir'){
   const tema=op.temaRonda||temaParaRonda(p,no);
   iniciar.disabled=cero.disabled=true;
   const datos=await bancoTutor(tema);
   if(!ativo||v!==versao||page().id!==p.id)return true;
   if(!datos.preguntas.length){
    if(ronda?.estado().activo)return mostrarParcial(p,no,v,{ronda:'seguir'});
    notify('No pude recuperar el banco. Tu progreso se conserva. Reintentá en el panel del tutor.');
    return false;
   }
   const repetir=op.ronda==='reiniciar';
   if(ronda&&ronda.tema!==tema)ronda.pausar();
   parciales.elegido(p.id,temaTutor(p),tema);
   ronda=parciales.abrir(p.id,datos,repetir);
   const pausa=!repetir&&pausaRepaso?.pagina===p.id&&pausaRepaso.tema===tema?pausaRepaso:null;
   variar=variaciones(ronda,pausa?.memoria);
   if(pausa?.propuesta)op={...op,propuesta:pausa.propuesta};
   pausaRepaso=null;
   temaRonda=tema;
  }
  if(!ronda||ronda.pagina!==p.id)return false;
  if(op.idea)orientarIdea(op.idea,no);
  const {actual:q,total,revision}=ronda.estado();
  if(!q)return false;
  const variante=op.propuesta?.id===q.id?op.propuesta:variar.propuesta();
  const consigna=variante.practica?variante.texto:textoParcial(q);
  const eje=categoriaConcepto(consigna);
  const visivel=id=>vista().graph.map.get(id)?.el?.isConnected;
  if(!op.idea){
   // El objetivo puede atravesar varias fichas. No anclar una consigna
   // al ramo «Ciclo» de otra especie sólo porque comparte el encabezado.
   if(q.temaObjetivo){
    const mismo=p.nodes.find(n=>!n.collapsed&&visivel(n.id)&&normalizar(n.title)===normalizar(nombreTema(q.temaObjetivo)));
    no=mismo||p.nodes[0];
   }else no=ramoDaPergunta(p,{q:variante.practica?{pregunta:consigna}:q,eixo:eje?[eje]:null},visivel);
  }
  if(!op.idea)variar.recordar(variante.texto);
  const t=turno={parciales:true,no,pagina:p.id,titulo:no.title,tema:q.temaObjetivo||ronda.tema,vez:0,q,total,revision,variante,practica:variante.practica,puente:variante.puente,
   pergunta:consigna,falas:[],pistas:0,acao:'inicio',pendenteIA:null,origemPasso:'Atlas',proximaPregunta:''};
  forcado=true;recolhido=false;
  revelar?.(no.id);
  caixa.classList.add('tu-parcial-activo');
  caixa.hidden=false;caixa.style.visibility='hidden';caixa.scrollTop=0;
  if(op.idea){
   t.idea=true;t.respondido=true;
   t.falas.push({de:'Vos',texto:op.idea});
   t.acao=t.pendenteIA='explicar';
  }
  actualizarPanel();referencias(t);escreverBalao(t,variante.texto);
  if(t.idea)escreverBalao(t,op.idea,'Idea');
  mostrarMotor();carregarFonte(t);
  if(op.responder)el('responder').onclick();
  return true;
 }
 function orientarIdea(valor,no){
  const camino=caminhoTutor(page(),no).map(n=>n.title);
  const q=orientarParcial(valor,ronda.pendientes(),{actual:ronda.estado().actual,tema:ronda.tema,camino});
  if(q)ronda.priorizar(q.id);
 }
 function registrarRespuesta(t,ev){
  if(!valido(t)||!t.parciales||t.contestada||!ronda||t.q.id!==ronda.estado().actual.id)return;
  if(t.puente&&!t.idea&&!ronda.intercalar())return;
  if(!t.puente&&!t.idea){
   if(ev.estado==='correcta'){
    if(!ronda.contestar(t.q.id))return;
   }else if(!ronda.reintentar(t.q.id,ev))return;
  }
  t.contestada=true;t.sinCorreccion=false;confirmarCero=false;
  t.resultado=t.idea?'idea':ev.estado;
  t.siguiente=variar.despues(t,ev);
  actualizarPanel();
 }
 function pasoParcial(t){
  if(!ronda||!valido(t))return;
  const estado=ronda.estado();
  const etiqueta=t.puente?'Repregunta':t.practica?'Práctica':t.revision?'Refuerzo':
   t.q.temaFuente?'Parcial afín · '+t.q.vinculo:t.perguntaVisivel!==t.pergunta?'Variante':
   t.q.afin?'Tema afín':t.q.parcial?origemTutor(t.q).split(' · ')[0]:'Práctica';
  const info=el('indice');info.hidden=false;
  const resultado={incorrecta:'Volverá',incompleta:'Volverá',correcta:'Correcta',idea:'Idea libre'};
  info.querySelector('span').textContent=(resultado[t.resultado]||etiqueta)+
   (estado.intentos?' · '+estado.intentos+(estado.intentos===1?' respuesta':' respuestas'):'')+
   (estado.guardado?'':' · Sin guardar');
  const fuente=info.querySelector('button');
  fuente.hidden=!!t.practica;
  fuente.title=t.practica?'':origemTutor(t.q);
  fuente.onclick=()=>{if(valido(t)&&!t.practica)abrirBanco(t.q.temaFuente||t.tema,'',t.q.id)};
  fuente.disabled=!!pedido;
  el('idea-libre').disabled=!!pedido||apontando||!!campo.value;
  const registrar=el('contar'),reforzar=el('repasar');
  el('autoevaluar').hidden=reforzar.hidden=registrar.hidden=!t.sinCorreccion||!!pedido||aberto||apontando||!!sessao;
  const manual=acierto=>{
   if(!valido(t)||registrar.hidden||!t.sinCorreccion||pedido)return;
   registrarRespuesta(t,{estado:acierto?'correcta':'incompleta',falta:''});
   escreverBalao(t,acierto?'Marcaste esta respuesta como correcta.':'Volveremos a practicar este punto.','Banco');mostrarMotor();
  };
  registrar.onclick=()=>manual(true);
  reforzar.onclick=()=>manual(false);
  if(pedido||apontando||aberto||!t.contestada)return;
  const q=estado.actual,op=t.siguiente;
  if(!q||op?.id!==q.id)return;
  proxima.classList.remove('tu-saltar');
  proxima.querySelector('strong').textContent=op.refuerzo?'Volvamos a lo que costó':op.puente?'Para profundizar':
   estado.revision?'Volvamos a lo que costó':q.temaFuente?'Parcial afín · '+q.vinculo:
   estado.continuo?'Seguí practicando':'Siguiente pregunta';
  proxima.querySelector('span').textContent=op.texto;
  proxima.title=op.texto;proxima.setAttribute('aria-label','Responder · '+op.texto);
  proxima.hidden=false;
  proxima.onclick=()=>{
   if(valido(t)&&!pedido&&!edicao&&!proxima.hidden&&ronda?.estado().actual===q)continuarParciales(true,op);
  };
 }
 function quitarRelacion(){
  relacion?.cancelar();relacion=null;
  el('relacion').hidden=true;
 }
 function sugerirRelacion(t,valor,pareja){
  if(!valido(t)||!editar)return false;
  quitarRelacion();
  const propuesta=proponerRelacion(page(),valor,pareja);
  if(!propuesta)return false;
  relacion=propuesta;
  t.sugerir=false;previa.limpar();
  const caja=el('relacion');
  caja.querySelector('span').textContent=propuesta.de+' → '+propuesta.para;
  caja.hidden=false;
  el('descartar-flecha').onclick=()=>{if(relacion===propuesta){quitarRelacion();posicionar()}};
  el('conectar-flecha').onclick=()=>{
   if(!valido(t)||relacion!==propuesta||fixando||edicao||!permitido()||!editor.hidden||pedido||apontando||aberto||recolhido)return;
   fixando=true;
   try{
    editar(propuesta.plano);
    t.no=page().nodes.find(n=>n.id===t.no.id)||t.no;
    notify('Conexión creada. Ctrl+Z para deshacer.');
   }catch(e){notify(e.message)}
   finally{fixando=false;quitarRelacion();mostrarSugestoes();posicionar()}
  };
  posicionar();return true;
 }
 // Aceptar o descartar el borrador no cambia la pregunta que sigue.
 function prepararPaso(t){
  visita=null;
  if(!valido(t))return;
  if(t.meta||t.parciales){t.proximaPregunta='';return}
  const guiaActiva=guia.checked&&!t.pedidoFoco&&!t.pedidoVacunal;
  const estado=guia.checked?ruta(t):null;
  if(estado){
   progreso.textContent=estado.hechos+' de '+estado.total+(estado.total===1?' nodo trabajado':' nodos trabajados');
   if(estado.completo)progreso.textContent+=' · Recorrido completo';
  }else progreso.textContent='Conecta la respuesta con el próximo nodo.';
  const resuelta=resuelto(t);
  if(resuelta&&!auto.checked)t.proximaPregunta='';
  const ofrecer=resuelta&&proativo.checked&&auto.checked;
  if(!ofrecer&&!guiaActiva)return;
  const destino=guiaActiva?estado.proximo:null;
  let paso;
  if(ofrecer&&(!guiaActiva||!estado.completo||estado.total===1&&!destino&&!t.no.parent)){
   paso=candidato(t,destino);
   const propuesta=destino?(t.destinoPropuesto===destino.id?t.puentePropuesto:''):t.repaso;
   if(!paso?.punto?.opcion?.centro&&!paso?.punto?.opcion?.q?.parcial&&preguntaPropuesta(paso,propuesta))paso=conPregunta(paso,propuesta);
   else if(!paso?.texto)paso=undefined;
  }
  if(ofrecer){
   // Un par pedido al escribir en el mapa conserva los dos borradores.
   // La tarjeta ofrece contestar esa misma pregunta con un solo toque.
   t.proximaPregunta=t.noDaPergunta&&!destino&&t.repaso?t.repaso:
    !destino&&!t.repaso&&t.sugestoes?.length>=2?undefined:'';
  }
  visita={t,estado:guiaActiva?estado:null,destino,paso};
 }
 function mostrarPaso(){
  proxima.hidden=el('fin').hidden=true;
  proxima.onclick=null;
  if(turno?.meta){
   if(enMeta()&&!meta.orden.length){
    const fin=el('fin');
    fin.textContent='Objetivo cumplido · '+meta.hechos.length+' de '+meta.temas.size;
    fin.hidden=false;
    proxima.hidden=!!pedido||aberto;
    proxima.querySelector('strong').textContent='Volver a practicar';
    proxima.querySelector('span').textContent=meta.titulo;
    proxima.onclick=()=>{if(enMeta()&&!meta.orden.length)activarMeta(meta.texto,meta.ancla,true)};
   }
   return;
  }
  if(turno?.parciales){pasoParcial(turno);return}
  if(!visita||turno!==visita.t||!turno||pedido||apontando||aberto||turno.pendenteIA&&turno.acao!=='inicio'||
   turno.rotulo==='Conexión'||turno.manual||turno.pistas&&!resuelto(turno))return;
  const {t,estado,destino,paso}=visita;
  const hecho=resuelto(t);
  if(!hecho&&!t.esgotado&&(!estado||!destino))return;
  if(!hecho&&t.respondido&&!t.esgotado)return;
  if(!hecho&&!t.esgotado&&plano&&!t.buscando&&t.acao!=='inicio')return;
  if(estado?.completo&&(hecho||t.esgotado)){
   const fin=el('fin');
   fin.textContent='Recorrido completo · '+estado.hechos+' de '+estado.total+' nodos trabajados';
   fin.hidden=false;
  }
  if(!paso&&!destino)return;
  if(!hecho&&paso)return;
  const nombre=destino?.title;
  const texto=paso?.texto||nombre;
  const salto=!hecho&&!t.esgotado;
  const titulo=salto?'Saltar a':paso?'Responder':'Siguiente nodo';
  proxima.classList.toggle('tu-saltar',salto);
  proxima.querySelector('strong').textContent=titulo+(paso&&nombre?' · '+nombre:'');
  proxima.querySelector('span').textContent=paso&&t.proximaPregunta===texto&&previa.activa()?'La pregunta sugerida':texto;
  proxima.title=[estado?.motivo,texto].filter(Boolean).join(' · ');
  proxima.setAttribute('aria-label',titulo+' '+(paso&&nombre?nombre+' · ':'')+texto);
  proxima.hidden=false;
  const actual=visita;
  proxima.onclick=()=>{
   if(actual!==visita||!valido(t)||pedido||edicao||apontando||aberto||proxima.hidden)return;
   const alvo=destino||t.no;
   if(!page().nodes.some(n=>n.id===alvo.id&&n.title===alvo.title))return;
   if(destino&&!hecho){aplazados.delete(t.no.id);aplazados.add(t.no.id)}
   liberarEspaco();presenca.limpar();
   agendar(alvo.id,0,paso?.vez||0,null,{...paso?.op,direto:true,nova:true,solicitado:true,
    preparada:paso,guiada:!!destino,navegar:!!destino});
  };
 }
 function sugerir(t,sim){
  if(!valido(t))return;
  t.sugerir=sim;
  if(sim&&proativo.checked&&citasDelTurno(t).length){
   if(previa.mostrar(t)){presenca.limpar();liberarEspaco()}
  }else previa.limpar();
  mostrarSugestoes();posicionar();
 }
 let edicao;
 let ativo=false,anterior,turno,aguarda,pedido,timer,quadro,plano,sessao;
 let roteiro=[],indice=-1,problema='',modelo='',autorizado=false,viaDireta=false;
 let temaManual='',recolhido=false,fixando=false,versao=0,observador;
 let apontando=false,forcado=false,aberto=false,alturaBalao=112,foco,focoPendente,esperaNo,anteriorEl,aguardaSelecao;
 const marcacao=(alvo)=>{
  if(anteriorEl===alvo)return;
  anteriorEl?.classList.remove('tu-alvo');
  anteriorEl=alvo;
  alvo?.classList.add('tu-alvo');
 };
 const usadas=new Set(),aplazados=new Set();
 const valido=t=>ativo&&t&&turno===t&&page().id===t.pagina&&page().nodes.some(n=>n.id===t.no.id&&n.title===t.titulo);
 let ultimaEscritura,anclaTemas;
 // Sólo se conserva el foco del intercambio. Los pasajes se vuelven a
 // buscar en el índice vigente, también al cambiar de archivo manualmente.
 function temasDelPedido(t,n,actual){
  const p=page(),base=p.nodes[0].title;
  const ramo=caminhoTutor(p,n).slice(1).slice(-8).map(x=>x.title).join(' ');
  const anterior=t?.temasPDF?.join(' y ')||(t?.pedidoFoco?.tema?tituloPDF(t.pedidoFoco.tema):'');
  return temasPDF({base,ramo,actual,anterior});
 }
 function pasajesDelPedido(t,n,actual,temas=temasDelPedido(t,n,actual)){
  if(!temas.length)return null;
  const base=page().nodes[0].title;
  // El tema habitual conserva sus reglas especializadas de estudio.
  if(temas.length===1&&temas[0]===cursoPDF(base)?.titulo&&(!t?.tema||temas[0]===tituloPDF(t.tema)))return null;
  return consultarPDF({docs,base,actual,temas,ramo:n.parent?n.title:''});
 }
 const avisoFaltante=faltan=>'No encontré un pasaje de '+faltan.join(' y ')+'. Revisá el PDF en Memoria o elegí Automático.';
 const trazo=trazoTutor({board,caixa,page,vista,
  compararTemas:(n,texto)=>temasDelPedido(valido(turno)?turno:null,n,texto).length>1,refrescar:()=>{if(trazo.visible()){liberarEspaco(true);presenca.limpar()}posicionar()},notificar:notify,
  estado:()=>({activo:ativo&&proativo.checked&&!esperaNo&&!fixando&&!edicao&&!apontando&&permitido()&&!document.hidden&&
   !document.querySelector('dialog[open]'),plan:plano,ocupado:!!pedido,completo:geral.checked}),
  async contexto(s,signal){
   const p=page(),n=p.nodes.find(n=>n.id===s.focoId);
   const t=valido(turno)&&(turno.no.id===n.id||turno.no.id===n.parent||turno.no.parent===n.id)?turno:null;
   const tema=t?.tema||temaTutor(p,n);
   let fonte;
   try{
    if(fontesProntas)await fontesProntas;
    signal.throwIfAborted();
    const pedido=[s.texto,s.ajuste].filter(Boolean).join(' ');
    const seleccion=pasajesDelPedido(t,n,pedido);
    if(seleccion){
     if(t&&!s.escribiendo&&!s.ajuste)t.temasPDF=seleccion.temas;
     if(seleccion.faltan.length)return {...t,fonte:null,avisoFuente:avisoFaltante(seleccion.faltan)};
     fonte=seleccion.fonte;
    }else{
     const fontes=docs(tema?tituloPDF(tema):p.nodes[0].title);
     fonte=await fonteTutor(fontes,p,n,tema,t?.q,signal,t?.vacunas,0,t?.base?.eje,pedido);
    }
   }catch{signal.throwIfAborted()}
   return {...t,fonte};
  },
  aplicar(plan,s){
   fixando=true;ultimaEscritura=null;
   try{
    if(!editor.hidden&&(s.escribiendo||!editor.value.trim()))cerrarBorrador?.();
    editar(plan,true);
    if(turno){
     turno.no=page().nodes.find(n=>n.id===turno.no.id)||turno.no;
     turno.omitida=true;turno.sugerir=false;
     previa.limpar();mostrarSugestoes();
    }
    board.focus({preventScroll:true});
   }finally{fixando=false}
  }
 });
 function sugerenciaTemas(focoId,texto){
  if(pedidoTemas(texto))return ()=>{
   const n=page().nodes.find(x=>x.id===focoId);
   return borradorTemas(page(),focoId,opcionesTemas(n,texto));
  };
 }
 function alEscribir(e){
  ultimaEscritura=null;
  if(!ativo||esperaNo||!proativo.checked||e?.isComposing){trazo.cancelar();return}
  const info=edicion?.(),valor=editor.value.trim();
  const temas=info&&sugerenciaTemas(info.focoId,valor);
  if(enMeta()||esObjetivo(valor)||!info||!temas&&!indicioRelacion(valor)){trazo.cancelar();return}
  ultimaEscritura={pagina:page().id,id:info.id,valor};
  trazo.iniciar({texto:valor,temas,focoId:info.focoId,escribiendo:true,ancla:()=>editor,
   efecto:info.nuevo?'Al aceptar, la propuesta reemplaza el borrador.':'Al aceptar, se conserva el título original.',
   vigente:()=>!editor.hidden&&edicion?.()?.id===info.id&&editor.value.trim()===valor,
   volver:()=>{ultimaEscritura=null;editor.focus({preventScroll:true})}});
 }
 function sugerirGuardado(n,recienEscrito=false){
  if(enMeta()||esObjetivo(n?.title)||!edicion||!ativo||esperaNo||!proativo.checked||!n?.parent)return false;
  const texto=n.title,temas=sugerenciaTemas(n.id,texto);
  if(!temas&&(!indicioRelacion(texto)||!recienEscrito&&!relacionLocal(page(),n.id,texto)&&!comparacionLocal(page(),n.id,texto)))return false;
  return trazo.iniciar({texto,temas,focoId:n.id,ancla:()=>vista().graph.map.get(n.id)?.el,
   vigente:()=>page().nodes.some(x=>x.id===n.id&&x.title===texto)&&(editor.hidden||!editor.value.trim()),
   volver:()=>{if(!ronda&&(!valido(turno)||turno.no.id!==n.id))agendar(n.id,0)}});
 }
 // Una visita deliberada a la raíz pide el próximo tema. La navegación
 // con las flechas, la edición y la reanudación conservan su propio turno.
 let ultimoHover;
 const esCentro=id=>auto.checked&&!enMeta()&&!ronda&&id===page().nodes[0].id;
 const generando=()=>turno?.acao==='inicio'&&!turno.reformular;
 function avanzarCentro(id,hover=false){
  if(edicao||aberto||apontando||esperaNo||!editor.hidden||!el('tentativa').hidden||
     pedido&&!generando()||turno?.pendenteIA&&turno.pendenteIA!=='inicio'&&turno.buscando)return;
  const p=page(),t=valido(turno)?turno:null;
  const anterior=t&&!t.manual&&!t.esgotado?t.perguntaVisivel:'';
  if(anterior&&!t.respondido)recorrido.registrar(p,t);
  const vez=t?.no.id===id?t.vez+1:0;
  agendar(id,0,vez,null,{direto:true,nova:true,centro:true,anterior});
  ultimoHover=hover?{pagina:p.id,id,hora:performance.now()}:null;
 }
 const presenca=observarNos({board,botao:$('#tu-chamar'),automatico:()=>!enMeta()&&!ronda&&hover.checked&&!previa.activa(),
  livre:()=>ativo&&!trazo.activa()&&(!pedido||generando())&&!edicao&&!aberto&&permitido()&&editor.hidden&&!apontando&&!esperaNo&&el('tentativa').hidden&&!$('.ma-menu:not([hidden])'),
  chamar(id,agora){
   const n=page().nodes.find(n=>n.id===id);
   if(!ativo||!n)return;
   if(agora&&esObjetivo(n.title)){activarMeta(n.title,n.id);return}
   if(enMeta()){recolhido=false;forcado=true;posicionar();return}
   if(ronda){
    if(agora&&!sugerirGuardado(n))mostrarTemas('',n);
    return;
   }
   liberarEspaco();
   if(agora)presenca.limpar();
   if(esCentro(id)){avanzarCentro(id,!agora);return}
   if(pedido)return;
   if(turno?.no.id===id){
    recolhido=false;forcado=true;posicionar();
    if(agora&&turno.manual)el('responder').onclick();
    else if(agora&&!pedido&&turno.pendenteIA)perguntar(turno.pendenteIA,true);
    return;
   }
   agendar(id,0,0,null,{direto:true});
  }});
 caixa.onpointerup=presenca.trasClic;
 // La pregunta que ya se ve en el globo es su propia vista previa.
 // Sólo se guarda el enunciado literal, nunca el intercambio o la solución.
 function mostrarPregunta(t){
  const b=el('guardar-pregunta');
  b.hidden=true;b.onclick=null;
  if(!valido(t)||t.meta||t.parciales||!proativo.checked||t.manual||t.esgotado||t.respondido||t.pistas||t.omitida||
     pedido||aberto||apontando||previa.activa()||t.buscando||t.pedidoVacunal||
     !t.no.parent&&!t.vez||t.exibido!==t.perguntaVisivel||texto.textContent!==t.exibido)return;
  const titulo=t.exibido;
  if(!/^¿[^¿?<>\n]{3,118}\?$/.test(titulo)||!titulosNovos(page(),t.no.id,[titulo]).length)return;
  if(familiaMapa(page())){
   b.hidden=false;b.title='Guardar como nota en su rama';
   b.onclick=()=>{if(valido(t)&&!b.hidden&&t.exibido===titulo)guardar()};
   return;
  }
  const rama=lecturaTutor(page(),t.no,t.pedidoFoco);
  if(rama.virtual||rama.no.id!==t.no.id)return;
  const contexto=contextoRama(t),indice=indiceRamas(page());
  const destino=indice.destino(rama.no,{...contexto,categoria:contexto.eje});
  if(destino.error||!destino.padre&&destino.categoria)return;
  const padre=destino.padre||rama.no;
  if(!titulosNovos(page(),padre.id,[titulo]).length)return;
  const ruta=indice.camino(padre).map(n=>[n.id,n.title]);
  b.hidden=false;b.title='Agregar la pregunta en '+ruta.map(([,titulo])=>titulo).join(' › ');
  b.onclick=()=>{
   if(!valido(t)||b.hidden||t.exibido!==titulo||t.omitida||previa.activa())return;
   const vigente=page().nodes.find(n=>n.id===padre.id);
   if(!vigente||JSON.stringify(caminhoTutor(page(),vigente).map(n=>[n.id,n.title]))!==JSON.stringify(ruta)){
    notify('La rama cambió. Volvé a seleccionar el nodo.');return;
   }
   const propuesta=seleccionNodos(page,[{op:'criar',pai:padre.id,titulo}]);
   const plan=propuesta?.confirmar();
   if(plan)incorporar(t,plan,1);
   else notify('La rama cambió. Volvé a seleccionar el nodo.');
   propuesta?.cancelar();
  };
 }
 // Una sola propuesta local por turno. Una respuesta, una pista o un
 // pedido de edición tienen prioridad sobre la estructura inicial.
 let esquemaVisto;
 function ofrecerEsquema(t){
  if(!proativo.checked){
   if(previa.esquema())previa.limpar();
   esquemaVisto=null;return;
  }
  if(!valido(t)||t.meta||t===esquemaVisto||t.buscando!==false||t.parciales||t.omitida||t.respondido||
     t.pistas||t.vez||t.pedidoFoco||t.pedidoVacunal||t.noDaPergunta||t.pendenteIA&&plano||
     pedido||aberto||apontando||fixando||edicao||previa.activa()||trazo.visible())return;
  esquemaVisto=t;
  const p=page(),propuesta=esquemaAutomatico(p,t.no);
  if(!propuesta||propuesta.acciones[0]?.titulo==='Conceptos clave')return;
  if(previa.organizar(t,propuesta)){presenca.limpar();posicionar()}
 }
 function mostrarSugestoes(){
  ofrecerEsquema(turno);
  if(relacion)el('relacion').hidden=!!pedido||apontando||aberto;
  mostrarPregunta(turno);
  const seguir=el('continuar');
  mostrarPaso();
  const respondida=resuelto(turno);
  const aviso=el('error-memoria');
  const errorId=respondida?turno.errorId:turno?.devolucion?.turno?.errorId;
  const ficha=errorId&&page().erroresTutor?.find(e=>e.id===errorId);
  aviso.hidden=!ficha||!!pedido||aberto||apontando;
  if(!aviso.hidden){
   aviso.textContent=(ficha.estado==='incorrecta'?'Incorrecto':'Incompleto')+' · Ver en Memoria';
   aviso.onclick=()=>{if(valido(turno)&&(turno.errorId||turno.devolucion?.turno?.errorId)===ficha.id)abrirErrores?.(ficha.id)};
  }
  const posponer=!!turno?.parciales;
  const otra=el('outra');
  otra.textContent=posponer?'Posponer':'Otra';
  otra.title=posponer?'Dejar esta pregunta para el final':'Otra pregunta sobre este punto';
  otra.setAttribute('aria-label',otra.title);
  el('sugerir-temas').disabled=!!pedido;
  el('nodos').hidden=!!pedido||!respondida||previa.activa();
  if(turno)el('responder').textContent=turno.manual?'Consultar':respondida?'Preguntar':'Responder';
  seguir.hidden=!respondida&&!turno?.esgotado;
  el('reformular').hidden=!plano||!turno||turno.manual||turno.esgotado||!!turno.buscando||!!turno.respondido||
   !!pedido||apontando||!!(turno.vacunas&&turno.vacunas.variantes.length<2);
  el('outra').hidden=!turno||!!respondida||!!turno.esgotado||turno.manual||apontando||!el('tentativa').hidden;
  el('explicar').hidden=!!respondida||!!turno?.esgotado;
  if(turno?.meta){
   const fin=!meta?.orden.length;
   el('nodos').hidden=!!pedido||previa.activa()||!respondida&&!turno.devolucion?.turno;
   el('reformular').hidden=seguir.hidden=true;
   otra.hidden=fin||apontando||aberto;
   otra.textContent=meta?.orden.length>1?'Posponer':'Otra';
   otra.title=meta?.orden.length>1?'Dejar este tema para después':'Otra pregunta del mismo tema';
   otra.setAttribute('aria-label',otra.title);
   el('responder').textContent=fin?'Otra consulta':'Responder';
   el('explicar').hidden=fin;
   el('alternativas').hidden=fin;
   return;
  }
  if(turno?.parciales){
   const pendiente=!turno.contestada;
   el('responder').textContent=pendiente?'Responder':'Preguntar';
   el('outra').hidden=!pendiente||apontando||aberto&&(el('tentativa').hidden||!!campo.value);
   el('explicar').hidden=!pendiente||turno.acao==='explicar'&&respondida;
   el('reformular').hidden=seguir.hidden=true;
   return;
  }
  if(turno?.esgotado){
   seguir.textContent='Repasar';seguir.title='Volver a practicar este punto';
  }else if(respondida){
   const ponto=turno.foco?.detalle||turno.foco?.etiqueta||(turno.tema?nombreTema(turno.tema):turno.titulo);
   seguir.textContent=!proxima.hidden?'Otra':ponto&&ponto.length<=7?'Seguir · '+ponto:'Seguir';
   seguir.title='Otra pregunta sobre '+ponto;
  }
 }
 function mostrarMotor(msg){
  const local=turno?.vacunas&&!turno.vacunas.extra&&!turno.vacunas.fuera?'Argentina 2026':turno?.practica?'Práctica':turno?.q?'Banco':turno?.fonte?'PDF':'Local';
  const tipo={resposta:'Corrección',explicar:'Respuesta',pista:'Pista',inicio:'Pregunta'}[turno?.acao];
  const estadoMeta=turno?.meta&&plano&&!pedido&&turno.acao==='inicio'&&!turno.pendenteIA?
   (turno.origemPasso==='ChatGPT'?(turno.sinFuente?'Guía IA · Sin PDF':'ChatGPT · Pregunta'):'Práctica local · Sin corrección'):'';
  const label=msg||problema||estadoMeta||(pedido?'ChatGPT pensando…':sessao&&!plano?'Conectando…':
   plano?(turno?.rotulo==='ChatGPT'||turno?.origemPasso==='ChatGPT'&&turno.acao==='inicio'?'ChatGPT · '+(tipo||'Respuesta'):turno?.repetiu?'Atlas · ChatGPT listo':'ChatGPT conectado'):'ChatGPT desconectado');
  edicao?.conexao(msg||problema);
  const status=el('status').querySelector('span');
  status.textContent=turno?.rotulo==='Pregunta'&&!pedido&&!plano&&!sessao&&!problema&&!msg?local+' · sin IA':label;
  status.title=modelo?label+' · '+modelo:label;
  caixa.classList.toggle('tu-pensando',!!pedido);
  caixa.classList.toggle('tu-online',!!plano);
  iniciar.disabled=cero.disabled=!!pedido&&turno?.acao!=='inicio'||!!edicao;
  el('anterior').disabled=el('seguinte').disabled=!!pedido||roteiro.length<=1&&indice>=0;
  for(const k of ['explicar','continuar','pista','outra','editar','fixar','novo','apontar','voltar'])el(k).disabled=!!pedido;
  // Se puede escribir la próxima intervención sin interrumpir la anterior.
  el('tentativa').querySelector('button[type=submit]').disabled=!!pedido||escuchando;
  mostrarSugestoes();
  botao.title=ativo?'Desactivar el tutor · '+status.title:'Activar el tutor con ChatGPT';
  const conectar=turno?.meta?'Conectar IA':conPlan||podePC||podeApp?'Conectar':'Ver opciones';
  el('ia').hidden=!!plano&&!problema;
  $('#tu-objetivo').disabled=!valido(turno)||!!edicao;
  if(turno?.meta&&turno.acao==='inicio'&&!apontando&&turno.rotulo==='Pregunta'){
   const preparando=turno.pendenteIA==='inicio'&&(plano||sessao)&&!problema;
   texto.textContent=preparando?'Preparando la pregunta de '+turno.meta.actual+'…':turno.perguntaVisivel;
  }
  el('ia').textContent=sessao?(plano?'Reintentar':'Cancelar'):conectar;
  $('#tu-conexao').textContent=plano?'Desconectar ChatGPT':sessao?'Cancelar conexión':conectar+' · ChatGPT';
  $('#tu-conexao').title=status.title;
 }
 function pararPedido(){
  if(pedido&&turno&&!apontando){
   texto.textContent=turno.rotulo==='ChatGPT'||turno.meta||turno.parciales||turno.centro||turno.q?.parcial?turno.exibido:resumoNo(turno.exibido);
  }
  pedido?.abort();pedido=null;caixa.classList.remove('tu-pensando');
 }
 function desconectar(){
  trazo.cancelar();
  pararPedido();sessao?.abort();sessao=plano=null;viaDireta=false;problema=modelo='';mostrarMotor();
 }
 function registrarLocal(){
  clearTimeout(registroLocal);
  if(valido(turno)&&!turno.meta&&turno.pendenteIA==='inicio'&&!turno.respondido&&!turno.manual&&
     !pedido&&!turno.buscando&&!recolhido&&turno.rotulo==='Pregunta'){
   recorrido.registrar(page(),turno);
  }
 }
 function limpar(){
  cancelarDictado();hablarPendiente=false;
  trazo.cancelar();
  clearTimeout(finMovimiento);finMovimiento=null;
  clearTimeout(registroLocal);
  quitarRelacion();
  el('indice').hidden=el('autoevaluar').hidden=el('repasar').hidden=el('contar').hidden=true;
  caixa.classList.remove('tu-parcial-activo','tu-centro','tu-meta-activa');
  el('devolucion').hidden=true;el('devolucion').onclick=null;el('devolucion').textContent='';
  visita=null;proxima.hidden=el('fin').hidden=true;proxima.onclick=null;
  previa.limpar();edicao?.desligar();clearTimeout(timer);aguarda?.abort();aguarda=null;pararPedido();
  ultimoHover=null;versao++;turno=null;caixa.hidden=true;fio.style.display='none';
  clearTimeout(foco);focoPendente=null;marcacao(null);
  anclaTemas=null;esperaNo=null;aguardaSelecao=null;apontando=false;forcado=false;aberto=false;
  board.classList.remove('tu-apontando');
  el('apontar').setAttribute('aria-pressed','false');
  el('apontar').textContent='Señalar';
  el('resumo').setAttribute('aria-expanded','false');
  el('mais').setAttribute('aria-expanded','false');
  geral.disabled=ordem.disabled=false;
  painel.hidden=false;opcoes.hidden=fonte.hidden=el('temas').hidden=el('tentativa').hidden=el('roteiro').hidden=true;
  campo.value='';
  caixa.classList.remove('tu-sinal','tu-escolha','tu-retorno','tu-detalle');
  texto.textContent='';
  for(const item of ['origem','tema'])el(item).textContent='';
  fonte.querySelector('p').textContent='';fonte.querySelector('strong').textContent='';
  fonte.querySelector('a').removeAttribute('href');
 }
 function exibirMenu(sim){
  menu.hidden=!sim;abrir.hidden=sim||!ativo;
  for(const b of [ajustes,abrir])b.setAttribute('aria-expanded',String(sim));
  $('#tu-prioridad').hidden=!geral.checked;
  if(sim)presenca.limpar();
  posicionar();
 }
 function liberarEspaco(forcar=false){
  if(ativo&&!menu.hidden&&(forcar===true||board.clientWidth<760||board.clientHeight<470))exibirMenu(false);
 }
 function ligar(on,gesto=false,volta=null){
  ultimaEscritura=null;
  if(!on&&gesto)registrarLocal();
  ativo=on;meta=null;panelMeta();pausaRepaso=variar=ronda=null;temaRonda='';listaRonda=[];confirmarCero=false;
  limpar();presenca.limpar();desconectar();anterior=undefined;recolhido=false;temaManual='';usadas.clear();aplazados.clear();
  roteiro=[];indice=-1;ajustes.hidden=!on;exibirMenu(on&&!volta?.painelRecolhido);
  observador?.disconnect();
  botao.setAttribute('aria-pressed',String(on));
  if(!on){guia.checked=geral.checked=false;if(gesto){memoria.limpar();recorrido.limparSessao()}autorizado=false;notify('Tutor desactivado.');return}
  observador??=new MutationObserver(atualizarFontes);
  observador.observe($('#source-choice'),{childList:true});
  if((conPlan||podePC||podeApp)&&volta){
   const no=page().nodes.find(n=>n.id===volta.no);
   if(no){
    guia.checked=!!volta.guia;
    hover.checked=volta.hover;geral.checked=volta.geral;ordem.value=volta.ordem;
    exibirMenu(!volta.painelRecolhido);temaManual=volta.temaManual;
    anterior=lerMudanca(page()).estado;
    for(const id of volta.usadas)usadas.add(id);
    // Retomar na mesma aba não repete a consulta que já terminou.
    const guardada=leerMeta(page().id);
    if(guardada&&!guardada.pausa&&esObjetivo(guardada.texto))activarMeta(guardada.texto,guardada.ancla);
    else if(volta.parciales){agendar(no.id,0,0,null,{ronda:'retomar',temaRonda:volta.parciales})}
    else agendar(no.id,0,volta.vez,null,{direto:true,volta,pedidoVacunal:volta.pedidoVacunal,pedidoFoco:volta.pedidoFoco});
    if(conPlan&&volta.ligado){autorizado=true;conectar()}
    else if(gesto&&(podeApp||podePC&&hayDirecto()))conectar();
    return;
   }
  }
  // Um link externo jamais autoriza consultas automáticas.
  if(gesto&&(conPlan||podeApp||podePC&&(hayDirecto()||modeloPC())))conectar();
  atualizar();
 }
 function assuntoVisivel(t){
  if(t.meta)return t.foco.etiqueta;
  if(t.pedidoVacunal)return 'Vacunas';
  if(t.q?.temaObjetivo)return nombreTema(t.q.temaObjetivo)||t.titulo;
  if(!t.pedidoFoco)return t.titulo;
  return [nombreTema(t.tema)||page().nodes[0].title,t.foco?.etiqueta,t.foco?.detalle].filter(Boolean).join(' › ');
 }
 function escreverBalao(t,s,rotulo='Pregunta'){
  if(!valido(t))return;
  if(rotulo==='Pregunta'&&t.manual)s='Elegí «Consultar» para hacer una pregunta.';
  el('responder').textContent=t.manual?'Consultar':'Responder';
  el('alternativas').hidden=t.manual||!!t.esgotado;
  el('fixar').hidden=t.manual||!!t.esgotado;
  el('explicar').textContent=t.manual?'Preguntame':'No me acuerdo';
  el('explicar').title=t.manual?'Pedir una pregunta sobre este nodo':'Pedirle una explicación directa a ChatGPT';
  t.exibido=s;t.rotulo=rotulo;texto.scrollTop=0;
  if(rotulo==='Pregunta')t.perguntaVisivel=s;
  if(!apontando)texto.textContent=rotulo==='ChatGPT'||rotulo==='PDF'||t.meta||t.parciales||t.centro||t.q?.parcial?s:resumoNo(s);
  el('resumo').title=rotulo+' · '+assuntoVisivel(t)+' · Más opciones';
  const ultima=t.falas.at(-1);
  const rever=s===t.perguntaVisivel&&ultima?.de==='ChatGPT'&&ultima.texto!==s&&!!citasDelTurno(t).length;
  el('voltar').hidden=!rever&&(!t.perguntaVisivel||s===t.perguntaVisivel);
  el('voltar').textContent=rever?'Volver a la respuesta':'Volver a la pregunta';
  el('historia').hidden=!t.falas.some(f=>f.de==='Vos');
  el('inteira').hidden=texto.textContent===s&&t.pergunta===s;
  el('inteira').textContent=texto.textContent!==s?'Leer todo':t.lacuna?'Ver el fragmento para completar':'Ver consigna';
  caixa.classList.toggle('tu-retorno',rotulo!=='Pregunta');
  mostrarSugestoes();
  posicionar();
 }
 // A pergunta e as duas respostas ficam estáveis sob o ponteiro. Só um
 // gesto explícito abre a escrita, as opções ou o trecho de uma fonte.
 function mostrarPainel(qual=''){
  if(qual!=='tentativa'){cancelarDictado();limpiarCicloLiteral()}
  if(qual!=='tentativa'&&turno)turno.ideaLibre=false;
  aberto=!!qual;caixa.classList.toggle('tu-detalle',aberto);
  const mais=qual==='opcoes';
  geral.disabled=ordem.disabled=!!ronda||qual==='tentativa';
  if(qual!=='temas')anclaTemas=null;
  el('temas').hidden=qual!=='temas';
  painel.hidden=apontando||qual==='tentativa'||qual==='temas';
  opcoes.hidden=!mais&&!apontando;
  fonte.hidden=qual!=='fonte';
  el('tentativa').hidden=qual!=='tentativa';
  if(turno?.parciales&&!apontando&&!pedido){
   texto.textContent=qual==='tentativa'&&!turno.contestada&&!turno.incompleta?turno.perguntaVisivel:turno.exibido;
   texto.scrollTop=0;
  }
  mostrarSugestoes();
  for(const nome of ['mais','resumo'])el(nome).setAttribute('aria-expanded',String(mais));
  caixa.scrollTop=0;
  posicionar();
 }
 function apontar(sim){
  if(!turno)return;
  apontando=sim;
  board.classList.toggle('tu-apontando',sim);
  caixa.classList.toggle('tu-escolha',sim);
  el('apontar').setAttribute('aria-pressed',String(sim));
  el('apontar').textContent=sim?'Cancelar':'Señalar';
  texto.textContent=sim?'¿Qué nodo responde la pregunta? Tocá ese nodo.':turno.rotulo==='ChatGPT'||turno.meta||turno.parciales||turno.centro||turno.q?.parcial?turno.exibido:resumoNo(turno.exibido);
  if(sim){pararPedido();mostrarMotor()}
  mostrarPainel();
 }
 function recolher(){
  pararPedido();mostrarMotor();apontar(false);recolhido=true;forcado=false;
  board.focus({preventScroll:true});posicionar();
 }
 function desenharFio(a,x,y,w,h){
  const cx=(a.left+a.right)/2,cy=(a.top+a.bottom)/2;
  const lado=x>cx||x+w<cx;
  const fimX=lado?(x>cx?x:x+w):Math.max(x+17,Math.min(x+w-17,cx));
  const fimY=lado?Math.max(y+19,Math.min(y+h-19,cy)):(y>cy?y:y+h);
  const origemX=lado?(x>cx?a.right:a.left):cx,origemY=lado?cy:(y>cy?a.bottom:a.top);
  const meio=(origemX+fimX)/2;
  fio.firstElementChild.setAttribute('d',`M${origemX} ${origemY} C${meio} ${origemY} ${meio} ${fimY} ${fimX} ${fimY}`);
  fio.lastElementChild.setAttribute('cx',origemX);fio.lastElementChild.setAttribute('cy',origemY);
 }
 // O balão usa a escala da tela e só existe enquanto o nó estiver visível.
 let finMovimiento;
 function posicionar(continua=false){
  trazo.posicionar(continua);
  // Durante el zoom, el mapa se transforma en cada cuadro. Al terminar,
  // calcular una sola vez el espacio libre para el globo y los borradores.
  if(continua===true&&ativo&&!caixa.hidden&&!aberto){
   if(!finMovimiento){
    caixa.style.visibility='hidden';fio.style.display='none';
    previa.posicionar();presenca.limpar();
   }
   clearTimeout(finMovimiento);
   finMovimiento=setTimeout(()=>{finMovimiento=null;posicionar()},90);
   return;
  }
  if(finMovimiento)return;
  if(ativo)presenca.posicionar();
  if(!ativo||caixa.hidden||quadro)return;
  quadro=requestAnimationFrame(()=>{
   quadro=null;
   if(!ativo||caixa.hidden||!turno||finMovimiento)return;
   const {graph,view,frame}=vista(),w=Math.min(frame.w,board.clientWidth),h=board.clientHeight;
   const ancora=graph.map.get(anclaTemas)||graph.map.get(turno.ancora||turno.no.id),area=board.getBoundingClientRect();
   const topo=Math.max(7,frame.top),fim=Math.min(h-7,Math.max(topo+44,h-frame.bottom));
   const local=r=>({left:r.left-area.left,top:r.top-area.top,right:r.right-area.left,bottom:r.bottom-area.top});
   const a=ancora?.el?.isConnected?local(ancora.el.getBoundingClientRect()):null;
   const liberado=permitido();
   if(!liberado&&apontando)apontar(false);
   const visivel=a&&a.left<w&&a.right>0&&a.top<fim&&a.bottom>topo&&liberado&&!board.classList.contains('dragging');
   marcacao(visivel?ancora.el:null);
   caixa.style.visibility=visivel?'visible':'hidden';fio.style.display=visivel?'block':'none';
   if(!visivel){previa.posicionar();return}
   const outros=[];
   for(const q of graph.visible){
    const b=q.box;if(!b||q===ancora)continue;
    const r={left:view.x+b.l*view.z-7,right:view.x+b.r*view.z+7,top:view.y+b.t*view.z-7,bottom:view.y+b.b*view.z+7};
    if(r.left<w&&r.right>0&&r.top<fim&&r.bottom>topo)outros.push(r);
   }
   const controles=[];
   for(const item of [menu,abrir,editor,ancora.el.querySelector('.wire-shortcut'),$('#selection'),$('#atajos-nodo'),$('#mini'),$('#ba-botao'),$('#pl-nuevo'),$('#guia-pdf'),$('#teclas-nodo'),$('.shelf.tools'),$('.shelf.zoom'),$('#aviso-cruce'),$('#pages')]){
    if(!item||item.hidden||!item.offsetHeight)continue;
    const r=local(item.getBoundingClientRect());
    if(r.bottom>topo&&r.top<fim)controles.push(r);
   }
   const centro={left:w*.40,right:w*.60,top:frame.cy-84,bottom:frame.cy+84};
   const limites={left:7,right:w-7,top:topo,bottom:fim,centro,controles};
   if(!aberto&&!apontando&&previa.lado())limites.preferir=-previa.lado();
   // Enter deja abierto el próximo campo vacío. Recién al escribir
   // otra palabra se repliega el globo y se retiran las proyecciones.
   const propuesta=previa.activa()&&!apontando&&!aberto;
   const preguntaLista=!el('guardar-pregunta').hidden&&!editor.hidden;
   const escribiendo=!editor.hidden&&!!editor.value.trim();
   const sinal=!apontando&&(recolhido||(!editor.hidden&&(escribiendo||w<670&&!propuesta&&!preguntaLista)&&!aberto&&!esperaNo));
   const alvo={left:a.left-6,right:a.right+6,top:a.top-13,bottom:a.bottom+7};
   // A altura rolável inclui as opções quando abertas. Não usamos a
   // altura já limitada na rodada anterior, pois o mapa pode ter se movido.
   const base=Math.min(turno.meta||turno.parciales||turno.centro||turno.q?.parcial?308:226,w-14);
   if(!caixa.classList.contains('tu-sinal'))alturaBalao=caixa.scrollHeight+2;
   const altura=Math.min(alturaBalao-(propuesta?previa.alturaLista():0),fim-topo);
   if(propuesta&&!sinal&&!escribiendo)limites.previa=true;
   const reserva=limites.previa?previa.reservar({graph,view,limites}):[];
   const pos=posicaoTutor(alvo,sinal?32:base,sinal?32:altura,limites,reserva.length?[...outros,...reserva]:outros,aberto||forcado||apontando||propuesta||preguntaLista);
   const mini=!!(sinal||pos.compacto);
   caixa.classList.toggle('tu-sinal',mini);
   if(mini)el('resumo').setAttribute('aria-label','Ver pregunta sobre '+assuntoVisivel(turno));
   else el('resumo').removeAttribute('aria-label');
   caixa.style.maxWidth=base+'px';
   function colocar(p,alto){
    caixa.style.maxHeight=(p.altura||alto)+'px';
    caixa.style.left=p.left+'px';caixa.style.top=p.top+'px';
   }
   const exibir=!mini&&propuesta&&!escribiendo;
   colocar(pos,exibir?altura:fim-topo);
   const compacta=previa.posicionar(exibir?{graph,view,limites:{...limites,controles:[...controles,local(caixa.getBoundingClientRect())]}}:null);
   // Si hay que listar los títulos, ajustar la tarjeta completa en este
   // mismo cuadro sin volver a decidir entre la lista y el mapa.
   const final=compacta?posicaoTutor(alvo,base,Math.min(caixa.scrollHeight+2,fim-topo),limites,outros,true):pos;
   if(exibir)colocar(final,fim-topo);
   desenharFio(a,final.left,final.top,caixa.offsetWidth,caixa.offsetHeight);
   if(turno.enfocar&&!mini&&!el('tentativa').hidden){
    turno.enfocar=false;
    if(!document.activeElement||document.activeElement===document.body||document.activeElement===board)campo.focus({preventScroll:true});
   }
   presenca.posicionar();
  });
 }
 function apontou(n){
  if(!ativo||!apontando||!valido(turno))return false;
  if(n?.id===turno.no.id){texto.textContent='Elegí otro nodo para responder.';return true}
  apontar(false);
  if(n)responderNo(n);
  return true;
 }
 function focar(id){
  if(!ativo||fixando||esperaNo||!el('tentativa').hidden)return;
  trazo.cancelar();
  clearTimeout(foco);focoPendente=null;aguardaSelecao=null;
  if(apontando&&apontou(page().nodes.find(o=>o.id===id)))return;
  if(enMeta()){
   const n=page().nodes.find(n=>n.id===id);
   if(n&&editor.hidden&&esObjetivo(n.title)&&n.title!==meta.texto){activarMeta(n.title,id);return}
   if(turno&&id){recolhido=false;forcado=true;posicionar()}
   return;
  }
  if(id&&(ronda||id===turno?.no.id)&&editor.hidden&&sugerirGuardado(page().nodes.find(n=>n.id===id)))return;
  if(ronda){
   if(id===turno?.no.id){recolhido=false;forcado=true;posicionar()}
   return;
  }
  if(!id){if(turno){forcado=false;mostrarPainel()}return}
  const centro=esCentro(id);
  // El clic que confirma un hover recién reconocido no salta la tarjeta.
  if(centro&&ultimoHover?.pagina===page().id&&ultimoHover.id===id&&performance.now()-ultimoHover.hora<700){
   ultimoHover=null;presenca.limpar();return;
  }
  if(!centro&&id===turno?.no.id){recolhido=false;forcado=true;posicionar();return}
  const p=page().id;
  const escolher=()=>{
   focoPendente=null;
   if(!ativo||page().id!==p||selecionado()?.id!==id||!permitido()||document.querySelector('dialog[open]'))return;
   if(centro&&esCentro(id)){avanzarCentro(id);return}
   if(!editor.hidden){aguardaSelecao=escolher;return}
   aguardaSelecao=null;recolhido=false;
   const n=page().nodes.find(n=>n.id===id);
   if(sugerirGuardado(n))return;
   agendar(id,0,0,null,{direto:true});
  };
  const pausa=150;
  presenca.selecionar(vista().graph.map.get(id)?.el,pausa);
  focoPendente=id;foco=setTimeout(escolher,pausa);
 }
 function responderNo(n){
  const t=turno;
  if(!valido(t)||t.manual)return;
  const tentativa=[n.title,n.note].filter(Boolean).join(' — ').slice(0,650);
  const dados={...t,manual:false,sugerir:false,anterior:{tema:t.tema,no:t.titulo,pergunta:(t.perguntaVisivel||t.pergunta).slice(0,300)},
   ancora:null,noDaPergunta:t.noDaPergunta||t.no.id,no:n,titulo:n.title,respondido:true,falas:[...t.falas.slice(-5),{de:'Vos',texto:tentativa}]};
  // Si el alumno contestó creando un hijo en la rama pedida, ese
  // hijo ya es el punto de estudio. No redirigir el par al encabezado.
  if(t.pedidoFoco&&n.parent===t.no.id){
   const rama=lecturaTutor(page(),t.no,t.pedidoFoco);
   if(!rama.virtual&&rama.no.id===t.no.id)dados.pedidoFoco=null;
  }
  limpar();turno=dados;recolhido=false;forcado=true;
  caixa.hidden=false;caixa.style.visibility='hidden';
  if(dados.parciales)caixa.classList.add('tu-parcial-activo');
  if(dados.meta){caixa.classList.add('tu-meta-activa');mostrarRoteiro(page(),dados)}
  else if(geral.checked&&!dados.parciales){
   indice=roteiro.findIndex(item=>item.id===n.id);
   mostrarRoteiro(page(),dados);
  }
  referencias(dados);escreverBalao(dados,t.perguntaVisivel||t.pergunta);mostrarMotor();
  dados.sugestoes=[];dados.rutas=[];dados.repaso='';dados.omitida=false;
  dados.acao=dados.pendenteIA=intencaoTutor(tentativa);
  recordar(page(),dados);
  carregarFonte(dados);
 }
 function iniciarRelacion(t,valor){
  return trazo.iniciar({texto:valor,focoId:t.no.id,vigente:()=>valido(t)&&!aberto,
   volver:()=>{if(valido(t)){campo.value=valor;mostrarPainel('tentativa');campo.focus({preventScroll:true})}}});
 }
 function opcionesTemas(no,pedido){
  const t=turno,tema=ronda?.tema||t?.tema||temaTutor(page(),no);
  const conjunto=familiaMapa(page())||tema;
  const pendientes=ronda?ronda.pendientes():bancoActual.filter(q=>q.temas.includes(conjunto));
  const anterior=t?.falas?.findLast(f=>f.de==='Vos')?.texto||t?.ultimaTentativa||'';
  return temasSugeridos({p:page(),no,tema,pedido,anterior,actual:t?.q,visible:t?.perguntaVisivel,pendientes,
   practica:ronda?.datos.practica,usadas:ronda?undefined:usadas});
 }
 function mostrarTemas(valor='',nodo){
  const t=turno;
  if(!valido(t)||edicao||pedido||apontando)return;
  const no=nodo||(t.parciales&&selecionado())||t.no;
  const tituloNodo=no.title;
  anclaTemas=no.id;recolhido=false;forcado=true;
  liberarEspaco();presenca.limpar();
  const lista=el('lista-temas');
  lista.replaceChildren();
  for(const op of opcionesTemas(no,valor)){
   const b=document.createElement('button'),titulo=document.createElement('strong'),detalle=document.createElement('span');
   const origen=op.q?.parcial?'Parcial':'Práctica';
   titulo.textContent=[op.titulo,origen].filter(Boolean).join(' · ');
   detalle.textContent=b.title=op.texto;
   b.type='button';b.append(titulo,detalle);lista.append(b);
   b.onclick=()=>{
    if(!valido(t)||pedido||edicao||el('temas').hidden||!Array.from(lista.children).includes(b))return;
    if(!page().nodes.some(n=>n.id===no.id&&n.title===tituloNodo)){mostrarPainel();return}
    const texto=op.q?textoParcial(op.q):op.texto;
    if(t.parciales){
     if(!ronda?.estado().activo)return;
     if(op.q&&ronda.priorizar(op.q.id))continuarParciales(true,{id:op.q.id,texto});
     else continuarParciales(true,{id:ronda.estado().actual.id,texto,practica:true,puente:true});
     return;
    }
    liberarEspaco();presenca.limpar();
    agendar(no.id,0,0,null,{direto:true,nova:true,solicitado:true,preparada:{texto,temaElegido:true,q:op.q,tema:op.grupo||t.tema}});
   };
  }
  trazo.cancelar();mostrarPainel('temas');
  lista.firstElementChild?.focus({preventScroll:true});
 }
 el('sugerir-temas').onclick=()=>mostrarTemas();
 el('cerrar-temas').onclick=()=>{mostrarPainel();el('mais').focus({preventScroll:true})};
 function responderTexto(tentativa,explicar=false){
  const t=turno;if(!valido(t)||pedido||edicao)return;
  const ideaLibre=t.ideaLibre;
  const valor=tentativa.trim().slice(0,650);
  if(!valor)return;
  campo.value='';forcado=true;recolhido=false;mostrarPainel();
  if(!explicar&&esObjetivo(valor)&&!(t.parciales&&objetivoColectivo(valor)&&!t.entradaObjetivo)){activarMeta(valor,t.no.id);return}
  t.entradaObjetivo=false;
  if(t.meta&&enMeta()&&!meta.orden.length){
   borrarMeta(meta.pagina);meta=null;panelMeta();
   t.meta=undefined;t.manual=true;t.falas=[];t.pedidoFoco=t.foco=t.devolucion=null;
   caixa.classList.remove('tu-meta-activa');el('roteiro').hidden=el('devolucion').hidden=true;
   actualizarPanel();
  }
  if(!explicar&&t.meta&&/^(?:pausar|pausa|parar|salir|cancelar|dejar)(?: el)?(?: objetivo| repaso)?$/.test(normalizar(valor))){dejarMeta(true);return}
  if(!explicar&&pedidoTemas(valor)){mostrarTemas(valor);return}
  const solicitud=!explicar&&pedidoParciales(valor);
  const objetivo=!explicar&&objetivoColectivo(valor);
  if(objetivo){pedirParciales(solicitud||'retomar',objetivo);return}
  if(solicitud){
   if(solicitud==='pausar'){if(ronda)pausarParciales();return}
   const nombre=normalizar(valor).replace(/\b(?:desde cero|de cero|do zero|preguntas que ya cayeron|todas las preguntas|de parciales|de parcial)\b/g,' ').replace(/\s+/g,' ').trim();
   const solicitado=temaTutor({libre:true,nodes:[{id:'tema',title:nombre}]});
   if(enMeta()){meta.pausa=true;guardarMeta(meta)}
   pedirParciales(solicitud,solicitado);return;
  }
  if(!explicar&&!proxima.hidden&&/^(?:segui|seguimos|seguir|siga|siguiente|proxim[oa]|continuar?|avance|avancar)(?: (?:al |para o )?(?:nodo|no|punto|ponto|pergunta|pregunta))?$/.test(normalizar(valor))){
   proxima.onclick();return;
  }
  quitarRelacion();
  if(t.parciales&&!explicar&&pedidoRelacion(valor)&&sugerirRelacion(t,valor))return;
  // Una comparación interrumpida no es una respuesta terminada. Las demás
  // respuestas de parcial siguen el circuito normal de corrección.
  if(t.parciales&&!explicar&&edicion&&proativo.checked&&
     (ideaLibre||/\b(?:el|la|o|a) (?:otr|outr)[oa] (?:tiene|tem|es|presenta)(?: el| la| los| las| o| a)?$/.test(normalizar(valor)))&&
     (relacionLocal(page(),t.no.id,valor)||comparacionLocal(page(),t.no.id,valor))&&iniciarRelacion(t,valor))return;
  if(t.parciales&&!explicar&&(ideaLibre||pedidoOrientacion(valor))){
   agendar(t.no.id,0,0,null,{ronda:'seguir',idea:valor});return;
  }
  if(!explicar&&pedidoNodos(valor)?.sinTitulos){abrirEdicao(valor);return}
  if(!explicar&&pideNodosRespuesta(valor)){mostrarNodosRespuesta();return}
  if(!explicar&&!t.meta&&!t.parciales&&edicion&&proativo.checked&&indicioRelacion(valor)&&
     (relacionLocal(page(),t.no.id,valor)||comparacionLocal(page(),t.no.id,valor)||/\b(?:relacion\w*|vincul\w*|compar\w*|diferenc\w*|enquanto|mientras que|(?:el|la|o|a) (?:otr|outr)[oa])\b/.test(normalizar(valor)))&&
     iniciarRelacion(t,valor))return;
  if(!explicar&&querEditarMapa(valor)){abrirEdicao(valor);return}
  sugerir(t,false);
  // Con las preguntas automáticas apagadas también se puede enviar una
  // afirmación para corregir. Una consulta o pista sigue siendo una ayuda.
  const intencion=explicar?'explicar':intencaoTutor(valor);
  const acao=(t.manual||t.esgotado)&&intencion==='pista'?'explicar':intencion;
  if(t.meta){
   if(!enMeta())return;
   if(!explicar&&/^(?:paso|pasar|saltar|posponer|siguiente|proximo|seguir|segui|continuar|otra|otra pregunta)$/.test(normalizar(valor))){outra();return}
   t.falas.push({de:'Vos',texto:valor});t.respondido=true;
   if(acao==='pista')t.pistas=Math.min(2,t.pistas+1);
   perguntar(acao,true);return;
  }
  let foco=pedidoDeFoco(valor,t,acao);
  if(foco?.seguir){outra();return}
  const temas=temasDelPedido(t,t.no,valor);
  if(temas.length>1)foco=null;
  else if(temas.length&&foco){
   const destino=temaTutor({libre:true,nodes:[{id:'tema',title:temas[0]}]});
   if(destino)foco={...foco,tema:destino};
  }
  if(temas.length&&acao==='explicar')t.lacuna=null;
  if(t.parciales){
   if(!/[\p{L}\p{N}]/u.test(valor))return;
   if(!explicar&&/^(?:paso|pasar|saltar|posponer|dejar para despues)$/.test(normalizar(valor))){outra();return}
   if(!explicar&&pediuReformular(valor)){
    if(t.contestada){outra();return}
    continuarParciales(false,variar.propuesta({puente:true}));return;
   }
   if(t.contestada&&!explicar&&acao==='resposta'){
    agendar(t.no.id,0,0,null,{ronda:'seguir',idea:valor});return;
   }
   t.falas.push({de:'Vos',texto:valor});t.respondido=true;
   if(acao==='pista')t.pistas=Math.min(2,t.pistas+1);
   perguntar(acao,true);return;
  }
  if(!explicar&&pediuReformular(valor)&&!t.manual&&!t.esgotado){reformular();return}
  if(t.manual||t.esgotado){
   // Una consulta escrita a mano no hereda la clave de una pregunta
   // automática que nunca se mostró.
   t.esgotado=false;t.manual=false;t.q=t.inciso=t.base=t.lacuna=t.pendente=undefined;
   t.pergunta=t.perguntaVisivel=valor;
   referencias(t);
   escreverBalao(t,valor);
  }
  const accion=acao!=='pista'&&!foco?.eje&&pedidoVacunas(valor,t.vacunas);
  if(!accion&&foco){
   const lectura=lecturaTutor(page(),t.no,foco);
   const alvo=lectura.virtual?t.no:lectura.no;
   if(foco.accion==='inicio'&&foco.tema===t.tema&&alvo.id===t.no.id&&
      (foco.eje||'')===(t.foco?.eje||'')&&normalizar(foco.detalle||'')===normalizar(t.foco?.detalle||'')){
    outra();return;
   }
   agendar(alvo.id,0,0,null,{direto:true,nova:true,solicitado:true,pedidoFoco:foco,valor,temasPDF:temas});
   return;
  }
  if(accion){
   pararPedido();
   const camino=caminhoTutor(page(),t.no);
   const opcion=practicaVacunas([...camino,{title:valor,pedido:true}]);
   if(accion==='inicio'&&t.vacunas&&normalizar(valor)===normalizar(t.pedidoVacunal||'')){outra();return}
   Object.assign(t,opcion,{temasPDF:undefined,centro:null,noDaPergunta:null,base:null,reformuladas:[],historico:[],objetivo:'',ultimaTentativa:'',tema:'vacunas',falas:[{de:'Vos',texto:valor}],pistas:0,vez:0,
    lacuna:null,anterior:null,pendente:null,paso:null,vistos:[],pedidoFoco:null,foco:null,inciso:null,respondido:accion!=='inicio',sugestoes:[],rutas:[],repaso:'',omitida:false,acao:accion,pendenteIA:accion,pedidoVacunal:valor});
   if(accion==='explicar')t.pergunta=valor;
   caixa.classList.remove('tu-centro');mostrarRoteiro(page(),t);
   referencias(t);escreverBalao(t,t.pergunta);recordar(page(),t);carregarFonte(t);
   return;
  }
  t.falas.push({de:'Vos',texto:valor});t.respondido=true;
  if(acao==='pista')t.pistas=Math.min(2,t.pistas+1);
  perguntar(acao,true);
 }
 function carregarFonte(t,retomando=false){
  const busca=t.buscando=buscarFonte(t,retomando);
  busca.then(()=>{
   if(!valido(t)||t.buscando!==busca)return;
   t.buscando=false;
   const gesto=t.gestoPendente;t.gestoPendente=false;
   mostrarMotor();
   if(!document.hidden&&!recolhido&&!pedido&&t.pendenteIA&&!previa.explicita())perguntar(t.pendenteIA,gesto);
   else if(t.meta&&!t.pendenteIA)previaDeMeta(t);
  });
 }
 function atualizar(){
  if(!ativo)return;
  const antes=anterior;
  const {estado,trocou,no}=lerMudanca(page(),anterior,selecionado()?.id);
  anterior=estado;
  if(trocou){
   meta=null;panelMeta();
   pausaRepaso=variar=ronda=null;temaRonda='';listaRonda=[];confirmarCero=false;
   progreso.textContent='Conecta la respuesta con el próximo nodo.';temaManual='';usadas.clear();aplazados.clear();recolhido=false;presenca.limpar();roteiro=[];indice=-1}
  if(!no||fixando){
   if(turno)turno.no=page().nodes.find(n=>n.id===turno.no.id)||turno.no;
   posicionar();return;
  }
  if(!trocou&&esObjetivo(no.title)&&!(ronda&&auto.checked&&objetivoColectivo(no.title))&&antes?.campos.get(no.id)?.[1]!==no.title){
   activarMeta(no.title,no.id);return;
  }
  if(trocou){
   const guardada=leerMeta(page().id);
   if(guardada&&!guardada.pausa&&esObjetivo(guardada.texto)){activarMeta(guardada.texto,guardada.ancla);return}
   const candidatas=geral.checked||guia.checked||!selecionado()?page().nodes.filter(n=>esObjetivo(n.title)):[];
   const objetivo=esObjetivo(no.title)?no:candidatas.length===1?candidatas[0]:null;
   if(objetivo&&!guardada?.pausa&&(auto.checked||selecionado()?.id===objetivo.id)){activarMeta(objetivo.title,objetivo.id);return}
  }
  if(enMeta()){
   if(!valido(turno)){seguirMeta();return}
   turno.no=page().nodes.find(n=>n.id===turno.no.id);
   const nuevo=!antes?.campos.has(no.id);
   if(no.title.trim()&&!pedido&&!edicao&&meta.orden.length&&
      (esperaNo||nuevo&&no.parent===turno.no.id&&auto.checked))responderNo(no);
   else posicionar();
   return;
  }
  const escrita=ultimaEscritura;ultimaEscritura=null;
  // Un pedido escrito como hijo de la pregunta anterior tampoco es un
  // intento de respuesta. No guardar un error ni convertir la orden en dato.
  const objetivo=auto.checked&&objetivoColectivo(no.title);
  if(objetivo&&!trocou&&antes?.campos.get(no.id)?.[1]!==no.title&&!esperaNo){
   agendar(no.id,180,0,null,{ronda:'retomar',temaRonda:objetivo});return;
  }
  if(!trocou&&escrita?.pagina===page().id&&escrita.id===no.id&&escrita.valor===no.title){
   trazo.cancelar();
   if(ronda&&turno?.no.id===no.id){turno.no=no;turno.titulo=no.title}
   if(sugerirGuardado(no,true))return;
  }
  recolhido=false;
  const continuacao=turno&&no.parent&&(no.parent===turno.no.id||no.parent===turno.no.parent)&&querExplicacao(no.title);
  if(!trocou&&valido(turno)&&!turno.manual&&(!turno.parciales||!!esperaNo)&&previstoComoResposta(turno,no,continuacao||!!esperaNo&&esperaNo===no.parent)){
   responderNo(no);return;
  }
  if(ronda&&!trocou){
   const previo=antes?.campos.get(no.id);
   if(auto.checked&&no.parent&&no.title.trim()&&!edicao&&!pedido&&!aberto&&!apontando&&!esperaNo&&
      (previo?.[1]!==no.title||previo?.[2]!==no.note)){
    const idea=[no.title,no.note].filter(Boolean).join(' — ').slice(0,650);
    agendar(no.id,560,0,null,{ronda:'seguir',idea});return;
   }
   if(!valido(turno)&&ronda.estado().activo)agendar(page().nodes[0].id,0,0,null,{ronda:'seguir'});
   return;
  }
  if(trocou){
   const tema=temaParaRonda(page(),no);
   if(tema&&parciales.leer(page().id,tema).activo){
    agendar(no.id,0,0,null,{ronda:'retomar',temaRonda:tema});return;
   }
  }
  const contexto=!trocou&&turno?.no.parent&&no.parent&&(turno.no.id===no.parent||turno.no.parent===no.parent||turno.no.id===no.id)?
   {tema:turno.tema,no:turno.titulo,pergunta:(turno.perguntaVisivel||turno.pergunta).slice(0,300),troca:turno.falas.slice(-2).map(f=>[f.de,f.texto.slice(0,300)])}:null;
  if(trocou&&!geral.checked&&!selecionado()){
   const ultimo=memoria.ultimo(page());
   const salvo=ultimo&&page().nodes.find(n=>n.id===ultimo.id);
   if(salvo&&(ultimo.pedidoFoco||ultimo.pedidoVacunal||ultimo.tema===temaTutor(page(),salvo))){
    agendar(salvo.id,0,0,null,{direto:true,retomar:true,pedidoFoco:ultimo.pedidoFoco,pedidoVacunal:ultimo.pedidoVacunal});
    return;
   }
  }
  // Una nota nueva cambia la consigna aun si el título y el ID siguen iguales.
  const edito=!trocou&&turno?.no.id===no.id&&!turno.manual&&!turno.pedidoFoco&&!turno.pedidoVacunal&&
   (turno.titulo===no.title||normalizar(no.title).startsWith(normalizar(turno.titulo)+' '));
  agendar(no.id,trocou?80:680,edito?turno.vez+1:0,contexto,{priorizar:trocou&&geral.checked,...(edito?siguienteTurno(turno):{})});
 }
 function agendar(id,atraso=0,vez=0,contexto=null,op={}){
  if(enMeta()&&!op.meta&&!op.objetivo){meta.pausa=true;guardarMeta(meta);panelMeta()}
  if(turno?.no.id!==id)registrarLocal();
  limpar();
  const v=versao;
  const seguir=async()=>{
   if(!ativo||versao!==v)return;
   // A edição seguinte pode já ter aberto um campo vazio com Enter ou Tab.
   if(document.hidden||(!editor.hidden&&editor.value.trim())||document.querySelector('dialog[open]')){
    timer=setTimeout(seguir,400);return;
   }
   const p=page(),no=p.nodes.find(n=>n.id===id)||p.nodes[0];
   await mostrar(p,no,v,vez,contexto,op);
   // Si se estaba abriendo la pregunta, conservarla y esperar otro gesto
   // explícito para encender el micrófono.
   if(hablarPendiente&&versao===v&&valido(turno))abrirCampoTutor();
  };
  timer=setTimeout(seguir,atraso);
 }
 function atualizarFontes(){
  if(!ativo)return;
  trazo.cancelar();
  if(!turno)return;
  const t=turno;
  // Un cambio de documento no autoriza otra consulta ni permite que
  // se atribuya una respuesta en curso a una nueva página.
  if(pedido){
   pararPedido();t.pendenteIA=null;
   if(t.acao!=='inicio')avisarPDF(t,'Cambió el PDF. Revisá tu consulta con el nuevo apunte.');
  }
  referencias(t);carregarFonte(t,!!t.falas.length);
 }
 function recuperarFuente(t,hit,retomando){
  if(!hit||!retomando||t.pendenteIA||!t.marcasPDF?.length)return hit;
  return [hit,...(hit.alternativasPDF||[])].find(fonte=>citasDelTurno({...t,fonte}).length)||hit;
 }
 function textoParaFuente(t){
  if(t.lacuna)return '';
  return t.falas.findLast(f=>f.de==='Vos')?.texto||'';
 }
 async function buscarFonte(t,retomando){
  const intento=t.textoBuscado=textoParaFuente(t);
  aguarda?.abort();
  const controle=aguarda=new AbortController();
  t.fonte=null;fonte.hidden=true;
  fonte.querySelector('p').textContent='';fonte.querySelector('a').removeAttribute('href');
  const b=el('pdf'),legenda=b.querySelector('span');
  b.disabled=true;legenda.textContent='Buscando en PDF…';b.title='Consultando los documentos vinculados';
  try{
   if(fontesProntas)await fontesProntas;
   if(!valido(t)||controle.signal.aborted)return;
   if(t.meta){
    const hit=fuenteObjetivo({docs,titulo:tituloPDF(t.tema),eje:t.foco.eje,pregunta:t.perguntaVisivel||t.pergunta,intento});
    t.fonte=recuperarFuente(t,hit,retomando)||null;
    if(t.sinFuente&&hit&&t.acao==='inicio'&&!t.pendenteIA&&plano&&!campo.value){
     t.pendenteIA='inicio';t.sinFuente=false;
    }
    if(retomando&&t.marcasPDF?.length&&!citasDelTurno(t).length&&!t.pendenteIA&&t.acao!=='inicio'){
     avisarPDF(t,'Cambió el PDF. Revisá tu respuesta con el apunte actual.');
    }
    t.estadoPDF=hit?'':conectado()?'Sin pasaje sobre '+t.foco.etiqueta:'Sin PDF conectado';
    mostrarFuente(t);posicionar();return true;
   }
   const pregunta=t.perguntaVisivel||t.pergunta;
   let temas=intento?temasDelPedido(t,t.no,intento):
    t.temasPDF||(!t.parciales&&!t.vacunas&&t.no.parent?temasDelPedido(t,t.no,t.no.title):[]);
   let consulta=(t.parciales||t.q?.parcial)?[pregunta,intento].filter(Boolean).join(' '):intento||t.no.title;
   if(t.q?.temaObjetivo){
    // El encabezado del mapa puede ser de otro curso. Buscar primero
    // los agentes pedidos por la consigna, incluso al decir «no recuerdo».
    temas=temasPDF({base:tituloPDF(t.tema),actual:pregunta});
    consulta=[pregunta,intento].filter(Boolean).join(' ');
   }
   // Un intento breve («no recuerdo», por ejemplo) no incluye los nombres
   // ni el punto de comparación de la consigna que sigue a la vista.
   if(pregunta&&!t.parciales&&!t.vacunas&&!t.lacuna&&!t.manual&&
      (!intento||['resposta','pista'].includes(t.pendenteIA||t.acao)&&!temasPDF({actual:intento}).length)){
    const comparados=temasPDF({actual:pregunta});
    if(comparados.length>1){
     temas=comparados;
     consulta=[pregunta,intento].join(' ');
    }
   }
   const seleccion=pasajesDelPedido(t,t.no,consulta,temas);
   t.temasPDF=temas;
   t.avisoFuente=seleccion?.faltan.length?avisoFaltante(seleccion.faltan):'';
   const fontes=seleccion?[]:[...docs(t.tema?tituloPDF(t.tema):page().nodes[0].title)];
   if(!seleccion&&!t.practica&&t.q?.temaFuente){
    for(const d of docs(tituloPDF(t.q.temaFuente)))if(!fontes.some(a=>a.id===d.id))fontes.push(d);
   }
   // Si la vacuna está en la ficha de un virus, puede estar documentada
   // en su capítulo además de en el módulo de inmunoprofilaxis.
   if(!seleccion&&t.vacunas&&!t.pedidoVacunal&&page().nodes[0].id!==t.no.id){
    const temaRaiz=temaTutor(page());
    if(temaRaiz&&temaRaiz!=='vacunas'){
     for(const d of docs(tituloPDF(temaRaiz)))if(!fontes.some(a=>a.id===d.id))fontes.push(d);
    }
   }
   // El nodo que acaba de crear el estudiante es su intento. Para
   // comprobarlo, recuperar el punto que originó la pregunta.
   const origen=t.noDaPergunta&&page().nodes.find(n=>n.id===t.noDaPergunta);
   const lectura=lecturaTutor(page(),origen||t.no,t.pedidoFoco);
   const hit=seleccion?seleccion.fonte:await fonteTutor(fontes,lectura.p,lectura.no,t.tema,t.practica?{pregunta}:t.q,controle.signal,t.vacunas,t.vez,t.base?.eje,pregunta,intento);
   if(!valido(t)||controle.signal.aborted)return;
   t.fonte=recuperarFuente(t,hit,retomando);
   if(!t.q&&!t.base?.qid&&!t.total&&!t.vacunas&&!t.respondido&&!retomando){
    const lacuna=!t.foco?.eje&&!t.foco?.detalle?lacunaPDF(hit,lectura.no,t.vez):null;
    if(lacuna&&!repetida(lacuna.breve,t.historico,false)&&!recorrido.repetida(page(),t.no,lacuna.breve,false)){
     t.lacuna=lacuna;t.pergunta=lacuna.texto;t.esgotado=false;t.objetivo='completar el fragmento';
     escreverBalao(t,lacuna.breve);
    }
   }
   t.estadoPDF=hit?'':t.avisoFuente||(!conectado()?'Sin PDF conectado':!fontes.length?'Sin PDF vinculado al tema':'Sin coincidencia en los PDF vinculados');
   mostrarFuente(t);
   if(t.marcasPDF?.length&&!citasDelTurno(t).length&&!t.pendenteIA&&t.acao!=='inicio'){
    avisarPDF(t,'Cambió el PDF o el pasaje. Volvé a consultar para verificar la respuesta.');
   }else if(retomando&&t.rotulo==='ChatGPT'&&t.sugerir&&!t.omitida&&!previa.explicita())sugerir(t,true);
   posicionar();return true;
  }catch{
   if(!controle.signal.aborted){
    t.estadoPDF='No se pudo leer el índice de PDF';
    if(t.rotulo==='ChatGPT'&&!t.pendenteIA)avisarPDF(t,'No se pudo verificar la respuesta con el PDF.');
    b.title=t.estadoPDF;legenda.textContent='Revisar conexión PDF';
   }
  }
  finally{if(!controle.signal.aborted)b.disabled=false}
 }
 function mostrarFuente(t){
  const b=el('pdf'),legenda=b.querySelector('span');
  const citas=citasDelTurno(t),hit=t.fonte;
  const lista=citas.length?[...new Set(citas.map(c=>c.pagina))]:hit?[hit,...(hit.complementos||[])]:[];
  const mismo=lista.every(x=>x.id===lista[0].id);
  const origen=citas.length?'Ver cita':'PDF';
  legenda.textContent=hit?(lista.length===1?origen+' · p. '+lista[0].pagina:mismo?origen+' · pp. '+lista.map(x=>x.pagina).join(', '):origen+' · '+lista.length+' fragmentos'):
   !conectado()?'Conectar PDF':t.estadoPDF==='Sin PDF vinculado al tema'?'Vincular PDF al tema':'PDF · Sin coincidencia';
  b.title=hit?lista.map(x=>(x.tema?x.tema+' · ':'')+x.titulo+' · p. '+x.pagina).join(' · '):t.estadoPDF+' · Ver fuentes';
 }
 function avisarPDF(t,mensaje){
  t.pendenteIA=null;t.marcasPDF=null;t.errorId=null;t.sugestoes=[];t.rutas=[];t.repaso='';t.sinCorreccion=false;
  t.sugerir=false;visita=null;
  if(!previa.explicita())previa.limpar();
  if(t.meta&&t.acao==='inicio'){
   t.origemPasso='Atlas';
   escreverBalao(t,t.perguntaVisivel||t.pergunta);
  }
  if(t.acao!=='inicio'){
   escreverBalao(t,mensaje,'PDF');
   recordar(page(),t);
  }
  mostrarFuente(t);mostrarMotor();
 }
 function referencias(t){
  const {tema,total,q,falhou}=t;
  el('tema').textContent=(tema?nombreTema(tema):'Tema libre')+(!t.parciales&&total?' · '+total:'');
  el('tema').title='Cambiar de tema · '+assuntoVisivel(t);
  el('calendario').hidden=!t.vacunas;
  el('origem').textContent=q?(t.vacunas?'Original · ':'')+origemTutor(q):falhou?'Reintentar abrir el banco':'';
  if(!q&&t.base?.qid)el('origem').textContent='Base · '+t.base.origen;
  el('origem').hidden=!!t.practica||!q&&!falhou&&!t.base?.qid;
  el('origem').title=q||t.base?.qid?'Abrir la pregunta completa en el banco':'Volver a intentar';
  el('pista').textContent=t.pistas>=2?'Explicar':t.pistas?'Pista 2':'Pista';el('fixar').disabled=!!pedido;
 }
 function navegar(delta){
  if(!ativo||enMeta()||ronda||!geral.checked||!roteiro.length)return;
  const pos=indice<0?0:(indice+delta+roteiro.length)%roteiro.length;
  const item=roteiro[pos];
  if(item)agendar(item.id,0,0,null,{direto:true,navegar:true});
 }
 function mostrarRoteiro(p,t){
  const linha=el('roteiro'),item=roteiro[indice];
  if(t.meta&&enMeta()){
   linha.hidden=false;linha.classList.add('tu-asunto');
   el('anterior').hidden=el('seguinte').hidden=true;
   const paso=pasoActual(meta);
   linha.querySelector('span').textContent=(paso?paso.foco:meta.titulo)+' · '+meta.hechos.length+'/'+meta.temas.size+' completados';
   linha.title=meta.texto+(t.q?.parcial?' · '+origemTutor(t.q):' · Práctica');
   return;
  }
  const fuente=!t.manual&&!t.vacunas&&t.q&&(t.q.parcial?origemTutor(t.q):'Práctica');
  linha.hidden=!fuente&&!t.centro&&(!geral.checked||!roteiro.length);
  el('anterior').hidden=el('seguinte').hidden=!geral.checked||!roteiro.length;
  if(linha.hidden)return;
  const caminho=caminhoTutor(p,t.no);
  const ancora=caminho.slice().reverse().find(n=>vista().graph.map.get(n.id)?.el?.isConnected);
  t.ancora=ancora?.id;
  const prefixo=t.ancora!==t.no.id?t.titulo+' · ':'';
  linha.classList.toggle('tu-asunto',!!(t.centro||fuente)&&!geral.checked);
  const msg=t.centro||(item?(indice+1)+'/'+roteiro.length+' · '+(fuente||item.motivo):fuente||'Mapa · '+roteiro.length+(roteiro.length===1?' punto':' puntos'));
  linha.querySelector('span').textContent=prefixo+msg;
  linha.title=caminho.map(n=>n.title).join(' › ')+' · '+msg;
  el('anterior').disabled=el('seguinte').disabled=roteiro.length<=1&&!!item;
 }
 async function mostrar(p,no,v,vez,contexto,op){
  if(op.ronda&&await mostrarParcial(p,no,v,op))return;
  if(!ativo||v!==versao||page().id!==p.id)return;
  let tema=temaManual==='-'?'':temaManual||temaTutor(p,no);
  let banco=[],falhou=false,local;
  const pedidoMeta=op.objetivo||(!op.sinMeta&&!op.pedidoFoco&&!op.ronda&&!op.preparada&&auto.checked&&
   esObjetivo(no.title)&&(!meta?.pausa||op.direto)&&no.title);
  if(pedidoMeta||tema||op.pedidoFoco?.tema||op.pedidoVacunal||geral.checked||nombreObjetivo(temaParaRonda(p,no)))try{banco=await cargarPreguntas()}catch{falhou=true}
  if(!ativo||v!==versao||page().id!==p.id)return;
  if(pedidoMeta){
   const plan=op.meta||planObjetivo(pedidoMeta,{tema,banco});
   if(plan?.pasos.length){mostrarMeta(p,no,op,plan,banco);return}
  }
  const guardadaMeta=!meta&&leerMeta(p.id);
  if(guardadaMeta?.pausa){
   const plan=planObjetivo(guardadaMeta.texto,{tema:guardadaMeta.tema,banco});
   if(plan)meta={...iniciarMeta(plan,p.id,guardadaMeta.ancla,guardadaMeta.tema,guardadaMeta),pausa:true};
  }
  try{local=window.localStorage}catch{}
  const marca=registroPreguntas(local).marca;
  const visivel=id=>vista().graph.map.get(id)?.el?.isConnected;
  if(geral.checked){
   if(!op.navegar||!roteiro.length)roteiro=prioridadesTutor({p,banco,marca,modo:ordem.value,visivel,tema:temaManual});
   if(op.priorizar&&roteiro.length&&!objetivoColectivo(no.title))no=p.nodes.find(n=>n.id===roteiro[0].id)||no;
   indice=roteiro.findIndex(o=>o.id===no.id);
   tema=roteiro[indice]?.tema??tema;
  }else{roteiro=[];indice=-1}
  const objetivo=auto.checked&&!esObjetivo(no.title)&&!temaManual&&!op.ronda&&!op.volta&&!op.nova&&!op.preparada&&!op.pedidoFoco&&objetivoColectivo(no.title);
  if(objetivo){
   const previo=parciales.leer(p.id,objetivo);
   if(op.direto||previo.activo||!previo.cola.length&&!previo.hechas.length){
    if(await mostrarParcial(p,no,v,{ronda:'retomar',temaRonda:objetivo}))return;
   }
  }
  const enfoque=op.pedidoFoco;
  if(enfoque)tema=enfoque.tema;
  if(op.preparada?.temaElegido)tema=op.preparada.tema;
  if(op.pedidoVacunal)tema='vacunas';
  bancoActual=banco;marcaActual=marca;
  temaRonda=temaParaRonda(p,no);
  listaRonda=nombreObjetivo(temaRonda)?preguntasObjetivo(temaRonda,banco):banco.filter(q=>q.temas.includes(temaRonda));
  actualizarPanel();
  const datos={banco,marca,usadas,memoria:recorrido};
  const puntoCentral=op.centro&&puntoDelCentro(p,tema,op.anterior,vez,datos);
  const central=puntoCentral?.opcion;
  let punto=puntoCentral||op.preparada?.punto||elegirPunto(p,no,tema,vez,op,datos);
  let opcao=op.preparada?.temaElegido?{q:op.preparada.q,pergunta:op.preparada.texto}:punto.opcion;
  const especifica=op.volta?banco.find(q=>q.id===op.volta.q):!op.centro&&!enfoque&&!vez&&roteiro[indice]?.questao;
  if(especifica&&!opcao.vacunas&&!op.preparada&&(op.volta||!opcao.prioridad&&!usadas.has(especifica.id))){
   const candidata=escolherPergunta({...punto.params,banco:[especifica],usadas:new Set()});
   if(candidata.q)opcao={...candidata,total:opcao.total};
  }
  if(!opcao.vacunas&&!enfoque&&!no.parent&&!selecionado()&&!op.direto&&!geral.checked&&!vez){
   const destino=ramoDaPergunta(p,opcao,visivel);
   if(destino!==no){
    const naRama=elegirPunto(p,destino,tema,vez,op,datos);
    if(naRama.opcion.q&&(!opcao.prioridad||naRama.opcion.prioridad)){no=destino;opcao=naRama.opcion;punto=naRama}
   }
  }
  vez=punto.vez;
  // “Otra” avanza. Volver al mismo nodo recupera la consigna que se vio.
  const guardada=!op.volta&&!op.nova&&!op.solicitado&&!op.historico?memoria.retomar(p,no,tema):null;
  const previo=guardada&&(guardada.respondido||guardada.pistas||guardada.pendenteIA&&guardada.pendenteIA!=='inicio'||op.retomar)?guardada:null;
  if(previo){
   const original=previo.qid&&banco.find(q=>q.id===previo.qid);
   if(opcao.vacunas){
    const originalNo=previo.noDaPergunta&&p.nodes.find(n=>n.id===previo.noDaPergunta);
    const ruta=caminhoTutor(p,originalNo||no);
    if(previo.pedidoVacunal)ruta.push({title:previo.pedidoVacunal,pedido:true});
    opcao={...practicaVacunas(ruta,banco,previo.vez),q:original||undefined};
   }else{
    const guardado=lecturaTutor(p,no,previo.pedidoFoco);
    opcao={...escolherPergunta({...punto.params,aceitar:undefined,p:guardado.p,no:guardado.no,banco:original?[original]:[],usadas:new Set()}),total:opcao.total};
   }
  }
  const {q}=opcao;
  if(q)usadas.add(q.id);
  const t=turno={...opcao,base:q?.parcial&&op.base?.qid!==q.id?undefined:op.base,historico:punto.historico,ultimaTentativa:op.ultimaTentativa,vistos:op.vistos||[],
   no,falhou,anterior:contexto?.tema===tema?contexto:undefined,pagina:p.id,titulo:no.title,tema,vez,
   temasPDF:op.temasPDF,pedidoFoco:enfoque,pedidoVacunal:op.pedidoVacunal,pergunta:opcao.pergunta||q?.pregunta||perguntaLivre(no,vez),falas:[],pistas:0,pendenteIA:'inicio',
   panorama:geral.checked?panoramaTutor(p,roteiro,ordem.value):undefined};
  if(central){
   // El enunciado del banco ya es la pregunta. La IA sigue disponible
   // para corregir, responder o reformular por pedido del alumno.
   t.pendenteIA=null;t.acao='inicio';t.origemPasso='Atlas';
  }
  if(op.preparada){
   t.objetivo=op.preparada.objetivo;
   t.pergunta=t.centro?op.preparada.texto:opcao.q?.pregunta||op.preparada.texto;
   t.pendenteIA=null;t.acao='inicio';
   t.origemPasso=op.preparada.ia?'ChatGPT':'Atlas';
  }
  if(op.valor){
   t.falas=[{de:'Vos',texto:op.valor}];
   t.acao=t.pendenteIA=enfoque.accion;
   if(t.acao==='explicar'){t.respondido=true;t.pergunta=op.valor}
  }
  if(previo)Object.assign(t,previo);
  if(esObjetivo(no.title)||!t.respondido&&!t.pistas&&!auto.checked&&!op.solicitado&&!op.pedidoFoco&&!op.pedidoVacunal&&!op.navegar){
   t.manual=true;t.pendenteIA=null;
  }
  if(op.volta){
   Object.assign(t,op.volta.conversa,{pendenteIA:null});
   t.q=especifica||undefined;
   memoria.guardar(p,t);
  }
  recolhido=!!op.volta?.recolhido;forcado=!!(op.direto||op.priorizar);
  caixa.classList.toggle('tu-centro',!!t.centro||!!t.q?.parcial);
  referencias(t);mostrarRoteiro(p,t);
  if(op.guiada){
   t.ancora=caminhoTutor(p,no).reverse().find(n=>visivel(n.id))?.id||no.id;
  }
  if((op.navegar||op.priorizar)&&t.ancora)revelar?.(t.ancora);
  caixa.hidden=false;caixa.style.visibility='hidden';caixa.scrollTop=0;
  if(t.manual)escreverBalao(t,'');
  else if(op.volta||previo){
   escreverBalao(t,t.exibido,t.rotulo);
   prepararPaso(t);
   if(!t.omitida&&(t.sugerir||t.rotulo==='ChatGPT'&&['explicar','resposta'].includes(t.acao)))sugerir(t,true);
  }
  else{
   const visivel=central?.pergunta||op.preparada?.texto||(t.respondido?t.pergunta:enunciado(punto,t));
   if(!q&&!t.vacunas)t.pergunta=visivel;
   escreverBalao(t,visivel);
   if(t.respondido)memoria.guardar(p,t);
  }
  if(!previo&&!op.volta)prepararPaso(t);
  mostrarMotor();carregarFonte(t,!!op.volta||!!previo||!!op.preparada||!!central);
  if(central)recorrido.registrar(p,t);
  if(op.preparada){
   recorrido.registrar(p,t);
   memoria.guardar(p,t);
   el('responder').onclick();
  }
 }
 function fala(t,de,texto){
  if(!valido(t))return;
  t.falas.push({de,texto});t.falas=t.falas.slice(-6);
  escreverBalao(t,texto,de);
  recordar(page(),t);
 }
 async function perguntar(acao,gesto=false,revisarPDF=false){
  const t=turno;if(!valido(t)||apontando||esperaNo||edicao||pedido||!gesto&&(previa.explicita()||trazo.visible()))return;
  clearTimeout(registroLocal);
  if(t.meta&&(!enMeta()||!meta.orden.length))return;
  if(t.buscando){t.pendenteIA=acao;t.gestoPendente=gesto;return}
  // Consultar de nuevo el índice local cuando cambia la intervención.
  // El control de vigencia de carregarFonte descarta búsquedas desplazadas.
  if(['resposta','explicar','pista'].includes(acao)&&!revisarPDF&&textoParaFuente(t)!==t.textoBuscado&&
     (t.fonte||conectado())){
   t.pendenteIA=acao;t.gestoPendente=gesto;carregarFonte(t,true);return;
  }
  if(acao==='resposta')t.ultimaTentativa=t.falas.findLast(f=>f.de==='Vos')?.texto.slice(0,350);
  if(t.parciales){
   t.sinCorreccion=false;
   const modo=t.idea&&!t.contestada?'idea':acao==='resposta'&&!t.contestada?'evaluar':'ayuda';
   const intento=normalizar(t.falas.findLast(f=>f.de==='Vos')?.texto||'');
   t.contextoRepaso=variar.preparar(t,modo);
   t.contextoRepaso.nodos=page().nodes.map(n=>n.title).filter(x=>x.length<=120&&intento.includes(normalizar(x))).slice(0,12);
  }
  t.acao=t.pendenteIA=acao;t.sugestoes=[];t.rutas=[];t.repaso='';t.omitida=false;
  const pagina=page();
  if(t.meta){
   // Reconstruir el panorama a cada intervención, incluso durante una
   // repregunta, sin enviar notas ajenas ni omitir los nodos plegados.
   t.meta=contextoMeta(meta,!!t.fonte?.snippet);
   const libro=paginas?.()||[];
   t.meta.ramas=ramasDeMeta([pagina,...libro.filter(p=>p.id!==pagina.id)],pasoActual(meta),meta.eje);
   t.panorama=geral.checked?panoramaTutor(pagina,prioridadesTutor({p:pagina,banco:bancoActual,modo:ordem.value,marca:marcaActual}),ordem.value):undefined;
  }
  t.micro=t.parciales||t.meta?undefined:memoria.contexto(pagina,t.no,t.tema);
  t.pasoAnterior=!t.parciales&&!t.pedidoFoco&&!t.pedidoVacunal&&!t.vacunas?recorrido.contexto(pagina,t.no):undefined;
  t.otrasPreguntas=!t.parciales&&!t.pedidoFoco&&!t.pedidoVacunal&&!t.vacunas?recorrido.recentes(pagina).slice(-6):undefined;
  t.siguienteNodo=t.siguienteParcial=undefined;
  if(!t.meta&&!t.parciales&&auto.checked&&proativo.checked&&['resposta','explicar'].includes(acao)&&
     !t.vacunas&&!t.pedidoVacunal){
   const destino=guia.checked&&!t.pedidoFoco?ruta(t).proximo:null;
   const avance=candidato(t,destino);
   const referencia=avance?.punto.opcion;
   if(avance?.texto&&referencia?.q?.parcial&&referencia.q.id!==t.q?.id){
    t.siguienteParcial=referencia.inciso||referencia.q.pregunta;
   }
   if(destino&&avance?.texto&&avance.tema!=='vacunas'){
    t.siguienteNodo={nodo:destino.title.slice(0,100),referencia:avance.texto.slice(0,130)};
    t.destinoPropuesto=destino.id;
   }
  }
  if(acao!=='inicio'){visita=null;t.puentePropuesto='';t.proximaPregunta=undefined}

  // El inciso pertinente es el punto de partida. El enunciado completo
  // sigue en el banco. Una variante nueva nunca hereda su clave de solución.
  if(!t.base&&!t.vacunas&&!t.esgotado&&!t.manual){
   const original=t.practica?t.perguntaVisivel:t.inciso||t.q?.pregunta||t.perguntaVisivel;
   const eje=t.foco?.eje||(!t.foco?.detalle&&t.q&&(categoriaTitulo(t.eixo?.[0]||'')||categoriaConcepto(original)))||'';
   t.base={texto:original.slice(0,550),eje,qid:t.q?.id,origen:t.q?origemTutor(t.q):undefined};
  }
  if(acao==='inicio'&&t.esgotado&&(!plano||t.vacunas)){
   t.pendenteIA=null;recordar(page(),t);mostrarMotor();return;
  }
  if(acao!=='inicio'){
   if(t.rotulo==='Conexión')escreverBalao(t,t.perguntaVisivel||t.pergunta);
   recordar(page(),t);
   mostrarSugestoes();
  }
  const propicia=acao==='explicar'||acao==='resposta';
  if(acao!=='inicio'||!previa.esquema())sugerir(t,false);
  if(!plano&&t.parciales&&acao!=='inicio'){
   if(sessao){mostrarMotor();return}
   t.pendenteIA=null;
   const intento=acao==='resposta'&&!t.contestada;
   t.sinCorreccion=intento;
   if(t.idea)registrarRespuesta(t,{estado:'duda'});
   const pista=t.idea?'Tomé tu idea para elegir la siguiente pregunta. Conectá ChatGPT para corregirla.':
    acao==='pista'?'Buscá las palabras clave de la consigna y separá lo que pide cada verbo.':
    acao==='explicar'?'Consultá el PDF o conectá ChatGPT para ver una explicación. La pregunta sigue pendiente.':
    'Sin corrección de IA. Compará tu respuesta con el PDF.';
   escreverBalao(t,pista,'Banco');mostrarMotor();
   return;
  }
  if(!plano){
   // Un destello mientras se conecta el plan o el alumno mueve el ratón
   // todavía no es una pregunta practicada.
   if(!t.meta&&acao==='inicio'&&!t.reformular)registroLocal=setTimeout(registrarLocal,1000);
   if(acao==='inicio'&&(t.vez||t.pedidoFoco||t.pedidoVacunal))recordar(page(),t);
   if(acao!=='inicio'){
    escreverBalao(t,'Conectá ChatGPT para que pueda responderte.','Conexión');
    if(gesto&&!sessao&&(conPlan||podePC||podeApp))conectar();
   }
   if(gesto&&acao==='inicio'&&!sessao&&(conPlan||podePC||podeApp))conectar();
   if(!sessao)mostrarMotor();
   return;
  }
  t.marcasPDF=null;t.fonteEnviada=t.fonte;
  const soloPlan=!!t.meta&&!t.fonte?.snippet&&['inicio','resposta'].includes(acao);
  if(!t.fonte?.snippet&&!soloPlan){
   if(acao==='inicio'){
    // Las consignas del parcial se pueden practicar sin material.
    t.pendenteIA=null;recorrido.registrar(page(),t);mostrarMotor();return;
   }
   const aviso=!conectado()?'Conectá el PDF del tema para que pueda comprobarlo.':
    t.estadoPDF==='Sin PDF vinculado al tema'?'Vinculá el PDF a este tema para que pueda comprobarlo.':
    t.estadoPDF==='No se pudo leer el índice de PDF'?'No pude leer el PDF. Revisá la conexión del apunte.':
    'No encontré un pasaje para verificarlo. Revisá el PDF o precisá el tema.';
   avisarPDF(t,conectado()&&t.avisoFuente||aviso);return;
  }
  mostrarFuente(t);
  if(viaDireta&&!hayDirecto()){
   desconectar();problema='Conexión vencida';mostrarMotor();return;
  }
  // Evaluar el plan contra el historial anterior a esta consulta, nunca
  // contra el propio borrador local que está en pantalla.
  const yaVista=recorrido.filtro(page(),t.no,!t.vacunas&&!t.pedidoFoco);
  const job=pedido=new AbortController(),consultar=plano;
  const atual=()=>valido(t)&&!job.signal.aborted&&pedido===job;
  problema='';mostrarMotor();
  try{
   const alumno=t.falas.findLast(f=>f.de==='Vos')?.texto||'';
   const comprobar=!!alumno&&['resposta','explicar'].includes(acao);
   let ev,retorno,refs,revisarCita=false;
    const alternativasPDF=t.fonte?.alternativasPDF||[];
    let alternativaPDF=0;
   for(let intento=0;intento<2;intento++){
    const datos=consultaTutor(page(),t.no,{...t,revisarPDF,revisarCita,reintentoPorEco:!!intento&&!revisarCita},acao,bancoActual);
    let iniciou=false;
    const resposta=await comPrazo(job.signal,(signal,renovar)=>consultar({...datos,acao,tutor:true,signal,parcial:parcial=>{
     if(!atual()||!parcial.trim())return;
     renovar();
     // No mostrar ni una línea sin verificar, tampoco mientras llega.
     if(!iniciou){iniciou=true;mostrarMotor(soloPlan?'Organizando el repaso…':'Comprobando el PDF…')}
    }}),80000);
    if(!atual()||t.fonte!==t.fonteEnviada)return;
    if(soloPlan){
     const elegida=elegirSinFuente(resposta,t.meta.opciones);
     if(acao==='resposta'){
      meta.recientes=[...meta.recientes,{tema:t.meta.actual,pregunta:t.perguntaVisivel,respuesta:alumno.slice(0,260),estado:'sin verificar'}].slice(-4);
      const b=el('devolucion');
      b.hidden=false;b.textContent='Sin corrección. Falta un pasaje del PDF para verificar tu respuesta.';
      b.title='Ver fuentes';b.onclick=()=>abrirPDF();
     }
     t.sinFuente=true;t.origemPasso=elegida?'ChatGPT':'Atlas';t.acao='inicio';t.pendenteIA=null;t.respondido=false;
     t.pergunta=elegida||t.meta.opciones[0]||t.pergunta;
     escreverBalao(t,t.pergunta);
     return;
    }
    const respaldo=leerRespaldo(resposta,JSON.parse(datos.contexto));
    if(respaldo?.insuficiente){
     const siguiente=alternativasPDF[alternativaPDF++];
      if(siguiente){
       t.fonte=t.fonteEnviada=siguiente;
       revisarCita=false;intento=-1;
       mostrarFuente(t);mostrarMotor('Buscando otros pasajes del PDF…');continue;
      }
      avisarPDF(t,'Los pasajes recuperados de los PDF vinculados no alcanzan para confirmar este punto. La pregunta queda pendiente.');return;
    }
    if(!respaldo){
     if(!intento){revisarCita=true;mostrarMotor('Verificando la cita…');continue}
     avisarPDF(t,'No pude verificar la cita en el PDF. Podés revisar la página o volver a preguntar.');return;
    }
    refs=respaldo.refs;
    ev=leerEvaluacion(respaldo.texto);
    retorno=separarRetorno(ev.texto,acao,true);
    if(!retorno.fala)throw Error('ChatGPT no envió una respuesta.');
    if(t.meta&&acao==='inicio'&&!preguntaDeMeta(retorno.fala,meta)){
     if(!intento)continue;
     t.pendenteIA=null;t.origemPasso='Atlas';escreverBalao(t,t.perguntaVisivel||t.pergunta);return;
    }
    if(!comprobar||!esEco(retorno.fala,alumno))break;
    if(intento){
     avisarPDF(t,'No encontré en el PDF una explicación que amplíe tu idea. Podés pedir una pista o volver a responder.');return;
    }
    mostrarMotor('Buscando una conexión con el tema…');
   }
   const {fala:curto,titulos,rutas=[]}=retorno;
   const repeticion=acao==='inicio'&&!t.reformular&&(preguntaEco(curto,t.ultimaTentativa||t.foco?.frase||alumno)||repetida(curto,t.historico,!t.vacunas)||yaVista(curto));
   const desvio=acao==='inicio'&&t.q?.parcial&&!t.vacunas&&
    !comparteConcepto(curto,t.inciso||t.q.pregunta,t.tema);
   if(!t.meta&&acao==='inicio'&&(desvio||(t.vacunas?!t.vacunas.variantes.includes(curto):!preguntaPertinente(t,curto))||
      (t.reformular?!reformulacionValida(t,curto):repeticion))){
    if(t.reformular)notify('No encontré otra formulación que conserve la pregunta.');
    else t.repetiu=repeticion;
    t.pendenteIA=null;
    escreverBalao(t,t.perguntaVisivel||t.pergunta);
    recordar(page(),t);recorrido.registrar(page(),t);
    prepararPaso(t);
    if(propicia)sugerir(t,true);
    return;
   }
   if(acao==='inicio'){
    if(t.reformular){
     t.reformuladas=[...(t.reformuladas||[]),t.perguntaVisivel].slice(-5);
     t.pistas=0;t.respondido=false;
    }
    if(t.esgotado){t.pergunta=curto;t.esgotado=false}
    t.perguntaVisivel=curto;
   }
   t.marcasPDF=marcasPDF(refs,t.fonte);
   mostrarFuente(t);
   const rama=lecturaTutor(page(),t.no,t.pedidoFoco);
   if(!rama.virtual||rama.mismaPagina){
    const nuevos=titulosNovos(page(),t.no.id,titulos);
    t.rutas=rutas;
    t.sugestoes=nuevos.filter(v=>!/[¿?]/.test(v));
    const propuesta=nuevos.find(v=>/^¿[^¿?]{3,78}\?$/.test(v)&&!preguntaEco(v,alumno))||'';
    if(t.siguienteNodo)t.puentePropuesto=propuesta;
    else if(!t.parciales)t.repaso=propuesta;
   }
   t.pendenteIA=null;
   const evaluar=t.parciales&&!revisarPDF&&!t.contestada&&(acao==='resposta'||t.idea);
   const dudosa=evaluar&&ev.estado==='duda'&&!t.idea;
   if(evaluar&&!dudosa)registrarRespuesta(t,ev);
   // Una sola alta por devolución terminada. Una idea libre puede tener
   // un error propio sin ser una respuesta a la consigna de examen.
   t.errorId=null;
   const ideaErrada=evaluar&&t.idea&&t.contestada&&ev.errorIdea;
   const intentoValido=acao==='resposta'&&!revisarPDF&&!t.idea&&(!t.parciales||evaluar&&t.contestada);
   const sinConsigna=!t.parciales&&t.perguntaVisivel===alumno;
   if(alumno&&(ideaErrada||intentoValido&&(ev.estado==='incorrecta'||!sinConsigna&&ev.estado==='incompleta'))){
    const ficha=guardarError?.({pagina:t.pagina,topic:t.no.id,
     pregunta:ideaErrada||sinConsigna?'Idea libre · '+assuntoVisivel(t):
      t.lacuna?'Completá el fragmento de '+assuntoVisivel(t)+(t.fonte?.pagina?' · pág. '+t.fonte.pagina:''):
      t.perguntaVisivel||t.pergunta,
     intento:alumno,correccion:curto,estado:ideaErrada?'incorrecta':ev.estado,falta:ideaErrada||ev.falta});
    t.errorId=ficha?.id;
   }
   if(t.meta){
    t.sinFuente=false;t.origemPasso='ChatGPT';
    if(acao==='inicio'){
     t.pergunta=curto;escreverBalao(t,curto);return;
    }
    fala(t,'ChatGPT',curto);
    if(acao==='resposta'&&!revisarPDF&&['correcta','incorrecta','incompleta'].includes(ev.estado)){
     avanzarMeta(t,ev,alumno,curto);
    }else if(propicia)sugerir(t,true);
    return;
   }
   const enlazar=evaluar&&proativo.checked&&(ev.estado==='correcta'||t.idea&&ev.vinculo.length===2);
   fala(t,'ChatGPT',curto+(dudosa?' Queda pendiente. Podés volver a responder o posponerla.':''));
   if(!t.parciales&&acao!=='pista'){
    recorrido.registrar(page(),t);
    if(t.noDaPergunta&&resuelto(t)&&!rama.virtual&&!t.pedidoVacunal)recorrido.concluir(page(),[t.no.id]);
   }
   prepararPaso(t);
   if(propicia&&!(enlazar&&sugerirRelacion(t,alumno,ev.vinculo.length?ev.vinculo:undefined)))sugerir(t,true);
  }catch(e){
   if(!atual())return;
   if(e.conectar||e.status===401||e.status===403||viaDireta&&!hayDirecto())desconectar();
   problema=e.limit||e.status===429?'Alcanzaste el límite del plan':e.name==='TimeoutError'?'ChatGPT tardó demasiado':'ChatGPT no respondió';
   escreverBalao(t,errorDelTutor(e),'Conexión');
  }finally{
   if(pedido===job){pedido=null;mostrarMotor()}else if(valido(t)&&!pedido)mostrarMotor();
   if(t.meta&&acao==='inicio'&&!t.pendenteIA)previaDeMeta(t);
  }
 }
 let solicitando=false;
 async function conectar(){
  if(!ativo||solicitando)return;
  if(sessao){autorizado=false;desconectar();return}
  const direto=podePC&&hayDirecto(),vinculado=podePC&&!direto&&modeloPC();
  if(!conPlan&&!direto&&!vinculado&&!podeApp){
   configurar({tutor:true});return;
  }
  if(!autorizado){
   solicitando=true;
   try{
    const sim=await autorizar({titulo:'¿Activás el tutor con tu plan de ChatGPT?',idioma:'es-AR',aceitar:'Activar tutor',
     texto:'El Tutor usa el PDF del tema para explicar y corregir. Sin un pasaje que lo respalde, deja la pregunta pendiente. Al editar, seleccionar o mantener el puntero 1 s sobre un nodo, se envían a OpenAI la rama, la pregunta, la conversación reciente, tus preferencias de estudio y hasta tres fragmentos pertinentes de los PDF vinculados. En modo proactivo, una pausa al escribir puede enviar también tu borrador y los títulos mencionados para sugerir relaciones. La charla dura hasta 30 min sin actividad en esta pestaña. Memoria guarda con el mapa las respuestas incorrectas o incompletas, su pregunta y la corrección hasta que las quites. El dispositivo recuerda las preguntas, los nodos y los puntos a reforzar hasta que reinicies cada recorrido. Al indicar un objetivo, el tutor revisa tus mapas y comparte con ChatGPT los títulos relacionados con el tema en curso, el objetivo, el avance, las dificultades y los turnos recientes. Si falta el PDF, la IA solo elige la próxima consigna de práctica. La guía incluye el título del próximo nodo. Las consultas usan tu plan hasta que desactives el tutor.',
     extra:area=>{
      const detalles=document.createElement('details');
      detalles.innerHTML='<summary>Mapa completo y edición</summary><p>El análisis del mapa incluye un resumen de los títulos. Si pedís una edición con IA, se envía la estructura de esta página. Solo se aplica lo que confirmes.</p>';
      area.append(detalles);
     }});
    if(!sim||!ativo||sessao)return;
    autorizado=true;
   }finally{solicitando=false}
  }
  viaDireta=direto;
  const atual=sessao=new AbortController();
  const pronto=(fn,nome)=>{
   if(!ativo||atual.signal.aborted)return;
   plano=fn;modelo=nome||fn.modelo||'';problema='';mostrarMotor();
   if(valido(turno)&&!turno.buscando&&!pedido&&!recolhido&&!document.hidden&&turno.pendenteIA)perguntar(turno.pendenteIA);
  };
  problema='';mostrarMotor();
  try{
   if(conPlan)pronto(await prepararConsultaPlano(atual.signal,{tutor:true}));
   else if(podeApp)pronto(consultarChatApp,'ChatGPT');
   else if(direto)pronto(({pergunta,contexto,acao,signal,parcial})=>consultarDirecto({pregunta:pergunta,contexto,anterior:'',acao,tutor:true,signal,parcial}));
   else if(vinculado)await tutorVinculadoPC({signal:atual.signal,pronto});
  }catch(e){
   if(atual.signal.aborted)return;
   desconectar();problema=errorDelTutor(e);mostrarMotor();
   if(valido(turno)&&turno.pendenteIA&&turno.pendenteIA!=='inicio')escreverBalao(turno,'Volvé a conectar ChatGPT para retomar tu pregunta.','Conexión');
   if(conPlan&&e.conectar)configurar();
  }
 }
 function assunto(){
  if(!valido(turno))return;
  const t=turno,auto=temaTutor(page(),t.no);
  const lista=new Map();
  for(const [,ids] of secciones)for(const id of ids)lista.set(id,nombreTema(id));
  const opcoes=[['','Automático'+(auto?' · '+nombreTema(auto):'')],['-','Práctica libre'],...[...lista].sort((a,b)=>a[1].localeCompare(b[1]))];
  confirmar('Tema del tutor','<p>Esta elección se aplica solo a la página abierta durante esta sesión.</p><label for="tu-assunto">Banco de preguntas</label><select id="tu-assunto"></select>',()=>{
   if(!valido(t))return;
   if(ronda){ronda.pausar();ronda=null}
   pausaRepaso=variar=null;
   temaManual=$('#tu-assunto').value;usadas.clear();aplazados.clear();agendar(t.no.id,0,0,null,{nova:true});
  },'Usar este tema');
  const menu=$('#tu-assunto');
  for(const [id,nome] of opcoes)menu.add(new Option(nome,id));
  menu.value=temaManual;
 }
 function visualizarNodos(t,acoes,titulo){
  if(!valido(t)||!permitido())return false;
  t.sugerir=false;
  if(!previa.mostrar(t,{acoes,titulo,motivo:'Elegí los nodos que querés agregar.'}))return false;
  forcado=true;recolhido=false;liberarEspaco(true);presenca.limpar();mostrarSugestoes();posicionar();return true;
 }
 function mostrarNodosRespuesta(){
  const t=turno;
  if(!valido(t)||pedido||edicao||fixando||apontando)return;
  mostrarPainel();
  const origen=t.meta&&!resuelto(t)&&t.devolucion?.turno||t;
  if(!citasDelTurno(origen).length){notify('Primero pedime una respuesta con el PDF de este tema.');return}
  const propuesta=nodosDeRespuesta(page(),origen,paginas?.());
  if(propuesta.error){notify(propuesta.error);return}
  if(!visualizarNodos(t,propuesta.acoes,propuesta.titulo))notify('Volvé a seleccionar la rama para ver los nodos de la respuesta.');
 }
 el('nodos').onclick=mostrarNodosRespuesta;
 // Un pedido sobre la respuesta conserva su turno. Los títulos son
 // datos de estudio y sólo pueden originar borradores de creación.
 function interpretar(p,t,pedido){
  const alta=pedidoNodos(pedido);
  if(alta?.sinTitulos||pideNodosRespuesta(pedido)){
   if(t.respondido||!alta?.sinTitulos){
    if(!citasDelTurno(t).length)return {error:'Primero pedime una respuesta con el PDF de este tema.'};
    const propuesta=nodosDeRespuesta(p,t,paginas?.());
    if(propuesta.error)return propuesta;
    if(!alta?.cantidad||propuesta.acoes.filter(a=>a.op==='criar').length===alta.cantidad)return propuesta.acoes;
   }
   if(!plano){
    if(!t.no.parent&&!alta.anterior&&!alta.cantidad&&!t.respondido&&perfilTema(p).grupo){
     const base=proponerBase(p,{paginas:paginas?.()});
     if(base.estructura)return accionesDeEstructura(base.estructura);
    }
    return {error:'Escribí los nombres, por ejemplo «Hacé los nodos A y B», o conectá ChatGPT para que los proponga.'};
   }
  }
  return comandoTutor(p,t.no.id,pedido);
 }
 function abrirEdicao(inicial=''){
  const t=turno;
  if(!valido(t)||!permitido()||edicao||fixando||apontando)return;
  const alta=pedidoNodos(inicial);
  if(alta?.sinTitulos&&!alta.cantidad&&previa.activa()&&!previa.esquema()){
   liberarEspaco(true);previa.destacar();posicionar();return;
  }
  const acciones=inicial&&interpretar(page(),t,inicial);
  if(acciones?.error&&(alta||pideNodosRespuesta(inicial))){notify(acciones.error);return}
  sugerir(t,false);
  presenca.limpar();pararPedido();mostrarMotor();mostrarPainel();
  const visualizar=(acoes,titulo)=>visualizarNodos(t,acoes,titulo);
  // Un pedido literal de nodos ya tiene los títulos y el destino.
  // No abrir el editor únicamente para cerrarlo en el mismo turno.
  if(Array.isArray(acciones)&&admiteSeleccion(acciones)&&visualizar(acciones,'Agregar al mapa'))return;
  const sessaoEdicao=editarComTutor({
   turno:t,page,paginas,inicial,conectar,interpretar,
   contenedor:/\b(?:sub)?ciclos?\b/iu.test(inicial)?caixa:null,
   async buscarPDF(pedido,signal){
    if(fontesProntas)await fontesProntas;
    signal.throwIfAborted();
    if(!valido(t))return;
    const seleccion=pasajesDelPedido(t,t.no,pedido);
    if(seleccion){
     if(seleccion.faltan.length)throw Error(avisoFaltante(seleccion.faltan));
     return seleccion.fonte;
    }
    const p=page(),fontes=docs(t.tema?tituloPDF(t.tema):p.nodes[0].title);
    return fonteTutor(fontes,p,t.no,t.tema,t.q,signal,t.vacunas,0,t.base?.eje,pedido);
   },
   visualizar,
   disponivel:()=>({consultar:plano,aguardando:!!sessao&&!plano,local:conPlan||podePC||podeApp,integrado:conPlan||podeApp||podePC&&(hayDirecto()||modeloPC())}),
   falha(e){
    if(e.conectar||[401,403].includes(e.status)||viaDireta&&!hayDirecto()){
     desconectar();problema='Conexión vencida';mostrarMotor();
    }
   },
   aplicar(proposta){
    if(!valido(t)||!permitido())throw Error('La rama cambió. Volvé a abrir el tutor ahí.');
    fixando=true;
    try{editar(proposta)}finally{fixando=false}
    notify('Mapa actualizado. Ctrl+Z deshace todos los cambios.');
    // El alumno elige cuándo seguir, también después de una edición manual.
    if(!valido(t))limpar();
    else{mostrarSugestoes();posicionar()}
   },
   fechar(){edicao=null;if(valido(t)&&!fixando)el('mais').focus({preventScroll:true})}
  });
  if(!sessaoEdicao.encerrado()){edicao=sessaoEdicao;posicionar()}
 }
 el('editar').onclick=()=>abrirEdicao();
 function guardar(){
  const t=turno;
  if(!valido(t)||fixando)return;
  const pai=page().nodes.find(n=>n.id===t.no.id);
  const titulo=[t.rutas?.[0]?.split('›').at(-1)?.trim(),t.sugestoes?.[0],t.exibido,t.foco?.detalle]
   .find(s=>s&&s.length<=75&&!/[¿?]/.test(s)&&!esCharla(s)&&s!==pai.title)||
   'Revisar · '+(t.eixo?.[0]||pai.title);
  const linhas=[t.pergunta,...t.falas.map(f=>f.de+' — '+f.texto)];
  if(t.exibido!==t.pergunta&&!t.falas.some(f=>f.texto===t.exibido))linhas.push(t.exibido);
  if(t.q)linhas.push(origemTutor(t.q));
  for(const referencia of new Set(citasDelTurno(t).map(({pagina:p})=>p.titulo+' · p. '+p.pagina)))linhas.push(referencia);
  const corpo=`<div role="status">
   <p id="tu-pai" class="origin"></p><p id="tu-novos" hidden></p><p id="tu-aviso" hidden></p>
  </div>
  <label for="tu-titulo">Título del nodo</label><input type="text" id="tu-titulo" maxlength="120" required autocomplete="off" aria-describedby="tu-pai tu-novos tu-aviso">
  <label for="tu-nota">Nota que se guardará en el mapa</label><textarea id="tu-nota" rows="6" maxlength="16000"></textarea>`;
  let aplicar;
  confirmar('Fijar en el mapa',corpo,()=>{
   if(!valido(t)||!page().nodes.includes(pai)){notify('La rama cambió. Volvé a intentarlo.');return}
   fixando=true;
   try{if(!aplicar())return false}finally{fixando=false}
   el('fixar').disabled=true;notify('Nodo guardado. Usá Ctrl+Z para deshacer.');
   mostrarSugestoes();posicionar();
  },'Agregar nodo');
  $('#tu-titulo').value=titulo.slice(0,120);
  $('#tu-titulo').select();
  $('#tu-nota').value=linhas.join('\n\n').slice(0,16000);
  aplicar=previaFixacao($('#box'),(nome,nota)=>planejar(pai,nome,nota,t.eixo?.[0]||'',contextoRama(t)),plano=>fixar(pai,plano));
 }
 el('novo').onclick=()=>{
  if(!valido(turno)||!permitido())return;
  if(apontando)apontar(false);
  const pai=turno.no;
  pararPedido();mostrarMotor();mostrarPainel();esperaNo=pai.id;forcado=false;
  escrever(pai);
 };
 el('apontar').onclick=()=>{if(valido(turno))apontar(!apontando)};
 el('pista').onclick=()=>{
  if(!valido(turno))return;
  forcado=true;mostrarPainel();
  if(turno.pistas>=2){turno.pistas=0;responderTexto('¿Me lo explicás?',true)}
  else{turno.pistas++;perguntar('pista',true)}
  el('pista').textContent=turno.pistas>=2?'Explicar':turno.pistas?'Pista 2':'Pista';
 };
 el('anterior').onclick=()=>navegar(-1);
 el('seguinte').onclick=()=>navegar(1);
 el('idea-libre').onclick=()=>{
  if(!valido(turno)||pedido||!turno.parciales||campo.value)return;
  turno.ideaLibre=true;el('responder').onclick();
 };
 el('responder').onclick=()=>{
  if(!valido(turno))return;
  turno.entradaObjetivo=false;
  campo.placeholder=turno.ideaLibre?'Contá una idea o un caso…':'Respuesta o pedido…';
  liberarEspaco();mostrarPainel('tentativa');presenca.limpar();
  const t=turno;
  campo.focus({preventScroll:true});posicionar();
  // El cambio de nodo espera un cuadro para medir el globo. Durante ese
  // cuadro visibility:hidden impide que el navegador acepte el foco.
  t.enfocar=document.activeElement!==campo;
 };
 // El dictado es un borrador del mismo turno. Solo Enviar puede llevarlo
 // a la búsqueda del PDF y la corrección, igual que el texto escrito.
 let mic,escuchando=false,hablarPendiente=false;
 function cancelarDictado(){
  mic?.cancelar();
  if(mic)el('dictado').textContent='';
 }
 if(Speech){
  const idioma=el('idioma'),boton=el('mic'),estado=el('dictado');
  try{idioma.value=window.localStorage.getItem('atlas-mapa-voz')==='pt-BR'?'pt-BR':'es-AR'}catch{}
  idioma.onchange=()=>{
   cancelarDictado();
   try{window.localStorage.setItem('atlas-mapa-voz',idioma.value)}catch{}
  };
  mic=voz({Speech,idioma:()=>idioma.value,
   estado(activo,parcial){
    escuchando=activo;
    boton.setAttribute('aria-pressed',String(activo));
    boton.title=activo?'Cancelar dictado':'Dictar al Tutor';
    boton.setAttribute('aria-label',boton.title);
    estado.textContent=activo?parcial||'Escuchando…':'';
    el('tentativa').querySelector('button[type=submit]').disabled=activo||!!pedido;
   },
   recibido(texto){
    if(!valido(turno)||el('tentativa').hidden||document.hidden)return;
    const valor=(campo.value.trimEnd()+' '+texto).trim();
    if(valor.length>650){estado.textContent='Supera los 650 caracteres. Dictá algo más corto.';return}
    campo.value=valor;preverCicloLiteral();
    if(turno.parciales)mostrarSugestoes();
    estado.textContent='Revisá antes de enviar.';
    campo.focus({preventScroll:true});
   },
   fallo(mensaje){estado.textContent=mensaje;campo.focus({preventScroll:true})}
  });
  boton.onclick=()=>{
   if(valido(turno)&&!el('tentativa').hidden&&!document.hidden)mic.iniciar();
  };
 }
 function abrirCampoTutor(){
  hablarPendiente=false;
  if(apontando)apontar(false);
  trazo.cancelar();recolhido=false;forcado=true;
  revelar?.(turno.ancora||turno.no.id);
  el('responder').onclick();
 }
 function hablar(){
  if(!ativo||edicao||fixando||document.hidden)return;
  if(focoPendente&&!pedido)agendar(focoPendente,0,0,null,{direto:true});
  if(!valido(turno)){hablarPendiente=true;return}
  abrirCampoTutor();
  mic?.iniciar();
 }
 // Una orden escrita con sus etapas se autoriza directamente desde el
 // campo. La selección firmada incluye las palabras reutilizadas del mapa.
 let literal;
 function limpiarCicloLiteral(cancelar=true){
  if(!literal)return;
  if(cancelar)literal.seleccion.cancelar();
  literal=null;
  const boton=el('tentativa').querySelector('button[type=submit]');
  boton.textContent='↑';boton.setAttribute('aria-label','Enviar al tutor');
  el('ciclo-rapido').hidden=true;
 }
 function preverCicloLiteral(){
  limpiarCicloLiteral();
  if(!valido(turno)||edicao||pedido||!permitido()||!editor.hidden||
     !/\bciclo\b/iu.test(campo.value)||!/(?:→|->|⇒|⟶|,)/u.test(campo.value))return;
  const acciones=comandoTutor(page(),turno.no.id,campo.value);
  if(!Array.isArray(acciones)||!acciones.some(a=>a.op==='sequencia'&&a.nombre))return;
  const seleccion=seleccionNodos(page,acciones);
  if(!seleccion)return;
  const nombres=new Map(page().nodes.map(n=>[n.id,n.title]));
  for(const a of acciones)if(a.ref)nombres.set(a.ref,a.titulo);
  const ruta=acciones.find(a=>a.op==='sequencia'&&a.nombre);
  literal={seleccion,t:turno,texto:campo.value};
  const salida=el('ciclo-rapido'),boton=el('tentativa').querySelector('button[type=submit]');
  salida.textContent=ruta.nombre+' · '+ruta.ids.map(k=>nombres.get(k)).join(' → ')+(ruta.cerrado?' ↺':'');
  salida.hidden=false;boton.textContent='Crear ciclo';boton.setAttribute('aria-label','Crear ciclo');
  posicionar();
 }
 campo.addEventListener('input',e=>{cancelarDictado();if(!e?.isComposing)preverCicloLiteral();if(turno?.parciales)mostrarSugestoes()});
 el('tentativa').onsubmit=e=>{
  e.preventDefault();
  if(escuchando)return;
  if(!literal)return responderTexto(campo.value);
  if(literal.texto!==campo.value||literal.t!==turno||!valido(turno)||!permitido()||!editor.hidden||edicao||pedido||fixando){
   limpiarCicloLiteral();return;
  }
  const plan=literal.seleccion.confirmar();
  if(!plan){limpiarCicloLiteral();notify('El mapa cambió. Revisá el pedido antes de continuar.');return}
  const permiso=literal.seleccion;
  limpiarCicloLiteral(false);
  campo.value='';forcado=true;recolhido=false;mostrarPainel();
  try{incorporar(turno,plan)}finally{permiso.cancelar()}
 };
 el('explicar').onclick=()=>{
  if(turno?.manual)outra();
  else responderTexto('No me acuerdo.',true);
 };
 async function reformular(){
  const t=turno;
  if(!valido(t)||pedido||edicao||apontando||t.buscando||t.esgotado||t.manual)return;
  mostrarPainel();
  if(!plano){notify('Conectá ChatGPT para reformular la pregunta.');return}
  if(t.vacunas&&t.vacunas.variantes.length<2){notify('No hay otra versión de esta pregunta del calendario.');return}
  t.reformular=true;
  try{await perguntar('inicio',true)}finally{t.reformular=false}
 }
 el('reformular').onclick=reformular;
 function outra(){
  if(!valido(turno)||pedido||edicao||apontando)return;
  if(turno.meta&&enMeta()){
   if(!meta.orden.length){activarMeta(meta.texto,meta.ancla,true);return}
   posponerMeta(meta);seguirMeta();return;
  }
  if(turno.parciales){
   if(!el('tentativa').hidden&&campo.value)return;
   if(turno.contestada){if(!proxima.hidden)proxima.onclick();return}
   if(turno.puente||!ronda.aplazar(turno.q.id)){
    continuarParciales(false,variar.propuesta({puente:!turno.puente}));return;
   }
   continuarParciales();return;
  }
  if(turno.centro&&esCentro(turno.no.id)&&!turno.manual&&!turno.pedidoFoco&&!turno.pedidoVacunal){
   avanzarCentro(turno.no.id);return;
  }
  if(turno.esgotado)recorrido.limpar(page(),turno.no);
  else if(!turno.manual&&!turno.respondido)recorrido.registrar(page(),turno);
  if(turno.q)usadas.add(turno.q.id);
  const seguir=!turno.esgotado&&!turno.manual;
  const contexto=seguir?{tema:turno.tema,no:turno.titulo,pergunta:turno.perguntaVisivel,
   troca:turno.falas.slice(-2).map(f=>[f.de,f.texto.slice(0,260)])}:null;
  const siguiente=seguir?siguienteTurno(turno):{};
  const ofrecida=visita?.t===turno&&visita.paso;
  if(seguir&&ofrecida&&!ofrecida.cambia&&!proxima.hidden){
   siguiente.historico.push({pergunta:ofrecida.texto,objetivo:ofrecida.objetivo});
   siguiente.historico=siguiente.historico.slice(-16);
  }
  agendar(turno.no.id,0,seguir?turno.vez+1:0,contexto,{direto:true,nova:true,solicitado:true,
   ...siguiente,repasar:!!turno.esgotado,pedidoFoco:turno.pedidoFoco,pedidoVacunal:turno.pedidoVacunal});
 }
 el('continuar').onclick=el('outra').onclick=outra;
 el('origem').onclick=()=>{
  if(!valido(turno))return;
  const id=turno.q?.id||turno.base?.qid;
  if(id)abrirBanco(turno.q?.temaFuente||turno.tema,'',id);else agendar(turno.no.id);
 };
 el('tema').onclick=assunto;
 function detalhe(titulo,conteudo,link,referencia){
  mostrarPainel('fonte');
  fonte.querySelector('strong').textContent=titulo;
  fonte.querySelector('p').textContent=conteudo;
  const a=fonte.querySelector('a');a.hidden=!link;
  const ler=fonte.querySelector('.ler-pdf');
  const lista=referencia?[turno.fonte,...(turno.fonte.complementos||[])]:[];
  const otra=fonte.querySelector('.otra-fuente'),revisar=fonte.querySelector('.revisar-pdf');
  otra.hidden=lista.length<2;
  const proxima=lista[(lista.indexOf(referencia)+1)%lista.length];
  otra.textContent=proxima?(proxima.tema&&proxima.tema!==referencia.tema?proxima.tema:'Siguiente')+' · p. '+proxima.pagina:'';
  otra.onclick=proxima?()=>verPasaje(proxima):null;
  const anterior=turno.fonteEnviada;
  revisar.hidden=!referencia||!!pedido||!turno.falas.some(f=>f.de==='Vos')||!['ChatGPT','PDF'].includes(turno.rotulo)||!['resposta','explicar'].includes(turno.acao)||
   (!!anterior&&lista.length===1+(anterior.complementos?.length||0)&&[anterior,...(anterior.complementos||[])].every((x,i)=>
    x.id===lista[i].id&&x.pagina===lista[i].pagina&&x.snippet===lista[i].snippet));
  revisar.onclick=()=>{
   if(!valido(turno)||turno.fonte!==lista[0]||pedido)return;
   // Revisar el intento original sin reiterar la evaluación anterior.
   mostrarPainel();perguntar(turno.acao,true,turno.rotulo==='ChatGPT'||!!turno.contestada);
  };
  ler.hidden=!referencia;
  ler.onclick=referencia?()=>{
   if(valido(turno)&&turno.fonte===lista[0]&&lista.includes(referencia))abrirPagina(referencia.id,referencia.pagina,'es',referencia.snippet);
  }:null;
  if(link)a.href=link;else a.removeAttribute('href');
  fonte.scrollTop=0;posicionar();
 }
 el('calendario').onclick=()=>{
  if(!valido(turno)||!turno.vacunas)return;
  const v=turno.vacunas;
  const contenido=v.calendario.map(f=>f.nombre+' · '+f.esquema).join('\n\n');
  detalhe('Argentina 2026 · Ministerio de Salud',contenido||'Consultá el calendario nacional y el apunte de la cursada.',v.enlace);
 };
 el('pdf').onclick=()=>{
  if(!valido(turno))return;
  const hit=turno.fonte;
  if(!hit){abrirPDF();return}
  if(!fonte.hidden&&!fonte.querySelector('.ler-pdf').hidden){mostrarPainel();return}
  verPasaje(citasDelTurno(turno)[0]?.pagina||hit);
 };
 function verPasaje(hit){
  if(!valido(turno)||turno.fonte!==hit&&!turno.fonte?.complementos?.includes(hit))return;
  const citas=citasDelTurno(turno).filter(c=>c.pagina===hit);
  const extracto=citas.length&&turno.acao!=='inicio'?citas.map(c=>'«'+c.cita+'»').join('\n\n'):hit.snippet;
  detalhe((hit.tema?hit.tema+' · ':'')+hit.titulo+' · p. '+hit.pagina+(hit.trechoOCR?' · OCR':''),extracto,null,hit);
 }
 el('historia').onclick=()=>{
  if(!valido(turno))return;
  const conversa=turno.falas.map(f=>f.de+' · '+f.texto);
  if(!turno.falas.some(f=>f.texto===turno.perguntaVisivel))conversa.unshift('Pregunta · '+turno.perguntaVisivel);
  detalhe('Conversación reciente',conversa.join('\n\n'));
  fonte.scrollTop=fonte.scrollHeight;
 };
 el('voltar').onclick=()=>{
  if(!valido(turno)||!turno.perguntaVisivel)return;
  const ultima=turno.falas.at(-1);
  mostrarPainel();
  if(turno.exibido===turno.perguntaVisivel&&ultima?.de==='ChatGPT'&&citasDelTurno(turno).length)escreverBalao(turno,ultima.texto,'ChatGPT');
  else escreverBalao(turno,turno.perguntaVisivel);
  sugerir(turno,!turno.omitida&&turno.rotulo==='ChatGPT'&&['resposta','explicar'].includes(turno.acao));
  mostrarMotor();
 };
 el('inteira').onclick=()=>{
  if(!valido(turno))return;
  if(texto.textContent!==turno.exibido)detalhe(turno.rotulo,turno.exibido);
  else detalhe(turno.practica?'Práctica':turno.q?origemTutor(turno.q):'Pregunta',turno.pergunta);
 };
 el('ia').onclick=()=>plano&&problema?perguntar(turno?.pendenteIA||'inicio',true):conectar();
 $('#tu-conexao').onclick=()=>conectar();
 $('#tu-reiniciar').onclick=()=>{
  const id=turno?.no.id||selecionado()?.id||page().nodes[0].id;
  if(ronda){ronda.pausar();ronda=null}
  borrarMeta(page().id);meta=null;panelMeta();
  pausaRepaso=variar=null;
  exibirMenu(false);memoria.limpar(page());recorrido.limpar(page());usadas.clear();aplazados.clear();
  agendar(id,0,0,null,{direto:true,nova:true});
  notify('Recorrido y conversación reiniciados para este mapa.');
 };
 ajustes.onclick=()=>exibirMenu(menu.hidden);
 abrir.onclick=()=>{exibirMenu(true);$('#tu-plegar').focus({preventScroll:true})};
 $('#tu-plegar').onclick=()=>{exibirMenu(false);abrir.focus({preventScroll:true})};
 $('#tu-desligar').onclick=()=>{ligar(false,true);board.focus({preventScroll:true})};
 hover.onchange=()=>{preferencias();presenca.limpar()};
 guia.onchange=()=>{
  if(!valido(turno))return;
  prepararPaso(turno);
  if(turno.sugerir)sugerir(turno,true);else{mostrarSugestoes();posicionar()}
 };
 proativo.onchange=()=>{
  if(!proativo.checked){trazo.cancelar();ultimaEscritura=null}
  else if(!editor.hidden)alEscribir();
  preferencias();
  if(valido(turno))prepararPaso(turno);
  if(turno?.sugerir)sugerir(turno,true);else mostrarSugestoes();
 };
 auto.onchange=()=>{
  preferencias();
  if(ronda||enMeta())return;
  if(resuelto(turno)){guia.onchange();return}
  if(!valido(turno)||turno.respondido||turno.pistas||turno.pedidoVacunal||!el('tentativa').hidden)return;
  if(auto.checked&&turno.manual)agendar(turno.no.id,0,turno.vez,null,{direto:true});
  if(!auto.checked&&!turno.manual){
   pararPedido();turno.pendenteIA=null;turno.manual=true;
   turno.falas=[];escreverBalao(turno,'');mostrarMotor();
  }
 };
 function alterarModo(){
  if(!ativo)return;
  $('#tu-prioridad').hidden=!geral.checked;
  if(ronda||enMeta())return;
  const id=turno?.no.id||selecionado()?.id||page().nodes[0].id;
  agendar(id,0,0,null,{priorizar:geral.checked,direto:true});
 }
 ordem.onchange=()=>{geral.checked=true;preferencias();alterarModo()};
 geral.onchange=alterarModo;
 menu.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape')$('#tu-plegar').onclick();
 };
 board.addEventListener('pointerdown',liberarEspaco);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelarDictado();hablarPendiente=false}
  if(!document.hidden&&valido(turno)&&!turno.buscando&&turno.pendenteIA&&plano&&!pedido&&!recolhido&&!problema)perguntar(turno.pendenteIA);
 });
 el('fixar').onclick=guardar;
 el('mais').onclick=el('resumo').onclick=()=>{
  if(apontando){apontar(false);return}
  const mini=caixa.classList.contains('tu-sinal');
  forcado=true;recolhido=false;
  mostrarPainel(!mini&&opcoes.hidden?'opcoes':'');
 };
 el('mini').onclick=recolher;
 caixa.onkeydown=e=>{
  // Tras descartar se enfoca Preguntar. El historial del mapa sigue
  // disponible en los botones, y el campo conserva su propio deshacer.
  if(e.target!==campo&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key))return;
  e.stopPropagation();
  if(e.key==='Escape'){
   e.preventDefault();
   if(!el('tentativa').hidden){
    campo.value='';mostrarPainel();el('responder').focus();
   }else if(apontando)apontar(false);
   else if(aberto){mostrarPainel();el('mais').focus()}
   else recolher();
  }
 };
 document.addEventListener('keydown',e=>{
  if(ativo&&apontando&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();apontar(false);board.focus({preventScroll:true});
  }
 },true);
 board.addEventListener('pointerdown',()=>{if(ativo&&turno&&!apontando){forcado=false;mostrarPainel()}});
 botao.onclick=()=>ligar(!ativo,true);
 botao.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()};
 $('#source-choice').addEventListener('change',atualizarFontes);
 const tamanho=new ResizeObserver(posicionar);
 tamanho.observe(caixa);tamanho.observe(menu);
 editor.addEventListener('input',alEscribir);
 editor.addEventListener('compositionend',alEscribir);
 editor.addEventListener('input',posicionar);
 editor.addEventListener('blur',()=>{posicionar();requestAnimationFrame(()=>{if(editor.hidden){esperaNo=null;aguardaSelecao?.()}})});
 editor.addEventListener('focus',posicionar);
 window.addEventListener('pagehide',()=>{if(ativo)ligar(false)});
 function ocupacao(){
  return ativo&&(trazo.activa()||!valido(turno)||!!pedido||!!turno.buscando||!!(sessao&&!plano)||apontando||
   !!esperaNo||!!edicao||previa.explicita()||fixando||!el('tentativa').hidden||!!campo.value||!opcoes.hidden);
 }
 function capturar(){
  if(!ativo||!valido(turno))return null;
  const {no,q,vez,pergunta,perguntaVisivel,exibido,rotulo,pistas,respondido,falas,lacuna,acao,sugestoes,rutas}=turno;
  return {no:no.id,q:q?.id,vez,parciales:turno.parciales&&ronda?.tema,temaManual,pedidoFoco:turno.pedidoFoco,pedidoVacunal:turno.pedidoVacunal,recolhido,usadas:[...usadas],ligado:!!plano&&autorizado,
   guia:guia.checked,hover:hover.checked,geral:geral.checked,ordem:ordem.value,painelRecolhido:menu.hidden,
   conversa:{temasPDF:turno.temasPDF,marcasPDF:turno.marcasPDF,centro:turno.centro,origemPasso:turno.origemPasso,destinoPropuesto:turno.destinoPropuesto,puentePropuesto:turno.puentePropuesto,noDaPergunta:turno.noDaPergunta,base:turno.base,reformuladas:turno.reformuladas,historico:turno.historico,objetivo:turno.objetivo,vistos:turno.vistos,esgotado:turno.esgotado,
    ultimaTentativa:turno.ultimaTentativa,pergunta,perguntaVisivel,exibido,rotulo,pistas,respondido,falas,lacuna,acao,sugestoes,rutas,repaso:turno.repaso,omitida:!!turno.omitida,manual:!!turno.manual,sugerir:!!turno.sugerir}};
 }
 return {atualizar,posicionar,ligar,hablar,focar,apontou,consumiu:presenca.consumiu,observa:()=>ativo,enNodo:id=>!!ronda||turno?.no.id===id||focoPendente===id||trazo.enNodo(id),ocupacao,capturar};
}

// A prévia e a confirmação usam o mesmo plano. Se o usuário confirma enquanto
// ainda digita, exiba uma mudança de destino antes de gravar qualquer nó.
export function previaFixacao(dialogo,planejar,fixar){
 const campo=k=>dialogo.querySelector('#tu-'+k);
 const titulo=campo('titulo'),nota=campo('nota'),pai=campo('pai'),novos=campo('novos'),aviso=campo('aviso');
 let nome,texto,plano,espera,concluido=false;
 function avisar(msg){
  aviso.hidden=!msg;
  aviso.textContent=msg||'';
 }
 function atualizar(){
  clearTimeout(espera);
  nome=titulo.value.trim();texto=nota.value.trim();
  try{plano=nome?planejar(nome,texto):{error:'Escribí un título para el nodo.'}}
  catch{plano={error:'No encontré la rama. Revisá el mapa y volvé a intentarlo.'}}
  const ramos=plano.cabeceras||[];
  pai.hidden=!!plano.error;
  pai.textContent=plano.error?'':'El nodo se guardará en '+plano.destino+'.';
  novos.hidden=!ramos.length;
  novos.textContent=ramos.length?'Ramas nuevas · '+ramos.join(' · '):'';
  avisar(plano.error);
 }
 titulo.oninput=nota.oninput=()=>{
  clearTimeout(espera);
  espera=setTimeout(atualizar,180);
 };
 dialogo.addEventListener('close',()=>clearTimeout(espera),{once:true});
 atualizar();
 return ()=>{
  if(concluido)return false;
  clearTimeout(espera);
  if(nome!==titulo.value.trim()||texto!==nota.value.trim()){
   const destino=pai.textContent,ramos=novos.textContent;
   atualizar();
   if(!plano.error&&(destino!==pai.textContent||ramos!==novos.textContent)){
    avisar('Cambió el destino o la lista de ramas. Revisá la vista previa antes de agregar el nodo.');
    return false;
   }
  }
  if(plano.error)return false;
  try{concluido=fixar(plano)!==false}catch{concluido=false}
  if(!concluido){
   atualizar();
   if(!plano.error)avisar('El mapa cambió. Revisá la vista previa antes de agregar el nodo.');
  }
  return concluido;
 };
}

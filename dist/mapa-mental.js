import {acoesPalavra,iniciarAcoes} from './mapa-acoes.js?v=1';
import {confirmarNoMapa} from './mapa-aviso.js';
import {edicaoAberta,observarAtalho,retomarAtalho,guardarConexao,retomarConexao} from './mapa-reabrir.js';
import {recibirDirecto,iniciarDirecto} from './mapa-chat-direto.js';
import {proponerTutor,aplicarRamas} from './mapa-chat-ramas.js?v=lienzo-1';
import {registrarErrorTutor} from './mapa-tutor-errores.js';
import {tutorMapa} from './mapa-tutor.js?v=lienzo-1';
import {guiaPDF,consultaGuiaPDF} from './mapa-guia-pdf.js?v=guia-3';
import {caminhoTutor,temaTutor,tituloPDF} from './mapa-tutor-estudo.js?v=lienzo-1';
import {aplicarEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';
import {inicioDeMapa,listaDeRamas,crearConEsquema,sugerenciaDeBarra,revisionDeMapa} from './mapa-tutor-esquema.js?v=orden-4';
import {familiaMapa} from './mapa-familias.js?v=orden-4';
import {prepararSinRed} from './mapa-cache.js';
import {sugerir,abrirLamina,fichaLamina,opcionesDePalabra,miniatura} from './mapa-laminas.js';
import {laminasDeNodo,camposLaminas} from './mapa-laminas-nodo.js';
import {cieloDelMapa} from './mapa-galaxia.js?v=cielos-2';
import {abrirPreguntas,botonPreguntas,conectarBanco} from './mapa-preguntas.js?v=ia-1';
import {abrirParcial} from './mapa-parcial.js?v=preguntas-ia-1';
import {universoMapa} from './mapa-horizonte.js?v=lente-1';
import {puntosLibres} from './mapa-puntos-libres.js?v=acoes-1';
import {barraMapa} from './mapa-barra.js?v=acoes-1';
import {animacoesTermos} from './mapa-termos-painel.js?v=laminas-1';
import {explorarPalabra} from './mapa-explorar.js?v=subciclos-1';
import {iniciarTela} from './mapa-tela.js?v=acoes-1';
import {atalhosFlutuantes,verEssenciais} from './mapa-bolinha.js?v=acoes-1';
import {navegacionMapa} from './mapa-volver.js';
import {tecladoRaton} from './mapa-teclado.js?v=continuidad-1';
import {atajosDelMapa} from './mapa-atajos.js?v=acoes-1';
import {entradaGrupo,incluirNoGrupo,confirmarEntrada} from './mapa-grupo-soltar.js?v=entrar-1';
import {controleAbas} from './mapa-abas.js?v=errores-1';
import {limpiarPares} from './mapa-pares.js';
import {abrirRevisao} from './mapa-revisar-painel.js?v=gpt-1';
import {criarSessao,aplicarSugestao} from './mapa-revisao-sessao.js?v=flechas-rapidas-1';
import {abrirError,hojasError} from './mapa-errores-panel.js?v=corregir-1';
import {correccionEnMapa} from './mapa-correccion.js';
import {organizarClaves} from './mapa-claves.js?v=orden-4';
import {painelComputador,painelSite,solicitarMapa,observarEdicao} from './mapa-vivo.js';
import {elegirSalida,ubicarNuevas} from './mapa-auto-salida.js?v=lienzo-1';
import {tamanoVisible,alternarEsencial,cambiarTamano,controlesTamano} from './mapa-tamano.js?v=acoes-1';
import {separarMapa,colocarBarra} from './mapa-espacio.js?v=essencial-1';
import {arrasteRamo} from './mapa-arraste.js?v=afuera-1';
import {arrasteGrupo} from './mapa-arraste-grupo.js';
import {camadaGrupos} from './mapa-contorno.js?v=entrar-1';
import {caja} from './mapa-recorrido.js?v=ramos-2';
import {planDeRutas} from './mapa-rutas-limpias.js?v=gestos-2';
import {conexiones,apuntar,margenFlecha,trazoFlecha} from './mapa-enlaces.js?v=flechas-rapidas-1';
import {reconectarVista} from './mapa-reconectar-vista.js';
import {openRoutes} from './mapa-trazos-panel.js?v=flechas-1';
import {identificarFlecha,quitarFlecha,mostrarRama} from './mapa-flecha.js?v=lienzo-1';
import {orientedPage,vertical,routePath,edgePort,naturalSide,opposite} from './mapa-trazos.js?v=flechas-1';
import {agruparVarias} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {gruposVisuais,sinalGrupo,realceGrupos,resumoGrupo} from './mapa-grupo-visual.js';
import {grupoNoMapa} from './mapa-reagrupar.js?v=bolinha-1';
import {entradaCiclo,flechasCiclo} from './mapa-ciclo-flechas.js';
import {ordenarEnMapa,origenSecuencia} from './mapa-secuencia.js?v=orbita-1';
import {ordenarSecuencia} from './mapa-secuencia-modelo.js';
import {editorCiclo} from './mapa-ciclo.js?v=dictado-1';
import {abrirOrbita} from './mapa-orbita.js?v=orbita-1';
import {tieneOrbitas,anclasOrbitales,cicloNuevo} from './mapa-orbita-integracion.js?v=lienzo-1';
import {presentarCiclo,encuadreCiclo,pasosDelRamo} from './mapa-ciclos-lienzo.js';
import {esCiclo,esCicloCelular,ejemplo,plantillas} from './mapa-ciclo-plantillas.js?v=ramas-1';
import {tempoDeEstudo} from './mapa-tempo.js?v=tempo-final-3';
import {restoreStudyAfterUndo,suspendStudy,studyBackup} from './mapa-tempo-paginas.js';
import {personajes,fichaNueva,marcar,progreso} from './mapa-estudio.js?v=errores-1';
import {libroDeTrabajo,libroCompleto,guardadoLocal,leerTrabajo,recuperarFicha,copiasDaFicha,resumoVersao} from './mapa-versoes.js?v=errores-1';
import {temaEnlace} from './mapa-curso-indice.js';
import {esRepaso,temaDeFicha} from './mapa-repaso-datos.js?v=cursada-1';
import {createMapSync} from './mapa-sync.js?v=errores-1';
import {retomada} from './mapa-retomar.js?v=dictado-1';
import {abrirRepaso,botonRepaso} from './mapa-repaso.js?v=preguntas-ia-1';
import {avanceCentral,botonTema,catalogo} from './mapa-personajes.js?v=preguntas-ia-1';

import {tituloDireto} from './mapa-titulo.js?v=centro-1';
import {borradoDoble,teclaBorrar,raicesParaBorrar} from './mapa-borrar.js?v=grupo-1';
import {menuSeleccion,accionesRaton} from './mapa-menu-seleccion.js?v=iconos-1';
import {botonDerecho} from './mapa-boton-derecho.js';
import {seleccionMultiple} from './mapa-multiple.js?v=gestos-1';
import {notasDelMapa} from './mapa-explicaciones.js?v=dictado-1';
import {guardarExplicacion} from './mapa-explicaciones-modelo.js?v=dictado-1';
import {destinoRapido} from './mapa-destino-rapido.js';
import {tramoEnMapa} from './mapa-tramo-vista.js?v=orbita-1';
import {prepararSecuencias,dibujarSecuencias,guardarSecuencia} from './mapa-secuencias-libres.js?v=mapa-1';
import {anchorBranch,revealWord,areaDoRascunho,centrarEtapa} from './mapa-vista.js?v=escala-1';
import {iniciarRascunho,iniciarRamaLibre,iniciarPasoLibre,projetarRascunho,confirmarRascunho,respaldoEtapa} from './mapa-rascunho.js?v=ramas-1';
import {memoria} from './mapa-memoria.js?v=guia-3';
import {accionOlvido,controlesOlvido} from './mapa-olvidos.js?v=termos-1';
import {abrirImagem} from './mapa-imagem.js';
import {icon} from './mapa-icones.js?v=raton-1';
import {initial,sources} from './mapa-exemplos.js';
import {copiasIguais,importarPaginas,outrasPosicoes} from './mapa-unificar.js?v=errores-1';
import {abrirChat,temConversaLocal} from './mapa-chat.js?v=guia-4';
import {conPlan,abrirCopia,comprobarInicio,sitioAtlas} from './mapa-plan.js?v=gpt-1';
import {ondaBranca,celebrarNivel} from './mapa-plasma.js?v=destellos-1';
import {movimentoMapa,porQuadro} from './mapa-movimento.js?v=cosmos-1';
import {installEffects,coresDoMapa,niveisDoMapa,corDoNivel,corAutomatica,tamanhoBase,escalaDoTitulo,nomesCores,branchLight,marcaEssencial,syncPhase,renderLights} from './mapa-efeitos.js?v=universo-3';
import {colors,topicColor,portraits,uid,clamp,rootOf,find,makeNode,marcarTrecho,tieneOlvido,setOlvido,descendants,removeBranch,copyBranch,copyPage,mapaLibre,connect,conectarFlecha,impedimentoFlecha,outline,readBook,layout} from './mapa-modelo.js?v=lienzo-1';
// Uma confirmação no iniciador não carrega nem sincroniza o livro local.
if(conPlan&&new URLSearchParams(location.search).get('revisaoPC')==='1'){
 const {receberNoPC}=await import('./mapa-revisao-pc.js?v=lienzo-1');
 receberNoPC();
}else{
const enlaceDirecto=await recibirDirecto();
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const thumb=av=>`<span class="thumb ${av}" aria-hidden="true">${av==='livre'?icon('flow'):'<span class="sprite"></span>'}</span>`;
const retrato=p=>personajes.has(p.personaje)?
 `<span class="thumb" aria-hidden="true"><img src="./${personajes.get(p.personaje).imagen}" alt="" draggable="false"></span>`:thumb(p.avatar);
const board=$('#board'), plane=$('#plane'), nodes=$('#nodes'), paths=$('#paths'), tabs=$('#tabs'), selection=$('#selection'), box=$('#box'), pop=$('#popup'), mini=$('#mini');
for(const i of $$('[data-i]'))i.innerHTML=icon(i.dataset.i);
for(const b of $$('button[title]'))if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title);
const acoes=iniciarAcoes(board.parentElement);
const movimento=movimentoMapa(board,plane,paths);
const horizonte=universoMapa($('#galaxias'));
const pintura=porQuadro(()=>transform(false,true));
let coresVisiveis=new Map(),niveis=new Map(),medicaoPendente;
function prepararEstilos(lista){
 niveis=niveisDoMapa(lista);
 coresVisiveis=coresDoMapa(lista,efeitos.colorMode,efeitos.baseColor,niveis);
}
const corVisivel=n=>corDoNivel(coresVisiveis.get(n.id)??n.color,efeitos.colorMode,niveis.get(n.id)??0);
function dimensionarTitulo(el,n){
 const base=tamanhoBase(efeitos,niveis.get(n.id)),percentual=tamanoVisible(n);
 const {valor,fator}=escalaDoTitulo(base,percentual);
 el.classList.toggle('texto-ajustado',!!base||percentual!==100);
 el.classList.toggle('texto-ampliado',fator>1);
 el.style.setProperty('--tam-titulo',valor);
 el.style.setProperty('--tam-factor',fator);
}
const efeitos=installEffects(board,(medir,colorir)=>{
 if(!graph)return;
 if(colorir){
  prepararEstilos(projetarRascunho(page(),draft).nodes);
  for(const {el,n} of graph.visible)el.style.setProperty('--c',corVisivel(n));
  if(efeitos.universo&&universo)universo.actualizar(page());
 }
 if(medir){
  // Fazer uma única medição por quadro ao arrastar, sem recriar o editor.
  if(!medicaoPendente)medicaoPendente=requestAnimationFrame(()=>{
   medicaoPendente=null;
   for(const {el,n} of graph.visible)dimensionarTitulo(el,n);
   for(const {el,n} of graph.visible)sizes.set(n.id,{el,w:el.offsetWidth,h:el.offsetHeight});
   reflow(autoFit,draft?.parentId||chosen||root().id);
   memory.draw();
  });
 }else{drawEdges();drawMini();memory.draw();titles.place()}
},(luzMudou,cenarioMudou)=>{
 if(!graph)return;
 if(luzMudou)titles.place();
 if(cenarioMudou){
  horizonte.atualizar(graph.visible[0],efeitos.universo);
  if(efeitos.universo){
   universo??=cieloDelMapa(board);
   universo.zoom(view.z);
   universo.actualizar(page(),true);
  }
 }
});
let universo=efeitos.universo?cieloDelMapa(board):null;
const KEY=globalThis.ATLAS_MAPA_CLAVE||'atlas-viral-mapas-1';
const versionAtlas=document.querySelector('#atlas-version');
async function estadoVersionAtlas(){
 const corta=s=>typeof s==='string'&&/^[a-f0-9]{12,64}$/.test(s)?s.slice(0,12):'';
 const actual=corta(document.querySelector('meta[name="atlas-edicao-pc"]')?.content)||corta(document.querySelector('meta[name="atlas-edicao"]')?.content);
 if(!versionAtlas)return;
 versionAtlas.textContent=actual?'Atlas '+actual:'Atlas · versión';
 versionAtlas.title='Versión en uso '+(actual||'no disponible')+'. Abrí para ver actualizaciones.';
 if(!actual)return;
 try{
  let vigente;
  if(conPlan){
   const r=await fetch('/atualizacao/estado',{method:'POST',headers:{'Content-Type':'application/json','X-Atlas':'mapa'},body:'{}',cache:'no-store',credentials:'same-origin'});
   if(!r.ok)throw Error();
   const info=await r.json();
   if(info.estado==='pronta'){versionAtlas.dataset.status='pronta';versionAtlas.textContent='Atlas · actualización';versionAtlas.title='Actualización lista. Abrí para instalarla.';return}
   if(info.estado==='atual'){versionAtlas.title='Atlas actualizado · versión '+actual;return}
   throw Error();
  }
  const origen=location.origin.includes('chatgpt.site')?'': 'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
  const r=await fetch(origen+'/atlas/iniciador.json',{cache:'no-store',credentials:'omit'});
  if(!r.ok)throw Error();
  vigente=corta((await r.json())?.versao?.sha256);
  if(!vigente)throw Error();
  if(vigente!==actual){versionAtlas.dataset.status='pronta';versionAtlas.textContent='Atlas · actualizar';versionAtlas.title='Tu versión '+actual+'. Versión oficial '+vigente+'.';}
  else versionAtlas.title='Atlas actualizado · versión '+actual;
 }catch{versionAtlas.title='Versión en uso '+actual+'. No se pudo comprobar si hay una actualización.'}
}
void estadoVersionAtlas();
const estatico=!conPlan&&!!document.querySelector('meta[name="atlas-progresso-local"]');
let desconectado=false;
function mostrarEstado(mode,message){
 const el=$('#saved');
 if(el.dataset.falhaLocal)return;
 if(conPlan&&mode==='signin'){
  desconectado=true;
  message='Sincronizar com o site';
 }
 el.dataset.sync=mode;
 el.querySelector('span').textContent=message;
 el.setAttribute('aria-label',message+' · Salvamento e cópias');
 el.title=message+' · Salvamento e cópias';
 el.classList.toggle('warn',(conPlan&&mode==='signin')||['offline','conflict','large'].includes(mode));
}
let keywords=true;
try{keywords=localStorage.getItem('atlas-somente-palavras')!=='0'}catch{}
let draft=null;
function updateMode(){
 document.body.classList.toggle('keywords',keywords);
 const btn=$('[data-do=keywords]');btn.setAttribute('aria-pressed',String(keywords));
 btn.querySelector('span').textContent=keywords?'Palavras-chave':'Com anotações';
}
updateMode();
let bolinha,paginaMarcada,tutor;
let book,graph,chosen=null,tool='select',compact=false,view={x:0,y:0,z:1},autoFit=true;
let originals,loadError=false,toastTimer,miniProjection,sync;
const historyStack=[],future=[],sizes=new Map();
const barraFlecha=$('#flecha-rapida');
let flechaRapida=false;
const page=()=>book.pages.find(p=>p.id===book.current),root=()=>rootOf(page()),selected=()=>find(page(),chosen);
const rapido=destinoRapido(),navegacion=navegacionMapa();
function indicarDestino(){
 const alvo=rapido.obter(page()),botao=$('.tools .add');
 const destino=alvo.parent?' em «'+alvo.title+'»':' no centro';
 botao.querySelector('span').textContent=alvo.parent?'Em '+alvo.title:'Tópico';
 botao.title='Criar palavra-chave'+destino+' · Clique duas vezes no fundo';
 botao.setAttribute('aria-label','Criar palavra-chave'+destino);
 botao.classList.toggle('tem-destino',!!alvo.parent);
}
function notify(message){
 const el=$('#notice');el.classList.remove('grupo-elegido');el.textContent=message;el.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3400);
}
try{
 originals=localStorage.getItem(KEY);
 // Una copia del ZIP solo inicia un navegador vacío. Las ediciones posteriores prevalecen.
 if(conPlan&&!originals)originals=await abrirCopia();
 book=originals?leerTrabajo(JSON.parse(originals)):initial();
}catch{book=initial();loadError=true}
let lecturaPendiente;
const abas=controleAbas({key:KEY,initial:originals,protegida:temConversaLocal});
const retomadaMapa=retomada();
const edicaoPC=conPlan&&edicaoAberta();
const retornoPC=edicaoPC&&!loadError&&!location.search&&!location.hash?await retomarAtalho(edicaoPC,originals):null;
const voltaIA=enlaceDirecto?.listo&&!loadError?await retomarConexao(originals):null;
const deepLink=retornoPC?.pagina||voltaIA?.pagina||new URLSearchParams(location.search).get('pagina');
const anterior=page();
const retomar=loadError?null:retomadaMapa.abrir(book,deepLink);
if(retomar&&retomar!==anterior){
 suspendStudy(anterior);book.current=retomar.id;
}
if(deepLink)window.history.replaceState(null,'',location.pathname);
const sessaoRevisao=criarSessao(book);
// Si dos pestañas editan a la vez, incorporar la otra versión antes de
// reemplazar la copia local. Posponer el dibujo hasta terminar el gesto.
function guardarLocal(actual){
 const estado=$('#saved');
 const unido=abas.save(guardadoLocal(actual));
 clearTimeout(lecturaPendiente);lecturaPendiente=null;
 if(estado.dataset.falhaLocal){
  delete estado.dataset.falhaLocal;
  mostrarEstado('local','Salvo neste navegador');
 }
 if(!unido)return actual;
 if(unido.conflicts)notify('Se conservaron ambos cambios. Revisá Recuperar apuntes en el menú de guardado o la lista de páginas.');
 return libroDeTrabajo(unido.book,actual.pages);
}
function falloLocal(){
 const status=$('#saved');
 status.dataset.falhaLocal='1';status.classList.add('warn');
 status.querySelector('span').textContent='Sem salvar · Exportar';
 status.title='O navegador não salvou as mudanças. Exporte uma cópia.';
 status.setAttribute('aria-label',status.title);
 notify(status.title);
}
function persist(lembrar=true){
 sessaoRevisao.registrar(book);
 const status=$('#saved');
 try{
  if(loadError)throw Error();
  if(lembrar&&!document.hidden)retomadaMapa.escolher(page());
  const nuevo=guardarLocal(book);
  if(nuevo!==book){
   retomadaMapa.receber(book.current,nuevo);
   const anterior=book.current;
   book=nuevo;
   queueMicrotask(()=>{if(book===nuevo)refreshBook(nuevo,anterior)});
  }
  if(sync)sync.changed();
  else {status.classList.remove('warn');status.querySelector('span').textContent='Salvo neste navegador'}
 }catch{
  falloLocal();
 }
}
let hadLocal=!!originals;
// Um primeiro acesso em branco pode atravessar dois redirecionamentos antes do vínculo.
// Só ignorar os exemplos se o livro estiver exatamente como foi criado.
if(!estatico)try{
 const inicio='atlas-inicio-sem-mapas';
 if(!originals)sessionStorage.setItem(inicio,JSON.stringify(book));
 if(!retomadaMapa.ultima(book)&&sessionStorage.getItem(inicio)===JSON.stringify(book))hadLocal=false;
 else sessionStorage.removeItem(inicio);
}catch{}
const initialBook=JSON.stringify(libroCompleto(book));
const timer=tempoDeEstudo({page,book:()=>book,save:()=>persist(false)});
persist(false);
function remember(before,correcao){
 historyStack.push(correcao?{before,correcao}:before);
 if(historyStack.length>60)historyStack.shift();
 future.length=0;
}
const libres=puntosLibres({page,uid,notify,guardar:cambio=>{
 registrarCambio(cambio);renderTabs();bolinha?.atualizar();
}});
const obtenerNodo=id=>id?(draft?.node.id===id?draft.node:find(page(),id)):null;
const laminas=laminasDeNodo({
 page,obtener:obtenerNodo,editor:()=>titles.id(),sugerir,opcionesDePalabra,miniatura,abrirLamina,fichaLamina,notify,
 esBorrador:n=>n===draft?.node,sinGuardar:()=>!!$('#saved').dataset.falhaLocal,
 guardar(n,cambio){
  if(n===draft?.node){cambio();guardarEtapa()}
  else registrarCambio(cambio);
 },
 actualizar(n){
  if(n===draft?.node){
   if(n.laminas?.length)notify('Confirmá la palabra para guardar la lámina.');
   return;
  }
  // Recalcular el contorno después de cerrar, sin perder el ancla del panel.
  render(false,n.id);
  if(campoDirecto.hidden&&!document.querySelector('dialog[open]')){
   const el=graph.map.get(n.id)?.el;
   (el?.querySelector('.lamina-nodo')||el)?.focus({preventScroll:true});
  }
 }
});
function abrirCatalogoLaminas(id,modoInicial=''){
 const editando=obtenerNodo(titles.id()),n=editando||selected()||root();
 const ancla=editando?campoDirecto:graph.map.get(n.id)?.el;
 const palabra=editando?campoDirecto.value.trim():n.title;
 if(n===draft?.node&&!palabra){notify('Escribí la palabra donde querés guardar la lámina.');return}
 return termos.conPausa(()=>laminas.catalogo(n,ancla,id,{...termos.alternativas(editando?{title:palabra}:n),modoInicial,palabra}));
}
const termos=animacoesTermos({
 laminas,
 board,livro:()=>book,no:id=>graph?.map.get(id)?.n,modal,escape,repaso:abrirRepaso,
 contexto:()=>page()?.libre?'':temaEnlace(page()?.personaje)||temaEnlace(root()?.title)||'',
 pausar:()=>titles.suspender(),
 vista:()=>({graph,view,area:frame()}),
 podeEspiar:()=>tool==='select'&&!gesture&&!pinch&&!draft&&campoDirecto.hidden&&
  !memory.lists.isPicking()&&!document.querySelector('dialog[open]')
});
$('#fx-escribir').onclick=()=>{
 if(!$('#fx-panel').hidden)$('#fx-close').click();
 termos.practicar();
};
$('#fx-termos').onclick=()=>{$('#fx-close').click();comandoRapido('termos')};
let pendingTitle=false,pendingAnchor,pendingFollow;
const titles=tituloDireto({page,board,tabs,scale:()=>view.z,notify,addChild:subtema,finDeEdicion:termos.terminar,
 save:(n,value,defer)=>{
  const antes={title:n.title,note:n.note};
  commit(()=>{if(value!==n.title)delete n.correccionId;n.title=value},autoFit,defer);
  termos.escrever(n,antes,null,defer);
 }
});
const campoDirecto=$('#map-title-editor'),panelTeclas=$('#teclas-nodo');
const respaldo=respaldoEtapa();
const guardarEtapa=()=>respaldo.guardar(draft,campoDirecto.value);
campoDirecto.addEventListener('input',guardarEtapa);
const tecladoDirecto=tecladoRaton({host:panelTeclas,words:campoDirecto,
 onNext:()=>titles.finish(true,false,'Enter'),onSend:()=>titles.finish(true)
});
function ubicarTeclas(){
 if(!tecladoDirecto.isOpen()||campoDirecto.hidden)return;
 const r=campoDirecto.getBoundingClientRect();
 const alto=panelTeclas.offsetHeight;
 const margen=board.getBoundingClientRect().top+8;
 const abajo=innerHeight-r.bottom>=r.top-margen;
 const arriba=Math.max(6,Math.min(margen+62,r.top-alto-12));
 panelTeclas.style.top=(abajo?innerHeight-alto-8:arriba)+'px';
 panelTeclas.style.left=clamp((r.left+r.right-panelTeclas.offsetWidth)/2,6,innerWidth-panelTeclas.offsetWidth-6)+'px';
}
// Uma reconstrução durante pointerdown removeria a aba ou o botão que receberá o clique.
function flushTitle(){if(pendingTitle)render(autoFit,pendingAnchor)}
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{
 if(pendingTitle)requestAnimationFrame(flushTitle);
});
function registrarCambio(change,correcao){
 const before=JSON.stringify(book),oldPage=page(),oldChosen=chosen;
 change();
 limpiarPares(page());
 // Las ediciones por lote también pueden quitar el nodo de una corrección.
 if(page().erroresTutor?.length){
  const ids=new Set(page().nodes.map(n=>n.id));
  for(const e of page().erroresTutor)if(e.topic&&!ids.has(e.topic))e.topic=null;
 }
 if(oldPage!==page()){
  termos.limpar();
  if(book.pages.includes(oldPage))navegacion.guardarFicha(oldPage.id,oldChosen,autoFit?null:view,board);
  suspendStudy(oldPage);
 }
 if(before!==JSON.stringify(book)){remember(before,correcao);persist()}
}
function commit(change,fit=true,defer=false,anchorId,correcao){
 registrarCambio(change,correcao);
 if(defer){pendingTitle=true;pendingAnchor=anchorId}else render(fit,anchorId);
}
function rewind(back,dibujar=true){
 const [from,to]=back?[historyStack,future]:[future,historyStack];
 if(!from.length)return;
 memory.stop();
 const previous=book.current,answers=new Map(libroCompleto(book).pages.map(p=>[p.id,p.explanation]));
 const registro=from.pop(),next=JSON.parse(registro.before??registro);
 const alvo=registro.correcao;
 const reverter=alvo&&answers.get(alvo.id)===alvo.esperado;
 const proximoTexto=reverter?libroCompleto(next).pages.find(p=>p.id===alvo.id)?.explanation:undefined;
 restoreStudyAfterUndo(libroCompleto(book),libroCompleto(next));
 if(book.repaso)next.repaso=book.repaso;
 const anterior=JSON.stringify(book);
 to.push(reverter?{before:anterior,correcao:{id:alvo.id,esperado:proximoTexto}}:anterior);
 book=next;chosen=null;
 // O histórico do mapa não desfaz o texto ou o ditado que veio depois.
 for(const p of libroCompleto(book).pages)if(answers.has(p.id)&&!(reverter&&p.id===alvo.id))p.explanation=answers.get(p.id);
 if(tool!=='tramo'||previous!==book.current)setTool('select');
 else tramo.restaurarRuta();
 persist();
 if(dibujar||previous!==book.current)render(autoFit||previous!==book.current);
}
function openPage(id,origen,retorno){
 titles.finish(true);memory.stop();
 if(book.current!==id){
  if(!retorno)navegacion.guardarFicha(book.current,chosen,autoFit?null:view,board);
  suspendStudy(page());
 }
 navegacion.registrar(origen);
 book.current=id;chosen=null;setTool('select');persist();
 if(retorno?.vista){view=retorno.vista;autoFit=false}
 render(!retorno?.vista);
 if(retorno?.elegido&&graph.map.get(retorno.elegido)?.el)choose(retorno.elegido);
}
function volver(){
 titles.finish(true);
 const destino=navegacion.volver(book,board);
 if(destino.tipo==='personajes')fichas.abrir('clase',destino);
 else if(destino.tipo==='lista')fichas.abrir('mapas',destino);
 else if(destino.tipo==='mapa')openPage(destino.id,null,destino);
 else search(destino);
}
function celebrarFicha(aprendido=false){
 const p=page();
 if(p.personaje&&(aprendido||progreso(p).estado==='completo')){
  ondaBranca(board,nodes.querySelector('.center .halo'));
 }
}
const fichas=catalogo({practicar:termos.practicar,paginas:()=>book.pages,repaso:()=>book.repaso||{},
 mapas:()=>book.pages.map(p=>({p,versoes:[p]})),actual:()=>book.current,retrato,
 abrirMapa:(id,origen)=>{
  if(!book.pages.some(p=>p.id===id)){notify('El mapa cambió. Volvé a abrir Mis mapas.');return}
  openPage(id,origen);celebrarFicha();
 },
 celebrar:(nivel,boton,contador,dialog)=>celebrarNivel(board,nivel,boton,contador,dialog),
 registrar:(clave,valor)=>{
  book.repaso={...book.repaso,[clave]:valor};
  persist();
 },
 elegir:elegirFicha,nuevoMapa:nuevoMapaLibre
});
function elegirFicha(id,aprendido,origen){
 titles.finish(true);memory.stop();setTool('select');
 const existente=book.pages.find(p=>p.personaje===id);
 if(existente){openPage(existente.id,origen);celebrarFicha(aprendido);return}
 const p=fichaNueva(id);
 if(libroCompleto(book).pages.some(q=>q.id===p.id))p.id=uid();
 commit(()=>{book.pages.push(p);book.current=p.id;chosen=null;sessaoRevisao.receber(book)});
 navegacion.registrar(origen);
 if(aprendido)celebrarFicha(true);
 notify('Agregá tus palabras con + y marcá cada tema al terminar.');
}

// Páginas livres podem ter o mesmo nome sem pertencer ao mesmo personagem.
function rotulosDePagina(paginas=book.pages){
 const grupos=new Map(),labels=new Map();
 for(const p of paginas){
  const name=rootOf(p).title.trim().toLowerCase();
  if(!grupos.has(name))grupos.set(name,[]);
  grupos.get(name).push(p);
 }
 for(const group of grupos.values())if(group.length>1){
  group.forEach((p,i)=>{
   const {hechos,total}=progreso(p);
   labels.set(p,p.personaje?'Ficha '+hechos+'/'+total+' · '+(i+1):'Mapa '+(i+1));
  });
 }
 return labels;
}
const barra=barraMapa({
 confirm:()=>titles.finish(true),
 notify,options:anchor=>menu(anchor,true),
 rename(){titles.finish(true);setTool('select');choose(null);titles.start(root(),true)},
 select(id){
  if(!book.pages.some(p=>p.id===id)){notify('O mapa mudou. Abra a galeria novamente.');return}
  if(id!==book.current)openPage(id);
  else{
   if(!loadError)retomadaMapa.escolher(page());
   fitAll();choose(null);
  }
  celebrarFicha();
 },
 paginas:()=>book.pages,actual:()=>book.current,retrato,
 crear:id=>elegirFicha(id,false)
});
const botonEsquema=$('#map-esquema');
function mostrarOrganizacion(){
 const accion=sugerenciaDeBarra(page());
 botonEsquema.hidden=!accion;
 if(!accion)return;
 botonEsquema.querySelector('span').textContent=accion;
 botonEsquema.setAttribute('aria-label',accion);
 botonEsquema.title=accion+' · Ver propuesta';
}
botonEsquema.onclick=()=>{
 titles.finish(true);flushTitle();
 const p=page(),revision=revisionDeMapa(p);
 if(!revision?.plan){notify(revision?.error||'El mapa ya está organizado.');mostrarOrganizacion();return}
 const {plan,titulo}=revision;
 const filas=[...plan.items];
 if(p.personaje&&filas.at(-1)?.startsWith('El progreso'))filas.unshift(filas.pop());
 const items=filas.map(item=>'<li>'+escape(item)+'</li>').join('');
 modal(titulo,'<div class="revision-esquema"><p>Revisá los cambios de «'+escape(root().title)+'». Se conservan tus notas y podés deshacer el conjunto con Ctrl+Z.</p>'+
  '<ol tabindex="0">'+items+'</ol></div>',()=>{
   if(p!==page()){notify('Cambió la página. Revisá la propuesta de nuevo.');return}
   try{
    commit(()=>{aplicarEdicaoTutor(p,plan);chosen=null});
    notify('Organización aplicada. Ctrl+Z para deshacer.');
   }catch(e){notify(e.message)}
  },'Aplicar organización',false,'es-AR');
 box.addEventListener('close',()=>cancelarEdicaoTutor(plan),{once:true});
};
function renderTabs(){
 timer.refresh();
 fichas.actualizar();
 document.title=root().title+' · Mapa mental · Atlas Viral';
 mostrarOrganizacion();
 barra.update(retrato(page()),root().title);
 $('[data-do=undo]').disabled=!historyStack.length;
 $('[data-do=redo]').disabled=!future.length;
}
let grupos,grupoElegido=null;
const limparRealce=realceGrupos(board,nodes,()=>grupos,()=>graph,()=>tool==='select'&&!draft&&!gesture);
// A palavra no mapa e a barra de edição usam a mesma marca de Memória.
function botaoMemoria(n,naBarra=false){
 const salvo=!!n.forgot;
 const title=(salvo?'Retirar da Memória':'Guardar na Memória')+(naBarra?'':' · '+escape(n.title));
 const attrs=naBarra?`class="action-memory" data-do="${draft?'memory-draft':'memory-word'}"`:'class="flag"';
 const marca=salvo?'M8.4 9.7l2.5 2.6 4.9-5.1':'M8.7 9.5h6.6M12 6.2v6.6';
 return `<button type="button" ${attrs} title="${title}" aria-label="${title}" aria-pressed="${salvo}">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
   <path d="M4.5 5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v16L12 16.5 4.5 21Z"/>
   <path class="memory-symbol" d="${marca}"/>
  </svg>${naBarra?'<span>Memória</span>':''}</button>`;
}
// Medir los puntos junto con la palabra evita que tapen otra rama. Durante
// la escritura se actualiza solo la etiqueta, sin reconstruir el editor.
const renderedPoints=new WeakMap(),expandedPoints=new WeakSet();
function paintPoints(revealId){
 const byTopic=memory.lists.points(),changed=[];
 const topics=new Map(page().nodes.map(n=>[n.id,n]));
 for(const el of nodes.children){
  const list=byTopic.get(el.dataset.id)||[],prev=renderedPoints.get(el);
  if(!prev&&!list.length)continue;
  const topic=topics.get(el.dataset.id);
  if(revealId&&list.findIndex(p=>p.id===revealId)>=3)expandedPoints.add(topic);
  const expanded=expandedPoints.has(topic);
  if(prev?.list.length===list.length&&prev.expanded===expanded&&list.every(({id,titulo,imagen,marca},i)=>
    id===prev.list[i].id&&titulo===prev.list[i].titulo&&imagen===prev.list[i].imagen&&marca===prev.list[i].marca))continue;
  changed.push(el);
  const label=el.dataset.baseLabel??=el.getAttribute('aria-label');
  el.querySelector('.memory-points')?.remove();
  el.classList.toggle('memory-key',list.some(p=>p.marca));
  el.setAttribute('aria-label',label);
  if(!list.length){renderedPoints.delete(el);continue}
  renderedPoints.set(el,{list,expanded});
  const points=document.createElement('span');points.className='memory-points';
  const labels=[];
  for(const [i,point] of list.entries()){
   if(i===3&&!expanded)break;
   const text=point.marca?'Punto clave':point.titulo||'Manuscrito';
   const btn=document.createElement('button');btn.type='button';btn.className='memory-point';btn.lang='es';
   btn.dataset.point=point.id;
   btn.title='Ver en Memoria · '+text;
   btn.setAttribute('aria-label',btn.title);
   if(point.imagen){
    const img=new Image();img.src=point.imagen;img.alt='';img.draggable=false;btn.append(img);
   }
   const span=document.createElement('span');
   span.textContent=text;btn.append(span);points.append(btn);labels.push(text);
  }
  if(list.length>3){
   const toggle=document.createElement('button');
   toggle.type='button';toggle.className='memory-point memory-more';
   toggle.textContent=expanded?'Ver menos':'Ver '+(list.length-3)+' más';
   toggle.setAttribute('aria-expanded',String(expanded));
   points.append(toggle);
  }
  el.setAttribute('aria-label',label+' · Memoria · '+labels.join(' · '));
  el.append(points);
 }
 return changed;
}
let pointFrame,pointToReveal;
function refreshPoints(id){
 pointToReveal=id;
 if(pointFrame)return;
 pointFrame=requestAnimationFrame(()=>{
  pointFrame=null;
  const changed=paintPoints(pointToReveal);pointToReveal=null;
  let anchor;
  for(const el of changed){
   const size=sizes.get(el.dataset.id),w=el.offsetWidth,h=el.offsetHeight;
   if(size&&(w!==size.w||h!==size.h)){
    Object.assign(size,{w,h});anchor=el.dataset.id;
   }
  }
  if(anchor)reflow(autoFit,anchor);
 });
}
function render(fit=false,anchorId=draft?.at?null:draft?.parentId){
 limpiarGrupo();borrado.cancelar();
 if((tool==='tramo'&&!tramo.vigente())||(tool==='multi'&&!grupo.vigente()&&paginaMarcada!==page().id))setTool('select');
 pendingTitle=false;
 compact=board.clientWidth<=620;
 board.classList.toggle('compact',compact);
 const p=orientedPage(projetarRascunho(page(),draft)),base=root();
 prepararEstilos(p.nodes);
 if(!selected())chosen=null;
 if(flechaRapida&&!chosen)setTool('select');
 limparRealce();
 grupos=gruposVisuais(p.nodes,draft?.node.id);
 // O campo fica dentro do contorno. A contagem só muda ao confirmar.
 if(draft?.node.agrupado){
  const grupoRascunho=grupos.destinos.get(draft.parentId);
  if(grupoRascunho){
   grupos.membros.set(draft.node.id,grupoRascunho);
   grupos.filhos.get(draft.parentId).push(draft.node);
   if(grupoRascunho.ramos!==grupos.filhos.get(draft.parentId))grupoRascunho.ramos.push(draft.node);
  }
 }
 const porId=new Map(p.nodes.map(n=>[n.id,n]));
 const anclas=anclasOrbitales(p);
 const enCiclo=new Set((p.secuencias||[]).filter(s=>s.nombre&&s.ids.length>1&&
  s.ids.every(id=>porId.get(id)?.parent===porId.get(s.ids[0])?.parent)).flatMap(s=>s.ids));
 const counts=new Map(),hidden=new Set(),etapas=new Map();
 for(const t of p.nodes)t.ciclo?.etapas.forEach((e,i)=>etapas.set(e.id,i+1));
 const missed=new Set(),details=new Set();
 for(const o of p.olvidos||[])(o.text?details:missed).add(o.topic);
 for(const n of p.nodes)counts.set(n.parent,1+(counts.get(n.parent)||0));
 const visible=p.nodes.filter(n=>{
  const hide=hidden.has(n.parent);
  if(n.collapsed||hide)hidden.add(n.id);
  return !hide;
 });
 nodes.innerHTML=visible.map(n=>{
  const count=counts.get(n.id),isBase=n.id===base.id,isTopic=n.parent===base.id,side=n.side===1?'right':'left';
  const label=escape(n.title);
  const destaque=n.pulse?(n.forgot?' · Com estrela e na Memória':' · Com estrela'):'';
  const texto=hojasError(n,'title',escape,porId.get(n.correccionId))||'<strong><span class="title-text">'+label+'</span></strong>';
  const {titulo:title,aria}=sinalGrupo(grupos,n.id,texto,escape);
  const desc=hojasError(n,'note',escape)||(n.note?`<span class="desc">${escape(n.note)}</span>`:'');
  const orden=etapas.get(n.id);
  const abrirCiclo=!n.ciclo&&!count?'Escribir la primera etapa en el mapa':orden&&n.ciclo?'Abrir subciclo':esCicloCelular(n)?'Abrir ciclo celular':'Abrir ciclo biológico';
  const recorrido=n.parent&&(anclas.has(n.id)||n.ciclo?.enlaces.length);
  const ciclo=recorrido?'<button lang="es" data-do="ver-ciclo" class="bc-ramo" aria-label="Ver ciclo en el mapa" title="Ver ciclo en el mapa">'+icon('cycle')+'</button>':n!==draft?.node&&n.parent&&esCiclo(n)?
   '<button lang="es" data-do="ciclo" class="bc-ramo" aria-label="'+abrirCiclo+'" title="'+abrirCiclo+'">'+icon('cycle')+'</button>':'';
  const numero=orden?'<span class="bc-orden" aria-hidden="true">'+orden+'</span>':'';
  const control=p.personaje&&isTopic&&n!==draft?.node?botonTema(n,label):ciclo||orden?'':icon(n.icon||'flow');
  const accesos=isBase?botonRepaso(p)+(p.personaje&&!p.libre?botonPreguntas(familiaMapa(p)||p.personaje):''):'';
  const content=isBase?`<div class="halo">${retrato(p)}${accesos}</div>${title}`:
    numero+(isTopic?`<div class="label">${control}${title}${ciclo}</div>`:title+ciclo);
  const loss=accionOlvido(missed.has(n.id))+' · '+label;
  const miss=n===draft?.node?'':`<button class="miss-node${details.has(n.id)?' has-details':''}" lang="es" title="${loss}" aria-label="${loss}" aria-pressed="${missed.has(n.id)}">${icon('doubt')}</button>`;
  const flag=n===draft?.node?'':botaoMemoria(n);
  const conectar=draft?'':`<button type="button" class="wire-shortcut" lang="es" title="Conectar con flecha punteada" aria-label="Conectar desde ${label} con flecha punteada" aria-controls="flecha-rapida">${icon('link')}</button>`;
  const image=n.image?'<img src="'+n.image+'" class="custom" alt="" draggable="false">':'';
  const lamina=n===draft?.node?'':laminas.boton(n);
  const toggle=count&&!isBase?`<span class="fold" title="${n.collapsed?'Expandir':'Recolher'} ramo">${n.collapsed?count:icon('minus')}</span>`:'';
  return `<div id="n-${n.id}" class="node ${orden?'etapa-mapa':enCiclo.has(n.id)&&!isBase?'etapa-mapa etapa-ruta':''} ${vertical(n.route?.exit)?'routed':''} ${p.personaje&&isTopic&&n.completo?'tema-listo':''} ${n.pulse?'pulse':''} ${n===draft?.node?'draft':''} ${n.forgot?'forgot':''} ${isBase?'center':isTopic?'branch':'leaf'} ${side}" style="--c:${corVisivel(n)}" data-id="${n.id}" role="button" ${n===draft?.node?'aria-hidden="true" tabindex="-1"':'tabindex="0"'} ${count&&!isBase?'aria-expanded="'+(!n.collapsed)+'"':''} aria-label="${label}${aria}${destaque}${n.note?' · '+escape(n.note):''}">${isBase&&image?'<div class="halo">'+image+accesos+'</div>'+title:(image+content)}${desc}${lamina}${isBase&&p.personaje?avanceCentral(page()):''}${toggle}${flag}${miss}${conectar}${marcaEssencial(n)}</div>`;
 }).join('');
 paintPoints();
 syncPhase(nodes);
 sizes.clear();
 for(const el of nodes.children){
  const id=el.dataset.id,pai=grupos.destinos.get(id),grupo=grupos.membros.get(id);
  dimensionarTitulo(el,porId.get(id));
  if(grupo){el.classList.add('gv-membro');el.style.setProperty('--gv-entrada',grupo.cor)}
  if(pai){el.classList.add('gv-destino');el.style.setProperty('--gv-saida',pai.cor)}
 }
 for(const el of nodes.children)sizes.set(el.dataset.id,{el,w:el.offsetWidth,h:el.offsetHeight});
 renderTabs();reflow(fit,anchorId);memory.draw();indicarDestino();
 if(tool==='tramo')tramo.repintar();
 if(tool==='multi'&&grupo.ativo()){multi.repintar();grupo.repintar()}
 else if(tool==='multi'&&paginaMarcada){
  const ids=multi.marcadas().filter(id=>graph.map.get(id)?.el);
  if(!ids.length&&menuRaton.activo())salirDelMenu();
  else{multi.definir(ids);multi.repintar()}
 }
 bolinha?.atualizar();
 libres.actualizar();
 termos.redesenhou();
 tutor?.atualizar();
 if(pendingFollow){
  if(!draft&&chosen===pendingFollow)followWord(pendingFollow);
  pendingFollow=null;
 }
}
function reflow(fit,anchorId){
 const prior=graph?.map.get(anchorId);
 const presented=projetarRascunho(page(),draft);
 graph=layout(presented,sizes,compact);
 if(draft?.at){
  const q=graph.map.get(draft.node.id);
  if(q){
   q.n.dx=(q.n.dx||0)+draft.at.x-q.x;
   q.n.dy=(q.n.dy||0)+draft.at.y-q.y;
   graph=layout(presented,sizes,compact);
  }
 }
 separarMapa(graph,compact,frame());
 explicaciones.actualizar(graph);
 horizonte.atualizar(graph.visible[0],efeitos.universo);
 if(prior&&!fit)view=anchorBranch(view,prior,graph.map.get(anchorId));
 for(const q of graph.visible){
  const {n,el,x,y}=q,parent=graph.map.get(n.parent);
  const kids=graph.map.get(n.id).kids;
  el.classList.toggle('vertical-exit',kids.some(k=>vertical(k.n.route?.exit)));
  q.inline=kids.length>0&&kids.every(k=>k.n.route?.exit&&k.n.route.exit!=='auto'&&k.n.route.exit!==(n.side===1?'right':'left'));
  el.classList.toggle('fold-inline',q.inline);
  q.nested=!!parent?.n.parent&&parent.n.parent!==root().id;
  el.classList.toggle('nested',q.nested);
  el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('selected',chosen===n.id);
 }
 const vistaAnterior=plane.style.transform;
 drawEdges();
 if(fit)fitAll(undefined,false);else transform();
 const esquecidos=new Set((page().olvidos||[]).filter(o=>!o.text).map(o=>o.topic));
 movimento.organizar(page().id,graph.visible,draft?.node.id,esquecidos,page().nodes,vistaAnterior);
 if(efeitos.universo&&universo)universo.actualizar(page());
}
const curve=(x,y,a,b)=>`M${x} ${y} C${x+(a-x)*.49} ${y},${x+(a-x)*.51} ${b},${a} ${b}`;
const stroke=(d,c,w=2,o=.8,attrs='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" ${attrs}/>`;
const contornos=camadaGrupos(paths);
const trazos=conexiones(paths,board);
let edgeList=[];
const edgeBar=$('#edge-actions');
const reconexion=reconectarVista({
 board,barra:edgeBar,guia:trazos.guia,pagina:page,grafo:()=>graph,lista:()=>edgeList,
 mundo:e=>world(coords(e))
});
let selectedEdge=null;
function clearEdge(){
 if(!selectedEdge)return;
 reconexion.cancelar();
 selectedEdge=null;edgeBar.hidden=true;
 paths.querySelector('.edge-selected')?.classList.remove('edge-selected');
}
function selectEdge(edge){
 const info=identificarFlecha(page(),edge),index=edgeList.indexOf(edge);
 if(!info||index<0)return;
 const {origen,destino,manual}=info;
 recent=null;choose(null);board.focus({preventScroll:true});
 selectedEdge=edge;movimento.realcar(edge);
 paths.querySelector('[data-edge="'+index+'"]').classList.add('edge-selected');
 const label=edgeBar.querySelector('output');
 const corto=s=>s.length>19?s.slice(0,18)+'…':s;
 const sep=manual?' ⇢ ':' → ';
 label.textContent=corto(origen.title)+sep+corto(destino.title);
 label.title=origen.title+sep+destino.title;
 edgeBar.querySelector('[data-do="edit-edge"]').textContent=info.secuencia?'Editar secuencia':edge.item.ciclo?'Editar ciclo':'Trazado';
 reconexion.preparar(edge);
 edgeBar.hidden=false;
}
function cambiarExtremo(edge,extremo){
 if(!edge||!edgeList.includes(edge))return false;
 if(edge!==selectedEdge)selectEdge(edge);
 if(edge!==selectedEdge||!reconexion.iniciar(edge,extremo)){
  clearEdge();return false;
 }
 atajos.ocultar();board.focus({preventScroll:true});
 return true;
}
function soltarConexion(e){
 const cambio=e&&reconexion.soltar(e);
 const rama=typeof selectedEdge?.item==='string',manual=selectedEdge?.item?.b;
 clearEdge();board.focus({preventScroll:true});
 if(!cambio)return;
 if(cambio.error){notify(cambio.error);return}
 const {origen,destino,aplicar}=cambio;
 try{
  commit(aplicar,false,false,rama?origen:undefined);
 }catch(err){notify(err.message);return}
 if(rama)followWord(destino);
 if(manual)trazos.mostrar(origen,destino);
 if(!$('#saved').classList.contains('warn'))notify((rama?'Rama movida':'Conexión actualizada')+' · Ctrl+Z o ⌘Z para deshacer');
}
function edgeAction(erase){
 const edge=selectedEdge;
 if(!edge)return;
 clearEdge();board.focus({preventScroll:true});
 const p=page(),info=identificarFlecha(p,edge);
 if(!info)return;
 const {origen,destino,manual,ancla}=info;
 if(!erase){
  if(info.secuencia)iniciarTramo([],'clic',info.secuencia.id);
  else if(edge.item.ciclo)ciclos.abrir(find(p,edge.node),null,'etapa');
  else editRoute(origen,manual||destino);
  return;
 }
 commit(()=>quitarFlecha(p,edge),false);
 if($('#saved').classList.contains('warn'))return;
 const aparte=ancla&&p.links.some(({a,b})=>a===origen.id&&b===destino.id||a===destino.id&&b===origen.id);
 notify(aparte?'Flecha borrada. Se conserva la conexión manual.':
  manual||ancla||info.secuencia?'Flecha borrada. Podés deshacer con Ctrl+Z o ⌘Z.':'Línea oculta. Usá Conectar para volver a mostrarla.');
}
function editRoute(node,link){
 if(!node)return;
 const p=page();
 openRoutes({p,node,link,modal,box,save:changes=>{
  if(p!==page()){notify('El mapa cambió. Volvé a elegir la rama.');return}
  const moved=changes.some(([item,r])=>item.parent&&(item.route?.exit||'auto')!==(r?.exit||'auto'));
  choose(null);
  commit(()=>{
   for(const [item,r] of changes){
    if(r)item.route=r;else delete item.route;
   }
  },moved||autoFit);
 }});
}
function drawEdges(){
 clearEdge();
 const lights=[];trazos.inicio();
 edgeList=[];
 function target(d,node,item,col,punta){
  const i=edgeList.push({d,node,item,col})-1;
  if(redrawLights)trazos.objetivo(punta?d+' '+punta:d,i);
 }
 let primary=0,secondary=0;
 const redrawLights=!board.classList.contains('dragging');
 if(!redrawLights)explicaciones.mover(graph);
 trazos.parar();
 const raiz=graph.visible[0].n.id,stems=new Set();
 graph.cajas=graph.visible.map(q=>q.box=caja(q,raiz,compact));
 if(!gesture?.entrada)contornos.desenhar(graph,grupos,compact);
 const plan=graph.rutas=planDeRutas(graph.cajas,!redrawLights&&graph.rutas),ramas=[],enlaces=[];
 $('#orbita-mapa').hidden=!tieneOrbitas(page());
 const vista=prepararSecuencias(page(),graph,tramo.activa());
 const flechas=flechasCiclo(graph,compact).filter(({de,a})=>!vista.tramos.has(de+'>'+a));
 const pares=new Set(vista.tramos.keys());
 for(const {de,a,d,punta} of flechas){
  plan.fija(d,graph.map.get(de).box,graph.map.get(a).box,punta);
  pares.add(de+'>'+a);
 }
 for(const link of page().links){
  const {a,b,route}=link;
  if(pares.has(a+'>'+b)||pares.has(b+'>'+a))continue;
  const m=graph.map.get(a),n=graph.map.get(b);
  if(!m?.box||!n?.box)continue;
  const dir=route?.exit&&route.exit!=='auto'?route.exit:naturalSide(m,n);
  const llegada=opposite[dir];
  const margen=link.arrow?margenFlecha(n,llegada):0;
  const d=route&&routePath(edgePort(m,dir),edgePort(n,llegada,margen),dir,route.style);
  if(d)plan.fija(d,m.box,n.box);
  // Ocultar solo el trazo de la rama mientras esté la flecha sobre el mismo par.
  if(link.arrow){
   if(m.n.parent===b)vista.sustituidas.add(a);
   if(n.n.parent===a)vista.sustituidas.add(b);
  }
  enlaces.push({link,m,n,d});
 }
 function tronco(pr,s,color){
  if(stems.has(pr))return;
  stems.add(pr);
  const x=pr.x+s*pr.w/2;
  trazos.lineaRama(`M${x+s*2} ${pr.y} H${x+s*29}`,color,2.4,.96);
 }
 for(const q of graph.visible.slice(1)){
  const {x,y,w,n}=q,s=n.side,pr=graph.map.get(n.parent),top=!pr.n.parent;
  const oculta=!!n.route?.hidden||vista.sustituidas.has(n.id);
  q.el.classList.toggle('no-line',oculta);
  if(oculta)continue;
  const membro=grupos.membros.get(n.id),porRamo=board.dataset.colorMode==='branch';
  const col=porRamo&&membro?membro.cor:corVisivel(n);
  const corPai=porRamo&&grupos.destinos.get(n.parent)?.cor||corVisivel(pr.n);
  if(q.etapa){
   // Los demás pasos reciben únicamente las flechas reales del recorrido.
   if(q.etapa===1){
    const d=entradaCiclo(pr,q,graph.cajas);
    plan.fija(d,pr.box,q.box);
    trazos.lineaRama(d,col,2.6,.9,'se-entrada',n.id);
    target(d,n.id,{ciclo:pr.n.id},col);
   }
   continue;
  }
  const nested=q.nested;
  const movido=q.ajusteX||q.ajusteY||n.dx||n.dy||(!redrawLights&&q.el.style.translate!==pr.el.style.translate);
  const route=n.route,explicit=route&&route.exit!=='auto';
  const lateral=s===1?'right':'left';
  const isLeaf=!top,port=compact?10:12;
  let d;
  const standard=(from,to,side,original)=>route?routePath(from,to,side,route.style):original;
  if(explicit){
   const side=route.exit,vert=vertical(side);
   const from=edgePort(pr,side,2);
   if(nested&&!vert&&side===(pr.n.side===1?'right':'left')){
    const joint=pr.x+s*(pr.w/2+29);
    tronco(pr,s,corPai);
    from[0]=joint;
   }
   if(vert&&nested&&pr.h<=50&&!pr.el.classList.contains('texto-ampliado')&&!pr.n.note&&!pr.n.image&&!pr.n.errorInicial&&!renderedPoints.has(pr.el))from[1]=pr.y+(side==='top'?-1:1)*Math.min(pr.h/2+2,16);
   const to=edgePort(q,opposite[side],isLeaf?(vert?4:port):0);
   if(vert&&isLeaf&&q.h<=50&&!q.el.classList.contains('texto-ampliado')&&!q.n.note&&!q.n.image&&!q.n.errorInicial&&!renderedPoints.has(q.el))to[1]=q.y+(side==='top'?1:-1)*18;
   d=routePath(from,to,side,route.style);
   if(vert&&isLeaf)trazos.punto(to,col);
  }else if(!route&&movido){
   // Los temas desplazados pueden cambiar de punto de salida.
   d=null;
  }else if(compact&&top){
   const a=pr.y+pr.h/2,b=y-q.h/2,off=x>pr.x?65:x===pr.x?0:-65;
   const px=pr.x+off,py=a+14;
   const edge=x>pr.x?x+q.w/2+12:x-q.w/2-12;
   d=standard([px,a],[x,b],'bottom',y<pr.y+pr.h/2+100?`M${px} ${a} C${px} ${py+8} ${x} ${b-14} ${x} ${b}`:
    `M${px} ${a} Q${px} ${py} ${px+off/2} ${py} H${edge} V${y} H${x}`);
  }else if(compact&&pr.n.parent===root().id&&!pr.etapa){
   const dir=q.kids.length||n.collapsed?s:1;
   const a=pr.x-dir*(pr.w/2-6),b=x-dir*(w/2+10);
   d=standard([a,pr.y],[b,y],'bottom',`M${a} ${pr.y} C${a-dir*20} ${pr.y} ${b-dir*8} ${y} ${b} ${y}`);
  }else if(top){
   const a=pr.x+s*57,b=pr.y-pr.h/2+85;
   const end=x-s*w/2;
   d=standard([a,b],[end,y],lateral,`M${a} ${b} C${a+s*86} ${b} ${end-s*62} ${y} ${end} ${y}`);
  }else{
   // O centro do botão de recolher fica 29 px além do texto. Um único
   // traço liga a palavra a esse ponto, de onde partem todas as curvas.
   const rim=pr.x+s*pr.w/2,joint=nested?rim+s*29:rim;
   const end=x-s*(w/2+port);
   d=standard([joint,pr.y],[end,y],lateral,curve(joint,pr.y,end,y));
  }
  const linea=route?plan.fija(d,pr.box,q.box):plan.rama(pr.box,q.box,d);
  ramas.push({q,pr,top,linea,membro,col,corPai});
 }
 plan.resolver();
 for(const {q,pr,top,linea,membro,col,corPai} of ramas){
  const {x,y,w,n,nested}=q,s=n.side,port=compact?10:12;
  const {camino,d}=linea;
  let puntoMovil=false;
  if(camino){
   const fin=camino.at(-1);
   if(!top&&fin.x!==x-(compact&&!nested&&!q.kids.length&&!n.collapsed?1:s)*(w/2+port)){
    puntoMovil=true;
    if(fin.y!==y||!q.kids.length&&!n.collapsed)trazos.punto([fin.x,fin.y],col);
   }
   if(nested&&camino[0].x===pr.x+s*(pr.w/2+29))tronco(pr,s,corPai);
  }else if(nested&&(!n.route||n.route.exit==='auto'))tronco(pr,s,corPai);
  if(puntoMovil!==!!q.puntoMovil){
   q.el.classList.toggle('wire-auto',puntoMovil);
   q.puntoMovil=puntoMovil;
  }else if(redrawLights&&!puntoMovil)q.el.classList.remove('wire-auto');
  if(redrawLights)lights.push(branchLight(d,col,top?primary++:secondary++,top));
  if(top)trazos.lineaRama(d,col,11,.11,'branch-glow');
  if(membro)trazos.lineaRama(d,col,3.5,1,'gv-conexao',n.id);
  else trazos.lineaRama(d,col,top?3.1:nested?2.4:1.8,top?.92:nested?.96:.68,'',n.id);
  target(d,pr.n.id,q.n.id,col);
 }
 for(const {de,a,d,punta,retorno,ancla} of flechas){
  const col=retorno?'#cfb1ff':'#7cebd9';
  trazos.lineaRama(d,col,2.9,.98,'se-flecha');
  trazos.lineaRama(punta,col,3.3,1,'se-punta');
  target(d,de,{ciclo:ancla,de,a},col,punta);
 }
 for(const {link,m,n,d:fija} of enlaces){
  const {a,b}=link,auto=!fija&&plan.enlace(m.box,n.box,true);
  const d=fija||(link.arrow?trazoFlecha(auto,n):auto.d);
  trazos.manual(a,b,d,link.arrow);
  target(d,a,link,link.arrow?'#ffbd78':'#d9d1ff');
 }
 dibujarSecuencias({vista,graph,compact,plan,trazos,target});
 // Las referencias a respuestas correctas no son flechas de la estructura.
 for(const q of graph.visible){
  if(!q.n.correccionId)continue;
  const destino=graph.map.get(q.n.correccionId);
  if(!destino?.box)continue;
  const {d,fin}=plan.enlace(q.box,destino.box,true);
  trazos.lineaRama(d,'#74f5cb',2,.86,'cor-linea');
  trazos.punto([fin.x,fin.y],'#74f5cb');
 }
 trazos.fin(redrawLights);
 if(redrawLights){
  plan.incluirTrazos(graph.bounds);
  mostrarCruce(plan.aviso());
  const layer=$('#lights');
  renderLights(layer,lights);
  movimento.conectar(page().id,edgeList,draft?.node.id);
 }
}
// El aviso queda fuera del plano para que se pueda leer con cualquier zoom.
const avisoCruce=$('#aviso-cruce');
function mostrarCruce(punto){
 graph.conflicto=punto;
 avisoCruce.hidden=!punto;
 if(!punto)return;
 const texto=punto.tipo==='texto'?'Línea sobre una palabra':'Cruce de líneas';
 const label=avisoCruce.querySelector('span');
 avisoCruce.querySelector('button').setAttribute('aria-label',texto+'. Ver en el mapa');
 if(label.textContent!==texto)label.textContent=texto;
}
avisoCruce.querySelector('button').onclick=()=>{
 const punto=graph.conflicto;
 if(!punto)return;
 const {cx,cy}=frame(),z=Math.max(view.z,1);
 autoFit=false;
 view={x:cx-punto.x*z,y:cy-punto.y*z,z};
 transform(true);
 const marca=$('#marca-cruce');
 marca.style.left=cx+'px';marca.style.top=cy+'px';
 movimento.indicar(marca);
 board.focus({preventScroll:true});
};
avisoCruce.querySelector('button:last-child').onclick=()=>{avisoCruce.hidden=true};
function frame(){
 const panel=$('dialog.map-chat[open],dialog.rs-painel[open]');
 const w=panel&&innerWidth>920?Math.min(board.clientWidth,innerWidth-panel.offsetWidth):board.clientWidth,h=board.clientHeight,top=$('#pages').offsetHeight+7;
 const bottom=tool==='tramo'?$('#tramo-bar').offsetHeight+32:board.classList.contains('g-ativo')?$('#multi-bar').offsetHeight+34:h<=460&&!$('#recall').hidden?8:compact?123:innerHeight<530?63:93;
 return {w,h,top,bottom,cx:w/2,cy:(top+h-bottom)/2};
}
function fitAll(scale,suave=true){
 const {w,h,top,bottom,cx,cy}=frame(),b=graph.bounds;
 autoFit=scale===undefined;
 const pad=compact?27:64;
 const z=scale??Math.max(.008,Math.min((w-pad)/b.w,(h-top-bottom-12)/b.h,compact?1.12:1.27));
 view={x:cx-(b.left+b.right)/2*z,y:cy-(b.top+b.bottom)/2*z,z};
 transform(suave);
}
function vistaContinua(){
 movimento.direto();
 pintura.pedir();
}
function transform(suave=false,continua=false){
 pintura.descartar();
 atajos.ocultar();
 const de=movimento.origem(suave);
 const {x,y,z}=view;
 plane.style.transform=`translate(${x}px,${y}px) scale(${z})`;
 if(suave&&!draft&&campoDirecto.hidden)movimento.navegar(de,plane.style.transform);
 else movimento.interromper();
 if(universo)universo.zoom(z);
 explicaciones.zoom(z);
 board.style.backgroundPosition=`${x}px ${y}px,center`;
 const percentual=Math.round(z*100)+'%';
 if($('#pct').textContent!==percentual)$('#pct').textContent=percentual;
 drawMini();positionActions(continua);titles.place();ubicarTeclas();correccion.ubicar();
 if(!continua)termos.reposicionar();
 tutor?.posicionar(continua);
}
function zoom(factor,x,y){
 const botao=x==null||y==null;
 if(botao){const f=frame();x??=f.cx;y??=f.cy}
 const z=clamp(view.z*factor,.008,3);
 autoFit=false;view={x:x-(x-view.x)*z/view.z,y:y-(y-view.y)*z/view.z,z};
 if(botao)transform(true);else vistaContinua();
}
function drawMini(){
 if(!mini.offsetWidth)return;
 const b=graph.bounds,scale=Math.min(148/b.w,80/b.h),tx=86-(b.left+b.right)/2*scale,ty=52-(b.top+b.bottom)/2*scale;
 const {w,h,top,bottom}=frame();
 const xx=x=>x*scale+tx,yy=y=>y*scale+ty;
 // drawEdges cria uma lista nova quando a geometria ou a paleta muda.
 if(miniProjection?.arestas!==edgeList){
  const svg=[],mapa=mini.querySelector('svg');
  svg.push(`<g transform="translate(${tx} ${ty}) scale(${scale})">`,...edgeList.map(e=>stroke(e.d,e.col,1.2/scale,.6)),'</g>');
  for(const q of graph.visible.slice(1)){
   const c=corVisivel(q.n);
   svg.push(`<rect x="${xx(q.x)-6}" y="${yy(q.y)-1.9}" width="12" height="3.8" rx="1.9" fill="${c}" opacity=".95"/>`);
  }
  const r=graph.visible[0];
  svg.push(`<circle cx="${xx(r.x)}" cy="${yy(r.y)}" r="5" fill="${topicColor(r.n.color)}"/>`);
  svg.push('<rect rx="6" fill="#9472ff0c" stroke="#ad98f952"/>');
  mapa.innerHTML=svg.join('');
  miniProjection={scale,tx,ty,arestas:edgeList,visor:mapa.lastElementChild};
 }
 const x1=clamp(xx(-view.x/view.z),4,165),y1=clamp(yy((top-view.y)/view.z),4,96);
 const x2=clamp(xx((w-view.x)/view.z),6,168),y2=clamp(yy((h-bottom-view.y)/view.z),6,100);
 const {visor}=miniProjection;
 visor.setAttribute('x',x1);visor.setAttribute('y',y1);
 visor.setAttribute('width',Math.max(x2-x1,2));visor.setAttribute('height',Math.max(y2-y1,2));
}
let conteudoBarra,alvoBarra;
function positionActions(continua=false){
 const q=graph?.map.get(draft?.node.id||chosen);
 if(!q?.el||tool!=='select'){
  if(!selection.hidden)acoes.fechar();
  selection.hidden=true;
  return;
 }
 const {x,y,z}=view,px=x+q.x*z,py=y+q.y*z;
 const {w,h,top,bottom}=frame();
 if(px<0||py<0||px>w||py>h){acoes.fechar();selection.hidden=true;return}
 if(!continua||q!==alvoBarra){
  const missed=draft?!!draft.missed:tieneOlvido(page(),q.n);
  const action=accionOlvido(missed);
  const pin=`<button class="action-pin" data-do="${draft?'pin-draft':'pin'}" lang="es" title="${action} · Olvidos" aria-pressed="${missed}" aria-label="${action} · Olvidos">${icon(missed?'check':'doubt')}<span>${action}</span></button>`;
  const agrupar=!!q.n.parent||page().nodes.some(n=>n.parent===q.n.id);
  const rotas=agrupar||page().links.some(l=>l.a===q.n.id||l.b===q.n.id);
  const otra=draft?'<button type="button" data-do="otra" class="'+(draft.desde===undefined?'otra-palabra':'otra-etapa')+'" lang="es" title="Guardar y seguir escribiendo al mismo nivel">'+icon('plus')+(draft.ramaLibre?'Otra rama':draft.desde===undefined?'Otra palabra':'Etapa')+'</button>':'';
  const teclado=draft?'<button type="button" data-do="teclas-nodo" aria-controls="teclas-nodo" aria-pressed="'+tecladoDirecto.isOpen()+'" title="Escribir con el mouse" aria-label="Teclado en pantalla">'+icon('keyboard')+'</button>':'';
  const marcas=botaoMemoria(draft?.node||q.n,true)+pin;
  const html=draft?otra+teclado+marcas+
   '<button type="button" data-do="laminas" aria-haspopup="dialog" aria-label="Láminas de memoria" title="Láminas de memoria">'+icon('pen')+'</button>':
   acoesPalavra({no:q.n,ciclo:q.etapa||esCiclo(q.n),etapa:q.etapa,agrupar,rotas,marcas});
  const mesmoNo=alvoBarra?.n.id===q.n.id;
  if(html!==conteudoBarra||!mesmoNo){
   acoes.atualizar(html,mesmoNo);
   conteudoBarra=html;
  }
  alvoBarra=q;
  if(!draft&&selection.classList.contains('ma-escrita')){
   selection.style.removeProperty('left');selection.style.removeProperty('top');
  }
  selection.classList.toggle('ma-escrita',!!draft);
 }
 selection.hidden=false;
 if(!draft)return;
 const ancho=selection.offsetWidth,alto=selection.offsetHeight,boundary=ancho/2+5;
 const colocar=(centro,at)=>{
  selection.style.left=centro+'px';
  selection.style.top=colocarBarra(graph,view,centro,ancho,alto,at,top+alto,h-bottom)+'px';
 };
 // El control para seguir escribiendo queda al lado del campo incluso
 // cuando otra rama haría saltar la barra completa al extremo del mapa.
 const margen=Math.max(q.h*z/2,22)+10;
 const centro=clamp(px,boundary,w-boundary);
 const opciones=[py-margen,py+margen+alto].filter(v=>v>=top+alto&&v<=h-bottom);
 const libre=at=>!graph.espacios.some(r=>x+r.l*z<centro+boundary&&x+r.r*z>centro-boundary&&
  y+r.t*z<at&&y+r.b*z>at-alto);
 const lugar=opciones.find(libre);
 if(lugar!==undefined||!q.etapa)colocar(centro,lugar??opciones[0]??clamp(py-margen,top+alto,h-6));
 else{
  const lado=px+q.w*z/2+ancho+20<w?1:-1;
  const cx=px+lado*(q.w*z/2+boundary+9);
  if(cx>boundary&&cx<w-boundary)colocar(cx,py+alto/2);
  else colocar(centro,opciones[0]??clamp(py-margen,top+alto,h-6));
 }
}
// El satélite sólo recorre su arco al marcar o volver a elegir una palabra.
function reaccionOrbita(el){
 if(!el?.classList.contains('pulse')||!board.matches('.fx-active.fx-orbit'))return;
 el.classList.add('arco-activo');
}
nodes.addEventListener('animationend',e=>{
 if(e.animationName==='map-satellite')e.target.closest('.node')?.classList.remove('arco-activo');
});
function choose(id){
 limpiarGrupo();clearEdge();
 borrado.cancelar();
 board.classList.remove('from-memory');
 if(chosen!==id)graph?.map.get(chosen)?.el?.classList.remove('selected');
 if(id&&id!==chosen){
  const el=graph?.map.get(id)?.el;
  movimento.reagir(el);reaccionOrbita(el);
 }
 chosen=id;
 if(id&&tool==='select'){rapido.escolher(page(),selected());indicarDestino()}
 if(!$('#recall').hidden)memory.draw();
 graph?.map.get(id)?.el?.classList.add('selected');
 positionActions();
 if(tool==='select')tutor?.focar(id);
}
function terminarFlechas(){
 if(!flechaRapida)return;
 choose(null);setTool('select');board.focus({preventScroll:true});
}
barraFlecha.querySelector('button').onclick=terminarFlechas;
// La salida del modo foco también escucha Esc en captura, en document.
window.addEventListener('keydown',e=>{
 if(reconexion.activa()&&e.key==='Escape'&&!e.isComposing){
  e.preventDefault();e.stopPropagation();
  if(gesture?.cambio)endGesture({pointerId:gesture.id,type:'pointercancel'});
  else soltarConexion();
  return;
 }
 if(!flechaRapida||e.key!=='Escape'||e.isComposing||
  e.target.closest('input,textarea,[contenteditable=true]')||
  $('dialog[open],#tela-painel:not([hidden]),#tela-concluir:not([hidden])'))return;
 e.preventDefault();e.stopPropagation();terminarFlechas();
},true);
function setTool(next,rapida=false){
 limpiarGrupo();atajos.ocultar();
 const reajustarGrupo=tool==='multi'&&grupo.ativo()&&!grupoDoMenu;
 clearEdge();
 if(next!=='link')apunte.cancelar();
 if(next==='multi'||tool==='multi'){
  if(tool==='multi'){grupo.terminar();grupoDoMenu=false}
  fecharMarcacao();
  multi.modo(next==='multi');
 }
 if(tool==='tramo')tramo.cancelar();
 $('.shelf.tools').hidden=next==='multi'||next==='tramo'||next==='corregir';
 tool=next;
 tutor?.posicionar();
 for(const key of ['select','hand','link'])$('.tools [data-do="'+key+'"]').setAttribute('aria-pressed',String(key===tool));
 board.classList.toggle('linking',tool==='link'||tool==='corregir');board.classList.toggle('hand',tool==='hand');
 flechaRapida=next==='link'&&rapida;
 board.classList.toggle('quick-wire',flechaRapida);
 barraFlecha.hidden=!flechaRapida;
 $('#hint').hidden=tool!=='link'||flechaRapida;
 $('#hint').textContent=chosen?'Escolha o destino · Repita a ligação para remover':'Toque em dois tópicos ou arraste de um ao outro';
 if(reajustarGrupo&&autoFit)fitAll();
 positionActions();
}
function modal(title,content,submit,accept='Salvar',danger=false,lang='pt-BR'){
 box.lang=lang;
 box.innerHTML=`<form><div class="row"><h2 id="heading">${escape(title)}</h2><span class="space"></span><button type="button" data-close aria-label="${lang==='es-AR'?'Cerrar':'Fechar'}">${icon('close')}</button></div>
  ${content}${submit?`<div class="actions"><button type="button" data-close>Cancelar</button><button class="${danger?'danger':'primary'}" type="submit">${accept}</button></div>`:''}</form>`;
 for(const b of box.querySelectorAll('[data-close]'))b.onclick=()=>box.close();
 box.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  if(submit&&submit()!==false)box.close();
 };
 if(!box.open)box.showModal();
 const input=box.querySelector('input:not([type=hidden],[type=checkbox],[type=radio])');
 if(input){input.focus();input.select()}
}
const titleInput=(value,caption='Título')=>`<label for="title">${caption}</label><input id="title" required maxlength="120" pattern=".*\\S.*" autocomplete="off" value="${escape(value)}" placeholder="Escreva uma palavra ou ideia">`;
function swatch(el,options,current,onchange){
 el.innerHTML=options.map(([k,name,body])=>`<button title="${name}" aria-label="${name}" type="button" data-value="${k}" aria-pressed="${k===current}">${body}</button>`).join('');
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  for(const item of el.children)item.setAttribute('aria-pressed',String(item===b));
  onchange(b.dataset.value);
 };
}
function voice(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const mic=$('#mic');
 if(!Speech||!mic)return;
 mic.hidden=false;let recorder=null;
 const note=$('#note');
 mic.onclick=()=>{
  if(recorder){recorder.stop();return}
  try{
   recorder=new Speech();recorder.lang='pt-BR';recorder.interimResults=false;
   recorder.onresult=e=>{
    const phrase=e.results[0][0].transcript;
    note.setRangeText((note.value?' ':'')+phrase,note.selectionStart,note.selectionEnd,'end');note.focus();note.dispatchEvent(new Event('input',{bubbles:true}));
   };
   recorder.onend=()=>{mic.classList.remove('talking');mic.lastChild.textContent='Ditar';recorder=null};
   recorder.onerror=()=>{$('#micHelp').hidden=false};
   recorder.start();mic.classList.add('talking');mic.lastChild.textContent='Parar';
  }catch{recorder=null;$('#micHelp').hidden=false}
 };
 box.addEventListener('close',()=>recorder?.abort(),{once:true});
}
function editNode(node=null,parent=selected()||root(),preset='',point=null){
 const pendingMarks=new Map();
 // Una ficha nueva o en edición aún puede cancelarse. Publicar sus láminas
 // en la misma operación que el título, solo al aceptar el formulario.
 const fichaLaminaTemporal={id:node?.id||uid(),parent:node?node.parent:parent.id,...camposLaminas(node)};
 const isRoot=node===root(),isBranch=(node?node.parent:parent.id)===root().id;
 const colorIndex=page().nodes.filter(n=>n.parent===root().id).length%colors.length;
 let color=node?.color??(isBranch?colorIndex:parent.color),avatar=page().avatar;
 const automatica=corAutomatica(efeitos.colorMode,isBranch);
 const label=isRoot?'Editar página':node?'Editar tópico':isBranch?'Novo tópico':'Novo subtópico';
 const extra=preset?'Resposta do ChatGPT':'';
 const guesses=!page().libre&&!familiaMapa(page())&&isBranch&&!node&&!preset?['Morfologia','Ciclo biológico','Transmissão','Hospedeiros'].filter(t=>!page().nodes.some(n=>n.parent===parent.id&&n.title===t)):[];
 modal(label,
  (node?'':`<div class="origin">Em ${escape(parent.title)}</div>`)+titleInput(node?.title||extra)+
  (guesses.length?`<div id="quick">${guesses.map(t=>`<button type="button">${t}</button>`).join('')}</div>`:'')+
  `<div class="row inline"><label for="note">Anotação</label><button id="mic" type="button" hidden>${icon('mic')}<span>Ditar</span></button></div>
   <textarea id="note" maxlength="16000" placeholder="O que você quer lembrar?">${escape(node?.note??preset)}</textarea>
   <p hidden id="micHelp">Não foi possível iniciar a voz. Confira a permissão do microfone ou dite pelo teclado.</p>
   <div id="edit-marks" lang="es"></div>`+
  (isRoot&&(page().personaje||page().libre)?'':isRoot?'<label>Personagem do jogo</label><div id="portraits" class="swatches"></div>':
   automatica?'<p>'+(efeitos.colorMode==='tones'?'O tom segue a cor do tema principal.':'A cor segue a opção escolhida em <b>Efeitos</b>.')+' Para mudar só este tópico, use <b>Por ramo</b>.</p>':
   '<label>Cor do tópico</label><div id="colors" class="swatches"></div>'),()=>{
   const title=$('#title').value.trim(),note=$('#note').value.trim();
   if(!title||note.length>16000)return false;
   const antes=node&&{title:node.title,note:node.note};
   commit(()=>{
    if(node){
     if(node.color!==color){
      const ids=descendants(page(),node.id);
      page().nodes.filter(q=>ids.has(q.id)&&q.color===node.color).forEach(q=>q.color=color);
     }
     if(node.title!==title)delete node.correccionId;
     if(fichaLaminaTemporal.laminas)Object.assign(node,camposLaminas(fichaLaminaTemporal));
     else delete node.laminas;
     Object.assign(node,{title,note,color});if(isRoot)page().avatar=avatar;
    }else{
     const look={'Morfologia':'scope','Ciclo biológico':'cycle','Hospedeiros':'host','Transmissão':'flow'};
     const child=makeNode(page(),parent,title,note,{id:fichaLaminaTemporal.id,...camposLaminas(fichaLaminaTemporal),color,icon:Object.hasOwn(look,title)?look[title]:'note'});
     if(!point)ubicarRama(child);
     if(point&&isBranch&&!compact)child.side=point.x<0?-1:1;
     chosen=child.id;
     if(pendingMarks.get(null))setOlvido(page(),child,true);
    }
    for(const [item,value] of pendingMarks)if(item)setOlvido(page(),item,value);
   },!point);
   if(point){
    const item=graph.map.get(chosen);
    item.n.dx=point.x-item.x;item.n.dy=point.y-item.y;
    reflow(false);persist();
   }
   termos.escrever(node||selected(),antes);
  },node?'Salvar':'Adicionar');
 for(const el of [$('#title'),$('#note')])laminas.formulario(el,fichaLaminaTemporal,$('#title'));
 controlesOlvido($('#edit-marks'),page(),node,{toggle:(item,value)=>pendingMarks.set(item,value)});
 if(isRoot&&page().libre)$('#title').setAttribute('data-titulo-libre','');
 if(isRoot&&(page().personaje||page().libre)){voice();return}
 if(isRoot){
  const names=['Chagasico','Taquizoíto','Influenza','Gato','Ovo','Barbeiro','Sem personagem'];
  swatch($('#portraits'),portraits.map((av,i)=>[av,names[i],thumb(av)]),avatar,x=>avatar=x);
 }else if(!automatica){
  swatch($('#colors'),colors.map((c,i)=>[i,nomesCores[i],`<span style="--c:${topicColor(i)}"></span>`]),color,x=>color=Number(x));
 }
 for(const b of $$('#quick button'))b.onclick=()=>{$('#title').value=b.textContent;$('#note').focus()};
 voice();
}
function abrirPaginaNueva(p,origen){
 titles.finish(true);memory.stop();setTool('select');
 commit(()=>{book.pages.push(p);book.current=p.id;chosen=null});
 navegacion.registrar(origen);
}
function nuevoMapaLibre(origen){
 let creado=false,inicio;
 titles.finish(true);
 modal('Mapa libre',`<div lang="es" id="nuevo-libre">
  <label for="title">Tema central</label>
  <input id="title" required maxlength="120" pattern=".*\\S.*" autocomplete="off"
   data-titulo-libre placeholder="Ej. Historia del arte" aria-describedby="libre-detalle">
  <div id="libre-pdf" class="rec-msg" aria-live="polite"></div>
  <section id="inicio-esquema" hidden>
   <label><input type="checkbox" id="con-esquema" checked> Incluir la estructura sugerida</label>
   <ul aria-live="polite"></ul>
  </section>
  <p id="libre-detalle">Podés personalizar cada rama. Sin iniciar sesión, el mapa se guarda en este navegador.</p>
 </div>`,()=>{
  const title=$('#title').value.trim();
  if(!title)return false;
  const incluir=inicio&&inicio.p.nodes[0].title===title&&$('#con-esquema').checked;
  let nueva;
  try{nueva=incluir?crearConEsquema(inicio):mapaLibre(title)}
  catch(e){$('#libre-pdf').textContent=e.message;return false}
  abrirPaginaNueva(nueva,origen);
  creado=true;
  if(!incluir&&!$('#saved').dataset.falhaLocal)notify('Doble clic en el fondo para agregar tu primera rama.');
 },'Crear mapa',false,'es-AR');
 const mostrarInicio=()=>{
  const usar=inicio&&$('#con-esquema').checked;
  $('#inicio-esquema ul').hidden=!usar;
  $('#box button[type="submit"]').textContent=usar?'Crear con '+inicio.acciones.length+' nodos':'Crear mapa';
 };
 $('#con-esquema').onchange=mostrarInicio;
 $('#title').addEventListener('input',e=>{
  const titulo=e.target.value.trim();
  $('#libre-pdf').textContent=memory.prever(titulo);
  inicio=inicioDeMapa(titulo);
  $('#inicio-esquema').hidden=!inicio;
  $('#inicio-esquema ul').innerHTML=inicio?listaDeRamas(inicio.p,inicio.acciones).map(t=>'<li>'+escape(t)+'</li>').join(''):'';
  mostrarInicio();
 });
 if(origen)box.addEventListener('close',()=>{
  if(!creado&&!box.open)fichas.abrir('mapas',origen);
 },{once:true});
}
function duplicarPagina(){
 const options=book.pages.map(p=>`<option value="${p.id}" ${p===page()?'selected':''}>${escape(rootOf(p).title)}</option>`).join('');
 modal('Duplicar página',titleInput(root().title.slice(0,110)+' · cópia','Tema central')+
  `<label for="mode">Como começar</label><select id="mode"><option value="empty">Mapa libre · en blanco</option><option value="template">Reutilizar só os ramos principais</option><option value="all" selected>Copiar uma página inteira</option></select>
  <div id="sourceWrap"><label for="source">Copiar de</label><select id="source">${options}</select></div>`,()=>{
   const title=$('#title').value.trim();if(!title)return false;
   const src=book.pages.find(p=>p.id===$('#source').value);
   abrirPaginaNueva(copyPage(src,title,$('#mode').value));
  },'Criar página');
 $('#mode').onchange=e=>$('#sourceWrap').hidden=e.target.value==='empty';
}
function reuse(){
 const into=selected()||root();
 const available=book.pages.filter(p=>p.nodes.length>1);
 if(!available.length){notify('Adicione um tópico antes de reutilizar um ramo.');return}
 const defaultPage=available.find(p=>p!==page())||available[0];
 const opts=available.map(p=>`<option value="${p.id}" ${p===defaultPage?'selected':''}>${escape(rootOf(p).title)}</option>`).join('');
 const src=()=>available.find(p=>p.id===$('#source').value);
 modal('Reutilizar um ramo',`<p>Uma cópia independente vai entrar em <b>${escape(into.title)}</b>.</p>
  <label for="source">Página de origem</label><select id="source">${opts}</select><label for="branch">Tópico e subtópicos</label><select id="branch"></select>`,
  ()=>commit(()=>{chosen=copyBranch(src(),$('#branch').value,page(),into).id}),'Copiar ramo');
 const fill=()=>$('#branch').innerHTML=src().nodes.slice(1).map(n=>`<option value="${n.id}">${escape(n.title)}${n.parent===rootOf(src()).id?'':' · '+escape(find(src(),n.parent).title)}</option>`).join('');
 $('#source').onchange=fill;fill();
}
const barraMulti=$('#multi-bar'),menuRaton=menuSeleccion(board,barraMulti);
let grupoDoMenu=false;
const botonesRaton=$$('#multi-bar [data-raton]');
function actualizarMenuRaton(){
 const estado=accionesRaton(page(),graph,multi.marcadas());
 for(const b of botonesRaton){
  const clave=b.dataset.raton;
  b.disabled=!estado[clave];
  if(clave==='pulse')b.setAttribute('aria-pressed',estado.marcado);
  if(clave==='subciclo')b.setAttribute('aria-label',estado.abrir?'Abrir subciclo':'Adicionar subciclo');
 }
}
const multi=seleccionMultiple({
 board,grafo:()=>graph,barra:$('#multi-bar'),marco:$('#multi-marco'),cancelar:()=>borrado.cancelar(),
 aoMudar:(ids,arrastando)=>{
  if(!arrastando)atajos.ocultar();
  bolinha?.contar(ids.size);
  $('#ba-juntar').disabled=ids.size<2;
  $('#ba-limpar').disabled=!ids.size;
  grupo.atualizar(ids,arrastando);
  if(!arrastando&&!grupo.ativo()){
   if(menuRaton.activo())actualizarMenuRaton();
   else $('#tamano-varias').innerHTML=controlesTamano(multi.seleccion(page()));
  }
 },
 permitido:n=>!grupo.ativo()||!graph.map.get(n.id)?.etapa
});
const grupo=grupoNoMapa({
 pagina:page,grafo:()=>graph,board,barra:$('#multi-bar'),multi,guardar:guardarGrupo,avisar:notify
});
board.addEventListener('pointerover',e=>{
 if(grupo.intervalo())grupo.prever(e.target.closest('.node')?.dataset.id);
});
board.addEventListener('pointerleave',()=>grupo.prever());
const tramo=tramoEnMapa({
 board,barra:$('#tramo-bar'),page,grupos:()=>grupos,grafo:()=>graph,editar:secuencia,salir:()=>setTool('select'),
 // Los pasos no cambian tamaños ni posiciones. Conservar la captura, el foco y el zoom.
 escribiendo:()=>draft?.libre||draft?.ramaLibre,
 enRama:()=>draft?.ramaLibre,
 escribirRama:()=>{
  if(tool!=='tramo'||!tramo.vigente())return;
  // Al alternar el tipo de entrada, confirmar el texto antes de elegir el origen.
  if(draft)titles.finish(true);
  const padre=find(page(),tramo.ultimo());
  if(padre)ramaLibre(padre);
 },
 escribir:()=>{
  if(draft?.ramaLibre)titles.finish(true);
  if(!draft)escribirPaso();
  else if(campoDirecto.value.trim())titles.finish(true,false,'Enter');
  else campoDirecto.focus({preventScroll:true});
 },
 terminarTexto:()=>{if(draft?.libre||draft?.ramaLibre)titles.finish(true)},
 commit:change=>registrarCambio(change),redibujar:()=>{drawEdges();drawMini()},
 fallo:()=>!!$('#saved').dataset.falhaLocal,
 notify:msg=>{if(!$('#saved').dataset.falhaLocal)notify(msg)}
});
function iniciarTramo(ids=[],modo='clic',idRuta=null){
 titles.finish(true);flushTitle();memory.lists.cancel();recent=null;
 // Una sincronización que llegue antes del primer paso ya debe respetar esta ficha.
 if(!loadError)retomadaMapa.escolher(page());
 choose(null);setTool('tramo');tramo.activar(ids,modo,idRuta);
}
function fecharMarcacao(){
 menuRaton.cerrar();barraMulti.classList.remove('trazando');
 paginaMarcada=null;
 board.classList.remove('ba-marcando','ba-par');
 $('#multi-bar').classList.remove('ba-multi');
}
function palavrasMarcadas(){
 return tool==='multi'?multi.marcadas():selected()?.parent?[chosen]:[];
}
function comandoRapido(chave){
 if(gesture||pinch||tramo.ocupado())return;
 titles.finish(true);flushTitle();
 if(chave==='termos'){termos.abrir();return}
 if(chave==='essenciais'){
  verEssenciais({page,modal,escape,localizarPalabra:n=>{
   if(correccion.origen())correccion.cancelar();
   memory.lists.cancel();
   localizarPalabra(n);
   graph.map.get(n.id)?.el?.focus({preventScroll:true});
  }});
  return;
 }
 if(correccion.origen())correccion.cancelar();
 const ids=palavrasMarcadas();
 const focar=()=>board.focus({preventScroll:true});
 if(chave==='ver'){fitAll();focar();return}
 if(chave==='desfazer'){act('undo');focar();return}
 if(!loadError)retomadaMapa.escolher(page());
 if(chave==='tramo'){
  if(tool!=='tramo')iniciarTramo(ids.length?ids:chosen?[chosen]:[]);
  focar();return;
 }
 if(chave==='ligar'){
  if(ids.length>2){notify('Escolha duas palavras para conectar.');return}
  if(ids.length===2&&page().links.some(l=>ids.includes(l.a)&&ids.includes(l.b))){
   notify('Essas palavras já estão conectadas.');focar();return;
  }
  const anterior=selected();
  act('link');
  if(tool==='link'){
   if(ids.length)choose(ids[0]);else if(anterior)choose(anterior.id);
   if(ids.length===2)tap(find(page(),ids[1]));
   else notify(chosen?'Toque no destino da ligação.':'Toque em duas palavras para conectar.');
  }
  focar();return;
 }
 if((chave==='multi'&&paginaMarcada)||(chave==='unir'&&grupo.direto())){
  setTool('select');focar();return;
 }
 memory.lists.cancel();recent=null;
 choose(null);setTool('multi');
 board.classList.add('ba-marcando');
 if(chave==='unir'){
  board.classList.add('ba-par');
  grupo.juntar(ids);
 }else{
  paginaMarcada=page().id;
  $('#multi-bar').classList.add('ba-multi');
  multi.definir(ids);
 }
 focar();
}
$('#ba-juntar').onclick=()=>comandoRapido('unir');
$('#ba-limpar').onclick=()=>{multi.definir([]);board.focus({preventScroll:true})};
function iniciarMultiple(n){
 const previo=selected();
 titles.finish(true);flushTitle();memory.lists.cancel();recent=null;
 choose(null);setTool('multi');
 if(previo?.parent&&graph.map.get(previo.id)?.el)multi.alternar(previo);
 if(n?.parent&&n!==previo)multi.alternar(n);
 board.focus({preventScroll:true});
}
function limpiarGrupo(){
 if(!grupoElegido)return;
 grupoElegido=null;borrado.cancelar();
 for(const el of board.querySelectorAll('.grupo-elegido'))el.classList.remove('grupo-elegido');
 if($('#notice').classList.contains('grupo-elegido'))$('#notice').hidden=true;
}
function elegirGrupo(id){
 recent=null;flushTitle();choose(null);board.focus({preventScroll:true});
 const g=grupos.destinos.get(id),etiqueta=graph.map.get(id)?.el?.querySelector('.gv-pasta');
 if(!g||!etiqueta)return;
 grupoElegido=g;
 etiqueta.classList.add('grupo-elegido');
 for(const el of board.querySelectorAll('.gc-grupo')){
  if(el.dataset.grupo===id)el.classList.add('grupo-elegido');
 }
 notify(resumoGrupo(g)+' · Delete ×2 para borrar');
 $('#notice').classList.add('grupo-elegido');
}
const borrado=borradoDoble({
 avisar(n,cantidad,control){
  let anotadas=0;
  if(page().explicaciones?.length){
   const ids=new Set([n].flat().map(item=>item.id));
   for(const item of page().nodes)if(ids.has(item.parent))ids.add(item.id);
   anotadas=page().explicaciones.filter(e=>ids.has(e.nodo)).length;
  }
  const aviso=anotadas?' Incluye '+anotadas+(anotadas===1?' explicación.':' explicaciones.'):'';
  if(grupoElegido){
   const g=grupoElegido,total=n.length+cantidad;
   const nombre=g.pai.title.length>36?g.pai.title.slice(0,35)+'…':g.pai.title;
   const alcance=n[0].id===g.pai.id?'«'+nombre+'»':'el grupo '+g.codigo+' de «'+nombre+'»';
   const cuenta=total===1?'1 elemento':total+' elementos';
   notify('Volvé a pulsar '+(control==='Delete'?'Delete':'⌫')+' para borrar '+alcance+' ('+cuenta+').'+aviso+' Esc cancela.');
   for(const el of board.querySelectorAll('.grupo-elegido'))el.classList.add('borrar-pendiente');
   $('#notice').classList.add('borrar-pendiente');
   return;
  }
  if(Array.isArray(n)){
   const gesto=control==='papelera'?'Clique de novo em Apagar':'Pressione '+(control==='Delete'?'Delete':'⌫')+' novamente';
   const extras=cantidad?' e '+cantidad+(cantidad===1?' subtópico':' subtópicos'):'';
   const itens=n.length===1?'1 palavra selecionada':n.length+' palavras selecionadas';
   notify(gesto+' para apagar '+itens+extras+'.'+aviso+' Esc cancela.');
   for(const item of n)graph.map.get(item.id).el.classList.add('borrar-pendiente');
   barraMulti.classList.add('borrar-pendiente');
   $('#notice').classList.add('borrar-pendiente');
   return;
  }
  const gesto=control==='papelera'?'Tocá otra vez la papelera':'Volvé a pulsar '+(control==='Delete'?'Delete':'⌫');
  const hijos=cantidad?' y '+cantidad+(cantidad===1?' subtema':' subtemas'):'';
  const nombre=n.title.length>50?n.title.slice(0,49)+'…':n.title;
  notify(gesto+' para borrar «'+nombre+'»'+hijos+'.'+aviso+' Esc cancela.');
  for(const el of [graph.map.get(n.id).el,selection,$('#notice'),$('#map-title-editor')])
   el.classList.add('borrar-pendiente');
 },
 limpiar(){
  if($('#notice').classList.contains('borrar-pendiente'))$('#notice').hidden=true;
  for(const el of $$('.borrar-pendiente'))el.classList.remove('borrar-pendiente');
 },
 borrar(p,n){
  titles.finish(false);chosen=null;recent=null;
  const ramas=Array.isArray(n)?n:[n];
  termos.apagar(ramas);
  if(tool==='multi')setTool('select');
  commit(()=>{for(const rama of ramas)removeBranch(p,rama.id)},autoFit);
  board.focus({preventScroll:true});
  if(!$('#saved').classList.contains('warn'))notify('Borrado. Podés deshacer con Ctrl+Z o ⌘Z.');
 }
});
function borrarSeleccion(control){
 if(draft||gesture||grupo.ativo()||memory.lists.isPicking())return;
 if(selectedEdge){edgeAction(true);return}
 if(tool==='select'&&grupoElegido){
  borrado.pulsar(page(),raicesParaBorrar(page(),grupos,grupoElegido),control);
  return;
 }
 if(tool==='multi')borrado.pulsar(page(),multi.seleccion(page()),control);
 else if(tool==='select'&&graph?.map.get(chosen)?.el)borrado.pulsar(page(),selected(),control);
}
window.addEventListener('blur',borrado.cancelar);
document.addEventListener('pointerdown',e=>{
 limpiarGrupo();
 if(!edgeBar.contains(e.target)&&!(reconexion.activa()&&board.contains(e.target)&&e.button===0))clearEdge();
 if(!e.target.closest('[data-do="delete"]'))borrado.cancelar();
},true);
document.addEventListener('keydown',e=>{
 if(e.key!=='Delete'&&e.key!=='Backspace'||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)borrado.cancelar();
},true);
document.addEventListener('input',borrado.cancelar,true);
function erasePage(){
 const n=root(),p=page();
 if(book.pages.length===1){notify('Crie outra página antes de excluir a última.');return}
 const size=descendants(p,n.id).size-1;
 const hayResguardo=book.resguardos?.some(q=>q.personaje===p.personaje);
 modal('Excluir página?',`<p>Remover <b>${escape(n.title)}</b>${size?' e '+size+' subtópico'+(size===1?'':'s'):''}? Você pode desfazer esta ação.</p>${hayResguardo?'<p lang="es">Un apunte anterior quedará como ficha de trabajo.</p>':''}`,()=>{
  if(p!==page()){notify('La ficha cambió. Volvé a abrir el menú.');return}
  suspendStudy(p);
  chosen=null;commit(()=>{
   const index=book.pages.indexOf(p);book.pages.splice(index,1);book.current=book.pages[Math.max(0,index-1)].id;
   if(hayResguardo)book=libroDeTrabajo(libroCompleto(book),book.pages);
  });
 },'Excluir',true);
}
function verResguardos(){
 const lista=book.resguardos||[];
 const filas=lista.map(p=>{
  const muestra=p.explanation||p.explicaciones?.[0]?.texto||p.nodes.find(n=>n.note)?.note||p.memory?.find(m=>m.text)?.text||
   p.nodes.filter(n=>n.parent&&n.parent!==rootOf(p).id).slice(-4).map(n=>n.title).join(' · ');
  return `<button type="button" data-resguardo="${p.id}">${retrato(p)}
   <span><strong>${escape(rootOf(p).title)}</strong><small>${resumoVersao(p)}</small>
   ${muestra?'<small>'+escape(muestra.slice(0,110))+'</small>':''}</span></button>`;
 }).join('');
 modal('Recuperar apuntes',`<div lang="es"><p>Estos apuntes quedaron guardados aparte. Elegí uno para revisarlo antes de usarlo.</p>
  <div class="results resguardos">${filas}</div><button type="button" id="regresar-copias">Volver</button></div>`);
 $('#regresar-copias').onclick=backup;
 box.querySelector('.resguardos').onclick=e=>{
  const id=e.target.closest('[data-resguardo]')?.dataset.resguardo;
  if(!id)return;
  const ficha=lista.find(p=>p.id===id);
  const activa=book.pages.find(p=>p.personaje===ficha.personaje);
  if(!book.resguardos?.includes(ficha)||!activa){backup();return}
  const vista=outline(ficha,rootOf(ficha).id);
  modal('¿Usar estos apuntes?',`<div lang="es"><p>La ficha actual de <b>${escape(rootOf(activa).title)}</b> quedará guardada acá. Podés recuperarla cuando quieras.</p>
   <details open><summary>${resumoVersao(ficha)}</summary><div class="vista-apuntes">${escape(vista)}
${escape(ficha.explanation)}
${escape(ficha.memory.map(m=>m.text).filter(Boolean).join('\n'))}</div></details>
   <button type="button" id="volver-resguardos">Volver</button></div>`,()=>{
    if(!book.resguardos?.includes(ficha)||!book.pages.includes(activa)){
     notify('La ficha cambió. Revisá los apuntes nuevamente.');backup();return false;
    }
    memory.stop();setTool('select');
    commit(()=>{suspendStudy(activa);recuperarFicha(book,ficha);chosen=null});
    notify('Ficha recuperada. Podés deshacer el cambio.');
   },'Usar esta ficha');
  $('#volver-resguardos').onclick=verResguardos;
 };
}
function search(anterior){
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 modal('Buscar nos mapas',`<input type="search" id="query" aria-label="Buscar" placeholder="Tópico ou palavra das notas"><div id="hits" class="results"></div>`);
 const fill=()=>{
  const query=clean($('#query').value.trim()),results=[],labels=rotulosDePagina();
  for(const p of book.pages){
   for(const n of p.nodes){
    if(clean(n.title+' '+n.note).includes(query))results.push({p,n});
   }
  }
  $('#hits').innerHTML=results.slice(0,200).map(({p,n},i)=>`<button type="button" data-hit="${i}">${retrato(p)}<span>${escape(n.title)}<small>${n===rootOf(p)?(p.nodes.length-1)+' tópicos':escape(rootOf(p).title)}${labels.has(p)?' · '+labels.get(p):''}</small></span></button>`).join('')||'<p>Nenhum resultado.</p>';
  $('#hits').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const origen={tipo:'busqueda',texto:$('#query').value,scroll:$('#hits').scrollTop};
   const {p,n}=results[+b.dataset.hit];
   if(!book.pages.includes(p)){fill();return}
   box.close();
   for(let at=find(p,n.parent);at;at=find(p,at.parent))at.collapsed=false;
   openPage(p.id,origen);
   choose(n.id);const item=graph.map.get(n.id);
   if(view.z<.95){
    const f=frame();view={x:f.cx-item.x,y:f.cy-item.y,z:1};autoFit=false;transform(true);
   }
  };
 };
 if(anterior)$('#query').value=anterior.texto||'';
 $('#query').oninput=fill;fill();
 if(anterior)$('#hits').scrollTop=anterior.scroll||0;
 box.querySelector('form').onsubmit=e=>{e.preventDefault();$('#hits button')?.click()};
}
function confirmarUniao(calcular,selecionadas,mensagem){
 const ativa=book.current;
 return ()=>{
  const atuais=calcular(libroCompleto(book),temConversaLocal);
  if(ativa!==book.current||atuais.size!==selecionadas.size||[...atuais].some(id=>!selecionadas.has(id))){
   notify('Os mapas mudaram. Confira as cópias novamente.');backup();return false;
  }
  commit(()=>{
   const completo=libroCompleto(book);
   completo.pages=completo.pages.filter(p=>!atuais.has(p.id));
   book=libroDeTrabajo(completo,book.pages);
  },false);
  notify(mensagem);
 };
}
function backup(){
 const completo=libroCompleto(book);
 const repetidas=copiasIguais(completo,temConversaLocal);
 const posicoes=outrasPosicoes(completo,temConversaLocal);
 const iguales=copiasDaFicha(completo,temConversaLocal);
 const resumo=repetidas.size?
  `<button type="button" id="unify">${icon('pages')}Revisar cópias idênticas (${repetidas.size})</button>`:
  posicoes.size?'':`<p class="map-clean">${icon('check')} Nenhuma cópia idêntica para unir.</p>`;
 modal('Salvamento e cópias',`<section class="mv-conta" id="mv-conta"></section>
  <div class="results">
  ${book.resguardos?.length?`<button type="button" lang="es" id="resguardos">${icon('history')}Recuperar apuntes</button>`:''}
  <button type="button" id="download">${icon('download')}Exportar todos os mapas (.json)</button>
  <button type="button" id="import">${icon('upload')}Importar mapas</button>
  ${resumo}
  ${iguales.size&&!posicoes.size&&!repetidas.size?`<button type="button" lang="es" id="copias-ficha">${icon('pages')}Revisar copias con los mismos apuntes</button>`:''}
  ${posicoes.size?`<button type="button" id="unify-layout">${icon('pages')}Revisar outras posições desta ficha (${posicoes.size})</button>`:''}</div><small>Importações pulam páginas idênticas. Conecte o acervo uma vez por navegador. Os PDFs acompanham o tema central.</small>`);
 if($('#resguardos'))$('#resguardos').onclick=verResguardos;
 if($('#copias-ficha'))$('#copias-ficha').onclick=()=>{
  modal('¿Unir las copias?',`<p lang="es">Se conserva la ficha abierta de <b>${escape(root().title)}</b> y se retiran ${iguales.size} copias con los mismos apuntes, marcas e historial. Solo cambian la posición o las ramas plegadas. Podés deshacerlo.</p>`,
   confirmarUniao(copiasDaFicha,iguales,'Copias reunidas.'),'Unir copias');
 };
 const painel=$('#mv-conta');
 if(conPlan)void painelComputador(painel,{parar:()=>{
  sync?.stop();
  mostrarEstado('signin','Sincronizar com o site');
 }});
 else{
  void painelSite(painel,estatico);
  const codigo=$('meta[name="atlas-edicao"]')?.content;
  if(codigo&&/^[a-f0-9]{12}$/.test(codigo)){
   const versao=document.createElement('small');
   versao.textContent='Edição '+codigo;
   painel.after(versao);
  }
 }
 if(posicoes.size)$('#unify-layout').onclick=()=>{
  modal('Manter esta disposição?',`<p>Você vai manter a ficha aberta de <b>${escape(root().title)}</b> e remover ${posicoes.size===1?'uma cópia':posicoes.size+' cópias'} em que só muda a posição dos tópicos.</p>
   <p>As anotações, as marcas e o histórico são iguais. Você pode desfazer com Ctrl+Z.</p>`,
   confirmarUniao(outrasPosicoes,posicoes,'Disposição da ficha aberta mantida.'),'Manter esta disposição');
 };
 if(repetidas.size)$('#unify').onclick=()=>{
  const lista=completo.pages.filter(p=>repetidas.has(p.id));
  modal('Unir cópias idênticas?',`<p>Uma página de cada grupo vai ficar no mapa. As páginas com anotações diferentes, sessões em andamento ou conversas locais ficam separadas.</p>
   <ul>${lista.map(p=>'<li>'+escape(rootOf(p).title)+'</li>').join('')}</ul>
   <p>Você pode desfazer com Ctrl+Z.</p>`,
   confirmarUniao(copiasIguais,repetidas,'Cópias idênticas reunidas.'),'Unir cópias');
 };
 $('#download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(studyBackup(guardadoLocal(book)),null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='Atlas-Viral-Mapas.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
 };
 $('#import').onclick=()=>$('#file').click();
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 box.close();
 try{
  if(file.size>10000000)throw Error();
  const data=JSON.parse(await file.text());
  const {novas,ignoradas,repaso}=importarPaginas(libroCompleto(book),data);
  if(repaso){
   book.repaso={...book.repaso,...repaso};
   if(!novas.length){persist();notify('Revisão dos nomes atualizada. As páginas já estavam no mapa.');return}
  }
  if(!novas.length){notify('Tudo atualizado. Essas páginas já estão no mapa.');return}
  const formas=new Set(book.pages.map(p=>p.personaje).filter(Boolean));
  const primera=novas.find(p=>!formas.has(p.personaje));
  chosen=null;commit(()=>{
   const completo=libroCompleto(book);
   book=libroDeTrabajo({...completo,pages:[...completo.pages,...novas],current:primera?.id??completo.current},book.pages);
  });
  termos.atualizar();
  if(!primera){notify('Apuntes importados. Podés verlos en Recuperar apuntes.');return}
  notify(novas.length+' página(s) importada(s).'+(ignoradas?' '+ignoradas+' já estavam no mapa.':''));
 }catch{notify('Não foi possível ler a cópia. Escolha um arquivo JSON do Atlas de até 10 MB.')}
};
function estadoDaAba(){
 return {pagina:book.current,escolhido:chosen,vista:{...view},ajuste:autoFit,
  desfazer:historyStack,refazer:future,tutor:tutor.capturar()};
}
function salvarAba(){
 if(loadError)return false;
 const antes=book;
 persist(false);
 return antes===book&&!$('#saved').dataset.falhaLocal;
}
async function conectarAba(destino,vigente=()=>true){
 if(draft||!salvarAba())throw Error('save');
 const estado=estadoDaAba(),salvo=localStorage.getItem(KEY);
 // O vínculo é temporário. Autorizar a conta não envia a pergunta ao voltar.
 await guardarConexao({...estado,...destino},()=>localStorage.getItem(KEY));
 await iniciarDirecto(()=>vigente()&&!draft&&salvo===localStorage.getItem(KEY));
}
async function configurarIA(op={}){
 if(conPlan){chat({setup:true});return}
 if(location.origin!==sitioAtlas||window.top!==window){
  const principal=window.top===window;
  const sim=await confirmarNoMapa({titulo:'Tutor con ChatGPT',idioma:'es-AR',
   texto:principal?'El tutor usa la conexión del Atlas de escritorio. Podés seguir con las preguntas locales. El sitio oficial se abre en esta misma pestaña y tiene sus propios mapas.':
    'Para conectar tu cuenta, abrí el mapa desde el menú principal de Atlas. Acá podés seguir estudiando con tus apuntes.',
   aceitar:principal?'Ir al sitio oficial':'Entendido',cancelar:'Volver'});
  if(sim&&principal){
   if(draft||!salvarAba()){notify('Terminá y guardá la edición antes de salir.');return}
   location.assign(sitioAtlas+'/mapa-mental.html?tutor=1');
  }
  return;
 }
 const sim=await confirmarNoMapa({titulo:op.tutor?'Conectar el tutor':'Conectar ChatGPT',idioma:'es-AR',
  texto:'Primero abrí Atlas Viral en tu PC con el mismo navegador. Confirmá la conexión en esta pestaña. Al volver, elegís qué enviar.',
  aceitar:'Conectar esta pestaña',extra:area=>{
   area.innerHTML='<details><summary>¿Todavía no instalaste Atlas?</summary><a href="/Atlas-Windows.bat" download="Atlas-Windows.bat">Descargar para Windows</a><br><a href="/Atlas-Plan.zip" download>Descargar ZIP para Mac o Windows</a></details>';
  }});
 if(!sim){if(op.revisao)revisarSessao(op.revisao);return}
 try{await conectarAba({painel:op.tutor?'tutor':'revisao',escopo:op.revisao})}
 catch{notify('No pude guardar el punto de regreso. Conservé el mapa abierto.')}
}
function mostrarOrbita(id){
 const p=page();
 if(document.querySelector('#atlas-orbita[open]'))return;
 const vigente=()=>page()===p;
 const abierto=abrirOrbita({p,id,
  localizar:id=>{if(vigente())localizarPalabra(find(p,id))},
  editar:r=>{
   if(!vigente())return;
   setTool('select');
   if(r.tipo==='ciclo'){ciclos.abrir(find(p,r.origen),null,'subciclo');return}
   const ruta=p.secuencias?.find(s=>s.id===r.origen);
   if(!ruta)return;
   const nodos=new Map(p.nodes.map(n=>[n.id,n]));
   let abrir=false;
   for(const id of ruta.ids)for(let n=nodos.get(id);n;n=nodos.get(n.parent)){
    if(n.collapsed){n.collapsed=false;abrir=true}
   }
   if(abrir){persist();render(true)}
   iniciarTramo([],'clic',r.origen);followWord(ruta.ids[0]);
  },
  configurar:(origen,nombre,cerrado)=>{
   const s=p.secuencias?.find(s=>s.id===origen);
   if(!vigente()||!s)throw Error('El mapa cambió. Volvé a abrir el recorrido.');
   if(!nombre)throw Error('Escribí un nombre para la ruta.');
   commit(()=>guardarSecuencia(p,s.id,s.ids,{nombre,cerrado}),false,false,chosen);
  }
 });
 if(!abierto)notify('Creá al menos dos pasos conectados con Secuencia o Ciclo.');
}
function enfocarCiclo(p,ids){
 if(page()!==p||draft||gesture||!ids.length)return;
 const siguiente=encuadreCiclo(graph,ids,frame());
 if(!siguiente)return;
 autoFit=false;view=siguiente;transform(true);
}
function mostrarCicloAceptado(p,cambio){
 if(!cambio)return;
 requestAnimationFrame(()=>enfocarCiclo(p,cambio.ids));
}
function chat(request){
 memory.stop();
 const p=page(),eleccion=selected();
 let n=eleccion||root();
 // Los antecesores distinguen, por ejemplo, «Giardia › Ciclo» de otros
 // nodos «Ciclo». Solo se usan en la búsqueda local si se eligió esa rama.
 const ramaPDF=()=>caminhoTutor(p,n).slice(1).slice(-8).map(no=>no.title).join(' › ');
 const ramaActual=()=>n===p.nodes[0]?null:{title:n.title,text:p.nodes[0].title+'\n'+outline(p,n.id)};
 let cicloAplicado=false;
 abrirChat({pageId:p.id,observarCuenta:sync?.observarCuenta,title:root().title,all:outline(p,root().id),review:request?.text,explicaciones:request?.explicaciones,pending:request?.pending,truncated:request?.truncated,
  fontesProntas:memory.fontesProntas,acervoGuia:memory.acervoGuia,
  pdf:(q,ramo,anterior='',op={})=>{
   const tema=temaTutor(p,ramo?n:p.nodes[0]);
   return consultaGuiaPDF({docs:memory.fontesTutor,acervo:memory.acervoGuia(),
    base:tema?tituloPDF(tema):p.nodes[0].title,actual:q,anterior,ramo:ramo?ramaPDF():'',reconsulta:!!op.reconsulta});
  },
  branch:ramaActual(),retomarRama:eleccion?null:id=>{
   const anterior=find(p,id);
   if(!anterior||p!==page())return;
   n=anterior;return ramaActual();
  },
  conectarAba:(pergunta,vigente)=>conectarAba({painel:'chat',revisar:request?.text?{text:request.text,explicaciones:request.explicaciones,
   pending:request.pending,truncated:request.truncated,pergunta}:undefined},vigente),
  page:p,paginas:book.pages,selectedId:n.id,current:page,notify,perguntaInicial:request?.pergunta,setup:request?.setup,publica:request?.publica,retorno:request?.retorno,backup:()=>studyBackup(guardadoLocal(book)),
  apply:(copia,id)=>{
   const cambio=cicloNuevo(p,copia);
   cicloAplicado=!!cambio;
   // Mantener la página activa, su temporizador y la sesión de repaso.
   commit(()=>{
    const anteriores=new Map(p.nodes.map(n=>[n.id,n.parent]));
    p.nodes=copia.nodes;p.links=copia.links;p.memory=copia.memory;
    if(copia.secuencias)p.secuencias=copia.secuencias;else delete p.secuencias;
    ubicarNuevas(p,anteriores,graph,compact,efeitos);
    if(copia.explicaciones)p.explicaciones=copia.explicaciones;else delete p.explicaciones;
    if(copia.olvidos)p.olvidos=copia.olvidos;else delete p.olvidos;
    chosen=presentarCiclo(p,cambio,id);
   },!cambio);
   mostrarCicloAceptado(p,cambio);
   requestAnimationFrame(()=>{if(page()===p&&!cambio)followWord(id)});
  }});
 const panel=$('dialog.map-chat[open]');
 if(panel&&innerWidth>920){
  const previous={...view},wasAuto=autoFit;
  fitAll();
  panel.addEventListener('close',()=>{
   if(cicloAplicado)return;
   if(wasAuto||panel.returnValue==='applied')fitAll();else{view=previous;autoFit=false;transform()}
  },{once:true});
 }
}
const correccion=correccionEnMapa({
 board,page,notify,detalle:marcarError,
 guardar:(n,cambio)=>commit(cambio,autoFit,false,n.id),
 modo:elegir=>setTool(elegir?'corregir':'select')
});
function corregirPalabra(n,seleccionar=false){
 if(!n||draft)return;
 titles.finish(true);flushTitle();recent=null;memory.lists.cancel();
 choose(null);correccion.abrir(n,seleccionar);
}
function marcarError(n,campo,palabra){
 if(!n||draft)return;
 titles.finish(true);flushTitle();recent=null;
 const pagina=page().id;
 abrirError({n,campo,box,modal,palabra,
  elegir:page().nodes.length>1?actual=>corregirPalabra(actual,true):null,
  obtener:()=>page().id===pagina&&find(page(),n.id),
  guardar:cambio=>{
   choose(null);commit(cambio,autoFit,false,n.id);
  }
 });
}
function revisarSessao(escopoInicial){
 titles.finish(true);flushTitle();memory.stop();memory.lists.cancel();setTool('select');
 const anterior={...view},ajustar=autoFit;
 const painel=abrirRevisao({
  sessao:sessaoRevisao,livro:()=>book,pagina:page,backup:()=>studyBackup(guardadoLocal(book)),
  escopoInicial,configurar:op=>requestAnimationFrame(()=>configurarIA(op)),
  alterar:(item,novo)=>{
   const explicacao=item.campo==='explicacao';
   commit(()=>aplicarSugestao(book,item,novo),autoFit,false,undefined,
    explicacao?{id:item.pagina,esperado:novo}:undefined);
  }
 });
 if(innerWidth>920)fitAll();
 painel.addEventListener('close',()=>{
  if(ajustar)fitAll();else{view=anterior;autoFit=false;transform()}
 },{once:true});
}
function help(){

 modal('Como usar o mapa',`<p><b>Clique em um tópico</b> para ver as ações. Use o pequeno círculo na ponta do ramo para recolher ou abrir os subtópicos.</p>
  <p lang="es">Para empezar desde cero, tocá el título del mapa y elegí <b>Mapa libre</b>. Podés abrirlo después en <b>Mis mapas · Mapas libres</b>. Sin iniciar sesión, se guarda en este navegador.</p>
  <p>Em <b>Personalizar tela</b>, no canto superior direito, escolha um perfil ou crie uma cópia com <b>Novo perfil</b>. Escolha uma barra, arraste as ferramentas pela alça e use o olho para mostrar ou esconder. O alfinete coloca a ferramenta no início. Em <b>Mover barras</b>, arraste o nome para mover e o canto para redimensionar. Na Memória, arraste a divisória. <b>Restaurar</b> afeta apenas a tela do perfil atual.</p>
  <p>Selecione uma palavra e toque em <b>Me equivoqué</b>. Escreva por cima da palavra e confirme com ✓ ou Enter. Para usar uma resposta que já está no mapa, toque em <b>Elegir del mapa</b> e clique na palavra correta. O ícone de corrente localiza a palavra vinculada. Use <b>Después</b> para corrigir mais tarde ou <b>Nota</b> para corrigir a anotação. A correção aparece em cima e a primeira resposta fica na folha vermelha embaixo. Toque nela para comparar os textos completos. <b>Quitar marca</b> mantém o texto atual.</p>
  <p>Use a corrente laranja no canto superior direito da palavra para criar uma seta pontilhada. Clique em cada destino e termine com <b>Listo</b> ou <kbd>Esc</kbd>.</p>
  <p>Arraste uma linha até outra palavra ou linha. A palavra destacada recebe a conexão. Ou clique na linha e use <b>Mover rama</b>, <b>Cambiar destino</b> ou <b>Cambiar origen</b>. Para mover o ramo pelo teclado, selecione a palavra, pressione <kbd>R</kbd>, escolha com <kbd>Tab</kbd> e confirme com <kbd>Enter</kbd>. <kbd>Esc</kbd> cancela. Nas sequências, só as pontas livres podem mudar dessa forma.</p>
  <p>Clique na linha e em <b>Borrar flecha</b> ou pressione <kbd>Delete</kbd> uma vez. As palavras e notas ficam no lugar. Em um ramo, a linha fica oculta. Para mostrá-la outra vez, use <b>Conectar</b> nos mesmos tópicos. <kbd>Ctrl Z</kbd> ou <kbd>⌘ Z</kbd> desfaz a alteração.</p>
  <p>Clique ou arraste com o botão direito para marcar palavras. Ao soltar, use a pasta para agrupar, a estrela para destacar, a corrente para conectar ou a órbita para adicionar um subciclo a uma etapa. <kbd>Esc</kbd> fecha o menu.</p>
  <p>Para apagar várias palavras de uma vez, escolha <b>Várias</b> ou use <kbd>Shift</kbd> + clique. Clique nas palavras para marcar ou desmarcar, ou arraste um retângulo em volta delas. Confira a quantidade e toque duas vezes em <b>Apagar</b>. O tema central fica protegido.</p>
  <p>Clique no contorno, na pasta ou no código do grupo e pressione <kbd>Delete</kbd> ou <kbd>⌫</kbd> duas vezes. O mapa mostra quantos itens serão apagados, incluindo os subtópicos recolhidos. As palavras fora do grupo ficam no mapa.</p>
  <p>Para apagar uma palavra ou um ramo, pressione <kbd>Delete</kbd> ou <kbd>⌫</kbd> duas vezes ou toque duas vezes na lixeira. O primeiro toque mostra os subtópicos afetados. Confirme em até três segundos ou use <kbd>Esc</kbd> para cancelar. <kbd>Ctrl Z</kbd> ou <kbd>⌘ Z</kbd> restaura o ramo.</p>
  <p><b>Revisar sessão</b> verifica os textos adicionados ou alterados nesta aba, inclusive em outras fichas. Para alterar o mapa, confirme cada sugestão vermelha com OK. Nova sessão limpa apenas a lista da revisão.</p>
  <p><b>Clique no texto</b> de um tópico ou da aba ativa para renomear. <kbd>Enter</kbd> ou um clique fora salva. <kbd>Esc</kbd> cancela.</p>
  <p>Em <b>Efeitos do mapa</b>, use <b>Pausar</b> para interromper as animações. O zoom, os gestos e os marcadores continuam funcionando. A preferência por movimento reduzido do aparelho também vale aqui.</p>
  <p>Deixe o mouse sobre uma palavra ou use <kbd>Shift + F10</kbd> com ela em foco. Use <b>Seleccionar</b> para marcar várias e pare sobre uma delas para agrupar ou criar uma sequência. Em uma etapa, escolha <b>Ciclo</b> para ver o percurso ou <b>Subciclo</b> para criar ou abrir os passos internos.</p>
  <p>Passe o mouse sobre uma palavra e clique em <b>+</b> para criar um subtópico. No ciclo, <b>+ Etapa</b> continua a sequência e <b>+ Rama</b> cria um ramo sem número. Use <b>Enter</b> para acrescentar outro ramo no mesmo ponto. Clique nos seis pontos para selecionar ou arraste para mover. Enquanto escreve, <b>+ Otra palabra</b> ou <b>+ Etapa</b> salva e abre o próximo campo. O ícone de teclado permite digitar com o mouse. Use <b>Otra</b> para continuar e <b>Listo</b> para terminar.</p>
  <p><b>Duplo clique</b> no fundo cria uma ideia ali. Na borda ou no ícone do tópico, abre a edição completa. O lápis também abre a anotação. Alterne Palavras-chave para mostrar até seis linhas por nota.</p>
  <p>Passe o mouse sobre uma palavra e clique na estrela, ou selecione uma ou várias palavras e toque em <b>Essencial</b>. A estrela destaca e amplia o título para pelo menos 160%. Toque de novo para voltar ao tamanho anterior. Na bolinha de atalhos, <b>Ver essenciais</b> reúne os pontos de cada ramo em letras grandes.</p>
  <p>Ao selecionar uma palavra, a barra de baixo muda para as ações daquela palavra. Abra os três pontos para agrupar, conectar, explorar ou ajustar o tamanho. Clique no fundo para voltar às ferramentas do mapa. Nos três pontos ao lado de <b>Tutor</b> ficam <b>Punto libre</b> e o minimapa.</p>
  <p>Use <b>A−</b> e <b>A+</b> para mudar o tamanho do título escolhido. Em <b>Várias</b>, ajuste mais de uma palavra por vez. Clique na porcentagem ou em <b>Mixto</b> para voltar a 100%.</p>
  <p>Abra <b>Efeitos</b> nos três pontos do mapa. Em <b>Tons do ramo</b>, cada tema dá a cor às suas palavras. Em <b>Por nível</b>, a cor depende da distância ao centro. Escolha um tamanho uniforme ou ajuste os títulos por nível. A estrela coloca um pequeno planeta com anéis e uma órbita violeta junto à palavra. Ao guardá-la também em <b>Memória</b>, o destaque fica turquesa e a palavra ganha uma estrela na lista.</p>
  <p>Em <b>Secuencia</b> (<kbd>S</kbd>), clique nas palavras em ordem ou arraste sobre elas, inclusive entre grupos. Em <b>Intervalo</b>, marque o início e o fim. Na mesma coluna, veja a prévia dos passos intermediários. Entre grupos, a ligação é direta. Cada passo é salvo automaticamente. <b>Listo</b> fecha a barra.</p>
  <p>Abra <b>Órbita</b> junto ao zoom para percorrer os ciclos e as sequências da página. Toque numa etapa, use a roda ou + e − para mudar o detalhe. <b>Editar</b> abre a ferramenta original. Em <b>Practicar</b>, tente lembrar a etapa seguinte antes de revelá-la.</p>
  <p>Em uma sequência, <b>+ Rama libre</b> abre um detalhe no último passo. Para continuar a sequência, clique em <b>+ Paso</b>. <kbd>Enter</kbd> salva e abre o próximo passo. Com o campo vazio, <kbd>Enter</kbd> termina. <kbd>Esc</kbd> descarta só o texto em edição e sai. Clique de novo em uma palavra ou no × da barra para retirá-la da sequência. Reabra pelo seletor de sequências ou clique numa seta e em <b>Editar secuencia</b>. <b>Todo el grupo</b> inclui o grupo inteiro. Para alinhar irmãos como etapas de um ciclo, use <b>En columna</b>.</p>
  <p>Para escrever dentro de um grupo, passe o mouse sobre o nome e clique no <b>+</b> da mesma cor. Para incluir uma palavra existente, arraste-a até o contorno acender e solte. <kbd>Esc</kbd> cancela o arraste e <b>Desfazer</b> restaura o ramo.</p>
  <p>Abra a <b>bolinha de atalhos</b> e escolha <b>Juntar</b>. Toque em duas palavras para criar um grupo, mesmo em ramos diferentes. Para mais palavras, use <b>Selecionar</b>, marque ou desmarque pelo círculo e toque em <b>Juntar</b>. <b>Conectar</b> desenha uma ligação. <b>Desfazer</b> reverte a última ação.</p>
  <p>Arraste a bolinha ou use <kbd>Alt</kbd> e as setas com ela em foco. Em <b>Personalizar tela</b> você pode ocultá-la e repor a posição.</p>
  <p>Em <b>Agrupar</b> ou <kbd>G</kbd>, clique nas palavras ou arraste um retângulo. <b>Daqui em diante</b> marca as próximas do mesmo ramo. Com <b>Intervalo</b>, clique na primeira e na última palavra. Em <b>Novo grupo</b>, confira a miniatura e clique em <b>Criar grupo</b>. O nome é opcional. Para mover para uma palavra do mapa, escolha <b>Usar existente</b>, clique nela e confirme em <b>Agrupar aqui</b>. Para mover o grupo inteiro, arraste o contorno, a alça de seis pontos ou a etiqueta colorida. As palavras continuam editáveis. A pasta mostra o código do grupo e quantos ramos entraram. Cada palavra agrupada tem o mesmo código e cor. Passe o mouse sobre ela para ver os nomes juntos. <b>Várias</b> também permite agrupar a seleção. <kbd>Esc</kbd> cancela. Para mover um ramo, segure <kbd>Shift</kbd> e arraste até outro tema.</p>
  <p><b>Arraste</b> um tópico para mover o ramo ou o fundo para navegar. Use a roda ou dois dedos para ajustar o zoom.</p>
  <p>Com o mouse, clique em <b>Palabras</b> na barra inferior. Clique numa palavra sugerida ou em <b>Agregar todas</b>. Para escrever sem teclado físico, use <b>Teclado</b> e clique nas letras. Na explicação, selecione uma palavra e clique em <b>Agregar al mapa</b> para posicioná-la automaticamente. Com o texto selecionado, clique no tópico ou arraste a seleção até ele para escolher o destino. Para inserir várias palavras no mesmo tópico, selecione o tópico com o botão esquerdo e escolha <b>Palabras</b>. <b>Automático</b> libera o destino.</p>
  <p><kbd>E</kbd> abre <b>Explicar</b>. Escreva ou dite e toque em <b>Al mapa</b> para organizar as palavras reconhecidas. Use <kbd>Ctrl Enter</kbd> ou <kbd>⌘ Enter</kbd> para fazer isso com o teclado. Uma seleção tem prioridade. Para inserir palavras diretamente, pressione <kbd>K</kbd>, separe com vírgulas e confirme com <kbd>Enter</kbd>. O mapa escolhe os ramos e as linhas.</p>
  <p>Clique no tópico que vai receber as palavras, como <b>Morfologia</b>. Dê dois cliques com o botão esquerdo ou direito no fundo e escreva ali. O botão <b>+</b> da barra mostra o destino. Ele se mantém até você escolher outro tópico, clicar no centro ou pressionar Esc. <kbd>Enter</kbd> salva e abre outro no mesmo nível. <kbd>Tab</kbd> abre um subtópico. <kbd>Shift Tab</kbd> volta um nível. Clique fora para concluir ou use <kbd>Esc</kbd> para descartar a palavra atual. Marque uma palavra pela bandeira ou com <kbd>M</kbd>.</p><p><kbd>Tab</kbd> abre a escrita rápida no tópico selecionado. <kbd>Enter</kbd> edita. <kbd>L</kbd> ativa a ligação. Toque nos dois tópicos ou arraste de um para o outro. Repita para remover a linha pontilhada. Esc cancela. <kbd>F</kbd> enquadra tudo. <kbd>Ctrl K</kbd> busca em todas as páginas.</p>
  <p>Abra o <b>Cronômetro</b> no topo. Use Livre para medir o tempo, Pomodoro para alternar foco e descanso ou Por etapa para definir três limites. Toque na etapa em que está trabalhando. O histórico da página separa criação, escrita e revisão, descontando as pausas. Em Pomodoro e Por etapa, veja os avisos com <b>Ver avisos</b> antes de iniciar. Quando faltam 8 minutos, ondas azuis aparecem nas bordas. Aos 3 minutos, elas ficam vermelhas e avançam um pouco mais. No último minuto, o brilho e a velocidade aumentam aos poucos até o tempo acabar. O azul volta por alguns segundos no fim. Em Livre, o fundo fica sem ondas. Ligue ou desligue <b>Ondas de plasma</b> e <b>Som final</b> separadamente, mesmo durante a contagem.</p>
  <p>Clique no marcador <b>+</b> ao lado da palavra ou em <b>Memória</b> na barra da palavra. O marcador dourado indica que ela foi salva. Clique outra vez para retirar. Você também pode marcar enquanto digita ou usar <kbd>M</kbd> com uma palavra selecionada. Na anotação ou no PDF, selecione uma expressão e toque em <b>Guardar seleção na Memória</b>.</p>
  <p>O sinal de interrogação e <b>No me acuerdo</b> registram um esquecimento em <b>Olvidos</b>. Em <b>Memória → Explicar</b>, marque um ponto relacionado ou um trecho sem parar o ditado. Toque em <b>Ya lo recuerdo</b> ou no ✓ de Olvidos para retirar apenas esse esquecimento.</p>
  <p>Em <b>Lista</b>, escreva numa linha livre. Enter inicia outra anotação e Shift + Enter quebra a linha. Use a caneta para escrever à mão. Ajuste a largura e a altura pelo canto inferior da anotação.</p>
  <p>Arraste o elo de uma anotação até o tópico ou toque no elo e depois no tópico. Toque no elo novamente para acender ou apagar o destaque. Use o menu do item para trocar ou desfazer a ligação.</p>
  <p>Em <b>Memória</b>, use <b>Dividir</b> para escrever a explicação à esquerda e o ponto-chave à direita na mesma linha. <kbd>Tab</kbd> passa de um lado ao outro. Clique no ponto turquesa do mapa para rever o par. Para ligar anotações existentes, arraste o elo até a outra linha. O olho da direita oculta os pontos no mapa. A lixeira limpa apenas a lista escolhida. Juntar preserva os dois lados.</p>
  <p>Em <b>Nova página</b> você escolhe o que reaproveitar. A opção <b>Reutilizar ramo</b> nos três pontos da barra inferior traz um ramo de qualquer página.</p>
  <p>Os personagens são ilustrações do jogo. Os vínculos e as anotações podem ser alterados livremente.</p>
  ${(sources[page().avatar]||[]).map(([title,url])=>`<a target="_blank" rel="noopener" href="${url}">${title}</a>`).join('')}`);
}
function menu(anchor,local=false){
 const pageOpts=[['rename','edit','Editar página'],['duplicate','copy','Duplicar página'],['reuse','tree','Reutilizar ramo'],['deletepage','trash','Excluir página']];
 const estudo=[['rapida','pen','Explicar'],['memory','flag','Memória'],['olvidos','doubt','Olvidos'],
  ['revisar-sessao','history','Revisar sessão'],['chat','mic','Hablar con IA']]
  .filter(([id])=>$('body>header [data-do="'+id+'"]').classList.contains('tl-oculto'));
 const orbitas=tieneOrbitas(page())?[['orbita','orbit','Órbita · Ciclos y secuencias']]:[];
 const opts=local?pageOpts:[...orbitas,...estudo,['new','plus','Mapa libre'],['laminas','pen','Láminas de memoria'],...pageOpts,null,['backup','download','Exportar ou importar'],['full','full','Tela cheia'],['help','help','Como usar e fontes']];
 pop.innerHTML=opts.map(o=>o?`<button class="${o[0]==='deletepage'?'danger':''}" data-do="${o[0]}">${icon(o[1])}${o[2]}</button>`:'<hr>').join('');
 pop.hidden=false;
 const a=anchor.getBoundingClientRect();
 pop.style.left=clamp(a.left,10,innerWidth-pop.offsetWidth-10)+'px';
 pop.style.top=clamp(a.bottom+5,8,innerHeight-pop.offsetHeight-8)+'px';
}

function guardarGrupo(p,ids,opciones){
 if(p!==page())throw Error('O mapa mudou. Selecione as palavras novamente.');
 let destino;
 commit(()=>{
  const anteriores=new Map(p.nodes.map(n=>[n.id,n.parent]));
  destino=agruparVarias(p,ids,opciones);
  ubicarNuevas(p,anteriores,graph,compact,efeitos);
  if(tool==='multi'){
   setTool('select');
   chosen=null;
   rapido.escolher(p,destino);
  }else chosen=destino.id;
 },!grupoDoMenu);
 // Deixe as novas ligações à vista, sem abrir a barra flutuante sobre elas.
 const g=grupos.destinos.get(destino.id);
 if(!g)return;
 for(const item of [destino,...g.ramos])graph.map.get(item.id)?.el?.classList.add('g-recebido');
 if(!$('#saved').dataset.falhaLocal)notify(resumoGrupo(g));
}
function secuencia(n,marcadas,desdeCiclo=false,idRuta=null){
 if(!n||draft)return;
 titles.finish(true);memory.lists.cancel();recent=null;setTool('select');
 const p=page();
 let confirmado=false;
 if(marcadas)box.addEventListener('close',()=>{
  if(!confirmado&&page()===p)iniciarTramo(marcadas,'clic',idRuta);
 },{once:true});
 ordenarEnMapa({p,n,box,modal,escape,marcadas,idRuta,guardar:(ancla,ids,cerrar)=>{
  if(p!==page()||find(p,ancla.id)!==ancla)throw Error('El mapa cambió. Volvé a abrir Secuencia.');
  if(!ids.length){
   confirmado=true;
   box.addEventListener('close',()=>{if(p===page())quick(ancla,null,'')},{once:true});
   return;
  }
  if(desdeCiclo)autoFit=false;
  commit(()=>{
   ordenarSecuencia(p,ancla,ids,cerrar);
   if(idRuta)guardarSecuencia(p,idRuta,[]);
   chosen=null;
  },!desdeCiclo,false,ancla.id);
  confirmado=true;
  if(!$('#saved').dataset.falhaLocal)notify(ids.length===1?'Primera etapa lista. Tocá + Etapa para seguir.':ids.length+' etapas conectadas en orden.');
 }});
}
function ajustarTexto(accion,directo){
 if(draft||gesture||grupo.ativo())return;
 const varias=tool==='multi',ids=varias?multi.marcadas():null;
 const elegidas=varias?multi.seleccion(page()):[directo||selected()].filter(Boolean);
 if(!elegidas.length)return;
 titles.finish(true);recent=null;
 const estrella=accion==='pulse',ancla=ids?.[0]||elegidas[0].id;
 // Un solo paso de Deshacer. Mantener la escala y anclar la palabra elegida.
 if(directo&&chosen&&chosen!==ancla)choose(null);
 commit(()=>estrella?alternarEsencial(elegidas):cambiarTamano(elegidas,accion),false,false,ancla);
 // La selección por círculos ya se restaura en render.
 if(varias&&!paginaMarcada){setTool('multi');multi.definir(ids)}
 // O próprio título já responde ao gesto, sem uma segunda chuva de faíscas.
 if(estrella&&elegidas[0].pulse&&!varias){followWord(ancla);reaccionOrbita(graph?.map.get(ancla)?.el)}
 if(directo||menuRaton.activo())return;
 const barra=varias?$('#tamano-varias'):selection;
 const clave=estrella?'pulse':'texto-'+accion;
 const boton=barra.querySelector('[data-do="'+clave+'"]:enabled')||barra.querySelector('.tamano-texto button:enabled');
 boton?.focus({preventScroll:true});
}
function explorarEn(pagina,id,arte=termos.ilustrar,recorrer=false){
 const tema=temaDeFicha(pagina);
 explorarPalabra({pagina,id,recorrer,estudar:termos.estudar,animar:board.classList.contains('fx-active')&&!matchMedia('(prefers-reduced-motion: reduce)').matches,arte,
  repaso:tema?()=>abrirRepaso(tema):null});
}
function act(key,anchor){
 const n=selected();
 pop.hidden=true;
 if(key==='orbita'){
  if(gesture||pinch||tramo.ocupado())return;
  titles.finish(true);flushTitle();
  const ruta=anchor?.dataset.ruta||(tool==='tramo'&&tramo.activa()?'s:'+tramo.activa():chosen);
  mostrarOrbita(ruta);return;
 }
 if(key==='laminas'){abrirCatalogoLaminas();return}
 if(key==='pulse'){ajustarTexto(key);return}
 if(key.startsWith('texto-')){ajustarTexto(key.slice(6));return}
 if(key==='tramo-multi'&&tool==='multi'){
  const ids=multi.marcadas();
  if(ids.length>=2)iniciarTramo(ids);
  return;
 }
 if(tool==='tramo'&&!['less','more','reset','full','fit','select','mini','undo','redo'].includes(key))setTool('select');
 if(tool==='multi'&&!['agrupar','delete','less','more','reset','full','select','mini'].includes(key))setTool('select');
 if(['add','edit','reuse','organize','chat','rename'].includes(key))setTool('select');
 switch(key){
  case 'change-end':cambiarExtremo(selectedEdge,'destino');break;
  case 'change-origin':cambiarExtremo(selectedEdge,'origen');break;
  case 'erase-edge':edgeAction(true);break;
  case 'edit-edge':edgeAction(false);break;
  case 'error':corregirPalabra(n);break;
  case 'explorar':if(n&&!draft)explorarEn(page(),n.id);break;
  case 'multi':iniciarMultiple();break;
  case 'menu':menu(anchor);break;
  case 'help':help();break;
  case 'volver':volver();break;
  case 'list':fichas.abrir('mapas');break;
  case 'personajes':fichas.abrir();break;
  case 'ver-ciclo':{
   if(gesture||pinch||draft)break;
   const id=anchor.closest('.node')?.dataset.id;
   titles.finish(true);flushTitle();setTool('select');
   const p=page(),padre=find(p,id),ids=pasosDelRamo(p,id);
   if(!padre||!ids.length)break;
   if(padre.collapsed){padre.collapsed=false;persist();render(false)}
   choose(id);enfocarCiclo(p,ids);
   break;
  }
  case 'subciclo':
   if(n&&!draft){titles.finish(true);setTool('select');ciclos.abrir(n,null,'subciclo')}
   break;
  case 'ciclo':{
   const id=anchor.closest('.node')?.dataset.id;
   titles.finish(true);setTool('select');
   const elegido=id?find(page(),id):n;
   if(id&&elegido&&!elegido.ciclo&&!page().nodes.some(t=>t.parent===id))quick(elegido,null,'');
   else ciclos.abrir(elegido);
   break;
  }
  case 'punto-libre':$('#pl-nuevo').click();break;
  case 'search':search();break;
  case 'backup':backup();break;
  case 'new':nuevoMapaLibre();break;
  case 'duplicate':duplicarPagina();break;
  case 'rename':editNode(root());break;
  case 'deletepage':erasePage();break;
  case 'chat':
   if(tutor?.observa()){memory.stop();tutor.hablar()}
   else chat();
   break;
  case 'revisar-sessao':revisarSessao();break;
  case 'undo':rewind(true);break;
  case 'redo':rewind(false);break;
  case 'add':
   if(anchor?.closest('.tools'))quick(rapido.obter(page()));
   else subtema(selected()||root());
   break;
  case 'rama-libre':if(n&&!draft)ramaLibre(n);break;
  case 'routes':editRoute(n);break;
  case 'tramo':
  case 'secuencia':
   iniciarTramo(n?[n.id]:[]);
   break;
  case 'siguiente':{
   if(!n||draft)break;
   const padre=find(page(),n.parent);
   if(padre?.ciclo?.etapas.some(e=>e.id===n.id))quick(padre,null,n.id);
   else if(esCiclo(n))quick(n,null,'');
   break;
  }
  case 'agrupar':{
   if(draft||gesture)break;
   const desdeMenu=menuRaton.activo();
   titles.finish(true);flushTitle();memory.lists.cancel();recent=null;borrado.cancelar();
   if(tool!=='multi'){choose(null);setTool('multi')}
   fecharMarcacao();grupoDoMenu=desdeMenu;
   grupo.iniciar(anchor?.classList?.contains('g-abrir')?null:n);
   if(desdeMenu&&multi.marcadas().length)grupo.confirmar();
   if(autoFit&&!desdeMenu)fitAll();
   break;
  }
  case 'teclas-nodo':
   if(draft){
    if(tecladoDirecto.isOpen())tecladoDirecto.close();
    else tecladoDirecto.open();
    positionActions();ubicarTeclas();
   }
   break;
  case 'otra':
   if(draft){
    const campo=$('#map-title-editor');
    if(campo.value.trim())titles.finish(true,false,'Enter');
    else campo.focus({preventScroll:true});
   }
   break;
  case 'memory-draft':
   if(draft){draft.node.forgot=!draft.node.forgot;guardarEtapa();positionActions()}
   break;
  case 'memory-word':
   mark(n);
   break;
  case 'pin-draft':
   if(draft){draft.missed=!draft.missed;guardarEtapa();positionActions()}
   break;
  case 'pin':
   if(n)memory.missed.change(n,!tieneOlvido(page(),n));
   selection.querySelector('.action-pin')?.focus({preventScroll:true});
   break;
  case 'claves-tema':if(n&&!draft)palabrasEn(n);break;
  case 'rapida':
  case 'claves':
   titles.finish(true);setTool('select');
   if(key==='claves'&&anchor?.id==='ex-words-open'&&anchor.getAttribute('aria-expanded')==='true'){
    memory.toggle(false);break;
   }
   memory.toggle(key==='claves'?true:undefined,'rapida',key==='claves'?'#fast-words':'#speech');break;
  case 'memory':memory.toggle();break;
  case 'olvidos':memory.toggle(undefined,'olvidos');break;
  case 'keywords':keywords=!keywords;updateMode();try{localStorage.setItem('atlas-somente-palavras',keywords?'1':'0')}catch{}render(true);break;
  case 'image':if(n)abrirImagem({image:n.image||'',save:url=>commit(()=>{n.image=url})});break;
  case 'edit':editNode(n||root());break;
  case 'delete':borrarSeleccion('papelera');break;
  case 'reuse':reuse();break;
  case 'link':
   titles.finish(true);memory.lists.cancel();recent=null;
   setTool(tool==='link'?'select':'link');break;
  case 'select':case 'hand':setTool(key===tool?'select':key);break;
  case 'organize':{
   const de=movimento.origem(true);
   const tema=n&&origenSecuencia(page(),n);
   if(tema&&esCiclo(tema)&&!tema.ciclo&&page().nodes.filter(t=>t.parent===tema.id).length>1){
    secuencia(tema);break;
   }
   choose(null);commit(()=>page().nodes.forEach(n=>{n.dx=n.dy=0;n.collapsed=false}));
   movimento.navegar(de,plane.style.transform);notify('Mapa organizado e expandido.');break;
  }
  case 'fit':{
   const de=movimento.origem(true);
   choose(null);commit(()=>page().nodes.forEach(n=>n.collapsed=false));
   movimento.navegar(de,plane.style.transform);break;
  }
  case 'less':zoom(1/1.22);break;
  case 'more':zoom(1.22);break;
  case 'reset':fitAll(1);break;
  case 'full':
   if(document.fullscreenElement)document.exitFullscreen();
   else if(document.body.classList.contains('focus'))document.body.classList.remove('focus');
   else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>document.body.classList.add('focus'));
   else document.body.classList.add('focus');
   break;
 }
}
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('#tramo-bar .tr-escribir,#tramo-bar .tr-rama,#tramo-bar .tr-conectar,[data-do=pin-draft],[data-do=memory-draft],[data-do=otra],[data-do=teclas-nodo],[data-do=laminas]'))e.preventDefault();
 if(!e.target.closest('#popup,[data-do=menu],.kebab'))pop.hidden=true;
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-do]');if(!btn)return;
 if(btn.dataset.do==='menu'&&!pop.hidden){pop.hidden=true;return}
 act(btn.dataset.do,btn);
});
document.addEventListener('click',flushTitle);
function unirConFlecha(desde,hasta){
 let estado;
 registrarCambio(()=>{estado=conectarFlecha(page(),desde,hasta)});
 if(estado==='created'){
  // Mantener el origen, el zoom y el foco de teclado entre destinos.
  drawEdges();drawMini();trazos.mostrar(desde,hasta);
 }else if(estado==='existing')notify('Ya hay una conexión entre estas palabras.');
 else if(estado==='sequence')notify('El ciclo o la secuencia ya conecta estas palabras.');
 return estado==='created';
}
function tap(n,fold=false){
 if(tool==='link'){
  if(!n){setTool('select');choose(null);return}
  const first=selected();
  if(flechaRapida){
   if(!first||first===n){terminarFlechas();return}
   apunte.cancelar();
   unirConFlecha(first.id,n.id);
   return;
  }
  if(!first||first===n){choose(n.id);setTool('link');return}
  const directo=first.parent===n.id?first:n.parent===first.id?n:null;
  if(directo){
   if(directo.route?.hidden){
    choose(null);setTool('select');
    commit(()=>mostrarRama(directo),false);
    trazos.mostrar(first.id,n.id,directo.id);
    notify('Línea restaurada.');return;
   }
   trazos.mostrar(first.id,n.id,directo.id);
   notify('Esses tópicos já estão ligados pelo ramo. Escolha outro destino.');return;
  }
  let result;
  choose(null);setTool('select');
  commit(()=>{result=connect(page(),first.id,n.id)},false);
  if(result==='created')trazos.mostrar(first.id,n.id);
  notify(result==='created'?'Tópicos conectados.':'Ligação removida.');
  return;
 }
 if(!n){choose(null);return}
 if(fold||n.collapsed){
  rapido.escolher(page(),n);choose(null);commit(()=>n.collapsed=!n.collapsed,autoFit);
  return;
 }
 board.focus({preventScroll:true});
 choose(n.id);
}
let gesture=null,pinch=null,recent=null;
const pointers=new Map();
function coords(e){const r=board.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
const world=({x,y})=>({x:(x-view.x)/view.z,y:(y-view.y)/view.z});
function fingers(){
 const [a,b]=[...pointers.values()];
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))};
}
board.addEventListener('click',e=>{
 const lamina=e.target.closest('.lamina-nodo');
 if(lamina){
  if(tool==='select'&&!memory.lists.isPicking()){
   const n=find(page(),lamina.closest('.node').dataset.id);
   termos.conPausa(()=>laminas.guardadas(n,lamina,termos.alternativas(n)));
  }
  return;
 }
 const preguntas=e.target.closest('[data-preguntas]');
 if(preguntas){if(!memory.lists.isPicking())abrirPreguntas(preguntas.dataset.preguntas);return}
 const repaso=e.target.closest('[data-repaso]');
 if(repaso){if(!memory.lists.isPicking())abrirRepaso(repaso.dataset.repaso);return}
 const referencia=e.target.closest('.cor-vinculo');
 if(referencia&&tool==='select'){
  const n=find(page(),referencia.closest('.node').dataset.id);
  const destino=n?.correccionId&&find(page(),n.correccionId);
  if(destino){localizarPalabra(destino);graph.map.get(destino.id)?.el.focus({preventScroll:true})}
  return;
 }
 const point=e.target.closest('.memory-point');
 if(point&&tool==='select'){
  if(point.classList.contains('memory-more')){
   const topic=find(page(),point.closest('.node').dataset.id);
   if(expandedPoints.has(topic))expandedPoints.delete(topic);else expandedPoints.add(topic);
   refreshPoints();return;
  }
  const id=point.dataset.point;
  memory.toggle(true,'lists');
  memory.lists.reveal(id);
  return;
 }
 const atajoFlecha=e.target.closest('.wire-shortcut');
 if(atajoFlecha){
  if(flechaRapida){terminarFlechas();return}
  if(tool!=='select'||draft||memory.lists.isPicking())return;
  const id=atajoFlecha.closest('.node').dataset.id;
  titles.finish(true);flushTitle();recent=null;
  if(!find(page(),id))return;
  iniciarFlecha(id);return;
 }
 const flag=e.target.closest('.flag,.miss-node');
 if(flag){
  const id=flag.closest('.node').dataset.id;
  const n=find(page(),id),isMiss=flag.classList.contains('miss-node');
  if(!n)return;
  if(isMiss)memory.missed.change(n,!tieneOlvido(page(),n));
  else mark(n);
  if(!e.detail)document.getElementById('n-'+id)?.querySelector(isMiss?'.miss-node':'.flag')?.focus({preventScroll:true});
  return;
 }
 const button=e.target.closest('.marcar-tema,.marcar-ficha,.repetir-onda');
 if(!button||!page().personaje||memory.lists.isPicking())return;
 if(button.classList.contains('repetir-onda')){celebrarFicha();return}
 const n=find(page(),button.closest('.node').dataset.id);
 if(!n)return;
 const teclado=e.detail===0;
 let avance;
 commit(()=>{avance=marcar(page(),n)},false,false,n.id);
 if(teclado)document.getElementById('n-'+n.id)?.querySelector('.marcar-tema,.repetir-onda')?.focus({preventScroll:true});
 if(avance.estado==='completo'){
  celebrarFicha();
  notify('✓ '+root().title+' · Completado');
 }
});
const atajos=atajosDelMapa({
 board,barra:$('#atajos-nodo'),page,
 destacar:n=>ajustarTexto('pulse',n),
 contexto(n,el){
  if(gesture||pinch||reconexion.activa()||derecho.ocupado()||menuRaton.activo()||memory.lists.isPicking()||
   tramo.ocupado()||board.classList.contains('ex-picking')||
   $('dialog[open],#tela-painel:not([hidden]),#fx-panel:not([hidden])'))return;
  if(tool==='select')return {modo:'select',escribiendo:!!draft||!campoDirecto.hidden};
  if(draft||!campoDirecto.hidden)return;
  if(tool==='tramo'&&el.dataset.trPaso&&!el.hasAttribute('data-tr-previa')){
   return {modo:'tramo',cantidad:tramo.cantidad(),columna:!$('#tramo-bar .tr-lista').hidden};
  }
  if(tool!=='multi'||!el.classList.contains('multi-elegida'))return;
  const ids=multi.marcadas();
  if(grupo.ativo()){
   if(grupo.direto()||grupo.escolhendo())return;
   return {modo:'grupo',cantidad:ids.length};
  }
  const agrupar=ids.every(id=>!graph.map.get(id)?.etapa);
  const conectar=ids.length===2&&!ids.some(id=>ids.includes(graph.map.get(id)?.n.parent))
   &&!impedimentoFlecha(page(),ids[0],ids[1]);
  return {modo:'multi',cantidad:ids.length,agrupar,conectar};
 },
 ejecutar(clave,n){
  recent=null;
  switch(clave){
   case 'varias':iniciarMultiple(n);break;
   case 'ciclo':case 'subciclo':
    setTool('select');ciclos.abrir(n,null,clave==='ciclo'?'etapa':'subciclo');break;
   case 'secuencia':iniciarTramo(tool==='multi'?multi.marcadas():[n.id]);break;
   case 'agrupar':
    if(tool==='select')choose(n.id);
    act('agrupar');break;
   case 'conectar':conectarSeleccion();break;
   case 'destacar':ajustarTexto('pulse');break;
   case 'salir':setTool('select');board.focus({preventScroll:true});break;
   case 'nuevo':$('#g-novo').click();break;
   case 'existente':$('#g-usar').click();break;
   case 'intervalo':$('#g-trecho').click();break;
   case 'paso':case 'reiniciar':case 'lista':case 'listo':{
    const clase={paso:'escribir',reiniciar:'reiniciar',lista:'lista',listo:'conectar'}[clave];
    $('#tramo-bar .tr-'+clase).click();break;
   }
  }
 },
 crear:({padre,desde,noGrupo,ramaLibre:libre})=>{
  titles.finish(true);flushTitle();
  const destino=find(page(),padre.id);
  if(!destino)return;
  rapido.escolher(page(),destino);choose(null);
  if(libre)ramaLibre(destino);
  else quick(destino,null,desde,noGrupo);
 },
 seleccionar:id=>choose(id),
 obstaculos:(id,area)=>{
  const {z,x,y}=view;
  const limites=graph.visible.filter(q=>q.n.id!==id).map(q=>({
   left:area.left+x+(q.x-q.w/2)*z,right:area.left+x+(q.x+q.w/2)*z,
   top:area.top+y+(q.y-q.h/2)*z,bottom:area.top+y+(q.y+q.h/2)*z
  }));
  for(const el of [selection,$('#map-title-editor'),$('#pages'),$('.shelf.tools'),mini,
   $('#multi-bar'),$('#tramo-bar'),$('.shelf.zoom'),$('#ba-botao'),...$$('#puntos-libres .pl-punto')]){
   if(el&&!el.hidden)limites.push(el.getBoundingClientRect());
  }
  return limites;
 }
});
function palabrasEn(n){
 rapido.escolher(page(),n);indicarDestino();titles.finish(true);setTool('select');recent=null;choose(null);
 memory.palabrasEn(n);
}
function palavraNoFundo(pai,pt){
 // A etapa de um ciclo tem posição própria. Nos demais ramos o duplo
 // clique mantém a posição escolhida no fundo do mapa.
 if(!pai||draft)return;
 setTool('select');choose(null);
 quick(pai,esCiclo(pai)?null:world(pt));
}
// La selección comparte el marco, el historial y la confirmación de Várias.
function salirDelMenu(){
 setTool('select');board.focus({preventScroll:true});
}
function mostrarMenuRaton(e){
 if(!multi.marcadas().length){salirDelMenu();return}
 paginaMarcada=page().id;
 actualizarMenuRaton();
 menuRaton.abrir(e.clientX,e.clientY);
 board.focus({preventScroll:true});
}
function prepararSeleccion(){
 titles.finish(true,true);
 if(pendingTitle)render(false,pendingAnchor);
 recent=null;
 if(tool!=='multi'){choose(null);setTool('multi')}
 if(board.classList.contains('ba-marcando'))fecharMarcacao();
 paginaMarcada=page().id;
}
function iniciarFlecha(id){
 setTool('link',true);choose(id);
 board.focus({preventScroll:true});
}
function conectarSeleccion(){
 const ids=multi.marcadas();
 if(ids.length===1)iniciarFlecha(ids[0]);
 else if(ids.length===2&&unirConFlecha(...ids))salirDelMenu();
}
for(const boton of botonesRaton)boton.onclick=()=>{
 if(!menuRaton.activo())return;
 const clave=boton.dataset.raton,ids=multi.marcadas();
 if(!accionesRaton(page(),graph,ids)[clave])return;
 if(clave==='conectar')return conectarSeleccion();
 if(clave==='subciclo'){
  const etapa=find(page(),ids[0]);
  salirDelMenu();ciclos.abrir(etapa,null,'subciclo');
  return;
 }
 act(clave,boton);
};
const explicaciones=notasDelMapa({
 page,plane,uid,revisar:chat,fallo:()=>!!$('#saved').dataset.falhaLocal,
 menu:()=>menuRaton.activo()?barraMulti.getBoundingClientRect():null,
 finalizar:()=>{rapido.cancelar();salirDelMenu()},
 disponible:()=>!draft&&!gesture&&!pinch&&!memory.lists.isPicking()&&tool==='select',
 guardar(entrada,primera){
  const antes=primera&&JSON.stringify(book);
  if(!guardarExplicacion(page(),entrada))return false;
  if(primera)remember(antes);
  persist();explicaciones.actualizar(graph,entrada);
  if(primera)bolinha?.atualizar();
  return true;
 }
});
document.addEventListener('pointerdown',e=>{
 if(e.button!==2||!board.contains(e.target))rapido.cancelar();
 if(explicaciones.contiene(e.target))return;
 if(explicaciones.abierta()){
  const nueva=explicaciones.conTexto()||!e.target.closest('.node');
  explicaciones.cerrar();
  if(nueva&&menuRaton.activo()&&board.contains(e.target))salirDelMenu();
 }
 if(menuRaton.activo()&&!board.contains(e.target)&&!barraMulti.contains(e.target))salirDelMenu();
},true);
document.addEventListener('keydown',rapido.cancelar,true);
window.addEventListener('blur',()=>{
 if(gesture?.entrada||gesture?.cambio)endGesture({pointerId:gesture.id,type:'pointercancel'});
 if(reconexion.activa())clearEdge();
 rapido.cancelar();
});
const derecho=botonDerecho({
 board,
 disponible:()=>!draft&&!gesture&&!pinch&&!pointers.size&&!grupo.ativo()&&!memory.lists.isPicking()&&
  (tool==='select'||tool==='multi'),
 empezar(){
  rapido.cancelar();prepararSeleccion();
  barraMulti.classList.add('trazando');
 },
 mover:multi.mover,
 soltar(inicio,fin,e){
  multi.soltar(inicio,fin);
  barraMulti.classList.remove('trazando');
  if(!fin){
   if(!multi.marcadas().length)salirDelMenu();
   return;
  }
  mostrarMenuRaton(e);
 },
 clic(id,e){
  if(pendingTitle)render(false,pendingAnchor);
  const p=page(),n=id&&find(p,id);
  recent=null;
  if(!n&&tool==='multi'){rapido.cancelar();salirDelMenu();return}
  const {pai,direto}=rapido.direito(p,n,e.clientX,e.clientY,performance.now());
  if(direto){
   if(n){setTool('select');choose(null);quick(pai)}
   else palavraNoFundo(pai,coords(e));
   return;
  }
  if(!n){explicaciones.abrir(e,world(coords(e)));return}
  indicarDestino();
  if(!n.parent){
   if(menuRaton.activo())salirDelMenu();
  }else{
   prepararSeleccion();multi.alternar(n);mostrarMenuRaton(e);
   if(multi.marcadas().length!==1)return;
  }
  explicaciones.abrir(e,{nodo:n.id});
 }
});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing&&explicaciones.abierta()&&!$('dialog[open]')){
  e.preventDefault();e.stopPropagation();explicaciones.cerrar();rapido.cancelar();salirDelMenu();return;
 }
 if(e.key!=='Escape'||e.isComposing||(!derecho.ocupado()&&!menuRaton.activo())||
  e.target.closest('input,textarea,[contenteditable=true]')||$('dialog[open]'))return;
 e.preventDefault();e.stopPropagation();
 if(derecho.ocupado())derecho.cancelar();
 else salirDelMenu();
},true);
board.addEventListener('pointerdown',()=>{
 pintura.concluir();movimento.pararTudo();
},true);
board.addEventListener('pointerdown',e=>{
 if(derecho.ocupado())return;
 if(e.button>1||pointers.size>=2)return;
 if(reconexion.activa()&&e.button===0&&!gesture){
  e.preventDefault();recent=null;
  gesture={id:e.pointerId,cambio:true,drag:true};
  pointers.set(e.pointerId,coords(e));board.setPointerCapture(e.pointerId);
  reconexion.mover(e);return;
 }
 board.classList.remove('from-memory');
 if(memory.lists.isPicking()&&e.target.closest('.node')){
  e.preventDefault();recent=null;memory.lists.connectTo(find(page(),e.target.closest('.node').dataset.id));return;
 }
 if(e.target.closest('.lamina-nodo,.memory-point,.cor-vinculo,.bc-ramo,.ra-abrir,.pq-abrir,.marcar-tema,.marcar-ficha,.repetir-onda')){recent=null;return}
 if(e.target.closest('.flag,.miss-node,.wire-shortcut')){e.preventDefault();recent=null;return}
 const atajo=e.target.closest('[data-atajo]');
 if(!atajo&&e.target.closest('#atajos-nodo'))return;
 if(atajo){
  if(atajo.dataset.atajo!=='mover'){e.preventDefault();recent=null;return}
  e.preventDefault();
 }
 const pt=coords(e),el=atajo?atajo.closest('#atajos-nodo'):e.target.closest('.node');
 pointers.set(e.pointerId,pt);board.setPointerCapture(e.pointerId);
 if(pointers.size===2){
  if(gesture?.drag)finishDrag(gesture);
  pinch=fingers();gesture=null;recent=null;return;
 }
 const n=tool!=='hand'&&!e.button&&el?find(page(),el.dataset.id):null;
 const normal=tool==='select'&&!e.button&&!memory.lists.isPicking();
 const edge=normal?edgeList[e.target.dataset.edge]:null;
 const idGrupo=normal&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&(
  e.target.closest('.gc-grupo')?.dataset.grupo||
  (e.target.closest('.gv-pasta')?n?.id:e.target.closest('.gv-marca')?n?.parent:null));
 const bloco=idGrupo&&graph.molduras.find(f=>f.g.pai.id===idGrupo);
 const mover=e.shiftKey&&n?.parent&&tool==='select'&&!e.target.closest('.fold')?page():null;
 const sumar=tool==='select'&&n?.parent&&(e.shiftKey||e.ctrlKey||e.metaKey);
 const campo=e.target.closest('[data-error-field]')?.dataset.errorField;
 gesture={pt,asa:!!atajo,id:e.pointerId,drag:false,n,edge,bloco,idGrupo,mover,sumar,campo,frente:!!e.target.closest('.error-cara'),carpeta:!!e.target.closest('.gv-pasta'),intervalo:e.shiftKey,marco:tool==='multi'&&!e.button,retrato:!!e.target.closest('.center .halo'),title:!!e.target.closest('.title-text'),fold:!!e.target.closest('.fold'),clientX:e.clientX,clientY:e.clientY,view:{...view}};
});
board.addEventListener('pointermove',e=>{
 if(reconexion.activa()&&(!gesture||gesture.id===e.pointerId)){
  reconexion.mover(e);return;
 }
 if(!pointers.has(e.pointerId)||gesture?.cambio)return;
 if(pinch&&pointers.size===2){
  pointers.set(e.pointerId,coords(e));
  const f=fingers();
  view.x+=f.x-pinch.x;view.y+=f.y-pinch.y;
  zoom(f.d/pinch.d,f.x,f.y);pinch=f;return;
 }
 const g=gesture;if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.clientX,dy=e.clientY-g.clientY;
 pointers.set(e.pointerId,{x:g.pt.x+dx,y:g.pt.y+dy});
 if(!g.drag&&Math.hypot(dx,dy)<5)return;
 if(!g.drag&&g.edge&&!draft&&!pendingTitle&&cambiarExtremo(g.edge)){
  g.cambio=true;g.drag=true;reconexion.mover(e);return;
 }
 if(g.marco){
  if(!g.drag&&menuRaton.activo())barraMulti.classList.add('trazando');
  g.drag=true;
  if(tool==='multi'&&!grupo.escolhendo())multi.mover(g.pt,pointers.get(g.id));
  return;
 }
 if(!g.drag){
  g.drag=true;recent=null;if(!g.mover)autoFit=false;
  atajos.ocultar();flushTitle();board.classList.add('dragging');
  if(g.mover){
   g.excluidos=descendants(g.mover,g.n.id);
   g.excluidos.add(g.n.parent);
  }else if(g.bloco){
   const reais=new Map(page().nodes.map(n=>[n.id,n]));
   contornos.ativar(g.bloco.g.pai.id);
   g.ramo=arrasteGrupo(graph,g.bloco.raizes.map(n=>reais.get(n.id)),compact,drawEdges,reais);
  }else if(g.n&&tool!=='tramo'){
   g.ramo=arrasteRamo(graph,g.n,compact&&!graph.map.get(g.n.id).emGrupo,drawEdges);
   if(tool==='select'&&!g.sumar&&!g.fold)
    g.entrada=entradaGrupo(page(),g.n,graph,grupos,board,$('#hint'));
  }
  if(chosen)choose(null);
 }
 if(g.mover){
  g.destino?.classList.remove('group-target');
  g.destino=destinoGrupo(g,e);
  g.destino?.classList.add('group-target');
  $('#hint').hidden=false;
  $('#hint').textContent=g.destino?'Soltá para mover a «'+find(g.mover,g.destino.dataset.id).title+'»':'Soltá sobre otro tema para mover la rama';
 }else if(g.ramo){
  g.ramo.mover(dx/view.z,dy/view.z);
  if(g.entrada)g.entrada.mover(pontoDeEntrada(e));
 }else{
  view.x=g.view.x+dx;view.y=g.view.y+dy;vistaContinua();
 }
});
function pontoDeEntrada(e){
 const ponto=coords(e);
 if(ponto.x<0||ponto.y<0||ponto.x>board.clientWidth||ponto.y>board.clientHeight)return null;
 if(!board.contains(document.elementFromPoint(e.clientX,e.clientY)))return null;
 return world(ponto);
}
function destinoGrupo(g,e){
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('#nodes .node');
 if(el&&!g.excluidos.has(el.dataset.id)&&find(g.mover,el.dataset.id))return el;
}
function finishDrag(g,e){
 if(g.cambio){if(reconexion.activa())soltarConexion(e?.type==='pointerup'?e:null);return}
 board.classList.remove('dragging');
 if(g.marco){
  multi.soltar(g.pt,e?.type==='pointerup'?coords(e):null);
  barraMulti.classList.remove('trazando');
  if(menuRaton.activo()&&e?.type==='pointerup')mostrarMenuRaton(e);
  return;
 }
 if(g.mover){
  g.destino?.classList.remove('group-target');
  $('#hint').hidden=true;
  const el=e?.type==='pointerup'&&destinoGrupo(g,e);
  if(el){
   try{guardarGrupo(g.mover,[g.n.id],{destino:el.dataset.id})}catch(err){notify(err.message)}
  }
  return;
 }
 if(!g.ramo)return;
 if(g.entrada){
  const soltar=e?.type==='pointerup';
  const destino=g.entrada.soltar(soltar?pontoDeEntrada(e):null);
  if(!soltar||destino){
   // Descartar a translação temporária antes de registrar uma só mudança.
   g.ramo.soltar(0,0);
   if(!destino){reflow(false);return}
   try{
    commit(()=>{incluirNoGrupo(page(),g.n,destino);chosen=null},false,false,destino);
    confirmarEntrada(graph,destino,g.n.id);
   }catch(err){reflow(false);notify(err.message)}
   return;
  }
 }
 if(g.bloco)contornos.ativar(null);
 // El arrastre sólo mueve el dibujo. Capturar el libro una vez al soltar.
 const antes=JSON.stringify(book);
 const mudou=e?.type==='pointerup'?
  g.ramo.soltar((e.clientX-g.clientX)/view.z,(e.clientY-g.clientY)/view.z):g.bloco?g.ramo.soltar(0,0):g.ramo.soltar();
 if(mudou){remember(antes);persist();renderTabs()}
 reflow(false);
 if(mudou)movimento.reagir(graph.map.get(g.bloco?.g.pai.id||g.n?.id)?.el,.9);
}
function endGesture(e){
 pintura.concluir();
 pointers.delete(e.pointerId);pinch=null;
 if(!gesture||gesture.id!==e.pointerId)return;
 const g=gesture;gesture=null;
 tutor?.posicionar();
 if(g.drag){finishDrag(g,e);return}
 if(tutor?.consumiu(e)){recent=null;board.focus({preventScroll:true});return}
 if(e.type!=='pointerup'||tool==='hand')return;
 if(tool==='corregir'){correccion.cancelar();return}
 if(tool==='tramo'){
  if(g.n){tramo.elegir(g.n,g.carpeta);board.focus({preventScroll:true})}
  else if(e.button===0)escribirPaso('',world(g.pt));
  return;
 }
 if(g.marco){
  if(tool==='multi'){
   if(menuRaton.activo()&&!g.n){salirDelMenu();return}
   if(grupo.ativo())grupo.clicar(g.n,g.intervalo);else multi.alternar(g.n);
   if(menuRaton.activo())mostrarMenuRaton(e);
   board.focus({preventScroll:true});
  }
  return;
 }
 if(tool==='select'&&tutor?.apontou(g.n)){
  recent=null;board.focus({preventScroll:true});return;
 }
 if(g.idGrupo){elegirGrupo(g.idGrupo);return}
 if(g.sumar){iniciarMultiple(g.n);return}
 if(g.asa&&g.n){recent=null;board.focus({preventScroll:true});choose(g.n.id);return}
 if(g.edge){selectEdge(g.edge);return}
 if(memory.lists.isPicking()&&!g.n){memory.lists.cancel();recent=null;return}
 if(tool==='select'&&!g.fold)memory.lists.light(g.n?.id,true);
 if(tool==='select'&&g.n&&g.campo){
  if(g.frente&&g.campo==='title')corregirPalabra(g.n);
  else marcarError(g.n,g.campo);
  return;
 }
 if(tool==='select'&&g.n&&!g.fold&&!g.retrato&&!memory.lists.isPicking())termos.rever(g.n);
 if(tool==='select'&&g.n&&g.title){
  // Con Tutor el primer toque consulta la palabra. Otro toque en el
  // mismo título conserva la edición directa, igual que fuera del Tutor.
  const consultar=tutor?.observa()&&(chosen!==g.n.id||!tutor.enNodo(g.n.id));
  recent=null;flushTitle();choose(g.n.id);
  if(consultar)board.focus({preventScroll:true});else titles.start(g.n);
  return;
 }
 const time=performance.now(),pt=coords(e);
 if(tool==='select'&&!g.fold&&recent&&recent.id===g.n?.id&&time-recent.time<390&&Math.hypot(pt.x-recent.x,pt.y-recent.y)<17){
  recent=null;
  if(g.n)editNode(g.n);
  else palavraNoFundo(rapido.obter(page()),pt);
 }else{
  const repetir=g.retrato&&g.n===root()&&tool==='select';
  recent=g.fold||tool!=='select'?null:{id:g.n?.id,time,...pt};tap(g.n,g.fold);
  if(repetir)celebrarFicha();
 }
}
board.addEventListener('lostpointercapture',e=>{
 if(e.target===board&&pointers.has(e.pointerId))endGesture(e);
});
board.onpointerup=endGesture;board.onpointercancel=endGesture;
const apunte=apuntar({
 board,guia:trazos.guia,activo:()=>tool==='link'||tool==='corregir',
 origen:()=>tool==='corregir'?correccion.origen():chosen,grafo:()=>graph,
 elegir:id=>tool==='corregir'?correccion.elegir(id):tap(find(page(),id)),mundo:e=>world(coords(e))
});
board.addEventListener('wheel',e=>{
 e.preventDefault();if(gesture?.bloco)return;const {x,y}=coords(e);zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-210,210)*.0016),x,y);
},{passive:false});
function fromMini(e){
 if(!miniProjection)return;
 const {tx,ty,scale}=miniProjection,r=mini.getBoundingClientRect(),f=frame();
 const x=((e.clientX-r.left)/r.width*172-tx)/scale;
 const y=((e.clientY-r.top)/r.height*104-ty)/scale;
 autoFit=false;view.x=f.cx-x*view.z;view.y=f.cy-y*view.z;vistaContinua();
}
mini.onpointerdown=e=>{if(e.button!==0)return;mini.setPointerCapture(e.pointerId);fromMini(e)};
mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))fromMini(e)};
mini.onlostpointercapture=pintura.concluir;
mini.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')fitAll()};
document.addEventListener('keydown',e=>{
 if(derecho.ocupado()||explicaciones.contiene(e.target)||e.target.closest('#marcas-explicacion'))return;
 if(reconexion.activa()){
  const nodo=e.target.closest('#nodes .node:not(.draft)');
  if((e.target===board||nodo)&&e.key==='Tab'&&!gesture){
   const actuales=graph.visible,indice=actuales.findIndex(q=>q.el===nodo);
   const siguiente=actuales[indice<0&&e.shiftKey?actuales.length-1:indice+(e.shiftKey?-1:1)];
   if(siguiente){
    e.preventDefault();siguiente.el.focus({preventScroll:true});
    followWord(siguiente.n.id);reconexion.enfocar(siguiente.n.id);
   }
  }else if(nodo&&['Enter',' '].includes(e.key)){
   e.preventDefault();if(!e.repeat&&!gesture)soltarConexion(nodo.dataset.id);
  }else if(e.key==='Delete'||e.key==='Backspace')e.preventDefault();
  return;
 }
 if(gesture?.bloco||gesture?.entrada){
  if(e.key==='Escape'){
   e.preventDefault();const g=gesture;gesture=null;pointers.delete(g.id);
   if(g.drag)finishDrag(g);
  }
  return;
 }
 if(document.querySelector('dialog[open]')||e.isComposing||e.altKey||e.target.closest('#time-panel,#time-tools,#time-mini,.map-flyout'))return;
 if(correccion.origen()){
  if(e.key==='Escape'){e.preventDefault();correccion.cancelar();return}
  const nodo=e.target.closest('.node');
  if(tool==='corregir'&&nodo&&['Enter',' '].includes(e.key)){
   e.preventDefault();if(!e.repeat)correccion.elegir(nodo.dataset.id);
  }
  return;
 }
 if(titles.seleccionInicial(e.target,chosen)&&selected()?.parent&&['Delete','Backspace'].includes(e.key)){
  if(e.repeat||teclaBorrar(e))e.preventDefault();
  if(teclaBorrar(e))borrarSeleccion(e.key);
  return;
 }
 if(e.target.closest('.lamina-nodo')&&!((e.metaKey||e.ctrlKey)&&/^[zy]$/i.test(e.key)))return;
 if(e.target.closest('#teclas-nodo,textarea,input,select,[contenteditable=true],.bc-ramo,.ra-abrir,.pq-abrir,.marcar-tema,.marcar-ficha,.repetir-onda,.flag,.miss-node,.wire-shortcut,.cor-vinculo,.memory-point'))return;
 if(grupoElegido&&e.key==='Escape'){e.preventDefault();limpiarGrupo();return}
 if(tool==='select'&&!gesture&&!draft&&!memory.lists.isPicking()&&e.key.toLowerCase()==='r'&&
    !e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.repeat&&!e.target.closest('button,a')){
  const id=e.target.closest('.node')?.dataset.id||chosen;
  const linea=selectedEdge||(id&&edgeList.find(edge=>edge.item===id));
  if(linea){e.preventDefault();cambiarExtremo(linea);return}
 }
 if(selectedEdge&&e.key==='Escape'){e.preventDefault();clearEdge();board.focus({preventScroll:true});return}
 if(tool==='tramo'){
  if(e.target.closest('#tramo-bar select'))return;
  if(e.key==='Escape'){e.preventDefault();setTool('select');board.focus({preventScroll:true});return}
  if(['Enter',' '].includes(e.key)&&e.target.closest('.node')){
   e.preventDefault();if(!e.repeat)tramo.elegir(find(page(),e.target.closest('.node').dataset.id));return;
  }
  if(!e.metaKey&&!e.ctrlKey){
   if(gesture||tramo.ocupado())return;
   if(e.target.closest('button,a')&&['Enter',' '].includes(e.key))return;
   if(e.key==='Enter'){
    e.preventDefault();
    if(!e.repeat){if(tramo.cantidad())tramo.confirmar();else escribirPaso()}
   }else if(e.key.length===1&&e.key.trim()&&!e.repeat){
    e.preventDefault();escribirPaso(e.key);
   }
   return;
  }
 }
 if(tool==='multi'){
  if(e.key==='Escape'){
   e.preventDefault();if(!grupo.voltarSelecao())setTool('select');board.focus({preventScroll:true});return;
  }
  if(['Enter',' '].includes(e.key)&&e.target.closest('.node')){
   e.preventDefault();if(e.repeat)return;
   const n=find(page(),e.target.closest('.node').dataset.id);
   if(grupo.ativo())grupo.clicar(n,e.shiftKey);else multi.alternar(n);
   if(menuRaton.activo()&&!multi.marcadas().length)salirDelMenu();
   return;
  }
  if(!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='g'){
   e.preventDefault();
   if(!e.repeat){if(grupo.ativo())grupo.confirmar();else act('agrupar',e.target)}
   return;
  }
  if(grupo.ativo()&&e.key==='Enter'&&!e.target.closest('button,a')){
   e.preventDefault();if(!e.repeat)grupo.confirmar();return;
  }
  if(e.key==='F2'||e.key==='Enter')return;
 }
 if(tool==='link'&&e.target.closest('.node')&&['Enter',' '].includes(e.key)){
  e.preventDefault();tap(find(page(),e.target.closest('.node').dataset.id));return;
 }
 if(tool==='link'&&e.key==='Tab')return;
 if(memory.lists.isPicking()&&e.target.closest('.node')&&['Enter',' '].includes(e.key)){
  e.preventDefault();memory.lists.connectTo(find(page(),e.target.closest('.node').dataset.id));return;
 }
 if(e.target.closest('#recall,#memo-pop')&&e.key!=='Escape'&&!e.ctrlKey&&!e.metaKey)return;
 if(e.key.toLowerCase()==='m'&&!e.metaKey&&!e.ctrlKey&&selected()){e.preventDefault();mark(selected());return}
 if(e.key==='Escape'&&!$('#recall').hidden){memory.toggle(false);return}
 const k=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;
 if(k==='escape'){rapido.escolher(page(),null);indicarDestino();setTool('select');choose(null);pop.hidden=true;document.body.classList.remove('focus');return}
 if(!pop.hidden)return;
 if(teclaBorrar(e)){e.preventDefault();borrarSeleccion(e.key);return}
 let action=ctrl?({'k':'search','z':e.shiftKey?'redo':'undo','y':'redo'}[k]):({'e':'rapida','k':'claves','v':'select','h':'hand','l':'link','f':'fit','+':'more','=':'more','-':'less','?':'help'}[k]);
 if(!ctrl&&k==='s'&&tool==='select'&&!gesture)action=selected()?'secuencia':'tramo';
 if(!ctrl&&k==='g'&&tool==='select'&&!gesture&&!e.repeat)action='agrupar';
 if(!ctrl&&k==='f2'&&tool==='select'){
  e.preventDefault();titles.start(selected()||root());return;
 }
 if(!ctrl&&k==='enter'&&!e.target.closest('button,a'))action=(chosen||e.target.closest('.node'))?'edit':'add';
 if(k==='tab'&&!e.shiftKey&&chosen&&document.activeElement===board)action='add';
 if(k===' '&&e.target.closest('.node')){
  e.preventDefault();const atual=find(page(),e.target.dataset.id);
  if(tool==='select'&&!e.repeat)termos.rever(atual);
  tap(atual,!!e.target.getAttribute('aria-expanded'));return;
 }
 if(action){e.preventDefault();act(action,e.target)}
});
board.addEventListener('focusin',e=>{if(!gesture&&!reconexion.activa()&&tool==='select'&&!e.target.closest('button')&&e.target.closest('.node'))choose(e.target.closest('.node').dataset.id)});
box.addEventListener('pointerdown',e=>{
 const r=box.getBoundingClientRect();
 if(e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))box.close();
});

function ubicarRama(node,p=page()){
 const parent=find(p,node.parent);
 const r=elegirSalida({p,parent,node,graph,compact,efeitos});
 if(r)node.route=r;
}
const memory=memoria({page,selected,reverTermo:termos.rever,refreshPoints,corVisivel,save:persist,escape,notify,mark,commit,modal,
 insertKeywords:(texto,contexto,destinoId)=>{
  let result;
  commit(()=>{
   result=organizarClaves(page(),texto,contexto,destinoId,book.pages);
   const pasos=new Set(find(page(),destinoId)?.ciclo?.etapas.map(e=>e.id));
   for(const n of result.added)if(!pasos.has(n.id))ubicarRama(n);
  },autoFit);
  if(result.added.length){
   const ultimo=result.added.at(-1),before=historyStack.at(-1),current=page();
   if(!autoFit)followWord(ultimo.id);
   for(const n of result.added)termos.escrever(n);
   result.canUndo=()=>page()===current&&historyStack.at(-1)===before;
   result.undo=()=>{if(result.canUndo())rewind(true)};
  }
  return result;
 },
 checkpoint:()=>{remember(JSON.stringify(book));renderTabs()},
 prepareLink:()=>{titles.finish(true);setTool('select');choose(null);recent=null},
 rememberWord:(parent,word)=>{
  let child,nova;
  autoFit=false;
  commit(()=>{
   const total=page().nodes.length;
   child=marcarTrecho(page(),parent,word);
   nova=child&&page().nodes.length>total;
   if(nova)ubicarRama(child);
  },false,false,parent.id);
  if(!child)return;
  followWord(child.id);
  if(nova)termos.escrever(child);else termos.rever(child);
  notify('Palavra marcada em Memória.');
 },
 fit:()=>{if(!alterandoTela)requestAnimationFrame(()=>render(true))},
 choose:localizarPalabra,review:text=>chat(text)});
conectarBanco({fontesTutor:memory.fontesTutor,fontesProntas:memory.fontesProntas,abrirPagina:memory.abrirPagina,
 conectar:conPlan?()=>chat({setup:true}):location.origin===sitioAtlas&&window.top===window?async (banco,vigente)=>{
  const autoriza=await confirmarNoMapa({titulo:'Conectar ChatGPT',idioma:'es-AR',aceitar:'Conectar esta pestaña',
   texto:'Abrí Atlas en tu PC con el mismo navegador. Al volver vas a encontrar esta pregunta y podrás elegir cuándo consultar la IA.'});
  if(autoriza&&vigente())await conectarAba({painel:'banco',banco},vigente);
 }:null});
guiaPDF({nodes,page,notify,abrirPagina:memory.abrirPagina,docs:memory.scopeDocs,porTema:memory.fontesTutor,tema:memory.temaPDF,conectado:memory.conectado,fontes:()=>memory.toggle(true,'refs'),
 bloqueado:()=>draft||tool!=='select'||ocupado()||tutor?.observa(),
 editar(n,r,nome){
  if(!r){editNode(n);return}
  editNode(null,n);
  $('#title').value=nome.slice(0,120);
  $('#note').value=r.snippet+'\n\n'+r.title+' · pág. '+r.page;
  $('#title').focus();
 }
});
tutor=tutorMapa({board,page,paginas:()=>book.pages,revelar:followWord,selecionado:selected,vista:()=>({graph,view,frame:frame()}),
 permitido:()=>tool==='select'&&!memory.lists.isPicking(),
 edicion(){
  const id=titles.id();
  if(!id)return;
  if(draft?.node.id===id){
   if(draft.desde!==undefined||draft.libre||draft.node.laminas?.length)return;
   return {id,focoId:draft.parentId,nuevo:true};
  }
  const n=find(page(),id);
  if(n?.parent)return {id,focoId:n.id,nuevo:false};
 },
 cerrarBorrador(){titles.finish(false);flushTitle()},
 escrever(pai){
  titles.finish(true);flushTitle();
  const n=find(page(),pai.id);
  if(!n)return;
  if(n.collapsed)commit(()=>n.collapsed=false,false);
  choose(n.id);subtema(n);
 },
 docs:memory.fontesTutor,fontesProntas:memory.fontesProntas,abrirPagina:memory.abrirPagina,conectado:memory.conectado,abrirPDF:()=>memory.toggle(true,'refs'),abrirBanco:abrirPreguntas,
 guardarError(dato){
  let ficha;
  registrarCambio(()=>{ficha=registrarErrorTutor(page(),dato)});
  if(ficha)memory.draw();
  return ficha;
 },
 abrirErrores(id){
  memory.toggle(true,'errores');
  const fila=document.querySelector('#errores [data-error-tutor="'+id+'"]');
  fila?.scrollIntoView({block:'nearest'});
  fila?.querySelector('summary')?.focus({preventScroll:true});
 },
 configurar:configurarIA,confirmar:(title,content,submit,accept)=>modal(title,content,submit,accept,false,'es-AR'),notify,
 planejar:(pai,titulo,nota,eixo,contexto)=>proponerTutor(page(),pai,titulo,nota,eixo,book.pages,contexto),
 editar(plano,relacion=false){
  const p=page(),copia=structuredClone(p);
  const id=aplicarEdicaoTutor(copia,plano);
  const cambio=cicloNuevo(p,copia);
  const anteriores=new Map(p.nodes.map(n=>[n.id,n.parent]));
  ubicarNuevas(copia,anteriores,graph,compact,efeitos);
  const ancora=anteriores.has(id)?id:find(copia,id)?.parent;
  // Uma entrada no histórico, preservando o relógio, o zoom e a página.
  commit(()=>{
   for(const campo of ['nodes','links','memory','secuencias','explicaciones','olvidos']){
    if(Object.hasOwn(copia,campo))p[campo]=copia[campo];else delete p[campo];
   }
   chosen=presentarCiclo(p,cambio,id);
  },false,false,ancora);
  if(cambio){mostrarCicloAceptado(p,cambio);return id}
  if(relacion){
   const ids=new Set(p.nodes.filter(n=>!anteriores.has(n.id)).map(n=>n.id));
   const implicados=p.links.filter(l=>ids.has(l.a)||ids.has(l.b)).flatMap(l=>[l.a,l.b]);
   const puntos=[...new Set([...ids,...implicados])].map(k=>graph.map.get(k)?.box).filter(Boolean);
   // Sólo alejar la cámara si las dos ramas aceptadas quedaron separadas.
   // En un mapa grande se mantiene la escala de lectura del estudiante.
   if(puntos.length>1){
    const area=frame(),l=Math.min(...puntos.map(b=>b.l)),r=Math.max(...puntos.map(b=>b.r));
    const t=Math.min(...puntos.map(b=>b.t)),b=Math.max(...puntos.map(b=>b.b));
    const z=Math.min(view.z,(area.w-78)/Math.max(r-l,1),(area.h-area.top-area.bottom-48)/Math.max(b-t,1));
    if(z>=Math.min(view.z,.7)&&(l*view.z+view.x<12||r*view.z+view.x>area.w-12||
       t*view.z+view.y<area.top||b*view.z+view.y>area.h-area.bottom)){
     view={x:area.cx-(l+r)/2*z,y:area.cy-(t+b)/2*z,z};transform(true);return id;
    }
   }
  }
  followWord(id);return id;
 },
 fixar(pai,plano){
  const p=page(),copia=structuredClone(p);
  const id=aplicarRamas(copia,plano);
  const cambio=cicloNuevo(p,copia);
  find(copia,id).icon='spark';
  const anteriores=new Map(p.nodes.map(n=>[n.id,n.parent]));
  ubicarNuevas(copia,anteriores,graph,compact,efeitos);
  commit(()=>{
   p.nodes=copia.nodes;p.links=copia.links;
   if(copia.secuencias)p.secuencias=copia.secuencias;
   chosen=presentarCiclo(p,cambio,id);
  },false,false,pai.id);
  if(cambio)mostrarCicloAceptado(p,cambio);else followWord(id);
 }
});
function localizarPalabra(n){
  if(!n)return;
  termos.rever(n);
  let expanded=false;
  for(let a=find(page(),n.parent);a;a=find(page(),a.parent)){
   if(a.collapsed){a.collapsed=false;expanded=true}
  }
  rapido.escolher(page(),n);setTool('select');
  if(expanded){chosen=n.id;persist();render(true)}else choose(n.id);
  const q=graph.map.get(n.id),f=frame();
  const px=view.x+q.x*view.z,py=view.y+q.y*view.z;
  if(px-q.w/2*view.z<0||px+q.w/2*view.z>f.w||py-q.h/2*view.z<f.top||py+q.h/2*view.z>f.h-f.bottom||view.z<.55){
   const z=clamp(Math.min(Math.max(.88,view.z),(f.w-40)/q.w,(f.h-f.top-f.bottom-12)/q.h),.5,1.4);
   autoFit=false;view={x:f.cx-q.x*z,y:f.cy-q.y*z,z};transform(true);
  }
}
function mark(n){
 if(!n)return;
 commit(()=>{n.forgot=!n.forgot},false);
 if(!n.forgot)termos.rever(n);
 notify((n.forgot?'Guardado na Memória':'Retirado da Memória')+' · '+n.title);
}
// Mesmas coordenadas da tela para o teclado virtual, o título e as barras.
function writingArea(){
 const r=board.getBoundingClientRect(),vv=window.visualViewport;
 const {w,h,top,bottom}=frame();
 const floor=Math.min(r.top+h-bottom,(vv?vv.offsetTop+vv.height:innerHeight)-10);
 return {left:r.left+12,right:r.left+w-12,top:Math.max(r.top+top,(vv?.offsetTop||0)+8),bottom:floor};
}
function miniRect(){
 return mini.offsetWidth?mini.getBoundingClientRect():null;
}
function followWord(id){
 const el=graph.map.get(id)?.el;
 if(!el)return;
 const area=writingArea();
 const card=el.getBoundingClientRect(),flag=el.querySelector('.flag')?.getBoundingClientRect()||card;
 const full={left:Math.min(card.left,flag.left),right:Math.max(card.right,flag.right),
  top:Math.min(card.top,flag.top),bottom:Math.max(card.bottom,flag.bottom)};
 const label=el.querySelector('.title-text').getBoundingClientRect();
 const oversized=full.right-full.left>area.right-area.left-16||full.bottom-full.top>area.bottom-area.top-16;
 const word=id===draft?.node.id?areaDoRascunho(label,area):oversized?label:full;
 // Ao criar várias palavras, deixe espaço para os marcadores nas duas pontas.
 if(id===draft?.node.id&&!oversized){
  word.left=Math.min(word.left,full.left);
  word.right=Math.max(word.right,full.right);
 }
 const corner=miniRect();
 if(corner&&word.left<corner.right+8)area.bottom=Math.min(area.bottom,corner.top);
 const next=revealWord(view,word,{left:area.left+8,right:area.right-8,top:area.top+8,bottom:area.bottom-8});
 const dx=view.x-next.x,dy=view.y-next.y;
 if(!dx&&!dy)return;
 view=next;transform(true);
}
function quick(parent=selected()||root(),at=null,desde,noGrupo=false){
 board.classList.remove('from-memory');
 recent=null;autoFit=false;
 draft=iniciarRascunho(page(),parent,at,desde,noGrupo);
 mostrarRascunho();
}
function subtema(padre){
 if(graph.map.get(padre.id)?.etapa)ramaLibre(padre);
 else quick(padre);
}
function ramaLibre(padre){
 board.classList.remove('from-memory');
 recent=null;autoFit=false;
 try{draft=iniciarRamaLibre(page(),padre)}catch(error){notify(error.message);return}
 mostrarRascunho();
 campoDirecto.placeholder='Rama libre';
 campoDirecto.setAttribute('aria-label','Rama libre de '+padre.title);
 campoDirecto.title='Sin secuencia · Enter agrega otra rama · Esc cancela';
}
function escribirPaso(texto='',at=null){
 if(tool!=='tramo'||draft||!tramo.vigente())return;
 recent=null;autoFit=false;
 try{draft=iniciarPasoLibre(page(),tramo.ultimo(),tramo.activa(),at)}catch(error){notify(error.message);return}
 mostrarRascunho();
 if(!draft)return;
 const etiqueta='Paso '+(tramo.cantidad()+1);
 campoDirecto.title='Enter guarda y sigue · Enter vacío termina · Esc descarta el texto y sale';
 campoDirecto.placeholder=etiqueta;
 campoDirecto.setAttribute('aria-label',etiqueta+' de la secuencia');
 if(texto){
  campoDirecto.value=texto;
  campoDirecto.setSelectionRange(texto.length,texto.length);
  guardarEtapa();titles.place();termos.digitar(campoDirecto);
 }
}
function mostrarRascunho(){
 if(!draft.node.agrupado&&!draft.at&&draft.desde===undefined)ubicarRama(draft.node,projetarRascunho(page(),draft));
 render(false);
 followWord(draft.node.id);
 titles.start(draft.node,false,finishDraft,tutor?.observa());
 ubicarTeclas();
 if(draft?.desde!==undefined)$('#map-title-editor').title='Enter continúa la secuencia · Tab añade un detalle · Esc cancela';
}
function finishDraft(word,key,defer){
 if(tecladoDirecto.isOpen()&&(!word||!['Enter','Tab','ShiftTab'].includes(key)))tecladoDirecto.close();
 const current=draft;
 draft=null;
 if(!current||page().id!==current.pageId)return;
 const parent=find(page(),current.parentId);
 if(!parent)return;
 let child;
 // Uma única etapa no histórico por palavra confirmada.
 commit(()=>{
  if(!word)return;
  child=confirmarRascunho(page(),current,word);
  if(child&&!child.agrupado&&!current.at&&current.desde===undefined)ubicarRama(child);
  if(child&&current.libre)tramo.incorporar(child);
  else if(child&&tool!=='tramo')chosen=child.id;
 },false,defer,current.at?null:parent.id);
 if(!word||child&&!$('#saved').dataset.falhaLocal)respaldo.guardar(current,'');
 if(child)termos.escrever(child,undefined,null,defer);
 if(defer){pendingFollow=child?.id;return}
 if(current.libre){
  if(child&&['Enter','Tab','ShiftTab'].includes(key))escribirPaso();
  else if(key==='Escape'||key==='Enter'&&!word)tramo.confirmar();
  else if(child)followWord(child.id);
  return;
 }
 if(current.ramaLibre){
  if(key==='Enter'&&child)ramaLibre(parent);
  else if(key==='Tab'&&child)ramaLibre(child);
  else if(key==='ShiftTab')ramaLibre(find(page(),parent.parent)||root());
  else if(child)followWord(child.id);
  else if(tool==='tramo')board.focus({preventScroll:true});
  return;
 }
 if(key==='ShiftTab')quick(find(page(),parent.parent)||root());
 else if(key==='Tab'&&(child||selected())){
  if(current.desde!==undefined)ramaLibre(child||selected());
  else subtema(child||selected());
 }
 else if(key==='Enter'&&child){
  followWord(child.id);
  quick(parent,null,current.desde===undefined?undefined:child.id,!!current.node.agrupado);
 }else if(child)followWord(child.id);
 else if(key==='Escape'&&selected()?.parent===parent.id)followWord(chosen);
 if(child?.agrupado)confirmarEntrada(graph,parent.id,child.id);
}
function keepDraftVisible(){
 correccion.ubicar();
 if(!draft)return;
 followWord(draft.node.id);
 titles.place();ubicarTeclas();
}
let alterandoTela=false,dimensaoTela;
new ResizeObserver(()=>{
 const semReajuste=dimensaoTela===board.clientWidth+'x'+board.clientHeight;
 dimensaoTela=null;
 if(semReajuste)return;
 if(!gesture&&!pinch){render(autoFit);keepDraftVisible()}
}).observe(board);
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,keepDraftVisible);
const ciclos=editorCiclo({
 explorar:(pagina,id)=>explorarEn(pagina,id,undefined,true),
 reverTermo:termos.rever,escreverTermo:termos.escrever,
 // Guardar y mantener Deshacer en cada operación. El mapa de fondo se
 // distribuye una sola vez al cerrar el editor, sin encoger la vista.
 ordenar:n=>secuencia(n,null,true),page,paginas:()=>book.pages,
 commit:registrarCambio,deshacer:()=>rewind(true,false),
 escribir:(editar,inicio)=>{
  if(inicio)remember(JSON.stringify(book));
  editar();persist();
 },
 abrirFicha:(destino,id)=>{
  const existente=destino||book.pages.find(p=>p.personaje===id);
  if(existente){openPage(existente.id);return}
  const p=fichaNueva(id);
  if(libroCompleto(book).pages.some(q=>q.id===p.id))p.id=uid();
  memory.stop();chosen=null;setTool('select');
  commit(()=>{book.pages.push(p);book.current=p.id});
 },
 alSalir:(id,anclaId,editado)=>{
  const n=find(page(),id);
  if(editado||n)autoFit=false;
  if(!n){
   render(autoFit,chosen||anclaId);
   // Si al crear el subciclo la columna salió de la pantalla, traer la
   // etapa de origen a la vista sin cambiar el zoom ni la selección.
   const q=editado&&graph.map.get(anclaId);
   if(q?.el&&q.etapa&&q.n.ciclo){
    const {w,h,top,bottom,cx,cy}=frame(),{z}=view;
    const x=view.x+q.x*z,y=view.y+q.y*z;
    if(x<q.w*z/2||x>w-q.w*z/2||y<top+q.h*z/2||y>h-bottom-q.h*z/2){
     view={x:cx-q.x*z,y:cy-q.y*z,z};transform(true);
    }
   }
   return;
  }
  let expandido=false;
  for(let a=find(page(),n.parent);a;a=find(page(),a.parent)){
   if(a.collapsed){a.collapsed=false;expandido=true}
  }
  rapido.escolher(page(),n);chosen=id;
  if(expandido)persist();
  render(false);
  const etapa=graph.map.get(id);
  if(etapa?.el){view=centrarEtapa(view,etapa,frame());transform(true)}
 }
});
function refreshBook(next,antes=book.current){
 movimento.reiniciar();
 const samePage=next.current===antes;
 if(!samePage)chosen=null;
 if(draft&&(!samePage||!find(next.pages.find(p=>p.id===next.current),draft.parentId))){
  draft=null;titles.finish(false);
  notify('A página ou o ramo mudou em outro dispositivo. A edição foi encerrada.');
 }
 if(tool==='tramo'&&!samePage)tramo.reanudarCopia(next.pages.find(p=>p.id===next.current));
 book=next;termos.atualizar();sessaoRevisao.receber(book);historyStack.length=future.length=0;
 ciclos.actualizar();
 render(!samePage||autoFit,draft?.parentId||chosen);
 keepDraftVisible();
}
function ocupado(){
 return !!gesture||explicaciones.abierta()||derecho.ocupado()||libres.moviendo()||apunte.ocupado()||tramo.ocupado()||pendingTitle||!$('#map-title-editor').hidden||
  document.querySelector('dialog[open]:not(#catalogo-estudio)')||
  document.activeElement?.matches('textarea:not([readonly]),[contenteditable=true]');
}
function incorporarOtraAba(evento,retomar=false){
 clearTimeout(lecturaPendiente);
 lecturaPendiente=null;
 if(loadError||$('#saved').dataset.falhaLocal)return;
 if(ocupado()){
  lecturaPendiente=setTimeout(()=>incorporarOtraAba(undefined,retomar),250);
  return;
 }
 try{
  const latest=abas.read(evento,otro=>{
   // Sólo cambia la navegación. No reiniciar el editor ni el historial.
   if(JSON.stringify({...otro,current:book.current})===JSON.stringify(readBook(libroCompleto(book))))return true;
   return !sync||sync.refletir(otro);
  });
  if(!latest)return;
  const actual=retomar&&tool!=='tramo'&&retomadaMapa.ultima(latest);
  if(actual)latest.current=actual.id;
  else if(latest.pages.some(p=>p.id===book.current))latest.current=book.current;
  if(JSON.stringify(latest)===JSON.stringify(readBook(libroCompleto(book))))return;
  refreshBook(libroDeTrabajo(latest,book.pages));
 }catch{notify('Não foi possível recuperar a última ficha salva neste navegador.')}
}
window.addEventListener('storage',e=>{
 if(e.key===KEY&&e.newValue)incorporarOtraAba(e.newValue);
});
render(true);

if(conPlan){
 const parar=observarEdicao(msg=>{
  if(!$('#saved').dataset.falhaLocal)notify(msg);
 });
 window.addEventListener('pagehide',e=>{if(!e.persisted)parar()});
}

// Manter a mesma palavra no mesmo ponto da tela. A personalização não
// reorganiza os ramos nem aciona o ajuste automático de zoom.
iniciarTela({barra,configurarPainel:memory.lists.configurarPainel,preservar(aplicar,foco){
 const antes=board.getBoundingClientRect();
 alterandoTela=true;
 try{
  if(foco&&!$('#recall').hidden)memory.toggle(false);
  aplicar();
 }finally{alterandoTela=false}
 const depois=board.getBoundingClientRect();
 if(antes.height!==depois.height||antes.width!==depois.width){
  dimensaoTela=board.clientWidth+'x'+board.clientHeight;
  view.x+=antes.left-depois.left;
  view.y+=antes.top-depois.top;
  transform();
 }else drawMini();
}});

bolinha=atalhosFlutuantes({
 area:board,executar:comandoRapido,
 estado:()=>({
  essenciais:page().nodes.filter(n=>n.pulse).length,
  quantidade:palavrasMarcadas().length,desfazer:historyStack.length>0,
  modo:grupo.direto()?'unir':paginaMarcada?'multi':tool==='link'?'ligar':tool==='tramo'?'tramo':''
 })
});
window.addEventListener('pageshow',e=>{
 if(e.persisted)incorporarOtraAba(undefined,true);
});
sync=estatico?null:createMapSync({
 emUso:retomadaMapa.emUso,
 fetchImpl:conPlan?solicitarMapa:fetch,
 paused:()=>desconectado,
 getBook:()=>libroCompleto(book),
 canWriteMeta:()=>!$('#saved').dataset.falhaLocal,
 movendo:()=>libres.moviendo()||!!lecturaPendiente||!!gesture?.n||!!gesture?.bloco||apunte.ocupado()||tramo.ocupado()||pendingTitle,
 editando:()=>explicaciones.abierta()||libres.editando()||!!draft||!!correccion.origen()||(box.open&&!!box.querySelector('#secuencia,#error-panel'))||
  !$('#map-title-editor').hidden||!!document.activeElement?.matches('textarea:not([readonly]):not([data-mc]),[contenteditable=true]')||
  !!document.querySelector('dialog[open] form input:not([type=hidden]):focus,dialog[open] [data-mc=plan]:not([hidden])'),
 setBook:next=>{
  next=libroDeTrabajo(next,book.pages);
  try{next=guardarLocal(next)}catch{falloLocal()}
  retomadaMapa.receber(book.current,next);
  refreshBook(next);
 },
 readBook,uid,hadLocal:hadLocal||loadError,initialBook,protegida:temConversaLocal,
 status:mostrarEstado,notice:notify
});
const abrirEfeitos=location.search==='?efeitos=1';
const mostrarMiniatura=location.search==='?miniatura=1';
if(abrirEfeitos||mostrarMiniatura)window.history.replaceState(null,'',location.pathname);
if(!loadError&&!location.search){
 const pendiente=respaldo.recuperar(page()),marcas=tramo.recuperar();
 if(pendiente?.libre){
  iniciarTramo([],marcas?.modo,pendiente.ruta);
  escribirPaso(pendiente.texto,pendiente.at);
  if(draft&&pendiente.laminas){Object.assign(draft.node,camposLaminas(pendiente));guardarEtapa()}
 }else if(pendiente){
  if(pendiente.ramaLibre){
   if(marcas)iniciarTramo(marcas.ids,marcas.modo,marcas.idRuta);
   ramaLibre(pendiente.padre);
  }else quick(pendiente.padre,null,pendiente.desde);
  if(draft){
   Object.assign(draft.node,camposLaminas(pendiente));
   draft.node.forgot=pendiente.forgot;draft.missed=pendiente.missed;
   campoDirecto.value=pendiente.texto;campoDirecto.setSelectionRange(campoDirecto.value.length,campoDirecto.value.length);
   guardarEtapa();titles.place();positionActions();termos.digitar(campoDirecto);
   notify((pendiente.ramaLibre?'Recuperé la rama libre.':'Recuperé la etapa en curso.')+' Hacé clic afuera para guardarla o usá Esc para descartarla.');
  }
 }else if(marcas)iniciarTramo(marcas.ids,marcas.modo,marcas.idRuta);
}
if(!loadError)sync?.start();
if(abrirEfeitos&&!loadError&&!box.open)$('#fx-open').click();
if(mostrarMiniatura&&!loadError&&!draft&&!box.open)termos.rever({title:'Síndrome de Löffler'});
if(location.search==='?animacoes=1'){
 window.history.replaceState(null,'',location.pathname);
 if(!loadError&&!box.open)termos.abrir('pulmoes');
}
const consultaInicial=new URLSearchParams(location.search);
if(consultaInicial.get('tutor')==='1'&&!loadError){
 consultaInicial.delete('tutor');
 window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 tutor.ligar(true);
}
const resultado=consultaInicial.get('sincronizar');
if(conPlan&&resultado){
 window.history.replaceState(null,'',location.pathname);
 if(resultado==='conectado')notify('Computador conectado. Conferindo seus mapas…');
 else if(resultado==='cancelado')notify('Conexão cancelada. Os mapas continuam neste computador.');
 else notify('Não foi possível conectar. Abra Salvamento e cópias e tente novamente.');
}
if(!conPlan&&location.search==='?revisao=1'){
 window.history.replaceState(null,'',location.pathname);
 revisarSessao();
}
const abrirPlan=consultaInicial.get('plan');
function restaurarAba(r){
 if(!r||r.pagina!==page().id||draft)return false;
 historyStack.push(...r.desfazer);future.push(...r.refazer);
 chosen=find(page(),r.escolhido)?.id||null;
 if(chosen)rapido.escolher(page(),selected());
 autoFit=r.ajuste;view=r.vista;
 render(false);
 if(r.tutor)tutor.ligar(true,false,r.tutor);
 return true;
}
if(enlaceDirecto?.listo||enlaceDirecto?.error){
 const retomou=restaurarAba(voltaIA);
 if(retomou&&voltaIA.painel==='revisao')revisarSessao(voltaIA.escopo);
 else if(retomou&&voltaIA.painel==='banco'&&voltaIA.banco)abrirPreguntas(voltaIA.banco.tema,'',voltaIA.banco.id);
 else if(retomou&&voltaIA.painel==='tutor'){
  if(!voltaIA.tutor)tutor.ligar(true);
  notify('PC conectado. Tocá Conectar en el nodo para activar el tutor.');
 }else chat({retorno:true,...(retomou?voltaIA.revisar:null)});
 if(enlaceDirecto.error)notify('A conexão expirou. Tente conectar nesta aba novamente.');
}else if((conPlan&&abrirPlan)||abrirPlan==='descargar'){
 if(conPlan)window.history.replaceState(null,'',location.pathname);
 if(abrirPlan!=='abrir')chat({setup:true,publica:enlaceDirecto?.publica});
 else void comprobarInicio().then(({conectar,mensaje})=>{
  if(conectar){
   if(!document.querySelector('dialog[open]')&&!draft)chat({setup:true});
   else notify('Abrí Hablar con IA para conectar ChatGPT.');
  }else if(!document.querySelector('dialog[open]'))notify(mensaje);
 });
 if(!conPlan)document.querySelector('dialog.map-chat')?.addEventListener('close',()=>{
  window.history.replaceState(null,'',location.pathname);
 },{once:true});
}
const cicloInicial=new URLSearchParams(location.search).get('ciclo');
const repasoInicial=temaEnlace(consultaInicial.get('repaso'));
if(consultaInicial.get('libre')==='1'&&!draft&&!box.open){
 // Consumir el enlace al abrir el formulario. Recargar no debe crear otra página.
 consultaInicial.delete('libre');
 window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 nuevoMapaLibre();
}else if((consultaInicial.has('laminas')||consultaInicial.has('lamina'))&&!draft&&!box.open){
 const id=consultaInicial.get('lamina'),modo=consultaInicial.get('modo');
 if(modo==='construir'||modo==='interpretar')consultaInicial.delete('modo');
 consultaInicial.delete('lamina');consultaInicial.delete('laminas');
 window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 abrirCatalogoLaminas(id&&fichaLamina(id)?id:undefined,modo);
}else if(consultaInicial.has('preguntas')&&!draft&&!box.open){
 abrirPreguntas(consultaInicial.get('preguntas'),'',consultaInicial.get('consigna')).addEventListener('close',()=>{
  consultaInicial.delete('preguntas');consultaInicial.delete('consigna');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(consultaInicial.get('parcial')==='1'&&!draft&&!box.open){
 abrirParcial().addEventListener('close',()=>{
  consultaInicial.delete('parcial');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(consultaInicial.has('escribir')&&!loadError&&!draft&&!box.open){
 const tema=temaEnlace(consultaInicial.get('escribir'))||'';
 termos.practicar(tema)?.addEventListener('close',()=>{
  consultaInicial.delete('escribir');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(consultaInicial.has('aula')&&!loadError&&!draft&&!box.open){
 termos.expandir(consultaInicial.get('aula'))?.addEventListener('close',()=>{
  consultaInicial.delete('aula');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(esRepaso(repasoInicial)){
 abrirRepaso(repasoInicial)?.addEventListener('close',()=>{
  consultaInicial.delete('repaso');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(consultaInicial.get('explorar')==='larvas'){
 // Ejemplo aislado. No se agrega al libro, a la sesión ni al índice de términos.
 const forma=(id,title,note)=>({id,parent:'humano',title,note});
 const etapa=(id,lugar,infectante=false)=>({id,lugar,infectante,hospedador:'Humano · intermediario accidental'});
 const ciclo={
  etapas:[etapa('huevo','Intestino delgado',true),etapa('larvas','Pared intestinal'),
   etapa('higado','Hígado'),etapa('pulmon','Pulmón'),etapa('quiste','Tejidos')],
  enlaces:[
   {de:'huevo',a:'larvas',texto:'Eclosión'},
   {de:'larvas',a:'higado',texto:'Por la circulación portal'},
   {de:'larvas',a:'pulmon',texto:'Por la circulación pulmonar'},
   {de:'higado',a:'quiste',texto:'Desarrollo en el hígado'},
   {de:'pulmon',a:'quiste',texto:'Desarrollo en el pulmón'}
  ]
 };
 explorarEn({nodes:[
  {id:'humano',title:'Hidatidosis en el ser humano',note:'Ejemplo del recorrido de Echinococcus granulosus en un hospedador accidental.',ciclo},
  forma('huevo','Huevo ingerido','Los huevos del parásito pueden llegar a la boca en agua, alimentos o manos contaminadas.'),
  forma('larvas','Larvas','En la hidatidosis, la oncosfera es una larva de seis ganchos que atraviesa la pared intestinal.'),
  forma('higado','Hígado','Es la localización más frecuente del quiste hidatídico.'),
  forma('pulmon','Pulmón','La oncosfera también puede llegar al tejido pulmonar.'),
  forma('quiste','Quiste hidatídico','En el humano se desarrolla la forma larvaria en los tejidos. No se eliminan huevos en las heces.')
 ]},'larvas',n=>termos.ilustrar(n,({
  huevo:'huevoTaenido',larvas:'oncosfera',higado:'figado',pulmon:'pulmoes',quiste:'hidatide'
 })[n.id]),consultaInicial.get('recorrer')==='1');
 document.getElementById('explorar-palabra')?.addEventListener('close',()=>{
  consultaInicial.delete('explorar');consultaInicial.delete('recorrer');
  window.history.replaceState(null,'',location.pathname+(consultaInicial.size?'?'+consultaInicial:'')+location.hash);
 },{once:true});
}else if(consultaInicial.has('orbita')&&!loadError&&!draft&&!box.open){
 const clave=consultaInicial.get('orbita');
 if(Object.hasOwn(plantillas,clave)){
  const {p}=ejemplo(plantillas[clave]);
  abrirOrbita({p,alCerrar:()=>window.history.replaceState(null,'',location.pathname)});
 }else mostrarOrbita(clave||chosen);
}else if(cicloInicial){
 ciclos.abrir(null,cicloInicial);
 document.getElementById('bio-ciclo').addEventListener('close',()=>window.history.replaceState(null,'',location.pathname),{once:true});
}else if(new URLSearchParams(location.search).has('personajes')){
 fichas.abrir(new URLSearchParams(location.search).get('personajes'));
 document.getElementById('catalogo-estudio').addEventListener('close',()=>window.history.replaceState(null,'',location.pathname),{once:true});
}
if(edicaoPC){
 if(restaurarAba(retornoPC))notify('Atlas atualizado. Você voltou ao mesmo mapa.');
 observarAtalho({codigo:edicaoPC,notificar:notify,
  ocupado(){
   if(ocupado()||draft||pinch||pointers.size||lecturaPendiente||grupo.ativo()||libres.editando()||
      correccion.origen()||memory.lists.isPicking()||tutor.ocupacao()||document.querySelector('dialog[open],.recording')||
      document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return true;
   if(document.fullscreenElement)return 'Atualização pronta. A troca vai acontecer ao sair da tela cheia.';
   if(tool!=='select')return 'Atualização pronta. Volte ao modo de seleção quando terminar.';
   if(document.querySelector('#time-panel:not([hidden]),#recall:not([hidden])'))
    return 'Atualização pronta. A troca vai acontecer quando você fechar o painel.';
   return false;
  },
  salvar:salvarAba,livro:()=>localStorage.getItem(KEY),capturar:estadoDaAba
 });
}
}

if(!conPlan)prepararSinRed();

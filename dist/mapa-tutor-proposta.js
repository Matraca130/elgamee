import {admiteSeleccion} from './mapa-tutor-previa.js?v=orbita-1';
import {icon} from './mapa-icones.js';
import {comPrazo} from './mapa-revisao-estado.js';
import {comandoTutor,ubicarAltas} from './mapa-tutor-comandos.js?v=lienzo-1';
import {accionOrganizar,esPedidoOrganizar} from './mapa-tutor-organizar.js?v=orden-4';
import {pideNodosRespuesta} from './mapa-nodos-respuesta.js?v=orden-4';
import {nodosDeRespuesta} from './mapa-tutor-sugerir.js?v=lienzo-1';
import {pedidoEdicao,lerProposta,referenciaPropuesta} from './mapa-tutor-pedido.js?v=lienzo-1';
import {assinaturaEdicaoTutor,proporEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';

// A edição tem uma sessão curta, separada das respostas de estudo. Um único
// plano local fica vinculado à lista exibida, nunca ao texto livre da IA.
export function editarComTutor({turno,page,paginas,inicial='',contenedor,buscarPDF,conectar,disponivel,falha,aplicar,fechar,visualizar,interpretar}){
 // El pedido de ciclo ya se envió desde la burbuja. Conservar ahí mismo
 // el progreso, las aclaraciones y la opción de cancelar la consulta.
 const d=document.createElement(contenedor?'section':'dialog');
 d.id='tu-edicao';d.lang='es-AR';d.setAttribute('aria-labelledby','tu-titulo-edicao');
 d.innerHTML=`
  <div class="row"><h2 id="tu-titulo-edicao">${icon('spark')} Editar mapa</h2>
   <span class="space"></span><button type="button" data-ui="fechar" aria-label="Cerrar">${icon('close')}</button></div>
  <p class="te-foco" dir="auto"></p>
  <form>
   <label for="tu-pedido">¿Qué querés cambiar?</label>
   <textarea id="tu-pedido" dir="auto" rows="3" maxlength="1400" required autofocus placeholder="Organizá el proceso en secuencia, agregá detalles a cada paso y destacá lo esencial."></textarea>
   <div class="te-amostras" aria-label="Sugerencias de edición">
    <button type="button" data-ui="organizar" hidden></button>
    <button type="button" data-ui="criar">Crear ramas</button>
    <button type="button" data-ui="nome">Renombrar</button>
    <button type="button" data-ui="marcar"></button>
   </div>
   <p class="te-info">Atlas procesa los comandos simples en tu dispositivo. Para otros pedidos, ChatGPT recibe la estructura de esta página y el contexto del nodo. Vos revisás los cambios antes de aplicarlos.</p>
   <div class="actions"><button type="button" data-ui="cancelar">Cancelar</button>
    <button type="submit" class="te-ok">Enviar pedido</button></div>
  </form>
  <div class="te-retorno" role="status" aria-live="polite" hidden></div>
  <button type="button" data-ui="conectar" hidden>Conectar ChatGPT</button>
  <section class="te-plano" hidden>
   <h3 tabindex="-1"></h3>
   <ol tabindex="0" aria-label="Cambios propuestos"></ol>
   <p class="te-info">Podés deshacer todos los cambios con Ctrl+Z.</p>
   <div class="actions"><button type="button" data-ui="sair">Cancelar</button>
    <button type="button" data-ui="ajustar">Ajustar pedido</button>
    <button type="button" data-ui="aplicar" class="te-ok">Aplicar</button></div>
  </section>`;
 const $=s=>d.querySelector(s),botao=k=>$('[data-ui="'+k+'"]');
 const form=$('form'),campo=$('textarea'),enviar=$('[type=submit]'),painel=$('section'),lista=$('ol'),status=$('.te-retorno');
 const salvar=botao('aplicar'),ligar=botao('conectar');
 let proposta,anterior,job,pendiente,encerrado=false,precisaIA=false;
 const desligar=()=>{
  if(encerrado)return;
  encerrado=true;job?.abort();cancelarEdicaoTutor(proposta);
  if(!contenedor&&d.open)d.close();
  d.remove();fechar();
 };
 const avisar=(msg,erro=false)=>{
  status.hidden=!msg;status.textContent=msg;status.classList.toggle('te-erro',erro);
 };
 const sugestao=(texto,selecao)=>{
  campo.value=texto;campo.oninput();campo.focus();
  const pos=texto.indexOf(selecao);
  if(selecao&&pos>=0)campo.setSelectionRange(pos,pos+selecao.length);
  else campo.setSelectionRange(texto.length,texto.length);
 };
 const marcar=turno.no.pulse?'Desmarcar':'Marcar';
 $('.te-foco').textContent='Nodo en foco · '+turno.titulo;
 botao('marcar').textContent=turno.no.pulse?'Quitar estrella':'Esencial';
 botao('marcar').onclick=()=>sugestao(marcar+' este nodo como esencial');
 botao('nome').onclick=()=>sugestao('Renombrá este nodo a “Nuevo nombre”','Nuevo nombre');
 botao('criar').onclick=()=>sugestao('Creá las ramas “A” y “B”','A');
 const organizar=botao('organizar'),comando=accionOrganizar(page());
 organizar.hidden=!comando;
 if(comando){
  organizar.textContent=comando;
  organizar.onclick=()=>{sugestao(comando);return revisar()};
 }
 for(const k of ['fechar','sair','cancelar'])botao(k).onclick=desligar;
 d.oncancel=e=>{e.preventDefault();desligar()};
 d.onclose=desligar;
 d.onkeydown=e=>{
  e.stopPropagation();
  if(e.target===campo&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
   e.preventDefault();if(!enviar.disabled)form.requestSubmit();
  }
 };
 function escrever(){
  cancelarEdicaoTutor(proposta);proposta=null;
  painel.hidden=true;form.hidden=false;salvar.disabled=false;
  avisar('');campo.focus();campo.setSelectionRange(campo.value.length,campo.value.length);
 }
 botao('ajustar').onclick=escrever;
 salvar.onclick=()=>{
  if(encerrado||!proposta||salvar.disabled||painel.hidden)return;
  salvar.disabled=true;
  try{aplicar(proposta);desligar()}
  catch(e){escrever();avisar(e.message,true)}
 };
 function conexao(msg){
  if(!precisaIA||encerrado||job)return;
  const {consultar,aguardando,local,integrado}=disponivel();
  ligar.hidden=!!consultar||aguardando||!!contenedor&&!integrado;
  ligar.textContent=local?'Conectar ChatGPT':'Abrir Atlas';
  // Retomar sólo la consulta ya enviada. No enviar texto en edición ni
  // repetir un pedido que llegó al modelo y falló.
  if(consultar&&pendiente&&campo.value.trim()===pendiente){
   pendiente=null;
   void revisar();
   return;
  }
  avisar(consultar?'ChatGPT conectado.':msg||
   (aguardando?'Conectando con ChatGPT…':contenedor?'Sin IA conectada. Podés indicar las etapas acá, por ejemplo «Creá un ciclo: A → B → C».':'Para este pedido necesitás ChatGPT. También podés usar los comandos simples de arriba.'));
 }
 ligar.onclick=()=>{conectar();conexao()};
 campo.oninput=()=>{pendiente=null;precisaIA=false;ligar.hidden=true;if(!anterior?.mensagem||!status.textContent.endsWith(anterior.mensagem))avisar('')};
 function ocupado(sim){
  campo.readOnly=enviar.disabled=sim;
  for(const b of d.querySelectorAll('.te-amostras button'))b.disabled=sim;
  enviar.textContent=sim?'Analizando…':'Enviar pedido';
  form.setAttribute('aria-busy',String(sim));
 }
 async function revisar(){
  const pedido=campo.value.trim();
  if(!pedido||job||encerrado||form.hidden)return;
  precisaIA=false;ligar.hidden=true;
  const p=structuredClone(page()),consultar=disponivel().consultar;
  const respuesta=!interpretar&&pideNodosRespuesta(pedido)?nodosDeRespuesta(p,turno,paginas?.()):null;
  if(respuesta?.error){avisar(respuesta.error,true);return}
  let operacoes=interpretar?interpretar(p,turno,pedido):respuesta?.acoes||comandoTutor(p,turno.no.id,pedido),msg=respuesta?.titulo||'Comando local',parcial=false,previa;
  if(operacoes?.error){avisar(operacoes.error,true);return}
  if(operacoes&&esPedidoOrganizar(pedido)){
   msg='Las ramas con un destino dudoso quedan en su lugar. Se conservan tus notas.';
   if(operacoes.length===30)msg+=' Revisá estos 30 cambios y volvé a organizar para ver si quedan más.';
  }
  if(!operacoes&&!consultar){pendiente=pedido;precisaIA=true;conexao();return}
  pendiente=null;
  job=new AbortController();
  const atual=job;
  try{
   if(!operacoes){
    ocupado(true);avisar('ChatGPT está preparando la propuesta…');
    const fuenteInicial=turno.fonte;
    const fonte=buscarPDF?await buscarPDF(pedido,atual.signal):fuenteInicial;
    if(encerrado||!(contenedor?d.isConnected:d.open)||atual.signal.aborted)return;
    const envio=pedidoEdicao(p,{...turno,fonte},pedido,anterior);
    parcial=envio.parcial;
    const resposta=await comPrazo(atual.signal,(signal,renovar)=>consultar({
     pergunta:envio.pergunta,contexto:envio.contexto,acao:'editar',tutor:true,signal,parcial:renovar
    }),80000);
    if(encerrado||!(contenedor?d.isConnected:d.open)||atual.signal.aborted)return;
    if(turno.fonte!==fuenteInicial)throw Error('El PDF cambió. Volvé a pedir la vista previa.');
    const r=lerProposta(resposta,envio.nomes);
    const referencia=referenciaPropuesta(r,JSON.parse(envio.contexto).estudo);
    // Los comandos que reordenan el mapa o reproducen los títulos del
    // alumno siguen disponibles aunque el documento no contenga el dato.
    const literal=s=>!s||typeof s==='string'&&(pedido.includes(s)||p.nodes.some(n=>n.title===s||n.note===s));
    if(!referencia&&r.operacoes.some(o=>!literal(o.titulo)||!literal(o.nota)||!literal(o.nombre)))
     throw Error('No pude verificar el contenido nuevo en el PDF. Revisá el apunte o indicá los títulos que querés agregar.');
    const mensaje=referencia?[r.mensagem,referencia].filter(Boolean).join(' · '):
     r.operacoes.length?'Revisá los cambios propuestos.':'Indicá qué nodos querés cambiar y cómo. Para agregar contenido, revisá el PDF del tema.';
    operacoes=ubicarAltas(p,r.operacoes,pedido);
    // Somente o que o próprio modelo propôs. A prévia calculada pelo
    // Atlas pode incluir notas preexistentes de outros ramos.
    previa=r.previa;
    msg='ChatGPT · '+mensaje;
    if(!operacoes.length){
     anterior={pedido,mensagem:mensaje};
     avisar(msg);campo.value='';campo.focus();return;
    }
   }
   if(assinaturaEdicaoTutor(page())!==assinaturaEdicaoTutor(p))throw Error('El mapa cambió. Pedí una nueva vista previa.');
   const plano=proporEdicaoTutor(p,operacoes);
   if(plano.error)throw Error(plano.error);
   // Los nodos y sus relaciones pueden revisarse directamente
   // sobre el mapa. Todo lo demás conserva la lista y la confirmación.
   if(visualizar&&admiteSeleccion(operacoes)&&visualizar(operacoes,msg)){
    cancelarEdicaoTutor(plano);
    desligar();return;
   }
   proposta=plano;
   anterior={pedido,mensagem:msg,previa};
   lista.replaceChildren(...plano.items.map(item=>{
    const linha=document.createElement('li');linha.textContent=item;return linha;
   }));
   $('h3').textContent=plano.summary;
   salvar.textContent=plano.destrutivo?'Confirmar cambio':'Aplicar';
   salvar.classList.toggle('te-alerta',plano.destrutivo);
   avisar(msg+(parcial?' · Mapa grande, contexto parcial.':''));
   form.hidden=true;painel.hidden=false;lista.scrollTop=0;d.scrollTop=0;
   $('h3').focus({preventScroll:true});
  }catch(e){
   if(!encerrado){
    falha?.(e);
    const msg=e.name==='TimeoutError'?'ChatGPT tardó demasiado. Volvé a intentarlo.':e.message||'No pude preparar la vista previa.';
    if(e.conectar||[401,403].includes(e.status)||!disponivel().consultar&&!operacoes)precisaIA=true;
    if(precisaIA)conexao(msg);
    avisar(msg,true);
   }
  }finally{job=null;if(!encerrado){ocupado(false);if(precisaIA)conexao(status.textContent)}}
 }
 form.onsubmit=e=>{e.preventDefault();return revisar()};
 (contenedor||document.body).append(d);campo.value=inicial;
 if(contenedor){
  d.setAttribute('role','region');
  $('h2').textContent='Ciclo en el mapa';
  campo.removeAttribute('autofocus');
  campo.placeholder='Creá un ciclo: A → B → C';
 }else d.showModal();
 // El alumno ya envió su pedido de nodos. Si hace falta generarlos,
 // usar la conexión que autorizó para el tutor, sin repetir el envío.
 if(inicial.trim())void revisar();
 return {desligar,conexao,encerrado:()=>encerrado};
}

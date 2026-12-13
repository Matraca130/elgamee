import {icon} from './mapa-icones.js';
import {ubicarAtajos} from './mapa-atajos.js?v=ramas-1';
import {cargarPreguntas,nombreTema,secciones} from './mapa-preguntas-indice.js';
import {registroPreguntas} from './mapa-preguntas-progreso.js';
import {conPlan,prepararConsultaPlano,sitioAtlas} from './mapa-plan.js?v=gpt-1';
import {hayDirecto,consultarDirecto} from './mapa-chat-direto.js';
import {tutorNoPC} from './mapa-revisao-pc.js';
import {estadoIA,responderIA} from './mapa-chat-ia.js?v=revisao-1';
import {comPrazo} from './mapa-revisao-estado.js';
import {tituloPDF,lacunaPDF,temaTutor,lerMudanca,escolherPergunta,origemTutor,perguntaLivre,pistaTutor,retornoLocal,fonteTutor,consultaTutor} from './mapa-tutor-estudo.js';

export function tutorMapa({board,page,selecionado,vista,docs,conectado,abrirPDF,abrirBanco,configurar,confirmar,fixar,notify}){
 const $=s=>document.querySelector(s),botao=$('#tutor-toggle'),editor=$('#map-title-editor');
 const caixa=document.createElement('aside');
 caixa.id='tutor-mapa';caixa.hidden=true;caixa.setAttribute('aria-label','Nó temporário do tutor');
 caixa.innerHTML=`
  <div class="tu-topo">
   <button class="tu-recolher" aria-expanded="true" aria-controls="tu-corpo" title="Recolher o tutor">${icon('spark')}<strong>Tutor</strong><span>Temporário</span></button>
   <button class="tu-fechar" aria-label="Desligar tutor" title="Desligar tutor">${icon('close')}</button>
  </div>
  <div id="tu-corpo">
   <div class="tu-refs">
    <button class="tu-tema" aria-label="Escolher assunto do tutor" title="Escolher assunto"></button>
    <button class="tu-pdf">${icon('book')}<span></span></button>
   </div>
   <div class="tu-leitura" aria-live="polite" aria-atomic="false">
    <div class="tu-motivo"></div><p class="tu-pergunta" dir="auto"></p>
    <button class="tu-origem" aria-haspopup="dialog"></button>
    <div class="tu-conversa"></div>
   </div>
   <div class="tu-fonte" hidden><strong></strong><p></p><a target="_blank" rel="noopener noreferrer">Abrir página no PDF</a></div>
   <form class="tu-responder">
    <input type="text" maxlength="650" autocomplete="off" aria-label="Responder ou perguntar ao tutor" placeholder="Responda ou pergunte…">
    <button type="submit">Enviar</button>
   </form>
   <div class="tu-acoes">
    <button class="tu-pista">Pista</button><button class="tu-outra">Outra</button>
    <button class="tu-fixar" aria-haspopup="dialog">${icon('plus')}Fixar no mapa</button>
   </div>
   <div class="tu-status"><span role="status"></span><button class="tu-ia"></button></div>
  </div>`;
 const obter=s=>caixa.querySelector(s),el=k=>obter('.tu-'+k);
 const painel=obter('#tu-corpo'),input=obter('input'),fonte=el('fonte');
 const fio=document.createElementNS('http://www.w3.org/2000/svg','svg');
 fio.id='tutor-fio';fio.setAttribute('aria-hidden','true');
 fio.innerHTML='<path/><circle r="3"/>';
 board.after(fio,caixa);
 const podePC=!conPlan&&window.location.origin===sitioAtlas&&window.top===window;
 let ativo=false,anterior,turno,aguarda,pedido,timer,quadro,plano,sessao,browser=false;
 let temaManual='',recolhido=false,fixando=false,versao=0,geracao=0,observador,localPronto;
 const usadas=new Set();
 const valido=t=>ativo&&t&&turno===t&&page().id===t.pagina&&page().nodes.some(n=>n.id===t.no.id&&n.title===t.titulo);
 const status=s=>{el('status').querySelector('span').textContent=s};
 const motor=()=>plano?'ChatGPT':browser?'IA do navegador':'Banco local';
 function mostrarMotor(texto){
  status(texto||motor());
  el('ia').textContent=sessao?(plano?'Desconectar':'Cancelar'):conPlan||podePC?'Usar ChatGPT':'Opções de IA';
 }
 function pararPedido(){
  pedido?.abort();pedido=null;
 }
 function desconectar(){
  pararPedido();sessao?.abort();sessao=plano=null;mostrarMotor();
 }
 function limpar(){
  clearTimeout(timer);aguarda?.abort();aguarda=null;pararPedido();
  versao++;turno=null;caixa.hidden=true;fio.style.display='none';
  el('conversa').replaceChildren();input.value='';fonte.hidden=true;
  for(const item of ['pergunta','origem','motivo','tema'])el(item).textContent='';
  fonte.querySelector('p').textContent='';fonte.querySelector('strong').textContent='';
  fonte.querySelector('a').removeAttribute('href');
 }
 function ligar(on){
  ativo=on;const g=++geracao;
  limpar();desconectar();anterior=undefined;browser=false;recolhido=false;temaManual='';usadas.clear();
  observador?.disconnect();
  botao.setAttribute('aria-pressed',String(on));
  botao.title=on?'Desligar tutor':'Ativar tutor';
  if(!on){notify('Tutor desligado. As perguntas temporárias foram removidas.');return}
  observador??=new MutationObserver(atualizarFontes);
  observador.observe($('#source-choice'),{childList:true});
  localPronto=estadoIA().then(x=>{
   if(g!==geracao||!ativo)return;
   browser=x==='available';
   if(!sessao&&!pedido)mostrarMotor();
  });
  atualizar();
 }
 function encolher(sim){
  painel.hidden=sim;
  el('recolher').setAttribute('aria-expanded',String(!sim));
  el('recolher').title=sim?'Mostrar pergunta':'Recolher o tutor';
  el('recolher').querySelector('span').textContent=sim?'Ver pergunta':'Temporário';
  caixa.classList.toggle('tu-mini',sim);
  posicionar();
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
 // Fora do plano ampliado para manter a leitura e os alvos de toque no mesmo tamanho.
 function posicionar(){
  if(!ativo||caixa.hidden||quadro)return;
  quadro=requestAnimationFrame(()=>{
   quadro=null;
   if(!ativo||caixa.hidden||!turno)return;
   const {graph,view,frame}=vista(),w=board.clientWidth,h=board.clientHeight;
   const ancora=graph.map.get(turno.no.id),area=board.getBoundingClientRect();
   const topo=Math.max(8,frame.top),fim=Math.max(topo+72,h-Math.min(frame.bottom,Math.round(h*.19)));
   const local=r=>({left:r.left-area.left,top:r.top-area.top,right:r.right-area.left,bottom:r.bottom-area.top});
   const a=ancora?.el?.isConnected?local(ancora.el.getBoundingClientRect()):null;
   const visivel=a&&a.left<w&&a.right>0&&a.top<fim&&a.bottom>topo;
   const reduzido=!editor.hidden&&w<670;
   if(painel.hidden!==(recolhido||reduzido))encolher(recolhido||reduzido);
   const largura=caixa.offsetWidth;
   const leitura=el('leitura');
   const extra=painel.hidden?0:Math.max(0,Math.min(leitura.scrollHeight,Math.max(112,Math.min(innerHeight*.26,300)))-leitura.offsetHeight);
   const altura=Math.min(fim-topo,caixa.scrollHeight+2+extra);
   let limite=fim-topo;
   let x=w-largura-12,y=topo+8;
   if(visivel){
    const outros=[];
    for(const q of graph.visible){
     const b=q.box;if(!b||q===ancora)continue;
     outros.push({left:view.x+b.l*view.z-6,right:view.x+b.r*view.z+6,top:view.y+b.t*view.z-6,bottom:view.y+b.b*view.z+6});
    }
    for(const item of [editor,$('#selection'),$('#atajos-nodo'),$('#mini'),$('#ba-botao'),$('#pl-nuevo'),$('#guia-pdf')]){
     if(!item||item.hidden||!item.offsetHeight)continue;
     const r=local(item.getBoundingClientRect());outros.push(r,r,r);
    }
    const margem=largura<220?17:27;
    const alvo={left:a.left-margem,right:a.right+margem,top:a.top-22,bottom:a.bottom+22};
    const pos=posicaoTutor(alvo,largura,altura,{left:10,right:w-10,top:topo,bottom:fim},outros);
    x=pos.left;y=pos.top;
    limite=pos.altura||limite;
    desenharFio(a,x,y,largura,Math.min(limite,altura));
   }
   fio.style.display=visivel?'block':'none';
   caixa.style.maxHeight=limite+'px';
   if(fonte.hidden)leitura.style.maxHeight='min(clamp(112px,26dvh,300px), '+Math.max(68,limite-(caixa.scrollHeight-leitura.offsetHeight)-3)+'px)';
   else leitura.style.removeProperty('max-height');
   caixa.style.left=Math.max(0,x)+'px';caixa.style.top=Math.max(0,y)+'px';
  });
 }
 function atualizar(){
  if(!ativo)return;
  const {estado,trocou,no}=lerMudanca(page(),anterior,selecionado()?.id);
  anterior=estado;
  if(trocou){temaManual='';usadas.clear();recolhido=false}
  if(!no||fixando){
   if(turno)turno.no=page().nodes.find(n=>n.id===turno.no.id)||turno.no;
   posicionar();return;
  }
  const contexto=!trocou&&turno?.no.parent&&no.parent&&(turno.no.id===no.parent||turno.no.parent===no.parent||turno.no.id===no.id)?
   {tema:turno.tema,no:turno.titulo,pergunta:turno.pergunta.slice(0,300),troca:turno.falas.slice(-2).map(f=>[f.de,f.texto.slice(0,300)])}:null;
  agendar(no.id,trocou?100:1050,0,contexto);
 }
 function agendar(id,atraso=0,vez=0,contexto=null){
  limpar();
  const v=versao;
  const seguir=()=>{
   if(!ativo||versao!==v)return;
   // A edição seguinte pode já ter aberto um campo vazio com Enter ou Tab.
   if(document.hidden||(!editor.hidden&&editor.value.trim())||document.querySelector('dialog[open]')){
    timer=setTimeout(seguir,400);return;
   }
   const p=page(),no=p.nodes.find(n=>n.id===id)||p.nodes[0];
   mostrar(p,no,v,vez,contexto);
  };
  timer=setTimeout(seguir,atraso);
 }
 function atualizarFontes(){
  if(!ativo||!turno)return;
  const t=turno;
  pararPedido();
  el('pergunta').textContent=t.pergunta;
  if(t.q)el('origem').textContent=origemTutor(t.q);
  t.falas=[];t.anterior=undefined;t.pistas=0;el('pista').textContent='Pista';el('conversa').replaceChildren();
  buscarFonte(t).then(ok=>{if(ok&&valido(t)&&!t.falas.length&&!document.hidden&&!recolhido)perguntar('inicio')});
 }
 async function buscarFonte(t){
  aguarda?.abort();
  const controle=aguarda=new AbortController();
  const fontes=docs(t.tema?tituloPDF(t.tema):page().nodes[0].title);
  t.fonte=null;fonte.hidden=true;
  fonte.querySelector('p').textContent='';fonte.querySelector('a').removeAttribute('href');
  const b=el('pdf'),legenda=b.querySelector('span');
  b.disabled=true;legenda.textContent=fontes.length?'Buscando…':'Conectar PDF';
  try{
   const hit=await fonteTutor(fontes,page(),t.no,t.tema,t.q,controle.signal);
   if(!valido(t)||controle.signal.aborted)return;
   t.fonte=hit;
   if(!t.q){
    t.lacuna=lacunaPDF(hit,t.no,t.vez);
    t.pergunta=t.lacuna?.texto||perguntaLivre(t.no,t.vez);
    el('pergunta').textContent=t.pergunta;
    el('motivo').textContent=(t.lacuna?'Complete de memória · PDF':'Recordação livre')+' · '+t.no.title;
   }
   legenda.textContent=hit?'PDF · p. '+hit.pagina:conectado()?'Sem trecho':'Conectar PDF';
   b.title=hit?hit.titulo+' · p. '+hit.pagina:conectado()?'Nenhum trecho do assunto. Ver fontes':'Conectar seus PDFs';
   if(hit){
    fonte.querySelector('strong').textContent=hit.titulo+' · p. '+hit.pagina+(hit.trechoOCR?' · OCR':'');
    fonte.querySelector('p').textContent=hit.snippet;
    const link=fonte.querySelector('a');link.hidden=!hit.link;
    if(hit.link)link.href=hit.link;
   }
   posicionar();return true;
  }catch{if(!controle.signal.aborted)legenda.textContent='Ver PDFs'}
  finally{if(!controle.signal.aborted)b.disabled=false}
 }
 async function mostrar(p,no,v,vez,contexto){
  const tema=temaManual==='-'?'':temaManual||temaTutor(p,no);
  let banco=[],falhou=false,local;
  if(tema)try{banco=await cargarPreguntas()}catch{falhou=true}
  if(!ativo||v!==versao||page().id!==p.id)return;
  try{local=window.localStorage}catch{}
  const params={p,no,tema,banco,usadas,marca:registroPreguntas(local).marca};
  let opcao=escolherPergunta(params);
  if(!opcao.q&&opcao.total&&vez){usadas.clear();opcao=escolherPergunta(params)}
  const {q,motivo,total}=opcao;
  if(q)usadas.add(q.id);
  const t=turno={...opcao,no,anterior:contexto?.tema===tema?contexto:undefined,pagina:p.id,titulo:no.title,tema,vez,pergunta:q?.pregunta||perguntaLivre(no,vez),falas:[],pistas:0};
  const temaLabel=tema?nombreTema(tema):'Tema livre';
  el('tema').textContent=temaLabel+(total?' · '+total:'');
  el('tema').title='Trocar assunto · '+temaLabel;
  el('motivo').textContent=(motivo||'Recordação livre')+'  ·  '+no.title;
  el('pergunta').textContent=t.pergunta;el('pergunta').lang=q?'es':'pt-BR';
  el('origem').textContent=q?origemTutor(q):falhou?'Banco indisponível · tentar novamente':'';
  el('origem').hidden=!q&&!falhou;
  el('origem').title=q?'Abrir a questão no banco do curso':'Tentar novamente';
  el('pista').textContent='Pista';
  el('fixar').disabled=false;
  caixa.hidden=false;caixa.scrollTop=0;el('leitura').scrollTop=0;
  encolher(recolhido);mostrarMotor();
  const atual=await buscarFonte(t);
  await localPronto;
  if(atual&&valido(t)&&!t.falas.length&&!document.hidden&&!recolhido)perguntar('inicio');
 }
 function fala(t,de,texto){
  if(!valido(t))return;
  t.falas.push({de,texto});
  const linha=document.createElement('p');linha.dir='auto';
  const rotulo=document.createElement('b');rotulo.textContent=de+'  ';
  linha.append(rotulo,document.createTextNode(texto));
  el('conversa').append(linha);
  el('leitura').scrollTop=el('leitura').scrollHeight;
  posicionar();
 }
 async function perguntar(acao,resposta=''){
  const t=turno;if(!valido(t))return;
  pararPedido();
  const ajuda=()=>{
   if(acao==='pista')fala(t,'Pista',pistaTutor(t,t.pistas-1));
   if(acao==='resposta')fala(t,'Para comparar',retornoLocal(t,resposta,t.falas.filter(f=>f.de==='Você').length-1));
  };
  if(!plano&&!browser){ajuda();return}
  const job=pedido=new AbortController(),modo=motor();
  mostrarMotor(modo+'…');
  try{
   const dados=consultaTutor(page(),t.no,t,acao);
   const texto=await comPrazo(job.signal,signal=>plano?plano({...dados,acao,signal}):
    responderIA({pregunta:dados.pergunta,contexto:dados.contexto,signal}),80000);
   if(!valido(t)||job.signal.aborted)return;
   const curto=texto.trim().slice(0,800);
   if(!curto)throw Error();
   // A consigna e a fonte permanecem imutáveis. O texto gerado fica identificado à parte.
   if(acao==='inicio'){
    el('pergunta').textContent=curto;
    el('pergunta').lang='';
    t.falas.push({de:modo,texto:curto});
    el('motivo').textContent=modo+' · '+t.titulo;posicionar();
    if(t.q)el('origem').textContent='Ver questão · '+origemTutor(t.q);
   }else fala(t,modo,curto);
   mostrarMotor();
  }catch(e){
   if(!valido(t)||job.signal.aborted)return;
   if(plano)desconectar();else browser=false;
   ajuda();mostrarMotor(modo+' indisponível · Banco local');
  }finally{if(pedido===job)pedido=null}
 }
 async function conectar(){
  if(sessao){desconectar();return}
  if(!conPlan&&!podePC){configurar();return}
  const direto=podePC&&hayDirecto();
  if((conPlan||direto)&&!confirm('Usar o ChatGPT enquanto o Tutor estiver ligado nesta aba? A cada pausa depois de editar, o Atlas envia à OpenAI o tema, o ramo editado, a questão, a conversa e um trecho do PDF relacionado, se houver. As consultas usam os limites do seu plano.'))return;
  const atual=sessao=new AbortController();
  const pronto=fn=>{
   if(!ativo||atual.signal.aborted)return;
   plano=fn;mostrarMotor();
   if(valido(turno))perguntar('inicio');
  };
  mostrarMotor('Conectando…');
  try{
   if(conPlan)pronto(await prepararConsultaPlano(atual.signal));
   else if(direto)pronto(({pergunta,contexto,signal})=>consultarDirecto({pregunta:pergunta,contexto,anterior:'',signal,parcial:()=>{}}));
   else await tutorNoPC({signal:atual.signal,estado:msg=>{if(!atual.signal.aborted)mostrarMotor(msg)},pronto});
  }catch(e){
   if(atual.signal.aborted)return;
   desconectar();mostrarMotor(e.message||'ChatGPT indisponível');
   if(conPlan&&e.conectar)configurar();
  }
 }
 function assunto(){
  if(!valido(turno))return;
  const t=turno,auto=temaTutor(page(),t.no);
  const lista=new Map();
  for(const [,ids] of secciones)for(const id of ids)lista.set(id,nombreTema(id));
  const opcoes=[['','Automático'+(auto?' · '+nombreTema(auto):'')],['-','Treino livre'],...[...lista].sort((a,b)=>a[1].localeCompare(b[1]))];
  confirmar('Assunto do tutor','<p>Esta escolha vale apenas para a página aberta nesta sessão.</p><label for="tu-assunto">Banco de questões</label><select id="tu-assunto"></select>',()=>{
   if(!valido(t))return;
   temaManual=$('#tu-assunto').value;usadas.clear();agendar(t.no.id);
  },'Usar assunto');
  const menu=$('#tu-assunto');
  for(const [id,nome] of opcoes)menu.add(new Option(nome,id));
  menu.value=temaManual;
 }
 function guardar(){
  const t=turno;
  if(!valido(t)||fixando)return;
  const pai=page().nodes.find(n=>n.id===t.no.id);
  const titulo=t.pergunta.length<=100?t.pergunta:'Revisar · '+(t.eixo?.[0]||pai.title);
  const linhas=[t.pergunta,...t.falas.map(f=>f.de+' — '+f.texto)];
  if(input.value.trim())linhas.push('Você — '+input.value.trim());
  if(t.q)linhas.push(origemTutor(t.q));
  const corpo='<p>Adicionar um subtópico em <b id="tu-pai"></b>. Você pode desfazer com Ctrl+Z.</p><label for="tu-titulo">Título do nó</label><input type="text" id="tu-titulo" maxlength="120" required autocomplete="off"><label for="tu-nota">Anotação que ficará no mapa</label><textarea id="tu-nota" rows="6" maxlength="16000"></textarea>';
  confirmar('Fixar no mapa',corpo,()=>{
   if(!valido(t)||!page().nodes.includes(pai)){notify('O ramo mudou. Tente novamente.');return}
   const nome=$('#tu-titulo').value.trim();
   if(!nome)return false;
   fixando=true;
   try{fixar(pai,nome,$('#tu-nota').value.trim())}finally{fixando=false}
   el('fixar').disabled=true;notify('Nó fixado. Use Ctrl+Z para desfazer.');
   agendar(pai.id,400,t.vez+1);
  },'Adicionar nó');
  $('#tu-pai').textContent=pai.title;
  $('#tu-titulo').value=titulo.slice(0,120);
  $('#tu-titulo').select();
  $('#tu-nota').value=linhas.join('\n\n').slice(0,16000);
 }
 el('responder').onsubmit=e=>{
  e.preventDefault();
  if(!valido(turno)||!input.value.trim())return;
  const texto=input.value.trim();input.value='';
  fala(turno,'Você',texto);perguntar('resposta',texto);
  input.focus({preventScroll:true});
 };
 el('pista').onclick=()=>{
  if(!valido(turno))return;
  const gabarito=turno.q?.respuesta||turno.lacuna?.palavra;
  if(turno.pistas>=2&&gabarito){
   pararPedido();mostrarMotor();fala(turno,turno.lacuna?'Termo do PDF':'Gabarito do banco',gabarito);turno.pistas=0;
  }else{
   turno.pistas++;perguntar('pista');
  }
  el('pista').textContent=turno.pistas>=2&&gabarito?'Gabarito':turno.pistas?'Mais uma pista':'Pista';
 };
 el('outra').onclick=()=>{if(valido(turno))agendar(turno.no.id,0,turno.vez+1)};
 el('origem').onclick=()=>{if(valido(turno))turno.q?abrirBanco(turno.tema,'',turno.q.id):agendar(turno.no.id)};
 el('tema').onclick=assunto;
 el('pdf').onclick=()=>{
  if(!valido(turno))return;
  if(!turno.fonte){abrirPDF();return}
  fonte.hidden=!fonte.hidden;posicionar();
 };
 el('ia').onclick=conectar;
 el('fixar').onclick=guardar;
 el('recolher').onclick=()=>{
  recolhido=!painel.hidden;encolher(recolhido);
 };
 el('fechar').onclick=()=>{ligar(false);botao.focus({preventScroll:true})};
 caixa.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();recolhido=true;encolher(true);board.focus({preventScroll:true})}
 };
 botao.onclick=()=>ligar(!ativo);
 botao.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()};
 $('#source-choice').addEventListener('change',atualizarFontes);
 new ResizeObserver(posicionar).observe(caixa);
 editor.addEventListener('input',posicionar);
 editor.addEventListener('blur',posicionar);
 editor.addEventListener('focus',posicionar);
 window.addEventListener('pagehide',()=>{if(ativo)ligar(false)});
 return {atualizar,posicionar,ligar};
}

// Se o atalho mais próximo cobrir uma palavra, avaliar também as bordas.
// O peso maior do próprio ramo evita que o aluno perca de vista o que escreveu.
export function posicaoTutor(alvo,w,h,area,outros){
 const direita=alvo.right+alvo.left<area.right+area.left;
 const inicial=ubicarAtajos(alvo,w,h,direita,area,outros);
 const pontoX=(alvo.left+alvo.right)/2,pontoY=(alvo.top+alvo.bottom)/2;
 const maxX=Math.max(area.left,area.right-w),maxY=Math.max(area.top,area.bottom-h);
 function custo({left,top,altura=h}){
  const areaComum=r=>Math.max(0,Math.min(left+w,r.right)-Math.max(left,r.left))*
   Math.max(0,Math.min(top+altura,r.bottom)-Math.max(top,r.top));
  const sobreposicao=outros.reduce((v,r)=>v+areaComum(r),0)+areaComum(alvo)*10;
  const distancia=Math.hypot(Math.max(0,left-pontoX,pontoX-left-w),Math.max(0,top-pontoY,pontoY-top-altura));
  return sobreposicao+distancia+2*(h-altura);
 }
 let melhor=inicial,menor=custo(inicial);
 const candidatosX=[area.left,maxX,Math.max(area.left,Math.min(maxX,pontoX-w/2))];
 const candidatosY=[area.top,maxY,Math.max(area.top,Math.min(maxY,pontoY-h/2))];
 // Contorne a barra de seleção larga sem deixar uma faixa livre inutilizada.
 for(const r of new Set(outros)){
  if(r.right-r.left>(area.right-area.left)*.65){
   if(r.bottom+6<=maxY)candidatosY.push(r.bottom+6);
   if(r.top-h-6>=area.top)candidatosY.push(r.top-h-6);
  }
 }
 for(const left of candidatosX)for(const top of candidatosY){
  const custoAtual=custo({left,top});
  if(custoAtual<menor){menor=custoAtual;melhor={left,top}}
 }
 // Entre uma pergunta rolável e cobrir o texto do aluno, manter livre a escrita.
 if(menor>500&&h>245){
  const alturas=[Math.min(h,alvo.top-area.top-6),Math.min(h,area.bottom-alvo.bottom-6)];
  for(const left of candidatosX)for(const [i,altura] of alturas.entries()){
   if(altura<210)continue;
   const pos={left,top:i?area.bottom-altura:area.top,altura};
   const v=custo(pos);
   if(v<menor){melhor=pos;menor=v}
  }
 }
 return melhor;
}

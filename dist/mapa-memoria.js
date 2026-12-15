import {explicacionRapida} from './mapa-explicar.js?v=seleccion-1';
import {buscar,prepararRevisao,palavrasPendentes,paginaPrivada,PRIVATE} from './mapa-revisao.js?v=pdf-curso-1';
import {identificar,vincular} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {icon} from './mapa-icones.js';
import {leitorPDF} from './mapa-leitor.js';
import {confirmarNoMapa} from './mapa-aviso.js';
import {rootOf} from './mapa-modelo.js';
import {olvidos} from './mapa-olvidos.js?v=termos-1';
import {caderno} from './mapa-caderno.js?v=termos-1-errores-1';
const $=s=>document.querySelector(s);
const memory=$('#recall'),speech=$('#speech'),msg=$('#rev-status'),source=$('#source-choice');
const label=(tag,text,cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;return el};
const storeName='atlas-fontes-pessoais';
async function database(mode,apply){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open(storeName,1);
  open.onupgradeneeded=()=>open.result.createObjectStore('docs');
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result;
   try{
    const tx=db.transaction('docs',mode),q=apply(tx.objectStore('docs'));
    tx.oncomplete=()=>{resolve(q.result);db.close()};
    tx.onabort=tx.onerror=()=>{reject(tx.error);db.close()};
   }catch(e){db.close();reject(e)}
  };
 });
}
function juntar(anteriores,novos){
 const docs=[...new Map([...anteriores,...novos].map(d=>[d.id,d])).values()];
 return validate({type:'atlas-fontes-v1',docs});
}
function validate(raw){
 if(raw?.type!=='atlas-fontes-v1'||!Array.isArray(raw.docs)||!raw.docs.length||raw.docs.length>100)throw Error();
 let size=0;
 return raw.docs.map(d=>{
  if(!Array.isArray(d.pages)||d.pages.length>5000||typeof d.id!=='string'||!d.id||typeof d.title!=='string')throw Error();
  for(const t of d.pages)if(typeof t!=='string'||(size+=t.length)>30000000)throw Error();
  return {id:d.id,title:d.title.slice(0,200),pages:d.pages,ocr:!!d.ocr,pdf:paginaPrivada(d.pdf,d.id)};
 });
}
// As versões anteriores do acervo repetem o lote sem um ID de envio.
// Compare também as páginas, pois uma correção de OCR conserva o ID do PDF.
function mesmoLote(a,b){
 return a.length===b.length&&a.every((d,i)=>{
  const outro=b[i];
  return d.id===outro.id&&d.title===outro.title&&d.ocr===outro.ocr&&d.pdf===outro.pdf&&
   d.pages.length===outro.pages.length&&d.pages.every((p,j)=>p===outro.pages[j]);
 });
}
export function memoria(options){
 const {page,selected,mark,save,notify,review,fit,escape,rememberWord}=options;
 const lists=caderno(options),missed=olvidos(options),errores=panelErrores(options);
 function show(to){
  if(to!=='explain')stop();
  lists.setSection(to);draw();
 }
 for(const b of document.querySelectorAll('#rec-nav button'))b.onclick=()=>show(b.dataset.section);
 let docs=[],recording=null,termTimer,active,windowRef,entrega;
 const status=$('#doc-status'),term=$('#term');
 const leitor=leitorPDF(()=>docs,notify);
 const lerFonte=label('button','Ler no mapa','ler-pdf');
 lerFonte.type='button';lerFonte.setAttribute('aria-haspopup','dialog');
 source.after(lerFonte);
 lerFonte.onclick=()=>{
  const [d]=scopeDocs();
  if(d)leitor.abrirPagina(d.id,Math.max(1,d.pages.findIndex(p=>p?.trim())+1));
 };
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const target=()=>selected()||rootOf(page());
 // A seleção é local ao parágrafo. A palavra vira um subtópico sem copiar o texto do PDF.
 function enablePin(paragraph){
  const btn=label('button','Guardar seleção na Memória','pin-text');
  btn.type='button';
  btn.title='Selecione uma palavra ou expressão neste parágrafo para marcar no mapa';
  btn.onpointerdown=e=>e.preventDefault();
  btn.onclick=()=>{
   const sel=window.getSelection();
   const value=sel?.toString().replace(/\s+/g,' ').trim();
   if(!value||!paragraph.contains(sel.anchorNode)||!paragraph.contains(sel.focusNode)){
    notify('Selecione uma palavra nesse parágrafo antes de marcar.');return;
   }
   if(value.length>120){notify('Selecione até 120 caracteres.');return}
   sel.removeAllRanges();rememberWord(target(),value);
  };
  paragraph.after(btn);
 }
 function draw(){
  const p=page(),n=target();
  sincronizar();lists.draw();missed.draw();
  if(memory.hidden)return;
  if(!$('#errores').hidden)errores.draw();
  if(active!==p.id){
   stop();$('#check-words').hidden=true;active=p.id;speech.value=p.explanation||'';msg.textContent='';term.value='';$('#quotes').replaceChildren();
   status.textContent='';
  }
  if(speech.value!==(p.explanation||''))speech.value=p.explanation||'';
  rapida.draw();
  if($('#lists').hidden)return;
  const opened=$('#rec-target details[open]')?.dataset.node===n.id;
  const kids=p.nodes.filter(a=>a.parent===n.id);
  const pin=n.forgot?'Retirar da Memória':'Guardar na Memória';
  $('#rec-target').innerHTML=`<details data-node="${n.id}" ${opened?'open':''}>
    <summary title="Anotação e subtópicos"><span>${escape(n.title)}</span></summary>
    ${n.note?`<p>${escape(n.note)}</p>`:''}
    <div id="cues"></div>
    ${!n.note&&!kids.length?'<span class="rec-msg">Sem anotação ou subtópicos.</span>':''}
   </details><button title="${pin}" aria-label="${pin}" class="pin ${n.forgot?'marked':''}${n.forgot&&n.pulse?' memo-starred':''}" aria-pressed="${!!n.forgot}">${icon(n.forgot&&n.pulse?'star':'flag')}<span>${pin}</span></button>`;
  $('#rec-target .pin').onclick=()=>mark(n);
  if(n.note)enablePin($('#rec-target p'));
  for(const child of kids){
   const b=label('button',child.title,'cue'+(child.forgot?' marked':''));
   if(child.forgot&&child.pulse){b.classList.add('memo-starred');b.insertAdjacentHTML('afterbegin',icon('star'))}
   b.title=child.forgot?'Retirar da Memória':'Guardar na Memória';b.onclick=()=>mark(child);$('#cues').append(b);
  }
 }
 function toggle(open,section='lists',focus='#speech'){
  const quick=section==='rapida';
  const isMiss=section==='olvidos';
  const wasHidden=memory.hidden;
  if(quick&&open&&rapida.abierta()&&!wasHidden){
   $(focus).focus();$(focus).scrollIntoView({block:'nearest'});return;
  }
  const viewingMisses=!$('#olvidos').hidden;
  open??=wasHidden||isMiss!==viewingMisses||quick!==rapida.abierta();
  rapida.modo(!!open&&quick);
  memory.hidden=!open;
  if(!open){stop();lists.close()}else{
   if(section!=='explain')stop();
   $('#rec-nav').hidden=isMiss||quick;
   $('#rec-heading').textContent=quick?'Explicación rápida':isMiss?'Olvidos':'Memória';
   $('#rec-icon').innerHTML=icon(quick?'pen':isMiss?'doubt':'flag');
   memory.classList.toggle('review-misses',isMiss);
   memory.setAttribute('aria-label',quick?'Explicación rápida':isMiss?'Olvidos':'Memória e revisão');
   $('#rec-close').title=quick?'Cerrar explicación':isMiss?'Cerrar Olvidos':'Fechar memória';
   $('#rec-close').setAttribute('aria-label',$('#rec-close').title);
   lists.setSection(quick?'explain':section);
   if(quick)$('#miss-tools').hidden=true;
  }
  $('.memory-btn').setAttribute('aria-expanded',String(open&&!isMiss&&!quick));
  $('#miss-open').setAttribute('aria-expanded',String(open&&isMiss));
  document.body.classList.toggle('rec-open',open);draw();
  if(open===wasHidden)fit();
  if(open&&quick)$(focus).focus();
 }
 $('#rec-close').onclick=()=>toggle(false);
 function quoteList(results){
  const out=$('#quotes');out.replaceChildren();
  if(!results.length){out.append(label('p','Sem trecho correspondente. Tente outra palavra ou outro PDF.','rec-msg'));return}
  for(const r of results){
   const d=docs.find(d=>d.id===r.id);
   const result=document.createElement('details');const summary=label('summary',r.title+' · pág. '+r.page);
   result.append(summary,label('p',r.snippet));
   enablePin(result.querySelector('p'));
   if(d){
    const ler=label('button','Ler página no mapa','ler-pdf');
    ler.type='button';ler.setAttribute('aria-haspopup','dialog');
    ler.onclick=()=>leitor.abrirPagina(d.id,r.page,'pt',r.snippet);
    result.append(ler);
   }
   out.append(result);
  }
 }
 const selecaoAtual=()=>source.value==='*'?'*':source.value&&docs[Number(source.value)]?.id;
 function menu(manter=''){
  $('#doc-count').textContent=docs.length||'';
  $('#doc-options').hidden=!docs.length;
  $('#connect span').textContent=docs.length?'Adicionar PDFs ↗':'Conectar PDFs ↗';
  $('#connect').title='Abrir o acervo privado em uma janela separada';
  $('#bring').title='Importar índice de PDFs neste navegador';
  source.replaceChildren(new Option('Automático · tema central',''),new Option('Todos os PDFs','*'));
  docs.forEach((d,i)=>source.add(new Option(d.title,String(i))));
  contexto=null;sincronizar();
  if(manter){
   const pos=docs.findIndex(d=>d.id===manter);
   source.value=manter==='*'?'*':pos<0?'':String(pos);
   apresentar();
  }
 }
 let contexto;
 const capitulos=new Map();
 const conectado=()=>docs.length>0;
 function prever(nome){
  const curso=identificar(nome);
  if(!curso)return '';
  if(!docs.length)return curso.titulo+' · Conecte os PDFs uma vez em Memória';
  const total=vincular(docs,nome).fontes.length;
  return curso.titulo+' · '+(total?total+(total===1?' PDF vinculado':' PDFs vinculados'):'Sem PDF vinculado');
 }
 function sincronizar(){
  const p=page(),nome=rootOf(p).title;
  if(contexto?.id===p.id&&contexto.nome===nome)return;
  clearTimeout(termTimer);
  capitulos.clear();
  contexto={id:p.id,nome,...vincular(docs,nome)};
  source.value='';term.value='';$('#quotes').replaceChildren();
  status.textContent='';
  apresentar();
 }
 const selecionadas=()=>!source.value?contexto.fontes:source.value==='*'?docs:[docs[Number(source.value)]].filter(Boolean);
 const scopeDocs=()=>{sincronizar();return selecionadas()};
 // Em Automático a Guía pesquisa o índice inteiro sem alterar a página ativa.
 function acervoGuia(){
  sincronizar();
  return {docs:source.value?selecionadas():docs,manual:!!source.value&&source.value!=='*'};
 }
 // O tutor pode reconhecer um apelido ou um ramo de um mapa livre.
 // Respeitar o PDF selecionado e o mesmo recorte de capítulos da guia.
 function fontesTutor(titulo,porTema=false){
  const escopo=scopeDocs();
  if(!titulo)return escopo;
  if(!source.value&&titulo===contexto.titulo)return escopo;
  if(!source.value||porTema){
   // Reusar os recortes permite reaproveitar o índice local por página.
   // A seleção manual continua limitando inclusive as comparações.
   const chave=JSON.stringify([source.value,titulo]);
   if(!capitulos.has(chave)){
    if(capitulos.size>=6)capitulos.delete(capitulos.keys().next().value);
    capitulos.set(chave,vincular(source.value?escopo:docs,titulo).fontes);
   }
   return capitulos.get(chave);
  }
  // Um PDF escolhido pelo aluno pode não repetir o título do tema. Só
  // limitar as páginas se conhecemos a faixa física desse capítulo.
  const curso=identificar(titulo);
  return escopo.flatMap(d=>curso?.faixas.has(d.id)?vincular([d],titulo).fontes:[d]);
 }
 const temaPDF=()=>{sincronizar();return contexto.titulo};
 function apresentar(){
  const {titulo,fontes}=contexto;
  lerFonte.hidden=selecionadas().length!==1;
  const qtd=fontes.length+' PDF'+(fontes.length===1?'':'s');
  if(source.options.length)source.options[0].text='Automático · '+qtd;
  const resumo=!docs.length?'Importe seu índice pelo botão de envio ou abra o acervo privado. Depois, leia as páginas aqui no mapa.':
   source.value?'Seleção manual nesta página. Escolha Automático para acompanhar o tema.':
   !fontes.length?'Sem PDF identificado para “'+titulo+'”. Escolha uma fonte ou pesquise em Todos os PDFs.':
   titulo+' · '+qtd+' · '+fontes.map(d=>d.title).join(' · ');
  $('#doc-scope').textContent=resumo;
  const btn=$('[data-guia-pdf] span');
  btn.textContent=docs.length?'Guia PDF'+(!source.value?' · '+fontes.length:''):'Conectar PDFs';
  btn.parentElement.setAttribute('aria-label',docs.length?'Guia PDF · '+resumo:'Conectar PDFs e ativar o guia');
  btn.parentElement.title=resumo;
 }
 function lookup(){
  const lista=scopeDocs();
  if(!lista.length){$('#quotes').replaceChildren();return}
  const value=term.value.trim()||(target()===rootOf(page())?temaPDF():target().title);
  quoteList(buscar(lista,value,6));
 }
 term.oninput=()=>{clearTimeout(termTimer);termTimer=setTimeout(lookup,200)};
 source.onchange=()=>{apresentar();lookup()};
 menu();
 $('#connect').onclick=()=>{
  if(entrega?.resposta)entrega=null;
  if(windowRef&&!windowRef.closed){
   windowRef.focus();
   windowRef.postMessage({type:'atlas-fontes-pedido',auto:!docs.length},PRIVATE);
  }else{
   // O acervo confere a origem e o opener na entrega do índice.
   windowRef=window.open(PRIVATE+(docs.length?'/#adicionar':'/#conectar'),'_blank','popup,width=780,height=720');
  }
  status.textContent=!windowRef?'Janela bloqueada. Permita a janela do acervo ou importe o índice pelo botão ao lado.':
   docs.length?'Adicione o PDF no acervo e clique em “Usar no mapa mental”.':
   'Conectando ao acervo privado… Se precisar, entre na sua conta. Se a conexão não concluir, baixe o índice e importe pelo botão ao lado.';
 };
 // O tutor espera o índice local antes de montar a primeira consulta. Se
 // a abertura travar, liberar a conversa e ainda aceitar a leitura tardia.
 let lido=false,descartado=false,revisao=0,timerFontes;
 const leitura=database('readonly',s=>s.get('indice')).then(value=>{
  if(value&&!descartado){
   const manter=selecaoAtual();
   const anteriores=validate({type:'atlas-fontes-v1',docs:value}).filter(d=>d.pages.some(p=>p.trim()));
   docs=docs.length?juntar(anteriores,docs):anteriores;
   menu(manter);
  }
  lido=true;
 }).catch(()=>{if(!docs.length)status.textContent='Conecte seus PDFs para esta sessão.'});
 const fontesProntas=Promise.race([leitura,new Promise(resolve=>{timerFontes=setTimeout(resolve,2000)})])
  .finally(()=>clearTimeout(timerFontes));
 async function importDocs(batch,transferencia){
  if(batch.some(d=>!d.pages.some(p=>p.trim())))throw Error();
  const manter=selecaoAtual();
  docs=juntar(docs,batch);
  entrega=transferencia;
  const atual=++revisao;
  menu(manter);toggle(true,'refs');lookup();
  status.textContent='PDFs prontos nesta aba. Salvando no navegador…';
  // Nunca substituir uma coleção ainda não lida por um lote parcial.
  const salvar=async()=>{
   if(atual!==revisao||!lido)return;
   try{
    await database('readwrite',s=>s.put(docs,'indice'));
    if(atual!==revisao)return;
    status.textContent=docs.length===1?'1 fonte pronta neste navegador.':docs.length+' fontes prontas neste navegador.';
    notify('PDFs conectados ao mapa.');
    return true;
   }catch{
    if(atual!==revisao)return;
    status.textContent='PDFs prontos apenas nesta aba. Não foi possível salvar no navegador.';
    return false;
   }
  };
  await fontesProntas;
  if(atual!==revisao)return;
  if(lido)return salvar();
  status.textContent='PDFs prontos nesta aba. Salvamento local ainda não confirmado.';
  leitura.then(salvar);
  return false;
 }
 window.addEventListener('message',async e=>{
  if(e.origin!==PRIVATE||!e.source)return;
  if(e.source!==windowRef&&(descartado||e.source!==window.opener))return;
  if(e.data?.type==='atlas-fontes-prontas'&&e.source===windowRef){
   e.source.postMessage({type:'atlas-fontes-pedido',auto:!docs.length},PRIVATE);return;
  }
  if(e.data?.type!=='atlas-fontes-v1')return;
  const envio=typeof e.data.envio==='string'&&e.data.envio.length<=100?e.data.envio:'';
  let batch;
  try{batch=validate(e.data)}catch{status.textContent='Índice inválido.';return}
  // Só repetir a confirmação do mesmo envio já concluído. A janela pode
  // permanecer aberta e enviar outro PDF ou uma edição do mesmo documento.
  if(entrega?.janela===e.source&&entrega.envio===envio&&mesmoLote(entrega.batch,batch)){
   if(entrega.resposta)e.source.postMessage(entrega.resposta,PRIVATE);
   return;
  }
  const atual={janela:e.source,envio,batch};
  let guardado;
  try{guardado=await importDocs(batch,atual)}
  catch{if(atual===entrega)entrega=null;status.textContent='Índice inválido.';return}
  if(atual!==entrega||guardado===undefined)return;
  atual.resposta={type:'atlas-fontes-ok',guardado,...(envio?{envio}:{})};
  e.source.postMessage(atual.resposta,PRIVATE);
 });
 $('#bring').onclick=()=>$('#json-in').click();
 $('#json-in').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{if(file.size>35000000)throw Error();await importDocs(validate(JSON.parse(await file.text())))}
  catch{status.textContent='Escolha o arquivo de índice baixado da área privada.'}
 };
 $('#disconnect').onclick=async()=>{
  if(!await confirmarNoMapa({titulo:'Desconectar os PDFs?',texto:'Os textos serão removidos deste navegador. Os originais serão mantidos.',aceitar:'Desconectar',perigo:true}))return;
  const atual=++revisao;
  try{
   await database('readwrite',s=>s.delete('indice'));
   descartado=lido=true;
   if(atual!==revisao)return;
   leitor.fechar();windowRef=null;entrega=null;docs=[];menu();status.textContent='Índice removido deste navegador.';
  }
  catch{status.textContent='Não foi possível remover os textos.'}
 };
 function saveAnswer(){page().explanation=speech.value;rapida.textoCambiado();$('#check-words').hidden=true;msg.textContent='';save()}
 speech.oninput=saveAnswer;
 function stop(){
  const old=recording;recording=null;old?.stop();
  $('#talk span').textContent=rapida.abierta()?'Dictar':'Explicar tudo';$('#talk').classList.remove('recording');$('#interim').textContent='';
 }
 if(!Speech){$('#talk').hidden=true;speech.placeholder='Escreva ou use o ditado do teclado para explicar a página.'}
 const rapida=explicacionRapida(options,toggle);
 $('#talk').onclick=()=>{
  if(recording){stop();return}
  try{
   const rec=new Speech();rec.continuous=true;rec.interimResults=true;rec.lang=$('#speechLang').value;
   const current=page();
   rec.onresult=e=>{
    if(current!==page()||recording!==rec)return;
    let interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
     const r=e.results[i];
     if(r.isFinal){speech.value=(speech.value.trimEnd()+' '+r[0].transcript.trim()).trim();saveAnswer()}
     else interim+=r[0].transcript;
    }
    $('#interim').textContent=interim;speech.scrollTop=speech.scrollHeight;
    if(speech.value.length>15500){speech.value=speech.value.slice(0,16000);saveAnswer();stop();msg.textContent='Limite próximo de 16 mil caracteres. Revise esta parte antes de continuar.'}
   };
   rec.onerror=()=>{if(recording===rec)msg.textContent=rapida.abierta()?'Revisá el permiso del micrófono o usá el teclado.':'Ditado indisponível. Confira o acesso ao microfone ou use o teclado.'};
   rec.onend=()=>{if(recording===rec){recording=null;stop()}};
   rec.start();recording=rec;msg.textContent='';$('#talk span').textContent=rapida.abierta()?'Detener':'Parar gravação';$('#talk').classList.add('recording');
  }catch{stop();msg.textContent=rapida.abierta()?'No se pudo iniciar el dictado. Podés usar el teclado.':'Microfone indisponível. Use o teclado para ditar ou digitar.'}
 };
 $('#review').onclick=()=>{
  if(recording&&$('#interim').textContent.trim()){
   speech.value=(speech.value+' '+$('#interim').textContent.trim()).trim().slice(0,16000);saveAnswer();
  }
  stop();
  const pending=palavrasPendentes(page(),speech.value);
  const preview=$('#check-words');
  preview.hidden=!pending.length;
  preview.textContent=pending.length?'Palavras que não identifiquei na fala ou no texto · '+pending.join(' · '):'';
  if(!docs.length){msg.textContent='Conecte seus PDFs abaixo para corrigir com base nas fontes.';show('refs');status.textContent=msg.textContent;$('#connect').focus();return}
  const result=prepararRevisao({docs:scopeDocs(),tema:temaPDF(),page:page(),explanation:speech.value});
  quoteList(result.refs);
  if(!result.refs.length){msg.textContent='Sem fonte para esta página. Confira o nome do tema ou escolha outro PDF.';show('refs');status.textContent=msg.textContent;return}
  msg.textContent=result.truncated?'O texto é longo. A revisão inclui uma parte. Confira a mensagem antes de enviar.':result.refs.length+' trechos selecionados. Confira as páginas abaixo.';
  show('refs');status.textContent=msg.textContent;
  review({text:result.text,pending,truncated:result.truncated});
 };
 function palabrasEn(n){
  toggle(true,'rapida','#fast-words');
  rapida.fijar(n.id);
 }
 return {draw,toggle,stop,lists,missed,palabrasEn,scopeDocs,acervoGuia,fontesTutor,fontesProntas,conectado,temaPDF,prever,abrirPagina:leitor.abrirPagina};
}

function boton(clase,texto,accion){
 const el=label('button',texto,clase);
 el.type='button';el.onclick=accion;return el;
}

function panelErrores({page,commit,choose,notify}){
 const pendientes=$('#errores-lista'),historial=$('#errores-historial');
 const filas=new Map();
 let mapa;
 function crear(id){
  const actual=()=>page().erroresTutor?.find(e=>e.id===id);
  const fila=document.createElement('li'),cabecera=label('div','','error-meta');
  const estado=document.createElement('strong'),veces=document.createElement('small');
  fila.dataset.errorTutor=id;fila.tabIndex=-1;
  const pregunta=label('p','','error-pregunta'),detalle=document.createElement('details');
  const intento=document.createElement('p'),falta=document.createElement('p'),correccion=document.createElement('p');
  const punto=label('strong','Qué revisar'),titulo=label('strong','Corrección');
  detalle.append(label('summary','Ver respuesta y corrección'),label('strong','Tu respuesta'),intento,punto,falta,titulo,correccion);
  const acciones=label('div','','error-acciones');
  const nodo=boton('error-nodo','Ver en el mapa',()=>{
   const topic=actual()?.topic,tema=page().nodes.find(n=>n.id===topic);
   if(tema)choose(tema);
  });
  const marcar=boton('error-repasar','',()=>{
   const e=actual();
   if(e)commit(()=>{e.repasado=!e.repasado},false);
   marcar.focus({preventScroll:true});
  });
  const quitar=boton('error-quitar','',()=>{
   const p=page();
   if(!actual())return;
   const proxima=fila.nextElementSibling||fila.previousElementSibling;
   commit(()=>{
    p.erroresTutor=p.erroresTutor.filter(e=>e.id!==id);
    if(!p.erroresTutor.length)delete p.erroresTutor;
   },false);
   (proxima?.querySelector('summary')||$('#rec-nav [data-section="errores"]')).focus({preventScroll:true});
   notify('Quitaste el registro de Memoria. Podés deshacer el cambio.');
  });
  quitar.innerHTML=icon('trash');
  quitar.title='Quitar de Errores';quitar.setAttribute('aria-label',quitar.title);
  cabecera.append(estado,veces,quitar);
  acciones.append(marcar,nodo);
  fila.append(cabecera,pregunta,detalle,acciones);
  function actualizar(e,tema){
   const incompleta=e.estado==='incompleta';
   estado.className=incompleta?'incompleta':'incorrecta';
   estado.textContent=incompleta?'Incompleto':'Incorrecto';
   veces.textContent=e.veces>1?e.veces+' veces':'';
   pregunta.textContent=e.pregunta;
   intento.textContent=e.intento;
   punto.hidden=falta.hidden=!e.falta||e.falta===e.correccion;
   falta.textContent=e.falta||'';
   titulo.hidden=correccion.hidden=!e.correccion;
   correccion.textContent=e.correccion||'';
   marcar.textContent=e.repasado?'Marcar pendiente':'Ya lo repasé';
   nodo.hidden=!tema;
   nodo.title=tema?'Ver en el mapa · '+tema.title:'';
  }
  return {fila,actualizar};
 }
 function draw(){
  const p=page(),errores=p.erroresTutor||[];
  if(mapa!==p.id){
   mapa=p.id;filas.clear();pendientes.replaceChildren();historial.replaceChildren();
   $('#rec-scroll').scrollTop=0;
  }
  const ids=new Set(errores.map(e=>e.id));
  for(const [id,{fila}] of filas)if(!ids.has(id)){fila.remove();filas.delete(id)}
  const nodos=new Map(p.nodes.map(n=>[n.id,n]));
  let nuevos=0,vistos=0;
  for(const e of errores){
   if(!filas.has(e.id))filas.set(e.id,crear(e.id));
   const {fila,actualizar}=filas.get(e.id);
   actualizar(e,nodos.get(e.topic));
   // Reutilizar el detalle abierto y el foco al seleccionar o mover el mapa.
   const lista=e.repasado?historial:pendientes;
   const posicion=lista.children[e.repasado?vistos++:nuevos++];
   if(posicion!==fila)lista.insertBefore(fila,posicion||null);
  }
  $('#errores-repasados').hidden=!vistos;
  const vacio=$('#errores-vacio');
  vacio.hidden=!!nuevos;
  vacio.textContent=vistos?'Ya repasaste todos los errores de este mapa.':'Acá vas a encontrar las respuestas incorrectas o incompletas que detecte el Tutor en este mapa.';
 }
 return {draw};
}

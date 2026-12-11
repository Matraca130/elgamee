import {buscar,prepararRevisao,palavrasPendentes,paginaPrivada,PRIVATE} from './mapa-revisao.js';
import {icon} from './mapa-icones.js';
import {find,rootOf,descendants} from './mapa-modelo.js';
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
   const db=open.result,tx=db.transaction('docs',mode),q=apply(tx.objectStore('docs'));
   tx.oncomplete=()=>{resolve(q.result);db.close()};
   tx.onabort=tx.onerror=()=>{reject(tx.error);db.close()};
  };
 });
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
export function memoria({page,selected,mark,choose,save,notify,review,fit,escape,rememberWord}){
 let docs=[],recording=null,termTimer,active,windowRef,received=false;
 const status=$('#doc-status'),term=$('#term');
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const target=()=>selected()||rootOf(page());
 // A seleção é local ao parágrafo. A palavra vira um subtópico sem copiar o texto do PDF.
 function enablePin(paragraph){
  const btn=label('button','Marcar seleção','pin-text');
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
  const p=page(),n=target(),all=p.nodes.filter(a=>a.forgot);
  $('#badge').hidden=!all.length;$('#badge').textContent=all.length;
  if(memory.hidden)return;
  if(active!==p.id){
   stop();$('#check-words').hidden=true;active=p.id;speech.value=p.explanation||'';msg.textContent='';term.value='';$('#quotes').replaceChildren();
   source.value='';
  }
  if(speech.value!==(p.explanation||''))speech.value=p.explanation||'';
  const opened=$('#rec-target details[open]')?.dataset.node===n.id;
  const scope=descendants(p,n.id),inside=all.filter(a=>scope.has(a.id));
  const kids=p.nodes.filter(a=>a.parent===n.id);
  $('#rec-target').innerHTML=`<div class="scope-label">${n.parent?'Tópico selecionado':'Página atual'}</div>
    <div class="target-title"><strong>${escape(n.title)}</strong><button title="${n.forgot?'Já lembrei':'Não lembrei'}" class="pin ${n.forgot?'marked':''}" aria-pressed="${!!n.forgot}">${icon('flag')}</button></div>
    ${n.note?`<details><summary>Ver anotação</summary><p>${escape(n.note)}</p></details>`:''}
    <div id="cues"></div>`;
  $('#rec-target button').onclick=()=>mark(n);
  if(n.note){
   const note=$('#rec-target details');
   note.dataset.node=n.id;note.open=opened;
   enablePin(note.querySelector('p'));
  }
  for(const child of kids){
   const b=label('button',child.title,'cue'+(child.forgot?' marked':''));b.title=child.forgot?'Já lembrei':'Não lembrei';b.onclick=()=>mark(child);$('#cues').append(b);
  }
  $('#total').textContent=all.length;$('#missed').replaceChildren();
  if(!all.length)$('#missed').append(label('p','Marque a bandeira de uma palavra para voltar a ela.','rec-msg'));
  for(const m of [...inside,...all.filter(a=>!scope.has(a.id))]){
   const row=label('div','','miss');
   const b=label('button',m.title);b.onclick=()=>choose(m);
   const done=label('button','');done.innerHTML=icon('check');done.title='Já lembrei de '+m.title;done.setAttribute('aria-label',done.title);done.onclick=()=>mark(m);
   row.append(b,done);$('#missed').append(row);
  }
 }
 function toggle(show=memory.hidden){
  memory.hidden=!show;
  if(!show)stop();
  for(const el of document.querySelectorAll('.memory-btn'))el.setAttribute('aria-expanded',String(show));
  document.body.classList.toggle('rec-open',show);draw();fit();
 }
 function quoteList(results){
  const out=$('#quotes');out.replaceChildren();
  if(!results.length){out.append(label('p','Sem trecho correspondente. Tente outra palavra ou outro PDF.','rec-msg'));return}
  for(const r of results){
   const d=docs.find(d=>d.id===r.id);
   const result=document.createElement('details');const summary=label('summary',r.title+' · pág. '+r.page);
   result.append(summary,label('p',r.snippet));
   enablePin(result.querySelector('p'));
   if(d?.pdf){const a=label('a','Abrir página no PDF');a.target='_blank';a.rel='noopener noreferrer';a.href=d.pdf+'#page='+Number(r.page);result.append(a)}
   out.append(result);
  }
 }
 function menu(){
  $('#doc-count').textContent=docs.length||'';
  $('#doc-options').hidden=!docs.length;
  $('#connect span').textContent=docs.length?'Abrir ou adicionar PDFs':'Conectar PDFs';
  source.replaceChildren(new Option('Todos os PDFs',''));
  for(const d of docs)source.add(new Option(d.title,d.id));
  $('#quotes').replaceChildren();term.value='';
 }
 const scopeDocs=()=>docs.filter(d=>!source.value||source.value===d.id);
 function lookup(){
  const value=term.value.trim()||target().title;
  quoteList(buscar(scopeDocs(),value,6));
 }
 term.oninput=()=>{clearTimeout(termTimer);termTimer=setTimeout(lookup,200)};
 source.onchange=lookup;
 $('#connect').onclick=()=>{
  received=false;windowRef=window.open(PRIVATE+(docs.length?'/#adicionar':'/'),'_blank');
  status.textContent='Clique em “Usar no mapa mental” na área privada. Se a conexão não abrir, baixe o índice e use o botão de importar ao lado.';
 };
 async function importDocs(payload){
  const batch=validate(payload);
  docs=[...new Map([...docs,...batch].map(d=>[d.id,d])).values()];
  menu();toggle(true);
  status.textContent=docs.length===1?'1 fonte pronta neste navegador.':docs.length+' fontes prontas neste navegador.';
  notify('PDFs conectados ao mapa.');
  try{await database('readwrite',s=>s.put(docs,'indice'))}catch{status.textContent='PDFs prontos apenas nesta aba. Não foi possível salvar no navegador.'}
 }
 window.addEventListener('message',async e=>{
  if(e.origin!==PRIVATE||e.data?.type!=='atlas-fontes-v1'||!e.source||e.source!==windowRef&&e.source!==window.opener)return;
  if(!received){
   received=true;
   try{await importDocs(e.data)}catch{received=false;status.textContent='Índice inválido.';return}
  }
  e.source.postMessage({type:'atlas-fontes-ok'},PRIVATE);
 });
 $('#bring').onclick=()=>$('#json-in').click();
 $('#json-in').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{if(file.size>35000000)throw Error();await importDocs(JSON.parse(await file.text()))}
  catch{status.textContent='Escolha o arquivo de índice baixado da área privada.'}
 };
 $('#disconnect').onclick=async()=>{
  if(!confirm('Desconectar os textos dos PDFs deste navegador? Os originais serão mantidos.'))return;
  try{await database('readwrite',s=>s.delete('indice'));docs=[];menu();status.textContent='Índice removido deste navegador.'}
  catch{status.textContent='Não foi possível remover os textos.'}
 };
 database('readonly',s=>s.get('indice')).then(value=>{if(value&&!docs.length){docs=validate({type:'atlas-fontes-v1',docs:value});menu()}}).catch(()=>{status.textContent='Conecte seus PDFs para esta sessão.'});
 function saveAnswer(){page().explanation=speech.value;$('#check-words').hidden=true;msg.textContent='';save()}
 speech.oninput=saveAnswer;
 function stop(){
  const old=recording;recording=null;old?.stop();
  $('#talk span').textContent='Explicar tudo';$('#talk').classList.remove('recording');$('#interim').textContent='';
 }
 if(!Speech){$('#talk').hidden=true;speech.placeholder='Escreva ou use o ditado do teclado para explicar a página.'}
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
   rec.onerror=()=>{if(recording===rec)msg.textContent='Ditado indisponível. Confira o acesso ao microfone ou use o teclado.'};
   rec.onend=()=>{if(recording===rec){recording=null;stop()}};
   rec.start();recording=rec;msg.textContent='';$('#talk span').textContent='Parar gravação';$('#talk').classList.add('recording');
  }catch{stop();msg.textContent='Microfone indisponível. Use o teclado para ditar ou digitar.'}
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
  if(!docs.length){msg.textContent='Conecte seus PDFs abaixo para corrigir com base nas fontes.';$('#connect').focus();return}
  const result=prepararRevisao({docs:scopeDocs(),page:page(),explanation:speech.value});
  quoteList(result.refs);
  if(!result.refs.length){msg.textContent='Sem fonte para esta página. Confira o nome do tema ou escolha outro PDF.';return}
  msg.textContent=result.truncated?'O texto é longo. A revisão inclui uma parte. Confira a mensagem antes de enviar.':result.refs.length+' trechos selecionados. Confira as páginas abaixo.';
  review({text:result.text,pending,truncated:result.truncated});
 };
 return {draw,toggle,stop};
}

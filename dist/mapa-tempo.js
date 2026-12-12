import {alertasTempo,vigiarTempo,preferenciasTempo} from './mapa-tempo-alertas.js?v=tempo-final-3';
import {icon} from './mapa-icones.js';
import {freshStudy,viewStudy,startStudy,actStudy,tickStudy,displayTimes} from './mapa-tempo-modelo.js';
import {suspendStudy} from './mapa-tempo-paginas.js';

const stages=['Criar tópicos e subtópicos','Escrever o essencial','Revisar tudo'];
const short=['Criação','Escrita','Revisão'];
const colors=['#b8a3ff','#62e0c9','#ffba78'];
const modes={free:'Livre',pomo:'Pomodoro',limits:'Por etapa'};
const dateFormat=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
const sum=values=>values.reduce((n,t)=>n+t,0);
const pad=n=>String(n).padStart(2,'0');
function format(ms,remaining=false){
 const t=Math.max(0,(remaining?Math.ceil:Math.floor)(ms/1000));
 return (t>=3600?Math.floor(t/3600)+':':'')+pad(Math.floor(t/60)%60)+':'+pad(t%60);
}
function element(tag,cls,txt=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=txt;return node;
}
function text(el,value){if(el.textContent!==value)el.textContent=value}
function setAction(b,graphic,caption,onlyIcon=false){
 if(b.getAttribute('aria-label')===caption)return;
 b.innerHTML=icon(graphic);b.setAttribute('aria-label',caption);b.title=caption;
 if(!onlyIcon)b.append(element('span','',caption));
}
function duration(title){
 const wrap=element('div','time-duration');
 const fields=['minutos','segundos'].map((unit,i)=>{
  const input=element('input','');input.type='number';input.inputMode='numeric';
  input.min=0;input.max=i?59:1440;input.step=1;input.required=true;
  input.setAttribute('aria-label',title+' em '+unit);
  input.onfocus=()=>input.select();
  if(i)wrap.append(element('span','','∶'));
  wrap.append(input);return input;
 });
 return {wrap,fields,
  set(seconds){fields[0].value=Math.floor(seconds/60);fields[1].value=pad(seconds%60)},
  get(){
   const [m,s]=fields.map(f=>f.valueAsNumber);
   if(!fields.every(f=>f.validity.valid)||m*60+s<1||m*60+s>86400)return null;
   return m*60+s;
  }
 };
}

export function tempoDeEstudo({page,book,save}){
 const $=id=>document.getElementById('time-'+id);
 const panel=$('panel'),open=$('open'),fast=$('fast'),primary=$('primary'),task=$('task');
 const status=$('status'),digits=$('digits'),live=$('live'),log=$('log'),message=$('message');
 const mini=$('mini'),tools=$('tools'),progress=$('progress'),arc=$('arc'),previews=$('previews');
 const preferencias=preferenciasTempo(),avisos=alertasTempo(preferencias),vigiar=vigiarTempo();
 for(const chave of ['ondas','som']){
  const botao=$(chave);
  botao.setAttribute('aria-checked',String(preferencias[chave]));
  botao.onclick=()=>{
   const ativo=preferencias.alternar(chave);
   botao.setAttribute('aria-checked',String(ativo));
   if(chave==='ondas'){
    if(ativo)avisos.retomar();else avisos.fechar();
    previews.hidden=!ativo||!!page().study?.session||mode==='free';
    position();
   }else if(ativo&&page().study?.session)unlockSound();
  };
 }
 const modesList=[...$('modes').children];
 const focus=duration('Foco'),rest=duration('Descanso');
 for(const [caption,entry] of [['Foco',focus],['Descanso',rest]]){
  const group=element('div','time-period');
  group.append(element('span','',caption),entry.wrap);$('pomodoro').append(group);
 }
 const steps=stages.map((title,i)=>{
  const row=element('div','time-stage'),choice=element('button','time-choice');
  row.style.setProperty('--tone',colors[i]);choice.type='button';
  const symbol=element('i','');symbol.innerHTML=icon(['tree','edit','book'][i]);
  const count=element('span','time-spent');
  choice.append(symbol,element('span','',title),count);
  choice.setAttribute('aria-label',title);
  const limit=duration(title);
  row.append(choice,limit.wrap);$('stages').append(row);
  choice.onclick=()=>{
   if(page().study?.session)apply(i);
   else{phase=i;render()}
  };
  return {row,choice,count,limit};
 });
 let currentId=null,phase=0,mode='free',showLog=false,lastStudy=null,interval=null;
 let lastHistory='',historySize=10,audio=null;
 function unlockSound(){
  if(mode==='free'||!preferencias.som)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio??=new Audio();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
 }
 function signal(){
  if(!preferencias.som||audio?.state!=='running')return;
  try{
   for(const [dt,hz] of [[0,660],[.16,880]]){
    const at=audio.currentTime+dt,tone=audio.createOscillator(),gain=audio.createGain();
    tone.frequency.value=hz;gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(.065,at+.014);gain.gain.exponentialRampToValueAtTime(.0001,at+.37);
    tone.connect(gain).connect(audio.destination);tone.start(at);tone.stop(at+.39);
   }
  }catch{}
 }
 function resetForm(){
  const p=page(),study=p.study||freshStudy();
  currentId=p.id;lastStudy=p.study;mode=study.config.mode;phase=study.session?.phase??0;
  focus.set(study.config.focus);rest.set(study.config.rest);
  steps.forEach(({limit},i)=>limit.set(study.config.limits[i]));
  task.value=study.session?.label||'';lastHistory='';historySize=10;
 }
 function ancora(){return mini.getClientRects().length?mini:open}
 function position(){
  if(panel.hidden)return;
  const rect=ancora().getBoundingClientRect();
  const abaixo=innerHeight-rect.bottom,acima=rect.top;
  const subir=abaixo<Math.min(510,panel.scrollHeight+20)&&acima>abaixo;
  panel.style.maxHeight=Math.max(120,(subir?acima:abaixo)-18)+'px';
  const top=subir?rect.top-panel.offsetHeight-10:rect.bottom+10;
  panel.style.top=Math.max(7,Math.min(top,innerHeight-panel.offsetHeight-8))+'px';
  panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,rect.right-panel.offsetWidth*.73))+'px';
 }
 function toggle(on){
  panel.hidden=!on;
  for(const b of [open,mini])b.setAttribute('aria-expanded',String(on));
  if(on){showLog=false;refresh();position();panel.scrollTop=0}
 }
 open.onclick=mini.onclick=()=>toggle(panel.hidden);
 $('close').onclick=()=>{toggle(false);ancora().focus({preventScroll:true})};
 window.addEventListener('resize',position);
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!e.target.closest('#time-panel,#time-tools,#time-mini'))toggle(false);
 },true);
 document.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'&&!e.isComposing){
   e.preventDefault();e.stopPropagation();toggle(false);ancora().focus({preventScroll:true});
  }
 },true);
 for(const b of modesList)b.onclick=()=>{mode=b.dataset.clockMode;render()};
 $('history').onclick=()=>{
  showLog=!showLog;render();panel.scrollTop=0;
 };
 panel.addEventListener('input',e=>{
  if(e.target.type==='number')render();
 });
 panel.addEventListener('focusout',e=>{
  const f=e.target;
  if(f.type==='number'&&f.validity.valid&&f.max==='59')f.value=pad(f.valueAsNumber);
 });
 panel.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('input')&&!e.isComposing){e.preventDefault();primary.click()}
 });
 function inputs(){
  return mode==='free'?[]:mode==='pomo'?[focus,rest]:steps.map(s=>s.limit);
 }
 function apply(action){
  const p=page(),now=Date.now();
  let event;
  if(action==='start'){
   const bad=inputs().find(item=>item.get()===null);
   if(bad){(bad.fields.find(f=>!f.validity.valid)||bad.fields[0]).focus();return}
   for(const other of book().pages)if(other!==p)suspendStudy(other,now);
   const study=p.study??=freshStudy();
   const options={mode,phase,label:task.value.trim()||p.nodes[0].title};
   if(mode==='pomo'){options.focus=focus.get();options.rest=rest.get()}
   if(mode==='limits')options.limits=steps.map(s=>s.limit.get());
   event=startStudy(study,options,now);lastStudy=study;
  }else if(p.study?.session)event=actStudy(p.study,action,now);
  if(!event)return;
  if(['start','resume','phase','skip'].includes(event))unlockSound();
  transition(event,action!=='finish');
 }
 function rotulo(resting=false){
  return resting?'Descanso':mode==='pomo'?'Foco · '+short[phase]:short[phase];
 }
 function fimFoco(tempo){
  avisos.concluir('Foco concluído','Descanso · '+format(tempo,true));
 }
 previews.onclick=e=>{
  const alvo=e.target.closest('[data-min]');
  if(!alvo)return;
  const min=Number(alvo.dataset.min);
  if(min)avisos.aviso(min,format(min*60000),rotulo());
  else if(mode==='pomo')fimFoco((rest.get()??0)*1000);
  else avisos.concluir(short[phase]+' concluída','Escolha a próxima etapa');
 };
 function transition(event,automatic){
  const s=page().study;
  if(automatic&&['limit','rest','ready','finish'].includes(event))signal();
  if(event==='finish'){
   resetForm();showLog=true;
   if(mode==='free')avisos.fechar();
   else avisos.concluir('Sessão concluída',format(sum(s.history[0].times))+' de estudo');
  }else if(event==='rest')fimFoco(s.session.left);
  else if(event==='ready')avisos.concluir('Fim do descanso','Inicie o próximo foco');
  else if(event==='limit')avisos.concluir(short[s.session.phase]+' concluída','Escolha a próxima etapa');
  else avisos.fechar();
  save();render();schedule();
 }
 function control(){
  const session=page().study?.session;
  if(!session)return apply('start');
  if(session.kind==='limit'){
   const n=[1,2].map(k=>(k+session.phase)%3).find(i=>session.times[i]<page().study.config.limits[i]*1000);
   if(n!==undefined)apply(n);
  }else apply(session.at===null?'resume':'pause');
 }
 primary.onclick=fast.onclick=control;
 $('end').onclick=()=>apply('finish');
 $('skip').onclick=()=>apply('skip');

 function details(times){
  const columns=element('div','time-breakdown');
  displayTimes(times).forEach((t,i)=>{
   const col=element('div','');col.style.setProperty('--tone',colors[i]);
   col.append(element('span','',short[i]),element('strong','',format(t)));
   columns.append(col);
  });
  return columns;
 }
 function history(){
  const p=page(),rows=p.study?.history||[];
  const key=JSON.stringify([p.id,p.nodes[0].title,rows.length,rows[0]?.id,historySize]);
  if(lastHistory===key)return;
  lastHistory=key;
  log.replaceChildren();
  const totals=stages.map((_,i)=>rows.reduce((n,r)=>n+r.times[i],0));
  const total=sum(totals);
  const top=element('div','time-summary');
  top.append(element('strong','time-map-name',p.nodes[0].title));
  const caption=element('div','time-summary-title');
  caption.append(element('span','',rows.length===1?'1 sessão salva':rows.length+' sessões salvas'),element('strong','',format(total)));
  const bar=element('div','time-distribution');
  for(const [i,t] of totals.entries()){
   const stripe=element('i','');
   stripe.style.background=colors[i];stripe.style.width=(total?t/total*100:0)+'%';bar.append(stripe);
  }
  top.append(caption,bar,details(totals));log.append(top);
  if(!rows.length)log.append(element('p','time-muted','Ao encerrar uma sessão, os tempos de cada etapa aparecem aqui.'));
  for(const row of rows.slice(0,historySize)){
   const entry=element('article','time-record');
   const head=element('div','time-record-title');
   head.append(element('strong','',row.label||p.nodes[0].title),element('span','',format(sum(row.times))));
   const cycles=row.mode==='pomo'?' · '+row.cycles+(row.cycles===1?' foco':' focos'):'';
   const meta=element('div','time-meta',dateFormat.format(row.startedAt)+' · '+modes[row.mode]+cycles);
   entry.append(head,meta,details(row.times));log.append(entry);
  }
  if(rows.length>historySize){
   const more=element('button','time-more','Ver mais sessões');
   more.onclick=()=>{historySize+=10;history()};log.append(more);
  }
  const back=element('button','primary time-back',p.study?.session?'Voltar à sessão':'Nova sessão');
  back.onclick=()=>{showLog=false;render();panel.scrollTop=0};
  log.append(back);
 }
 function updateTimes(view){
  const active=!!view,config=page().study?.config;
  const left=active?view.remaining:mode==='free'?null:((mode==='pomo'?focus:steps[phase].limit).get()||0)*1000;
  const value=format(left??view?.total??0,left!==null);
  const kind=view?.kind;
  const paused=active&&!view.running&&kind!=='limit'&&kind!=='ready';
  const name=kind==='rest'?'Descanso':kind==='ready'?'Pronto':kind==='limit'?'Tempo esgotado':short[phase];
  text(live,value);text(mini.firstElementChild,value);
  const marco=active&&left>0&&kind!=='ready'?(left<=60000?'1':left<=180000?'3':'8'):'8';
  for(const box of [tools,mini,panel])if(box.dataset.marco!==marco)box.dataset.marco=marco;
  if(!document.hidden){
   avisos.acompanhar(view);
   const aviso=vigiar(page().study?.session,view);
   if(aviso)avisos.aviso(aviso,value,rotulo(kind==='rest'));
  }
  text($('name'),active?name:'Cronômetro');
  text(digits,value);
  text(status,active?(paused?'Pausado · ':mode==='pomo'&&kind==='work'?'Foco '+(view.cycles+1)+' · ':'')+name:
   mode==='free'?'Tempo de estudo':mode==='pomo'?'Tempo de foco':'Limite de '+short[phase].toLowerCase());
  text($('total'),active?(page().study.session.label+' · '+(mode==='free'?modes[mode]:'Estudo '+format(view.total))):
   mode==='free'?'Sem limite de tempo':mode==='pomo'?'O descanso começa ao fim de cada foco.':'A contagem para no limite de cada etapa.');
  const dial=$('dial');
  dial.hidden=!(active&&mode!=='free');
  if(!dial.hidden){
   const max=1000*(mode==='pomo'?(kind==='rest'?config.rest:config.focus):config.limits[phase]);
   const usado=Math.min(100,Math.max(0,100-100*left/max));
   dial.firstElementChild.style.width=usado+'%';
   arc.style.strokeDashoffset=String(usado);
  }
  if(view){const values=displayTimes(view.times);steps.forEach((step,i)=>text(step.count,format(values[i])))}
 }
 function render(){
  const study=page().study,session=study?.session,active=!!session;
  const view=active?viewStudy(study):null;
  if(active){phase=view.phase;mode=session.mode}
  const tone=view?.kind==='rest'?'#79c7fe':colors[phase];
  for(const box of [panel,$('tools')])box.style.setProperty('--time-tone',tone);
  $('tools').classList.toggle('timing',active);
  $('tools').classList.toggle('on-hold',active&&!view.running);
  live.hidden=fast.hidden=mini.hidden=!active;
  mini.classList.toggle('on-hold',active&&!view.running);
  mini.title=active?(view.running?'Cronômetro':'Cronômetro em pausa'):'Cronômetro';
  progress.toggleAttribute('hidden',!active||mode==='free');
  open.firstElementChild.toggleAttribute('hidden',active&&mode!=='free');
  previews.hidden=!preferencias.ondas||active||mode==='free';
  $('modes').hidden=task.hidden=active;
  $('pomodoro').hidden=active||mode!=='pomo';
  for(const b of modesList)b.setAttribute('aria-pressed',String(b.dataset.clockMode===mode));
  const limits=!active&&mode==='limits';
  text($('unit'),limits?'Limite · min ∶ s':active?'Tempo de estudo':'');
  for(const [i,step] of steps.entries()){
   const selected=i===phase;
   step.limit.wrap.hidden=!limits;
   step.choice.setAttribute('aria-pressed',String(selected));
   step.count.hidden=!active;
   step.choice.disabled=active&&mode==='limits'&&view.times[i]>=study.config.limits[i]*1000;
   step.row.classList.toggle('is-current',selected);
  }
  const next=view?.kind==='limit',resting=view?.kind==='rest',ready=view?.kind==='ready';
  const label=!active?'Iniciar':next?'Próxima etapa':ready?'Iniciar foco':view.running?'Pausar':'Retomar';
  const symbol=view?.running?'pauseTime':'startTime';
  setAction(primary,symbol,label);
  if(active)setAction(fast,symbol,label+' no mapa',true);
  $('end').hidden=!active;$('skip').hidden=!resting;
  const invalid=!active&&inputs().some(d=>d.get()===null);
  primary.disabled=invalid;
  text(message,invalid?'Use de 1 segundo a 24 horas. Os segundos vão de 0 a 59.':
   next?'Escolha outra etapa para continuar.':ready?'Descanso concluído. Inicie o próximo foco quando quiser.':
   resting?'O descanso fica fora do tempo de estudo.':
   active?'Toque em uma etapa para mudar o que está sendo medido.':
   mode==='pomo'?'Ajuste o foco e o descanso em minutos e segundos.':'Escolha a etapa em que vai começar.');
  text($('title'),showLog?'Histórico':'Tempo de estudo');
  setAction($('history'),'history',showLog?'Voltar':'Histórico');
  $('main').hidden=showLog;log.hidden=!showLog;
  if(showLog)history();
  updateTimes(view);
  position();
 }
 function tick(){
  const study=page().study,now=Date.now();
  if(!study?.session){schedule();return}
  const event=tickStudy(study,now);
  if(event)transition(event,true);
  else updateTimes(viewStudy(study,now));
 }
 function schedule(){
  const running=page().study?.session?.at!=null;
  if(running&&interval===null)interval=setInterval(tick,250);
  else if(!running&&interval!==null){clearInterval(interval);interval=null}
 }
 function refresh(){
  const p=page();
  if(currentId!==p.id||lastStudy!==p.study){
   if(currentId!==p.id)avisos.fechar();
   showLog=false;resetForm();
  }
  const event=p.study?.session&&tickStudy(p.study);
  if(event){transition(event,true);return}
  render();schedule();
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){avisos.retomar();tick()}
 });
 window.addEventListener('pageshow',tick);
 return {refresh};
}

// Os limites da configuração são em segundos. A sessão e o histórico usam ms.
export function freshStudy(){
 return {config:{mode:'free',focus:1500,rest:300,limits:[600,900,600]},session:null,history:[]};
}

const modes=['free','pomo','limits'];
const phases=[0,1,2];
const stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const seconds=(n,fallback)=>Number.isInteger(n)&&n>=1&&n<=86400?n:fallback;
const label=s=>typeof s==='string'?s.trim().slice(0,120):'';
const validId=id=>typeof id==='string'&&/^[a-z0-9_-]{1,64}$/i.test(id);
function config(raw,fallback=freshStudy().config){
 return {
  mode:modes.includes(raw?.mode)?raw.mode:fallback.mode,
  focus:seconds(raw?.focus,fallback.focus),
  rest:seconds(raw?.rest,fallback.rest),
  limits:phases.map(i=>seconds(raw?.limits?.[i],fallback.limits[i]))
 };
}
function record(raw){
 if(!validId(raw?.id)||!modes.includes(raw.mode)||!stamp(raw.startedAt)||
    !Array.isArray(raw.times)||raw.times.length!==3||!raw.times.every(stamp))return null;
 return {
  id:raw.id,label:label(raw.label),mode:raw.mode,startedAt:raw.startedAt,
  times:[...raw.times],cycles:raw.mode==='pomo'&&Number.isSafeInteger(raw.cycles)&&raw.cycles>0?raw.cycles:0
 };
}

// A sincronização compara as páginas serializadas. Ler uma cópia nunca cria
// identificadores, consulta o relógio ou encerra um período em andamento.
export function readStudy(raw){
 if(raw===undefined)return undefined;
 const out=freshStudy(),seen=new Set();
 const cfg=out.config=config(raw?.config);
 if(Array.isArray(raw?.history))for(const row of raw.history){
  const item=record(row);
  if(!item||seen.has(item.id)||!stamp(row.endedAt)||row.endedAt<item.startedAt)continue;
  seen.add(item.id);
  out.history.push({...item,endedAt:row.endedAt});
 }
 const s=raw?.session,item=record(s);
 if(!item||seen.has(item.id)||!phases.includes(s.phase))return out;
 cfg.mode=item.mode;
 let kind='work',left=null;
 if(item.mode==='pomo'){
  if(['rest','ready'].includes(s.kind))kind=s.kind;
  const max=(kind==='rest'?cfg.rest:cfg.focus)*1000;
  left=kind!=='ready'&&Number.isInteger(s.left)&&s.left>=0&&s.left<=max?s.left:max;
 }else if(item.mode==='limits'){
  item.times=item.times.map((t,i)=>Math.min(t,cfg.limits[i]*1000));
  if(item.times[s.phase]===cfg.limits[s.phase]*1000)kind='limit';
 }
 const at=kind!=='ready'&&kind!=='limit'&&stamp(s.at)&&s.at>=item.startedAt?s.at:null;
 out.session={...item,phase:s.phase,kind,at,left};
 return out;
}

export function startStudy(study,options={},now=Date.now()){
 if(study.session||!stamp(now))return null;
 const cfg=study.config=config(options,study.config);
 study.session={
  id:crypto.randomUUID(),label:label(options.label),mode:cfg.mode,startedAt:now,
  times:[0,0,0],cycles:0,phase:phases.includes(options.phase)?options.phase:0,
  kind:'work',at:now,left:cfg.mode==='pomo'?cfg.focus*1000:null
 };
 return 'start';
}

function remaining(s,cfg){
 if(s.mode==='pomo')return s.left;
 if(s.mode==='limits')return Math.max(0,cfg.limits[s.phase]*1000-s.times[s.phase]);
 return null;
}

// Calcule a partir da última transição, sem salvar uma edição por segundo.
// Se a aba dormir, o excesso do foco já pertence ao descanso. Um novo foco
// só começa por ação do estudante.
function project(session,cfg,now){
 const s={...session,times:[...session.times]};
 if(s.at===null||now<s.at)return s;
 const elapsed=now-s.at,available=remaining(s,cfg);
 const used=Math.min(elapsed,available??Infinity);
 if(s.kind==='work')s.times[s.phase]+=used;
 s.at=now;
 if(s.mode==='limits'&&used===available){
  s.kind='limit';s.at=null;
 }else if(s.mode==='pomo'){
  s.left-=used;
  if(s.kind==='work'&&s.left===0){
   s.cycles++;
   s.kind='rest';
   s.left=Math.max(0,cfg.rest*1000-(elapsed-used));
  }
  if(s.kind==='rest'&&s.left===0){
   s.kind='ready';s.at=null;s.left=cfg.focus*1000;
  }
 }
 return s;
}

export function viewStudy(study,now=Date.now()){
 if(!study.session)return null;
 const s=project(study.session,study.config,now);
 return {
  times:s.times,total:s.times.reduce((n,t)=>n+t,0),remaining:remaining(s,study.config),
  running:s.at!==null,phase:s.phase,kind:s.kind,cycles:s.cycles
 };
}

function finish(study,s,now){
 const {id,label,mode,startedAt,times,cycles}=s;
 study.history.unshift({id,label,mode,startedAt,times,cycles,endedAt:Math.max(startedAt,now)});
 study.session=null;
 return 'finish';
}

export function tickStudy(study,now=Date.now()){
 const {session:s,config:cfg}=study;
 if(!s||s.at===null||!stamp(now)||s.mode==='free')return null;
 const left=remaining(s,cfg);
 if(now-s.at<left)return null;
 const next=project(s,cfg,now);
 if(next.kind==='limit'&&next.times.every((t,i)=>t>=cfg.limits[i]*1000)){
  return finish(study,next,s.at+left);
 }
 study.session=next;
 return next.kind;
}

export function actStudy(study,action,now=Date.now()){
 if(!study.session||!stamp(now))return null;
 const event=tickStudy(study,now);
 if(event==='finish')return event;
 const {config:cfg,session}=study;
 const s=project(session,cfg,now);
 if(action==='finish')return finish(study,s,now);
 if(action==='pause'&&s.at!==null){
  s.at=null;
 }else if(action==='resume'&&s.at===null&&s.kind!=='limit'){
  if(s.kind==='ready')s.kind='work';
  s.at=now;
 }else if(action==='skip'&&s.kind==='rest'){
  s.kind='work';s.at=now;s.left=cfg.focus*1000;
 }else if(phases.includes(action)&&action!==s.phase){
  if(s.mode==='limits'&&s.times[action]>=cfg.limits[action]*1000)return event;
  s.phase=action;
  if(s.kind==='limit'){s.kind='work';s.at=now}
  action='phase';
 }else return event;
 study.session=s;
 return action;
}

// A soma dos três valores exibidos precisa ser igual ao total em segundos.
// Distribua as sobras pelas maiores frações e preserve os ms do registro.
export function displayTimes(times){
 const rounded=times.map(ms=>ms-ms%1000);
 const fractions=times.map((ms,i)=>({i,remainder:ms%1000}));
 const extra=Math.floor(fractions.reduce((sum,x)=>sum+x.remainder,0)/1000);
 fractions.sort((a,b)=>b.remainder-a.remainder);
 for(let j=0;j<extra;j++)rounded[fractions[j].i]+=1000;
 return rounded;
}

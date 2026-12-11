// Uma revisão por conta; conflitos preservam as duas páginas em vez de sobrescrever.
const META='atlas-viral-mapas-sync-v1';
const fingerprint=value=>{
 if(!value)return null;
 const text=JSON.stringify(value);let a=2166136261,b=5381;
 for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}
 return `${text.length}:${a>>>0}:${b>>>0}`;
};
const fingerprints=book=>Object.fromEntries(book.pages.map(p=>[p.id,fingerprint(p)]));
export function mergeBooks(base,local,remote,uid){
 const l=new Map(local.pages.map(p=>[p.id,p])),r=new Map(remote.pages.map(p=>[p.id,p]));
 const pages=[];let conflicts=0;
 for(const id of new Set([...Object.keys(base||{}),...l.keys(),...r.keys()])){
  const lp=l.get(id),rp=r.get(id),before=base?.[id]??null,lh=fingerprint(lp),rh=fingerprint(rp);
  if(lh===rh){if(lp)pages.push(lp);continue}
  if(lh===before){if(rp)pages.push(rp);continue}
  if(rh===before){if(lp)pages.push(lp);continue}
  conflicts++;
  if(rp)pages.push(rp);
  if(lp){
   if(rp){const copy=structuredClone(lp);copy.id=uid();copy.nodes[0].title=copy.nodes[0].title.slice(0,93)+' (cópia deste dispositivo)';pages.push(copy)}
   else pages.push(lp);
  }
 }
 // A interface exige uma página; em conflito de exclusão mantenha a versão existente.
 if(!pages.length)pages.push(...remote.pages);
 return {book:{v:1,pages,current:pages.some(p=>p.id===local.current)?local.current:pages[0].id},conflicts};
}

export function createMapSync({getBook,setBook,readBook,uid,hadLocal,initialBook,status,notice}){
 let meta=null,started=false,running=false,dirty=false,timer=null,mode='connecting',blocked=false;
 try{meta=JSON.parse(localStorage.getItem(META)||'null')}catch{}
 const show=(state,message)=>{mode=state;status(state,message)};
 const schedule=(delay=800)=>{if(blocked)return;clearTimeout(timer);timer=setTimeout(sync,delay)};
 const writeMeta=(userId,revision,base)=>{
  meta={userId,revision,base};
  try{localStorage.setItem(META,JSON.stringify(meta))}catch{notice('Não foi possível guardar o estado da sincronização neste navegador.')}
 };
 async function sync(){
  if(running||blocked){dirty=true;return}
  running=true;dirty=false;
  try{
   show('saving','Sincronizando…');
   const res=await fetch('/api/mapas',{credentials:'same-origin',cache:'no-store'});
   if(res.status===401){show('signin','Entre para salvar na conta');return}
   if(!res.ok)throw Error('network');
   const data=await res.json();
   if(meta?.userId&&meta.userId!==data.userId){
    blocked=true;show('conflict','Conta diferente · Ver opções');
    notice('Este navegador tem mapas de outra conta. Exporte-os antes de trocar de conta.');return;
   }
   // A criação dos campos e a leitura de versões antigas podem ter ordens e padrões diferentes.
   const raw=getBook(),local=readBook(raw),remote=data.book&&readBook(data.book);
   let merged=local;
   if(remote){
    if(!hadLocal&&!meta&&JSON.stringify(raw)===initialBook)merged=remote;
    else {
     // Na mesma revisão, o servidor ainda tem a base exata, mesmo com assinaturas antigas.
     const base=meta&&meta.revision===data.revision?fingerprints(remote):meta?.base||{};
     const result=mergeBooks(base,local,remote,uid);merged=result.book;
     if(result.conflicts)notice('Havia alterações diferentes: as duas versões foram preservadas em páginas separadas.');
    }
    if(JSON.stringify(merged)!==JSON.stringify(local))setBook(merged);
   }
   hadLocal=true;
   // Calcule as assinaturas antes do PUT. O usuário pode continuar escrevendo durante o envio.
   const sent=fingerprints(merged);
   if(remote&&JSON.stringify(merged)===JSON.stringify(remote)){
    writeMeta(data.userId,data.revision,sent);show('account','Salvo na conta');return;
   }
   const snapshot=JSON.stringify(getBook());
   const response=await fetch('/api/mapas',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:data.revision,book:merged})});
   if(response.status===409){dirty=true;return}
   if(response.status===413){show('large','Mapa grande demais · Exportar');notice('A cópia na conta excede o limite. Exporte seus mapas para preservá-los.');return}
   if(!response.ok)throw Error('network');
   const saved=await response.json();writeMeta(data.userId,saved.revision,sent);
   if(JSON.stringify(getBook())!==snapshot)dirty=true;
   show(dirty?'saving':'account',dirty?'Sincronizando…':'Salvo na conta');
  }catch{show('offline','Salvo neste navegador · Sem conexão')}
  finally{running=false;if(dirty&&!blocked)schedule(100)}
 }
 return {
  start(){if(started)return;started=true;schedule(0);window.addEventListener('online',()=>schedule(0));window.addEventListener('focus',()=>schedule(0));setInterval(()=>{if(document.visibilityState==='visible')schedule(0)},30000)},
  changed(){hadLocal=true;if(mode==='account')show('saving','Sincronizando…');schedule()},
  status:()=>mode, syncNow:sync
 };
}

import {chaveTrecho,readRoute,remapCiclo} from './mapa-modelo.js';
import {alinharNovas,semPosicao} from './mapa-unificar.js';

// Uma revisão por conta; conflitos preservam as duas páginas em vez de sobrescrever.
const META='atlas-viral-mapas-sync-v1';
const fingerprint=value=>{
 if(!value)return null;
 const text=JSON.stringify(value);let a=2166136261,b=5381;
 for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}
 return `${text.length}:${a>>>0}:${b>>>0}`;
};
// Guardamos assinaturas, sem repetir textos, desenhos ou histórico no armazenamento.
// Metadados antigos com apenas a assinatura geral continuam válidos.
const chaveOlvido=({topic,text})=>fingerprint([topic,chaveTrecho(text)]);
const etapaId=e=>e.id,parId=e=>e.de+'>'+e.a;
const assinaturas=(rows,id)=>rows.map(row=>[id(row),fingerprint(row)]);
const chaveElo=({a,b})=>a+':'+b;
const hashNo=({id,completo,dx,dy,route,ciclo,...node})=>fingerprint(node);
// A rota é uma opção visual. A identidade do elo continua sendo o par de nós.
function partes({nodes,study,explanation,memory,memorySplit,memoryDual,olvidos=[],...mapa}){
 const rotas={};
 if(mapa.links)mapa.links=mapa.links.map(({route,...link})=>{
  if(route)rotas[chaveElo(link)]=route;
  return link;
 });
 return {
  mapa:fingerprint(mapa),study:fingerprint(study),explanation:fingerprint(explanation),
  memoria:fingerprint([memory,memorySplit,memoryDual]),
  olvidos:olvidos.map(chaveOlvido),
  rotas,
  nodes:nodes.map(node=>{
   const {id,completo,dx=0,dy=0,route,ciclo}=node;
   const info=[id,hashNo(node),!!completo,dx,dy];
   if(route||ciclo)info.push(route??null);
   if(ciclo)info.push({etapas:assinaturas(ciclo.etapas,etapaId),enlaces:assinaturas(ciclo.enlaces,parId)});
   return info;
  })
 };
}
// O prefixo @ é reservado, pois os IDs de página aceitam apenas letras, números, _ e -.
const REPASO='@repaso';
function fingerprints(book){
 const base=Object.fromEntries(book.pages.map(p=>[p.id,fingerprint(p)]));
 if(book.repaso)base[REPASO]={...book.repaso};
 return base;
}
function mergeRepaso(base={},local={},remote={}){
 const keys=new Set([...Object.keys(local),...Object.keys(remote)]);
 if(!keys.size)return;
 return Object.fromEntries([...keys].sort().map(id=>{
  const a=local[id],b=remote[id];
  // Uma versão antiga pode omitir a marca. Para desmarcar, o cliente grava false.
  if(a===undefined||b===undefined||a===b)return [id,a??b];
  // Sem base comum e com opiniões opostas, manter o nome para revisar.
  return [id,a===base[id]?b:b===base[id]?a:false];
 }));
}
function snapshot(book){
 return {
  base:fingerprints(book),
  parts:Object.fromEntries(book.pages.map(p=>[p.id,partes(p)]))
 };
}
function origem(base,l,r){
 if(l===r||r===base)return 'local';
 if(l===base)return 'remote';
 return null;
}
// A sequência e os dados de cada etapa ou seta podem mudar separadamente.
// Duas ordens incompatíveis ou uma edição concorrente à exclusão preservam
// ambas as versões da página. Nunca salve texto de estudo nas assinaturas.
function combinarLista(base=[],local=[],remote=[],id){
 const l=new Map(local.map(e=>[id(e),e])),r=new Map(remote.map(e=>[id(e),e]));
 const antes=new Map(base),keys=m=>JSON.stringify([...m.keys()]);
 const ordem=origem(keys(antes),keys(l),keys(r));
 if(!ordem)return;
 const lista=ordem==='local'?l:r;
 for(const [k,hash] of antes){
  if(!lista.has(k)&&(l.has(k)||r.has(k))&&fingerprint(l.get(k)??r.get(k))!==hash)return;
 }
 const result=[];
 for(const k of lista.keys()){
  const left=l.get(k),right=r.get(k);
  const src=origem(antes.get(k)??null,fingerprint(left),fingerprint(right));
  if(!src)return;
  result.push(src==='local'?left:right);
 }
 return result;
}
function combinarCiclo(base,local,remote,renomeados){
 if(local&&renomeados.size)local=remapCiclo(local,key=>renomeados.get(key)??key);
 const etapas=combinarLista(base?.etapas,local?.etapas,remote?.etapas,etapaId);
 const enlaces=combinarLista(base?.enlaces,local?.enlaces,remote?.enlaces,parId);
 if(!etapas||!enlaces)return;
 const ids=new Set(etapas.map(etapaId));
 if(enlaces.some(e=>!ids.has(e.de)||!ids.has(e.a)))return;
 return {etapas,enlaces};
}
// Cada tópico ou trecho pode ser resolvido separadamente. Uma marca que já
// existia na base só permanece se os dois dispositivos ainda a mantiverem.
function mergeOlvidos(base=[],local=[],remote=[],renomeados){
 const antes=new Set(base),pendentes=new Map(),result=[];
 for(const item of local){
  const topic=renomeados.get(item.topic);
  const row=topic?{...item,topic}:item;
  pendentes.set(chaveOlvido(row),row);
 }
 for(const item of remote){
  const key=chaveOlvido(item);
  if(pendentes.delete(key)||!antes.has(key))result.push(item);
 }
 for(const [key,item] of pendentes)if(!antes.has(key))result.push(item);
 return result;
}
// Ao digitar com +, os novos nós são anexados depois dos anteriores.
function acrescentar(base,local,remote,renomeados){
 const n=base.nodes.length;
 if(!base.nodes.every(([id],i)=>local.nodes[i]?.id===id&&remote.nodes[i]?.id===id))return;
 const itens=[...remote.nodes],remotos=new Map(itens.map(node=>[node.id,node]));
 const usados=new Set(local.nodes.slice(n).map(node=>node.id));
 const marcados=new Set([...(local.olvidos||[]),...(remote.olvidos||[])].map(item=>item.topic));
 // A escolha do pai também determina a qual ramo pertence uma marca.
 for(const {nodes} of [local,remote]){
  for(const n of nodes)if(n.ciclo)for(const etapa of n.ciclo.etapas)marcados.add(etapa.id);
  for(let i=nodes.length-1;i>=n;i--)if(marcados.has(nodes[i].id))marcados.add(nodes[i].parent);
 }
 const chave=({id,...node})=>JSON.stringify(node);
 const candidatos=new Map();
 for(const node of remote.nodes.slice(n)){
  const key=chave(node);
  if(!candidatos.has(key))candidatos.set(key,[]);
  candidatos.get(key).push(node.id);
 }
 for(const node of local.nodes.slice(n)){
  if(remotos.has(node.id))continue;
  const parent=renomeados.get(node.parent)??node.parent;
  const novo=parent===node.parent?node:{...node,parent};
  const iguais=candidatos.get(chave(novo));
  const match=iguais?.find(id=>!usados.has(id));
  // Se há homônimos, a marca não pode ser transferida a um deles por acaso.
  if(iguais&&(marcados.has(node.id)||iguais.some(id=>marcados.has(id)))){
   if(!match||iguais.length!==1)return;
   marcados.add(match);
  }
  if(!match){itens.push(novo);continue}
  if(local.links.some(e=>e.a===node.id||e.b===node.id)||local.memory?.some(row=>row.topic===node.id))return;
  usados.add(match);renomeados.set(node.id,match);
 }
 return itens;
}
// As assinaturas anteriores incluíam o deslocamento. Reconheça a posição
// antiga mesmo quando um lado moveu o ramo e o outro editou o texto.
function migrarNo(old,a,b){
 for(const n of [a,b]){
  if(!n)continue;
  const {id,completo,route,ciclo,...conteudo}=n;
  for(const pos of [n,n===a?b:a]){
   if(!pos)continue;
   const {dx,dy}=pos;
   if(fingerprint({...conteudo,dx,dy})!==old.hash)continue;
   delete conteudo.dx;delete conteudo.dy;
   return {...old,hash:fingerprint(conteudo),dx,dy};
  }
 }
 return old;
}
// Reagrupar pode mudar o pai, virar o ramo ou abrir o destino. Se uma
// combinação recompõe a assinatura original, a inversa reúne as edições.
// Sem essa prova, mantenha ambas as páginas, inclusive para dois pais novos.
function combinarRamo(hash,a,b){
 if(!hash||a.parent===b.parent&&a.side===b.side&&a.collapsed===b.collapsed)return;
 const estrutura=(n,{parent,side,collapsed})=>({...n,parent,side,collapsed});
 const ab=estrutura(a,b),ba=estrutura(b,a);
 if(hashNo(ab)===hash)return ba;
 if(hashNo(ba)===hash)return ab;
}
// Uma mudança de saída e outra de estilo podem coexistir. Se os dois
// editarem a mesma propriedade, preferir o envio local, como no arraste.
function combinarRota(item,base,local,remote){
 const valor=k=>(local?.[k]??'auto')===(base?.[k]??'auto')?remote?.[k]:local?.[k];
 const route=readRoute({exit:valor('exit'),style:valor('style')});
 const out={...item};
 if(route)out.route=route;else delete out.route;
 return out;
}
function conciliar(base,local,remote){
 if(!base?.nodes){
  // Sem base comum, aceitar somente diferenças de posição na mesma página.
  if(semPosicao(local)===semPosicao(remote))return local;
  return;
 }
 const l=partes(local),r=partes(remote);
 const src=k=>origem(base[k],l[k],r[k]);
 const mapa=src('mapa'),tempo=src('study'),texto=src('explanation'),memoria=src('memoria');
 if(!mapa||!tempo||!texto||!memoria)return;
 const pages={local,remote},m=pages[memoria];
 const ids=p=>JSON.stringify(p.nodes.map(([id])=>id));
 const ordem=origem(ids(base),ids(l),ids(r));
 const renomeados=new Map();
 const estrutura=ordem?pages[ordem].nodes:acrescentar(base,local,remote,renomeados);
 if(!estrutura)return;
 const index=p=>new Map(p.nodes.map(([id,hash,feito,dx,dy,route,ciclo])=>[id,{hash,feito,dx,dy,route,ciclo}]));
 const anterior=index(base),esq=index(l),dir=index(r);
 const nodesById=p=>new Map(p.nodes.map(n=>[n.id,n]));
 const a=nodesById(local),b=nodesById(remote),nodes=[];
 for(const [id,prev] of anterior){
  const old=prev.dx===undefined?migrarNo(prev,a.get(id),b.get(id)):prev;
  anterior.set(id,old);
  // Se um dispositivo removeu o ramo que o outro editou, mantenha as duas versões.
  const left=esq.get(id),right=dir.get(id);
  if(!left||!right){
   const outro=left||right;
   if(outro&&(old.hash!==outro.hash||old.feito!==outro.feito||
      JSON.stringify(old.ciclo)!==JSON.stringify(outro.ciclo)))return;
  }
 }
 for(const n of estrutura){
  const id=n.id,old=anterior.get(id),left=esq.get(id),right=dir.get(id);
  if(!left||!right){nodes.push(n);continue}
  const body=origem(old?.hash,left.hash,right.hash),done=origem(old?.feito,left.feito,right.feito);
  const item=body?(body==='local'?a:b).get(id):combinarRamo(old?.hash,a.get(id),b.get(id));
  if(!item||!done)return;
  const merged=combinarRota(item,old?.route,left.route,right.route);
  if(old?.ciclo||left.ciclo||right.ciclo){
   const ciclo=combinarCiclo(old?.ciclo,a.get(id).ciclo,b.get(id).ciclo,renomeados);
   if(!ciclo)return;
   if(ciclo.etapas.length)merged.ciclo=ciclo;
   else delete merged.ciclo;
  }
  // Um arraste é um par indivisível. Se ambos moveram o mesmo tópico,
  // o envio local mais recente prevalece sem criar outra ficha ou sessão.
  const pos=old&&left.dx===old.dx&&left.dy===old.dy?right:left;
  merged.dx=pos.dx;merged.dy=pos.dy;
  if((done==='local'?left:right).feito)merged.completo=true;
  else delete merged.completo;
  nodes.push(merged);
 }
 const result={...pages[mapa],nodes,study:pages[tempo].study,explanation:pages[texto].explanation,
  memory:m.memory,memorySplit:m.memorySplit,memoryDual:m.memoryDual};
 result.links=result.links.map(link=>{
  const key=chaveElo(link);
  return combinarRota(link,base.rotas?.[key],l.rotas[key],r.rotas[key]);
 });
 const seen=new Map();
 const parents=new Map(nodes.map(n=>[n.id,n.parent]));
 for(const n of nodes){
  if(n.parent!=null&&!seen.has(n.parent))return;
  if(n.ciclo?.etapas.some(e=>parents.get(e.id)!==n.id))return;
  const depth=n.parent==null?0:seen.get(n.parent)+1;
  if(depth>150)return;
  seen.set(n.id,depth);
 }
 const olvidos=mergeOlvidos(base.olvidos,local.olvidos,remote.olvidos,renomeados);
 // Se o outro dispositivo apagou o ramo enquanto se marcava um ponto,
 // conserve as duas versões antes que a leitura descarte a referência órfã.
 if(olvidos.some(item=>!seen.has(item.topic)))return;
 if(olvidos.length)result.olvidos=olvidos;
 else delete result.olvidos;
 if(result.links.some(e=>!seen.has(e.a)||!seen.has(e.b))||
    result.memory?.some(row=>seen.has(row.id)||(row.topic&&!seen.has(row.topic))))return;
 return result;
}

export function mergeBooks(base,local,remote,uid,parts={},protegida){
 const r=new Map(remote.pages.map(p=>[p.id,p]));
 local=alinharNovas(base||{},local,r,protegida);
 const l=new Map(local.pages.map(p=>[p.id,p]));
 const pages=[];let conflicts=0;
 for(const id of new Set([...Object.keys(base||{}),...l.keys(),...r.keys()])){
  if(id===REPASO)continue;
  const lp=l.get(id),rp=r.get(id),before=base?.[id]??null,lh=fingerprint(lp),rh=fingerprint(rp);
  if(lh===rh){if(lp)pages.push(lp);continue}
  if(lh===before){if(rp)pages.push(rp);continue}
  if(rh===before){if(lp)pages.push(lp);continue}
  if(lp&&rp){
   const merged=conciliar(before?parts[id]:null,lp,rp);
   if(merged){pages.push(merged);continue}
  }
  conflicts++;
  if(rp)pages.push(rp);
  if(lp){
   if(rp){pages.push({...lp,id:uid()})}
   else pages.push(lp);
  }
 }
 // A interface exige uma página; em conflito de exclusão mantenha a versão existente.
 if(!pages.length)pages.push(...remote.pages);
 const repaso=mergeRepaso(base?.[REPASO],local.repaso,remote.repaso);
 return {book:{v:1,pages,current:pages.some(p=>p.id===local.current)?local.current:pages[0].id,...(repaso?{repaso}:{})},conflicts};
}

export function createMapSync({getBook,setBook,readBook,uid,hadLocal,initialBook,status,notice,protegida,movendo}){
 let meta=null,started=false,running=false,dirty=false,timer=null,mode='connecting',blocked=false;
 try{meta=JSON.parse(localStorage.getItem(META)||'null')}catch{}
 const show=(state,message)=>{mode=state;status(state,message)};
 const schedule=(delay=800)=>{if(blocked)return;clearTimeout(timer);timer=setTimeout(sync,delay)};
 const writeMeta=(userId,revision,sent)=>{
  meta={userId,revision,...sent};
  try{localStorage.setItem(META,JSON.stringify(meta))}catch{notice('Não foi possível guardar o estado da sincronização neste navegador.')}
 };
 async function sync(){
  if(running||blocked){dirty=true;return}
  if(movendo?.()){schedule(250);return}
  running=true;dirty=false;
  try{
   show('saving','Sincronizando…');
   const res=await fetch('/api/mapas',{credentials:'same-origin',cache:'no-store'});
   if(res.status===401){show('signin','Entre para salvar na conta');return}
   if(!res.ok)throw Error('network');
   const data=await res.json();
   // Um gesto pode ter começado durante o GET. Não substitua o objeto
   // que o ponteiro está movendo nem envie uma posição intermediária.
   if(movendo?.()){schedule(250);return}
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
     const prior=meta?.revision===data.revision?{base:fingerprints(remote)}:meta;
     const result=mergeBooks(prior?.base||{},local,remote,uid,prior?.parts,protegida);
     merged=readBook(result.book);
     if(result.conflicts)notice('Havia alterações diferentes: as duas versões foram preservadas em páginas separadas.');
    }
    if(JSON.stringify(merged)!==JSON.stringify(local))setBook(merged);
   }
   hadLocal=true;
   // Calcule as assinaturas antes do PUT. O usuário pode continuar escrevendo durante o envio.
   const sent=snapshot(merged);
   // Trocar de aba em um dispositivo não deve gerar revisões sucessivas no outro.
   if(remote&&JSON.stringify(merged.pages)===JSON.stringify(remote.pages)&&
      JSON.stringify(merged.repaso)===JSON.stringify(remote.repaso)){
    writeMeta(data.userId,data.revision,sent);show('account','Salvo na conta');return;
   }
   // Se o envio perder uma corrida, a próxima tentativa deve comparar com a
   // revisão que já incorporamos, sem recriar o mesmo conflito.
   if(remote&&meta?.revision!==data.revision)writeMeta(data.userId,data.revision,snapshot(remote));
   const beforeSend=JSON.stringify(getBook());
   const response=await fetch('/api/mapas',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:data.revision,book:merged})});
   if(response.status===409){dirty=true;return}
   if(response.status===413){show('large','Mapa grande demais · Exportar');notice('A cópia na conta excede o limite. Exporte seus mapas para preservá-los.');return}
   if(!response.ok)throw Error('network');
   const saved=await response.json();writeMeta(data.userId,saved.revision,sent);
   if(JSON.stringify(getBook())!==beforeSend)dirty=true;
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

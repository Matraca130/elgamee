import {chaveTrecho,readBook,readRoute,remapCiclo,nivelRepaso} from './mapa-modelo.js?v=errores-1';
import {alinharNovas,semPosicao} from './mapa-unificar.js?v=errores-1';
import {paresValidos} from './mapa-pares.js';
import {fichaNueva,personajes} from './mapa-estudio.js?v=errores-1';
import {LIMITE as maxPuntos} from './mapa-puntos-libres-modelo.js';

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
const hashNo=({id,completo,dx,dy,route,ciclo,textSize,pulseSize,laminas,...node})=>fingerprint(node);
const hashPunto=p=>p?fingerprint([p.palabra,p.significado]):null;
// A rota é uma opção visual. A identidade do elo continua sendo o par de nós.
function partes({nodes,study,explanation,explicaciones,memory,memorySplit,memoryDual,olvidos=[],erroresTutor=[],secuencias=[],puntosLibres,...mapa}){
 const rotas={};
 if(mapa.links)mapa.links=mapa.links.map(({route,...link})=>{
  if(route)rotas[chaveElo(link)]=route;
  return link;
 });
 return {
  mapa:fingerprint(mapa),study:fingerprint(study),explanation:fingerprint(explanation),
  memoria:fingerprint([memory,memorySplit,memoryDual]),
  olvidos:olvidos.map(chaveOlvido),
  erroresTutor:assinaturas(erroresTutor,etapaId),
  secuencias:assinaturas(secuencias,etapaId),
  explicaciones:explicaciones&&assinaturas(explicaciones,etapaId),
  puntosLibres:puntosLibres?.map(p=>[p.id,hashPunto(p),p.x??null,p.y??null]),
  rotas,
  nodes:nodes.map(node=>{
   const {id,completo,dx=0,dy=0,route,ciclo,textSize}=node;
   const info=[id,hashNo(node),!!completo,dx,dy];
   if(route||ciclo)info.push(route??null);
   if(ciclo)info.push({etapas:assinaturas(ciclo.etapas,etapaId),enlaces:assinaturas(ciclo.enlaces,parId)});
   // Preservar os índices de rota e ciclo nos metadados anteriores.
   if(textSize)info[7]=textSize;
   if(node.pulseSize)info[8]=node.pulseSize;
   if(node.laminas)info[9]=assinaturas(node.laminas,etapaId);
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
  if(a===base[id])return [id,b];
  if(b===base[id])return [id,a];
  // Se ambos mudaram a mesma marca, conservar o menor nível para revisão.
  return [id,nivelRepaso(a)<nivelRepaso(b)?a:b];
 }));
}
export function snapshot(book){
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
// Un gesto de arrastre y una edición del significado pueden proceder de
// dispositivos distintos. Si no caben todos los puntos, mantener ambas fichas.
function combinarPuntos(base=[],local=[],remote=[]){
 const antes=new Map(base.map(([id,hash,x,y])=>[id,{hash,x,y}]));
 const a=new Map(local.map(p=>[p.id,p])),b=new Map(remote.map(p=>[p.id,p])),lista=[];
 for(const id of new Set([...b.keys(),...a.keys()])){
  const original=antes.get(id),izq=a.get(id),der=b.get(id);
  const origen=origem(original?.hash??null,hashPunto(izq),hashPunto(der));
  if(!origen)return;
  const contenido=origen==='local'?izq:der;
  if(!contenido)continue;
  const sinMover=original&&izq&&(izq.x??null)===original.x&&(izq.y??null)===original.y;
  const {x,y}=sinMover&&der?der:izq??der;
  const {palabra,significado}=contenido;
  lista.push({id,palabra,significado,...(x===undefined?{}:{x,y})});
 }
 if(lista.length<=maxPuntos)return lista;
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
// Cada secuencia o explicación se edita como una unidad. Se conserva el orden
// guardado y se agregan al final las altas locales que aún no llegaron.
function combinarPorId(base=[],local=[],remote=[],preparar){
 const antes=new Map(base),esq=new Map(),dir=new Map(remote.map(s=>[s.id,s]));
 for(const s of local)esq.set(s.id,preparar(s));
 const resultado=[];
 for(const id of new Set([...dir.keys(),...esq.keys()])){
  const a=esq.get(id),b=dir.get(id);
  const src=origem(antes.get(id)??null,fingerprint(a),fingerprint(b));
  if(!src)return;
  const item=src==='local'?a:b;
  if(item)resultado.push(item);
 }
 return resultado;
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
 for(const {nodes,secuencias=[],explicaciones=[],erroresTutor=[]} of [local,remote]){
  for(const e of erroresTutor)if(e.topic)marcados.add(e.topic);
  for(const s of secuencias)for(const id of s.ids)marcados.add(id);
  for(const e of explicaciones)if(e.nodo)marcados.add(e.nodo);
  for(const n of nodes){
   if(n.ciclo)for(const etapa of n.ciclo.etapas)marcados.add(etapa.id);
   if(n.correccionId)marcados.add(n.correccionId);
  }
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
  if(local.links.some(e=>e.a===node.id||e.b===node.id)||local.memory?.some(row=>row.topic===node.id||row.pair===node.id))return;
  usados.add(match);renomeados.set(node.id,match);
 }
 return itens;
}
// As assinaturas anteriores incluíam o deslocamento. Reconheça a posição
// antiga mesmo quando um lado moveu o ramo e o outro editou o texto.
function migrarNo(old,a,b){
 for(const n of [a,b]){
  if(!n)continue;
  const {id,completo,route,ciclo,textSize,pulseSize,laminas,...conteudo}=n;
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
 if(!hash||a.parent===b.parent&&a.side===b.side&&a.collapsed===b.collapsed&&a.agrupado===b.agrupado)return;
 const estrutura=(n,{parent,side,collapsed,agrupado})=>{
  const item={...n,parent,side,collapsed};
  if(agrupado)item.agrupado=true;else delete item.agrupado;
  return item;
 };
 const ab=estrutura(a,b),ba=estrutura(b,a);
 if(hashNo(ab)===hash)return ba;
 if(hashNo(ba)===hash)return ab;
}
// Uma mudança de saída e outra de estilo podem coexistir. Se os dois
// editarem a mesma propriedade, preferir o envio local, como no arraste.
function combinarRota(item,base,local,remote){
 const valor=k=>(local?.[k]??'auto')===(base?.[k]??'auto')?remote?.[k]:local?.[k];
 const route=readRoute({exit:valor('exit'),style:valor('style'),hidden:valor('hidden')});
 const out={...item};
 if(route)out.route=route;else delete out.route;
 return out;
}
// Plegar o desplegar un tema al buscar no crea otro mapa en un equipo sin base.
function sinPliegues(p){
 return p.personaje?{...p,nodes:p.nodes.map(({collapsed,...n})=>n)}:p;
}
function conciliar(base,local,remote){
 if(!base?.nodes){
  // Sem base comum, aceitar somente diferenças de posição na mesma página.
  if(semPosicao(sinPliegues(local))===semPosicao(sinPliegues(remote)))return local;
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
 const index=p=>new Map(p.nodes.map(([id,hash,feito,dx,dy,route,ciclo,textSize,pulseSize,laminas])=>[id,{hash,feito,dx,dy,route,ciclo:ciclo??undefined,textSize:textSize??undefined,pulseSize:pulseSize??undefined,laminas}]));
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
      JSON.stringify(old.ciclo)!==JSON.stringify(outro.ciclo)||JSON.stringify(old.laminas)!==JSON.stringify(outro.laminas)))return;
  }
 }
 for(const n of estrutura){
  const id=n.id,old=anterior.get(id),left=esq.get(id),right=dir.get(id);
  if(!left||!right){nodes.push(n);continue}
  const body=origem(old?.hash,left.hash,right.hash),done=origem(old?.feito,left.feito,right.feito);
  const item=body?(body==='local'?a:b).get(id):combinarRamo(old?.hash,a.get(id),b.get(id));
  if(!item||!done)return;
  const merged=combinarRota(item,old?.route,left.route,right.route);
  if(old?.laminas||left.laminas||right.laminas){
   // Las láminas no tienen un orden de estudio obligatorio. Integrar dos
   // altas distintas sin hacer otra copia de la ficha, ni perder una nota.
   const antes=new Map(old?.laminas),izquierda=new Map((a.get(id).laminas||[]).map(x=>[x.id,x]));
   const derecha=new Map((b.get(id).laminas||[]).map(x=>[x.id,x])),lista=[];
   for(const k of new Set([...derecha.keys(),...izquierda.keys()])){
    const i=izquierda.get(k),d=derecha.get(k);
    const lado=origem(antes.get(k)??null,fingerprint(i),fingerprint(d));
    if(!lado)return;
    const ficha=lado==='local'?i:d;
    if(ficha)lista.push(ficha);
   }
   if(lista.length)merged.laminas=lista;
   else delete merged.laminas;
  }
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
  // Alterar o destaque ou voltar a 100% não substitui uma nota ou um
  // arraste recebido de outro dispositivo, nem cria outra sessão.
  for(const campo of ['textSize','pulseSize']){
   const tamanho=old&&left[campo]===old[campo]?right[campo]:left[campo];
   if(tamanho&&(campo==='textSize'||merged.pulse))merged[campo]=tamanho;
   else delete merged[campo];
  }
  if((done==='local'?left:right).feito)merged.completo=true;
  else delete merged.completo;
  nodes.push(merged);
 }
 // Uma palavra recém-criada pode ter sido unificada com a do outro aparelho.
 // O destino pode estar depois da correção na árvore.
 if(renomeados.size)nodes.forEach((n,i)=>{
  const destino=renomeados.get(n.correccionId);
  if(destino)nodes[i]={...n,correccionId:destino};
 });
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
  if(n.correccionId&&(!parents.has(n.correccionId)||n.id===n.correccionId))return;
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
 // Combinar por ficha sin guardar las respuestas en los metadatos de sincronización.
 const errores=combinarPorId(base.erroresTutor,local.erroresTutor,remote.erroresTutor,
  e=>renomeados.has(e.topic)?{...e,topic:renomeados.get(e.topic)}:e);
 if(!errores)return;
 if(errores.length)result.erroresTutor=errores.map(e=>e.topic&&!seen.has(e.topic)?{...e,topic:null}:e)
  .sort((a,b)=>b.fecha-a.fecha);
 else delete result.erroresTutor;
 const secuencias=combinarPorId(base.secuencias,local.secuencias,remote.secuencias,
  s=>renomeados.size?{...s,ids:s.ids.map(id=>renomeados.get(id)??id)}:s);
 if(!secuencias||secuencias.some(s=>s.ids.some(id=>!seen.has(id))))return;
 if(secuencias.length)result.secuencias=secuencias;
 else delete result.secuencias;
 const explicaciones=combinarPorId(base.explicaciones,local.explicaciones,remote.explicaciones,
  e=>renomeados.has(e.nodo)?{...e,nodo:renomeados.get(e.nodo)}:e);
 if(!explicaciones)return;
 if(explicaciones.length){
  // Si la palabra desapareció o recibió dos explicaciones, conservar ambas fichas.
  const libres=new Set(seen.keys());
  if(explicaciones.some(e=>e.nodo&&!libres.delete(e.nodo)))return;
  result.explicaciones=explicaciones;
 }else delete result.explicaciones;
 const puntos=combinarPuntos(base.puntosLibres,local.puntosLibres,remote.puntosLibres);
 if(!puntos)return;
 if(puntos.length)result.puntosLibres=puntos;
 else delete result.puntosLibres;
 if(result.links.some(e=>!seen.has(e.a)||!seen.has(e.b))||
    result.memory?.some(row=>seen.has(row.id)||(row.topic&&!seen.has(row.topic))))return;
 // Uma bandeira usada no novo par pode ter sido removida ou movida em outro dispositivo.
 if(!paresValidos(result))return;
 return result;
}

// Ao abrir o mesmo personagem antes do primeiro GET, a ficha recém-criada
// tem ID estável. Só a estrutura original completa é uma ficha vazia.
function preferirPreenchida(a,b){
 if(a.id!=='estudio-'+a.personaje||a.personaje!==b.personaje||!personajes.has(a.personaje))return;
 const [modelo]=readBook({v:1,pages:[fichaNueva(a.personaje)]}).pages;
 const original=JSON.stringify(sinPliegues(modelo));
 if(JSON.stringify(sinPliegues(a))===original)return b;
 if(JSON.stringify(sinPliegues(b))===original)return a;
}

export function mergeBooks(base,local,remote,uid,parts={},protegida){
 const r=new Map(remote.pages.map(p=>[p.id,p]));
 local=alinharNovas(base||{},local,r,protegida);
 const l=new Map(local.pages.map(p=>[p.id,p]));
 const pages=[],reutilizadas=new Set();let conflicts=0,current=local.current;
 for(const id of new Set([...Object.keys(base||{}),...l.keys(),...r.keys()])){
  if(id===REPASO)continue;
  const lp=l.get(id),rp=r.get(id),before=base?.[id]??null,lh=fingerprint(lp),rh=fingerprint(rp);
  if(lh===rh){if(lp)pages.push(lp);continue}
  if(lh===before){if(rp)pages.push(rp);continue}
  if(rh===before){if(lp)pages.push(lp);continue}
  if(lp&&rp){
   const livre=!lp.study?.session&&!rp.study?.session&&!protegida?.(id);
   if(!before&&livre){
    const preenchida=preferirPreenchida(lp,rp);
    if(preenchida){pages.push(preenchida);continue}
   }
   const merged=conciliar(before?parts[id]:null,lp,rp);
   if(merged){pages.push(merged);continue}
   // Uma tentativa anterior pode ter preservado exatamente esta versão.
   // Só reutilizar IDs novos neste navegador, nunca uma aba que ele excluiu.
   if(livre&&lp.personaje&&lp.personaje===rp.personaje){
    const conteudo=JSON.stringify({...lp,id:null});
    const copia=remote.pages.find(p=>p.personaje===lp.personaje&&!l.has(p.id)&&
     !Object.hasOwn(base||{},p.id)&&!reutilizadas.has(p.id)&&!protegida?.(p.id)&&
     JSON.stringify({...p,id:null})===conteudo);
    if(copia){
     reutilizadas.add(copia.id);
     if(current===id)current=copia.id;
     pages.push(rp);
     continue;
    }
   }
  }
  conflicts++;
  if(rp)pages.push(rp);
  if(lp){
   if(rp){
    const copia={...lp,id:uid()};
    pages.push(copia);
    if(current===id)current=copia.id;
   }
   else pages.push(lp);
  }
 }
 // A interface exige uma página; em conflito de exclusão mantenha a versão existente.
 if(!pages.length)pages.push(...remote.pages);
 const repaso=mergeRepaso(base?.[REPASO],local.repaso,remote.repaso);
 if(!pages.some(p=>p.id===current)){
  current=pages.find(p=>p.id===remote.current)?.id??pages[0].id;
 }
 return {book:{v:1,pages,current,...(repaso?{repaso}:{})},conflicts};
}

export function createMapSync({getBook,setBook,readBook,uid,hadLocal,initialBook,status,notice,protegida,movendo,
 fetchImpl=fetch,paused=()=>false,editando=()=>false,emUso=()=>false,canWriteMeta=()=>true,localKey=META}){
 const poll=2000,doc=globalThis.document,win=globalThis.window;
 let meta=null,started=false,running=false,blocked=false,stopped=false,timer,mode='connecting';
 // Usar solo la cuenta confirmada por el servidor en esta pestaña.
 let cuenta=null;
 const oyentes=new Set();
 function identificar(id){
  if(cuenta===id)return;
  cuenta=id;
  for(const avisar of oyentes)avisar(id);
 }
 function observarCuenta(avisar,signal){
  oyentes.add(avisar);
  signal.addEventListener('abort',()=>oyentes.delete(avisar),{once:true});
  avisar(cuenta);
 }
 let primeira=true;
 let full=true,dirtySince=null,editAt=0,retryAt=0,failures=0,again=false;
 function lerMeta(){
  try{return JSON.parse(localStorage.getItem(localKey)||'null')}catch{return null}
 }
 meta=lerMeta();
 const refletidas=[];
 let baseDaAba=null;
 const show=(state,message)=>{if(mode!==state){mode=state;status(state,message)}};
 const saving=()=>show('saving','Sincronizando…');
 const localOnly=()=>{identificar('local');show('signin','Salvo neste navegador');retryAt=Date.now()+15000};
 const done=()=>{dirtySince=null;refletidas.length=0;baseDaAba=null;show('account','Sincronizado')};
 const writeMeta=(userId,revision,sent)=>{
  meta={userId,revision,...sent};
  // Uma resposta atrasada vale para esta aba, mas não substitui a base
  // mais nova de outra aba. A base em disco deve acompanhar a cópia local.
  if(!canWriteMeta())return;
  const atual=lerMeta();
  if(atual?.userId&&(atual.userId!==userId||atual.revision>revision))return;
  try{localStorage.setItem(localKey,JSON.stringify(meta))}catch{notice('Não foi possível guardar o estado da sincronização neste navegador.')}
 };
 function differentAccount(){
  identificar(null);blocked=true;show('conflict','Conta diferente · Ver opções');
  notice('Este navegador tem mapas de outra conta. Exporte-os antes de trocar de conta.');
 }
 // Um único relógio. Uma consulta de rotina não pode adiar o envio de uma edição.
 function schedule(delay){
  clearTimeout(timer);
  if(stopped||blocked||running)return;
  if(delay===undefined){
   if(retryAt)delay=retryAt-Date.now();
   else if(dirtySince!==null)delay=editAt-Date.now();
   else if(started&&doc?.visibilityState!=='hidden')delay=poll;
   else return;
  }
  timer=setTimeout(()=>sync(false),Math.max(0,delay));
  timer.unref?.();
 }
 function changed(refletida=false){
  if(blocked||stopped)return;
  hadLocal=true;
  const now=Date.now();
  dirtySince??=now;
  // A aba que escreveu envia primeiro. A outra ainda pode salvar o que
  // recebeu caso o editor tenha sido fechado antes do envio.
  editAt=refletida?now+poll:Math.min(now+400,dirtySince+1600);
  if(mode==='account'||mode==='large')saving();
  schedule();
 }
 // O evento storage traz o livro de outra aba. Nunca descartar uma edição
 // própria, inclusive enquanto o PUT aguarda confirmação ou o editor está aberto.
 function refletir(next){
  if(blocked||editando()||movendo?.())return false;
  const outra=lerMeta();
  if(meta?.userId&&outra?.userId&&meta.userId!==outra.userId)return false;
  const atual=fingerprint(fingerprints(readBook(getBook())));
  if(refletidas.length){
   if(atual!==refletidas.at(-1))return false;
  }else if(meta?.pending||(meta?.base?atual!==fingerprint(meta.base):dirtySince!==null&&mode!=='signin'))return false;
  // A próxima tecla pode chegar antes da confirmação da anterior. Guardar
  // só as assinaturas observadas nesta sequência, sem notas ou imagens.
  refletidas.push(fingerprint(fingerprints(next)));
  if(refletidas.length>32)refletidas.shift();
  if(outra?.userId&&outra.base&&Number.isSafeInteger(outra.revision)&&
     outra.revision>(baseDaAba?.revision??meta?.revision??-1))baseDaAba=outra;
  changed(true);
  return true;
 }
 function wake(){
  if(doc?.visibilityState==='hidden')return;
  retryAt=failures=0;
  if(running)again=true;
  else schedule(0);
 }
 async function sync(explicit=true){
  if(stopped||blocked)return;
  if(running){again=true;return}
  clearTimeout(timer);
  if(paused()){if(started&&doc?.visibilityState!=='hidden')schedule(poll);return}
  if(movendo?.()){schedule(250);return}
  if(!explicit&&dirtySince===null&&doc?.visibilityState==='hidden')return;
  running=true;retryAt=0;
  try{
   // A primeira leitura inclui o livro, mesmo com metadados persistidos.
   // Só depois de comparar a cópia local podemos aceitar a resposta abreviada.
   const revision=full?null:meta?.revision,antesDaLeitura=baseDaAba;
   const path=revision==null?'/api/mapas':'/api/mapas?revision='+revision;
   const res=await fetchImpl(path,{credentials:'same-origin',cache:'no-store'});
   if(res.status===401){localOnly();return}
   if(!res.ok)throw Error('network');
   const data=await res.json();
   if(stopped||paused())return;
   if(!data.userId||!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('invalid revision');
   if(meta?.userId&&meta.userId!==data.userId||baseDaAba&&baseDaAba.userId!==data.userId){differentAccount();return}
   identificar('sitio/'+data.userId);
   // Outra aba recebeu uma confirmação durante este GET. Reler antes de mesclar.
   if(baseDaAba&&baseDaAba.revision>data.revision){
    if(baseDaAba===antesDaLeitura)throw Error('invalid revision');
    full=true;retryAt=Date.now()+150;return;
   }
   // O gesto pode ter começado durante o GET. Não recriar nem enviar o mapa até soltá-lo.
   if(movendo?.()){retryAt=Date.now()+250;return}
   if(data.unchanged){
    if(revision!==data.revision)throw Error('invalid revision');
    if(!explicit&&dirtySince===null){failures=0;done();return}
   }else if(!Object.hasOwn(data,'book'))throw Error('invalid book');
   const raw=getBook(),local=readBook(raw),remote=data.book&&readBook(data.book);
   let merged=local;
   if(remote){
    // A edição de um título não impede enviar os ramos já confirmados.
    // Para aplicar outra versão, aguarde apenas o fim da edição em curso.
    if(editando()&&meta?.revision!==data.revision){
     saving();retryAt=Date.now()+poll;return;
    }
    const retomavel=primeira&&dirtySince===null&&!emUso()&&!editando()&&JSON.stringify(raw)===initialBook;
    if(!hadLocal&&retomavel)merged=remote;
    else {
     // Se a resposta do PUT se perdeu, o GET completo pode confirmar o envio
     // anterior. Uma edição feita depois dele continua pendente, sem conflito.
     const recebida=fingerprints(remote),assinatura=fingerprint(recebida);
     const comum=baseDaAba&&baseDaAba.revision>(meta?.revision??-1)?baseDaAba:meta;
     const confirmado=comum?.userId===data.userId&&data.revision>comum.revision&&
      (comum.pending===assinatura||refletidas.includes(assinatura));
     const prior=comum?.revision===data.revision||confirmado?{base:recebida}:comum;
     const result=mergeBooks(prior?.base||{},local,remote,uid,prior?.parts,protegida);
     merged=readBook(result.book);
     // Só a primeira leitura pode retomar a ficha de outro aparelho. Uma
     // revisão mais nova precisa conter trabalho nessa ficha, e o livro
     // local não pode ter edições pendentes. Navegar não cria revisões.
     if(retomavel&&!result.conflicts&&meta?.base&&data.revision>meta.revision&&
       JSON.stringify(fingerprints(local))===JSON.stringify(meta.base)){
      const ativa=remote.pages.find(p=>p.id===remote.current);
      if(ativa&&fingerprint(ativa)!==meta.base[ativa.id]&&merged.pages.some(p=>p.id===ativa.id)){
       merged.current=ativa.id;
      }
     }
     if(result.conflicts)notice('Se conservaron los cambios de ambos lados. Revisá Recuperar apuntes en el menú de guardado o la lista de páginas.');
    }
    if(JSON.stringify(merged)!==JSON.stringify(local)){
     setBook(merged);
     // Ao gravar, a página pode incorporar mudanças de outra aba.
     merged=readBook(getBook());
    }
   }
   primeira=false;hadLocal=true;
   const sent=snapshot(merged);
   // Não criar revisões só por navegar nem trocar de ficha durante uma sessão.
   const same=data.unchanged?JSON.stringify(sent.base)===JSON.stringify(meta.base):
    remote&&JSON.stringify(merged.pages)===JSON.stringify(remote.pages)&&JSON.stringify(merged.repaso)===JSON.stringify(remote.repaso);
   if(same){
    if(!data.unchanged)writeMeta(data.userId,data.revision,sent);
    full=false;failures=0;done();return;
   }
   // Conservar a base confirmada até o PUT retornar. Só a assinatura adicional
   // precisa sobreviver ao fechamento da aba enquanto o envio está em curso.
   const anterior=data.unchanged?{base:meta.base,parts:meta.parts}:remote?snapshot(remote):{base:{},parts:{}};
   writeMeta(data.userId,data.revision,{...anterior,pending:fingerprint(sent.base)});
   const beforeSend=JSON.stringify(getBook());
   dirtySince=null;saving();
   const response=await fetchImpl('/api/mapas',{method:'PUT',credentials:'same-origin',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:data.userId,revision:data.revision,book:merged})});
   if(stopped)return;
   // No 409 outra aba pode ter enviado o mesmo livro primeiro. Só o GET
   // completo, com a mesma assinatura, confirma esse envio.
   if([401,403,413].includes(response.status))writeMeta(data.userId,data.revision,anterior);
   if(response.status===409){full=true;retryAt=Date.now()+150;return}
   if(response.status===401){full=true;localOnly();return}
   if(response.status===403){differentAccount();return}
   if(response.status===413){show('large','Mapa grande demais · Exportar');notice('A cópia na conta excede o limite. Exporte seus mapas para preservá-los.');return}
   if(!response.ok)throw Error('network');
   const saved=await response.json();
   if(saved.userId&&saved.userId!==data.userId){differentAccount();return}
   if(!Number.isSafeInteger(saved.revision)||saved.revision<=data.revision)throw Error('invalid revision');
   writeMeta(data.userId,saved.revision,sent);
   full=false;failures=0;
   if(JSON.stringify(getBook())!==beforeSend){
    if(dirtySince===null)changed();
   }else done();
  }catch{
   full=true;
   retryAt=Date.now()+Math.min(30000,1000*2**failures++);
   if(!cuenta)identificar('local');
   show('offline','Salvo neste navegador · Sem conexão');
  }finally{
   running=false;
   if(paused()){if(started&&doc?.visibilityState!=='hidden')schedule(poll)}
   else if(again)schedule(0);
   else if(mode!=='large'||dirtySince!==null)schedule();
   again=false;
  }
 }
 function start(){
  if(started)return;
  started=true;stopped=false;full=true;
  win?.addEventListener('online',wake);
  win?.addEventListener('focus',wake);
  doc?.addEventListener('visibilitychange',wake);
  schedule(0);
 }
 function stop(){
  stopped=true;started=false;clearTimeout(timer);
  win?.removeEventListener('online',wake);
  win?.removeEventListener('focus',wake);
  doc?.removeEventListener('visibilitychange',wake);
 }
 return {start,stop,changed,refletir,observarCuenta,status:()=>mode,syncNow:()=>sync()};
}

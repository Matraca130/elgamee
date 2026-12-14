import {columnasCiclo} from './mapa-ciclos-lienzo.js';
import {camposLaminas} from './mapa-laminas-nodo.js';
import {direction,placeRoutes,orientedPage,vertical} from './mapa-trazos.js?v=flechas-1';
import {readStudy} from './mapa-tempo-modelo.js';
import {leerErroresTutor} from './mapa-tutor-errores.js';
import {leerErrorInicial} from './mapa-errores.js';
import {limpiarPares} from './mapa-pares.js';
import {leerTamano} from './mapa-tamano.js?v=essencial-1';
import {normalizarPuntos} from './mapa-puntos-libres-modelo.js';
import {normalizarExplicaciones} from './mapa-explicaciones-modelo.js?v=dictado-1';
import {personajesEstudio} from './personajes-estudio.js';
const ejesValidos=new Set('morfologia clinica patogenia ciclo diagnostico epidemiologia prevencion tratamiento transmision hospedadores habitat agentes genoma'.split(' '));
const fichasValidas=new Set(personajesEstudio.map(f=>f.id));

export const colors = ['#b49aff','#53dcca','#ff879f','#ffb767','#78afff','#d8e66f','#f49bea','#83e29b'];
export const topicColor=i=>'var(--map-color-'+i+', '+colors[i]+')';
export const portraits = ['cruzi','gondii','influenza','gato','ovo','barbeiro','livre'];
export const uid = () => crypto.randomUUID();
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const rootOf=p=>p.nodes[0];
export const find=(p,id)=>p.nodes.find(n=>n.id===id);
const freshMemory=()=>({memory:[],memorySplit:50,memoryDual:false});
export function page(title,avatar='livre',note=''){
 return {id:uid(),avatar,nodes:[{id:uid(),parent:null,title,note,color:0,side:0,memorySide:0}],links:[],...freshMemory()};
}
// El título y la ilustración se pueden cambiar sin vincular el mapa a la cursada.
export function mapaLibre(title){
 return {...page(title),libre:true};
}
export function makeNode(p,parent,title,note='',extra={}){
 const siblings=p.nodes.filter(n=>n.parent===parent.id);
 const isMain=!parent.parent;
 const side=isMain?(siblings.filter(s=>s.side===-1).length<=siblings.length/2?-1:1):parent.side;
 const node={id:uid(),parent:parent.id,title,note,color:isMain?siblings.length%colors.length:parent.color,side,memorySide:0,...extra};
 parent.collapsed=false;
 p.nodes.push(node);
 return node;
}
export function pontosRelacionados(p,n){
 const alvo=n&&find(p,n.id);
 if(!alvo)return [];
 const links=new Set(),vistos=new Set([n.id]),filhos=[],outros=[];
 for(const {a,b} of p.links){
  if(a===n.id)links.add(b);
  if(b===n.id)links.add(a);
 }
 for(const {de,a} of find(p,alvo.parent)?.ciclo?.enlaces??[]){
  if(de===alvo.id)links.add(a);
  if(a===alvo.id)links.add(de);
 }
 for(const {ids,cerrado} of p.secuencias??[]){
  const i=ids.indexOf(alvo.id);
  if(cerrado&&i===0)links.add(ids.at(-1));
  if(cerrado&&i===ids.length-1)links.add(ids[0]);
  if(i>0)links.add(ids[i-1]);
  if(i>=0&&i+1<ids.length)links.add(ids[i+1]);
 }
 for(const item of p.nodes){
  if(vistos.has(item.id))continue;
  if(item.parent===n.id)filhos.push(item);
  else if(links.has(item.id))outros.push(item);
  vistos.add(item.id);
 }
 return filhos.concat(outros);
}
const limparTrecho=text=>text.replace(/\s+/g,' ').trim();
export const chaveTrecho=text=>limparTrecho(text).normalize('NFC').toLowerCase();
// A bandeira antiga (forgot) continua reservada para a lista de Memória.
export function marcarTrecho(p,n,text){
 const alvo=n&&find(p,n.id);
 const titulo=typeof text==='string'?limparTrecho(text):'';
 if(!alvo||!titulo||titulo.length>120)return null;
 const chave=chaveTrecho(titulo);
 let ponto=alvo;
 if(chaveTrecho(alvo.title)!==chave){
  ponto=p.nodes.find(item=>item.parent===alvo.id&&chaveTrecho(item.title)===chave)
   ||makeNode(p,alvo,titulo);
  alvo.collapsed=false;
 }
 ponto.forgot=true;
 return ponto;
}
// Uma string vazia representa o tópico inteiro. Espaços sozinhos não criam uma marca.
function textoOlvido(text){
 if(text==='')return '';
 if(typeof text!=='string')return null;
 const trecho=limparTrecho(text);
 return trecho&&trecho.length<=120?trecho:null;
}
function indiceOlvido(p,n,text){
 const chave=chaveTrecho(text);
 return p.olvidos?.findIndex(o=>o.topic===n.id&&chaveTrecho(o.text)===chave)??-1;
}
export function tieneOlvido(p,n,text=''){
 return !!(p?.olvidos?.length&&n&&textoOlvido(text)!==null&&indiceOlvido(p,n,text)>=0&&find(p,n.id));
}
export function setOlvido(p,n,value,text=''){
 const trecho=textoOlvido(text);
 if(typeof value!=='boolean'||trecho===null||!p||!n||!find(p,n.id))return false;
 const i=indiceOlvido(p,n,trecho);
 if(value===(i>=0))return false;
 if(value)(p.olvidos??=[]).push({topic:n.id,text:trecho});
 else{
  p.olvidos.splice(i,1);
  if(!p.olvidos.length)delete p.olvidos;
 }
 return true;
}
export function descendants(p,id){
 const active=new Set([id]);
 // Parents precede children in normal documents and after import.
 for(const n of p.nodes)if(active.has(n.parent))active.add(n.id);
 return active;
}
export function removeBranch(p,id){
 if(rootOf(p).id===id)throw Error('Mantenha um tema central.');
 const parent=find(p,find(p,id)?.parent);
 // Apenas o pai imediato pode conservar uma referência ao ramo removido.
 if(parent?.ciclo){
  parent.ciclo.etapas=parent.ciclo.etapas.filter(e=>e.id!==id);
  parent.ciclo.enlaces=parent.ciclo.enlaces.filter(e=>e.de!==id&&e.a!==id);
  if(!parent.ciclo.etapas.length)delete parent.ciclo;
 }
 const ids=descendants(p,id);
 p.nodes=p.nodes.filter(n=>!ids.has(n.id));
 for(const n of p.nodes)if(ids.has(n.correccionId))delete n.correccionId;
 p.links=p.links.filter(l=>!ids.has(l.a)&&!ids.has(l.b));
 if(p.secuencias){
  for(const s of p.secuencias){
   if(s.cerrado&&(ids.has(s.ids[0])||ids.has(s.ids.at(-1))))s.cerrado=false;
   s.ids=s.ids.filter(id=>!ids.has(id));
  }
  p.secuencias=p.secuencias.filter(s=>s.ids.length);
  if(!p.secuencias.length)delete p.secuencias;
 }
 for(const row of p.memory??[])if(ids.has(row.topic))row.topic=null;
 for(const e of p.erroresTutor??[])if(ids.has(e.topic))e.topic=null;
 limpiarPares(p);
 if(p.olvidos){
  p.olvidos=p.olvidos.filter(o=>!ids.has(o.topic));
  if(!p.olvidos.length)delete p.olvidos;
 }
 if(p.explicaciones){
  p.explicaciones=p.explicaciones.filter(e=>!ids.has(e.nodo));
  if(!p.explicaciones.length)delete p.explicaciones;
 }
}
// A rota pertence à conexão que chega ao nó ou ao elo entre dois nós.
// O automático não grava campos novos em mapas antigos.
export function readRoute(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
 const exit=['top','bottom','left','right'].includes(raw.exit)?raw.exit:'auto';
 const style=['straight','z','curve'].includes(raw.style)?raw.style:'auto';
 if(raw.hidden===true)return {exit,style,hidden:true};
 if(exit!=='auto'||style!=='auto')return {exit,style};
}
function routeFields(raw){
 const route=readRoute(raw);
 return route?{route}:{};
}
// La dirección pertenece al enlace y se conserva al restablecer su trazado.
function enlaceManual(a,b,{arrow,route}){
 return {a,b,...(arrow===true?{arrow:true}:{}),...routeFields(route)};
}
function camposTexto(n){
 const textSize=leerTamano(n.textSize);
 const campos=textSize===100?{}:{textSize};
 if(n.pulse===true&&n.pulseSize===leerTamano(n.pulseSize))campos.pulseSize=n.pulseSize;
 return campos;
}
export function remapCiclo(ciclo,key){
 return {
  etapas:ciclo.etapas.map(e=>({...e,id:key(e.id)})),
  enlaces:ciclo.enlaces.map(e=>({...e,de:key(e.de),a:key(e.a)}))
 };
}
// La vuelta es una propiedad compartida por el mapa y la órbita. No añade un ID repetido ni una conexión manual sobre el mapa.
export function camposSecuencia({nombre,cerrado},cantidad){
 const campos={};
 if(nombre!==undefined){
  if(typeof nombre!=='string'||nombre.length>120||/[\u0000-\u001f\u007f]/u.test(nombre))return null;
  if(nombre.trim())campos.nombre=nombre.trim();
 }
 if(cerrado!==undefined){
  if(typeof cerrado!=='boolean'||cerrado&&cantidad<2)return null;
  campos.cerrado=cerrado;
 }
 return campos;
}
// Uma cópia ou consulta de ramo só inclui trechos consecutivos dentro dele.
// Omitir um ponto externo não pode criar uma seta entre os seus vizinhos.
function* trechosDaSequencia(p,ramo){
 for(const ruta of p.secuencias??[]){
  const {ids}=ruta;
  const fragmento=ids=>({...ruta,ids,...(ruta.cerrado?{cerrado:false}:{})});
  let trecho=[];
  for(const id of ids){
   if(ramo.has(id))trecho.push(id);
   else{
    if(trecho.length>1)yield fragmento(trecho);
    trecho=[];
   }
  }
  if(trecho.length===ids.length)yield ruta;
  else if(trecho.length>1)yield fragmento(trecho);
 }
}
export function copyBranch(from,id,to,parent){
 const ids=descendants(from,id), fork=new Map();
 const source=from.nodes.filter(n=>ids.has(n.id));
 const links=from.links.slice();
 for(const n of source){
  const ent=makeNode(to,fork.get(n.parent)||parent,n.title,n.note,{color:n.color,icon:n.icon,image:n.image,...routeFields(n.route),...camposTexto(n),...camposLaminas(n)});
  // A marca pertence à ligação com o pai, não à palavra isolada.
  if(n.agrupado===true&&fork.has(n.parent))ent.agrupado=true;
  if(ejesValidos.has(n.ejeEstudio))ent.ejeEstudio=n.ejeEstudio;
  if(n.errorInicial)ent.errorInicial={...n.errorInicial};
  if(n.pulse)ent.pulse=true;
  fork.set(n.id,ent);
 }
 for(const link of links)if(ids.has(link.a)&&ids.has(link.b)){
  to.links.push(enlaceManual(fork.get(link.a).id,fork.get(link.b).id,link));
 }
 const trechos=[...trechosDaSequencia(from,ids)];
 for(const trecho of trechos)(to.secuencias??=[]).push({...trecho,id:uid(),ids:trecho.ids.map(id=>fork.get(id).id)});
 // Tomar una instantánea porque el destino puede ser la misma página.
 for(const e of from.explicaciones?.filter(e=>fork.has(e.nodo))??[]){
  (to.explicaciones??=[]).push({id:uid(),texto:e.texto,nodo:fork.get(e.nodo).id});
 }
 for(const n of source){
  const ent=fork.get(n.id);
  if(n.ciclo)ent.ciclo=remapCiclo(n.ciclo,key=>fork.get(key).id);
  if(fork.has(n.correccionId))ent.correccionId=fork.get(n.correccionId).id;
 }
 return fork.get(id);
}
export function copyPage(src,name,mode){
 if(mode==='empty')return mapaLibre(name);
 if(mode==='all'){
  const out=structuredClone(src);
  const ids=new Map(out.nodes.map(n=>[n.id,uid()]));
  out.id=uid();
  delete out.study;
  delete out.personaje;
  delete out.olvidos;
  delete out.erroresTutor;
  for(const n of out.nodes){
   n.id=ids.get(n.id);n.parent=ids.get(n.parent)||null;n.collapsed=false;
   if(n.ciclo)n.ciclo=remapCiclo(n.ciclo,key=>ids.get(key));
   if(n.correccionId)n.correccionId=ids.get(n.correccionId);
   n.forgot=false;n.memorySide=0;delete n.completo;
   const route=n.parent&&readRoute(n.route);
   if(route)n.route=route;else delete n.route;
  }
  out.links=out.links.map(link=>enlaceManual(ids.get(link.a),ids.get(link.b),link));
  if(src.secuencias)out.secuencias=src.secuencias.map(s=>({...s,id:uid(),ids:s.ids.map(id=>ids.get(id))}));
  for(const punto of out.puntosLibres??[])punto.id=uid();
  for(const e of out.explicaciones??[]){
   e.id=uid();
   if(e.nodo!==undefined)e.nodo=ids.get(e.nodo);
  }
  rootOf(out).title=name;
  Object.assign(out,freshMemory(),{explanation:''});
  return out;
 }
 const out=src?.libre?mapaLibre(name):page(name);
 if(mode==='template')for(const n of src.nodes.filter(n=>n.parent===rootOf(src).id)){
  makeNode(out,rootOf(out),n.title,'',{color:n.color,icon:n.icon,side:n.side,...(ejesValidos.has(n.ejeEstudio)?{ejeEstudio:n.ejeEstudio}:{}),...(n.pulse?{pulse:true}:{}),...routeFields(n.route),...camposTexto(n)});
 }
 return out;
}
const mismoPar=(a,b,x,y)=>a===x&&b===y||a===y&&b===x;
export function connect(p,a,b){
 if(a===b||!find(p,a)||!find(p,b))return false;
 const matching=p.links.find(l=>mismoPar(a,b,l.a,l.b));
 if(matching){p.links.splice(p.links.indexOf(matching),1);return 'removed'}
 if(find(p,a).parent===b||find(p,b).parent===a)return false;
 p.links.push({a,b});return 'created';
}
// El atajo solo agrega flechas. Tocar de nuevo un destino nunca elimina un
// enlace, y una flecha entre padre e hijo no modifica la rama subyacente.
export function impedimentoFlecha(p,a,b){
 if(a===b||!Array.isArray(p?.nodes)||!Array.isArray(p.links))return 'invalid';
 const origen=find(p,a),destino=find(p,b);
 if(!origen||!destino)return 'invalid';
 if(p.links.some(l=>mismoPar(a,b,l.a,l.b)))return 'existing';
 if(p.secuencias?.some(({ids,cerrado})=>cerrado&&mismoPar(a,b,ids.at(-1),ids[0])||ids.some((id,i)=>i>0&&mismoPar(a,b,ids[i-1],id))))return 'sequence';
 if(origen.ciclo?.etapas.some(e=>e.id===b)||destino.ciclo?.etapas.some(e=>e.id===a))return 'sequence';
 if(origen.parent===destino.parent){
  const ciclo=find(p,origen.parent)?.ciclo;
  if(ciclo?.enlaces.some(e=>mismoPar(a,b,e.de,e.a)))return 'sequence';
 }
}
export function conectarFlecha(p,a,b){
 const motivo=impedimentoFlecha(p,a,b);
 if(motivo)return motivo;
 p.links.push({a,b,arrow:true});
 return 'created';
}
export function outline(p,id){
 const tree=descendants(p,id),rows=[],byId=new Map(p.nodes.map(n=>[n.id,n]));
 const etapas=new Map(),flechas=[];
 for(const n of p.nodes)if(n.ciclo){
  n.ciclo.etapas.forEach((e,i)=>{
   if(!tree.has(e.id))return;
   const detalhes=[e.lugar&&'Lugar: '+e.lugar,e.hospedador&&'Hospedador: '+e.hospedador,
    e.infectante&&'Infectante',e.diagnostica&&'Diagnóstica'].filter(Boolean);
   etapas.set(e.id,{titulo:(i+1)+'. '+byId.get(e.id).title,detalhes:detalhes.join(' · ')});
  });
  // Uma pergunta sobre uma única etapa não inclui dados das irmãs.
  for(const {de,a,texto} of n.ciclo.enlaces)if(tree.has(de)&&tree.has(a)){
   flechas.push(etapas.get(de).titulo+' → '+etapas.get(a).titulo+(texto?' · '+texto:''));
  }
 }
 for(const n of p.nodes)if(tree.has(n.id)){
  const parent=byId.get(n.parent),etapa=etapas.get(n.id);
  rows.push((parent&&n.id!==id?parent.title+' → ':'')+(etapa?.titulo??n.title)+
   (etapa?.detalhes?' ('+etapa.detalhes+')':'')+(n.note?' — '+n.note:''));
 }
 for(const line of flechas)rows.push(line);
 for(const {ids,nombre,cerrado} of trechosDaSequencia(p,tree))if(ids.length>1){
  const pasos=ids.map(id=>byId.get(id).title);
  if(cerrado)pasos.push(pasos[0]);
  rows.push([cerrado?'Ciclo':'Secuencia',nombre,pasos.join(' → ')].filter(Boolean).join(' · '));
 }
 for(const {a,b,arrow} of p.links)if(tree.has(a)&&tree.has(b)){
  rows.push(byId.get(a).title+(arrow===true?' → ':' ↔ ')+byId.get(b).title);
 }
 return rows.join('\n');
}
export function validImage(raw){
 return typeof raw==='string'&&raw.length<=100000&&/^data:image\/(?:webp|png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(raw)?raw:'';
}
// Los extremos conservan las marcas históricas de «Lo sé» y de Parciales.
export function nivelRepaso(marca){
 if(marca===true)return 3;
 return marca===1||marca===2?marca:0;
}
function readRepaso(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
 const keys=Object.keys(raw).filter(id=>/^[a-z][a-z0-9-]{0,63}$/.test(id)
  &&!['constructor','proto','prototype'].includes(id)
  &&(typeof raw[id]==='boolean'||(fichasValidas.has(id)&&[1,2].includes(raw[id])))).sort();
 if(keys.length)return Object.fromEntries(keys.map(id=>[id,raw[id]]));
}
export function readBook(data){
 const bad=()=>{throw Error('Arquivo de mapa inválido.')};
 const str=(x,n=100)=>{if(typeof x!=='string'||x.length>n)bad();return x};
 const key=x=>{if(!/^[a-z0-9_-]{1,64}$/i.test(str(x)))bad();return x};
 const size=(x,min,max,fallback)=>Number.isFinite(x)?clamp(x,min,max):fallback;
 if(data.v!==1||!Array.isArray(data.pages)||!data.pages.length)bad();
 const pages=data.pages.map(p=>{
  if(!Array.isArray(p.nodes)||!p.nodes.length||!Array.isArray(p.links))bad();
  const ids=new Set(),depth=new Map();
  const nodes=p.nodes.map((n,i)=>{
   if(ids.has(key(n.id))||(i?!ids.has(n.parent):n.parent!==null))bad();
   ids.add(n.id);
   depth.set(n.id,i?depth.get(n.parent)+1:0);
   if(depth.get(n.id)>150||!str(n.title,120).trim())bad();
   const errorInicial=leerErrorInicial(n.errorInicial);
   const safe=v=>Number.isFinite(v)?clamp(v,-1e6,1e6):0;
   return {id:n.id,title:n.title,...(i&&ejesValidos.has(n.ejeEstudio)?{ejeEstudio:n.ejeEstudio}:{}),...(n.completo===true?{completo:true}:{}),image:validImage(n.image),forgot:n.forgot===true,memorySide:n.memorySide===1?1:0,note:str(n.note,16000),parent:n.parent,icon:['scope','host','flow','cycle','note','book','tree','spark'].includes(n.icon)?n.icon:undefined,
    color:Number.isInteger(n.color)&&colors[n.color]?n.color:0,side:i?(n.side===-1?-1:1):0,collapsed:!!n.collapsed,dx:safe(n.dx),dy:safe(n.dy),...(n.pulse===true?{pulse:true}:{}),...(errorInicial?{errorInicial}:{}),...(i?routeFields(n.route):{}),
    ...(i&&n.agrupado===true?{agrupado:true}:{}),...camposTexto(n),...camposLaminas(n)};
  });
  // El destino puede venir después del origen. Una referencia inválida
  // nunca descarta el intento inicial ni la corrección ya escrita.
  nodes.forEach((n,i)=>{
   const id=p.nodes[i].correccionId;
   if(n.errorInicial?.title&&n.errorInicial.title!==n.title&&ids.has(id)&&id!==n.id)n.correccionId=id;
  });
  const links=p.links.map(link=>{
   const {a,b}=link;
   if(!ids.has(a)||!ids.has(b)||a===b)bad();
   return enlaceManual(a,b,link);
  });
  // As sequências livres usam os IDs da página, inclusive o centro. O
  // primeiro passo já faz parte do livro, mesmo antes da primeira seta.
  if(p.secuencias!==undefined&&!Array.isArray(p.secuencias))bad();
  const caminhos=new Set(),secuencias=Array.from(p.secuencias??[],s=>{
   const id=key(s?.id);
   if(caminhos.has(id)||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>ids.size)bad();
   const passos=[...s.ids];
   if(passos.some(passo=>!ids.has(passo))||new Set(passos).size!==passos.length)bad();
   const campos=camposSecuencia(s,passos.length);
   if(!campos)bad();
   caminhos.add(id);
   return {id,ids:passos,...campos};
  });
  // Os ciclos são grafos dirigidos sobre os filhos. A árvore continua acíclica.
  if(p.nodes.some(n=>n.ciclo!==undefined)){
   const parents=new Map(nodes.map(n=>[n.id,n.parent]));
   p.nodes.forEach(({ciclo,id},i)=>{
    if(ciclo===undefined)return;
    if(!Array.isArray(ciclo?.etapas)||!Array.isArray(ciclo.enlaces))bad();
    const membros=new Set(),pares=new Set();
    const etapas=ciclo.etapas.map(e=>{
     if(!e||parents.get(e.id)!==id||membros.has(e.id)||
        typeof e.infectante!=='boolean'||typeof e.diagnostica!=='boolean')bad();
     membros.add(e.id);
     return {id:e.id,lugar:str(e.lugar,120),hospedador:str(e.hospedador,120),
      infectante:e.infectante,diagnostica:e.diagnostica};
    });
    const enlaces=ciclo.enlaces.map(e=>{
     if(!e||!membros.has(e.de)||!membros.has(e.a)||e.de===e.a)bad();
     const par=e.de+'>'+e.a;
     if(pares.has(par))bad();
     pares.add(par);
     return {de:e.de,a:e.a,texto:str(e.texto,120)};
    });
    if(etapas.length)nodes[i].ciclo={etapas,enlaces};
   });
  }
  // As bandeiras continuam nos tópicos. Somente as anotações livres entram nesta lista.
  if(p.memory!==undefined&&!Array.isArray(p.memory))bad();
  const rows=new Set();
  const memory=(p.memory??[]).map(row=>{
   const id=key(row?.id);
   if(ids.has(id)||rows.has(id))bad();
   rows.add(id);
   return {id,text:str(row.text??'',16000),topic:ids.has(row.topic)?row.topic:null,side:row.side===1?1:0,
    w:size(row.w,25,100,100),h:row.h===0?0:size(row.h,38,1200,0),image:validImage(row.image),
    ...(typeof row.pair==='string'?{pair:row.pair}:{})};
  });
  limpiarPares({nodes,memory});
  if(p.olvidos!==undefined&&!Array.isArray(p.olvidos))bad();
  const olvidos=[],vistos=new Set();
  for(const entry of p.olvidos??[]){
   if(!entry||typeof entry.topic!=='string')bad();
   const {topic}=entry,text=textoOlvido(entry.text);
   if(text===null)bad();
   if(!ids.has(topic))continue;
   const k=topic+':'+chaveTrecho(text);
   if(vistos.has(k))continue;
   vistos.add(k);
   olvidos.push({topic,text});
  }
  const puntosLibres=normalizarPuntos(p.puntosLibres);
  const erroresTutor=leerErroresTutor(p.erroresTutor,ids);
  const explicaciones=normalizarExplicaciones(p.explicaciones,nodes);
  const tipo=fichasValidas.has(p.personaje)?{personaje:p.personaje}:p.libre===true?{libre:true}:{};
  return {id:key(p.id),...tipo,explanation:str(p.explanation??'',16000),avatar:portraits.includes(p.avatar)?p.avatar:'livre',nodes,links,
   memory,memorySplit:size(p.memorySplit,15,85,50),memoryDual:p.memoryDual===true,study:readStudy(p.study),
   ...(olvidos.length?{olvidos}:{}),...(secuencias.length?{secuencias}:{}),...(puntosLibres.length?{puntosLibres}:{}),
   ...(erroresTutor.length?{erroresTutor}:{}),...(explicaciones.length?{explicaciones}:{})};
 });
 if(new Set(pages.map(p=>p.id)).size!==pages.length)bad();
 const repaso=readRepaso(data.repaso);
 return {v:1,pages,current:pages.some(p=>p.id===data.current)?data.current:pages[0].id,...(repaso?{repaso}:{})};
}

// Measure the real wrapped labels before packing subtrees. Offsets are manual,
// relative to the automatic positions, and carry the whole branch with them.
export function layout(p,sizes,compact=false){
 p=orientedPage(p);
 const map=new Map(p.nodes.map(n=>[n.id,{...sizes.get(n.id),n,kids:[]}]));
 const root=map.get(rootOf(p).id);
 for(const item of map.values()){
  const parent=map.get(item.n.parent);
  if(parent&&item.n.agrupado)item.emGrupo=parent.emGrupo=true;
  if(parent&&!parent.n.collapsed)parent.kids.push(item);
 }
 // La columna se proyecta en el orden del ciclo sin reordenar los datos.
 // Los demás temas quedan juntos, fuera de la trayectoria de las flechas.
 const gap=compact?12:21,stepGap=36,returnSpace=38;
 for(const q of map.values())if(q.n.ciclo&&q.kids.length){
  const etapas=q.n.ciclo.etapas.map(e=>map.get(e.id));
  const ancho=etapas.reduce((a,k)=>Math.max(a,k.w),0);
  etapas.forEach((k,i)=>{k.etapa=i+1;k.anchoEtapa=ancho});
  q.kids=etapas.concat(q.kids.filter(k=>!k.etapa));
 }
 columnasCiclo(p,map);
 const after=(q,g)=>q.etapa||q.enRuta?stepGap:g;
 const sum=(list,g)=>list.reduce((a,b,i)=>a+b.block+(i===0?0:after(list[i-1],g)),0);
 let oriented=false;
 function measure(q){
  // En las columnas se resuelven los arrastres al final, igual que en
  // las rutas explícitas. Al mover un paso, los demás quedan inmóviles.
  if(q.etapa||direction(q)!=='auto')oriented=true;
  q.kids.forEach(measure);
  const lateral=q.etapa?q.kids.filter(k=>!vertical(direction(k))):q.kids;
  q.span=sum(lateral,gap);
  q.block=Math.max(q.h,q.span);
  // Las notas verticales se ubican con placeRoutes. No deben empujar
  // los detalles laterales hacia las etapas vecinas.
  if(lateral.length!==q.kids.length){
   const alto=q.kids.reduce((h,k)=>vertical(direction(k))?Math.max(h,k.block):h,0);
   if(alto)q.block+=2*(alto+(compact?78:92));
  }
 }
 const visible=[];
 function position(q,x,y){
  q.x=x+(oriented?0:q.n.dx||0);
  q.y=y+(oriented?0:q.n.dy||0);
  visible.push(q);
 }
 function place(q,x,y){
  position(q,x,y);
  let top=q.y-q.span/2;
  const rim=q.etapa||q.enRuta?q.anchoEtapa/2+returnSpace:q.w/2;
  for(const c of q.kids){
   const distance=c.etapa?104:q.n.parent===root.n.id?63:compact?67:78;
   place(c,q.x+q.n.side*(rim+(c.anchoEtapa??c.w)/2+distance),top+c.block/2);
   if(!q.etapa||!vertical(direction(c)))top+=c.block+after(c,gap);
  }
 }
 measure(root);
 position(root,0,0);
 if(compact){
  // Las etapas del centro ocupan una sola columna, sin alternar de lado.
  // Para los demás temas se mantiene la vista de dos columnas del celular.
  let top=root.y+root.h/2+(root.kids[0]?.etapa?stepGap:32);
  let i=0;
  for(;root.kids[i]?.etapa||root.kids[i]?.enRuta;i++){
   const q=root.kids[i];
   place(q,root.x,top+q.block/2);
   top+=q.block+stepGap;
  }
  for(;i<root.kids.length;i+=2){
   const pair=root.kids.slice(i,i+2);
   let bottom=top;
   const first=visible.length;
   let split;
   for(const [j,branch] of pair.entries()){
    if(j)split=visible.length;
    const x=root.x+(pair.length===1?0:j===0?-112:112);
    position(branch,x,top+branch.h/2);
    let start=branch.y+branch.h/2+(branch.kids[0]?.etapa?stepGap:12);
    for(const child of branch.kids){
     // Keep the incoming point aligned when a parent contracts to its text width.
     const offset=!child.etapa&&!child.enRuta&&(child.kids.length||child.n.collapsed)?child.n.side*(child.w/2-78):0;
     place(child,branch.x+offset,start+child.block/2);
     start+=child.block+after(child,gap);
    }
    // A translação do conjunto não deve empurrar de novo a próxima fileira.
    const manual=!oriented&&branch.emGrupo?branch.n.dy||0:0;
    bottom=Math.max(bottom,start-manual);
   }
   // Un tema con detalles puede crecer hacia la otra columna. Reservar
   // también el margen de retorno, incluso con ramas de ancho desigual.
   if(split&&visible.slice(first).some(q=>q.etapa||q.enRuta)){
    const right=visible.slice(first,split).reduce((r,q)=>Math.max(r,q.x+q.w/2+(q.etapa||q.enRuta?returnSpace:0)),-Infinity);
    const left=visible.slice(split).reduce((l,q)=>Math.min(l,q.x-q.w/2-(q.etapa||q.enRuta?returnSpace:0)),Infinity);
    const shift=Math.max(0,(right+38-left)/2);
    for(let j=first;j<visible.length;j++)visible[j].x+=j<split?-shift:shift;
   }
   top=bottom+18;
  }
 }else{
  for(const side of [-1,1]){
   const list=root.kids.filter(q=>q.n.side===side);
   const pitch=list.length===2?78:42;
   let y=root.y-sum(list,pitch)/2;
   for(const q of list){
    place(q,root.x+side*(159+(q.anchoEtapa??q.w)/2),y+q.block/2);
    y+=q.block+after(q,pitch);
   }
  }
 }
 if(oriented)placeRoutes(visible,compact);
 // Una segunda hoja puede crecer sobre el padre si el usuario ya había
 // arrastrado la palabra. Separar sólo la vista, sin cambiar sus dx/dy.
 function despejar(p,x=0,y=0){
  for(const q of p.kids){
   q.x+=x;q.y+=y;
   let dx=0,dy=0;
   if(q.n.errorInicial||p.n.errorInicial){
    const horizontal=(q.w+p.w)/2+18-Math.abs(q.x-p.x);
    const alto=(q.h+p.h)/2+18-Math.abs(q.y-p.y);
    if(horizontal>0&&alto>0){
     const lado=direction(q);
     if(vertical(lado)||lado==='auto'&&alto<=horizontal)dy=(q.y>=p.y?1:-1)*alto;
     else dx=(q.x>=p.x?1:-1)*horizontal;
     q.x+=dx;q.y+=dy;
    }
   }
   if(q.kids.length)despejar(q,x+dx,y+dy);
  }
 }
 if(visible.some(q=>q.n.errorInicial))despejar(root);
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const q of visible){
  const rim=q.etapa||q.enRuta?q.anchoEtapa/2+returnSpace:q.w/2;
  left=Math.min(left,q.x-rim);right=Math.max(right,q.x+rim);
  top=Math.min(top,q.y-q.h/2);bottom=Math.max(bottom,q.y+q.h/2);
 }
 return {visible,map,oriented,bounds:{left,right,top,bottom,w:right-left,h:bottom-top}};
}

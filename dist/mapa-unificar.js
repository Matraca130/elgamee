import {initial} from './mapa-exemplos.js';
import {readBook,uid} from './mapa-modelo.js?v=niveles-1';
import {suspendStudy} from './mapa-tempo-paginas.js';

// O chamador verifica a identidade da página ou da ficha antes de comparar.
export const semPosicao=({id,nodes,links,puntosLibres,...p})=>JSON.stringify({
 ...p,puntosLibres:puntosLibres?.map(({x,y,...punto})=>punto),
 nodes:nodes.map(({dx,dy,route,textSize,pulseSize,...n})=>n),links:links?.map(({route,...link})=>link)
});

// Para cópias antigas, o próprio aluno escolhe qual disposição manter.
// Não agrupar por título, cruzar formas ou mexer nas cópias na importação.
export function outrasPosicoes(book,protegida){
 const {current,pages}=readBook(book),ativa=pages.find(p=>p.id===current);
 if(!ativa.personaje||ativa.study?.session)return new Set();
 const conteudo=semPosicao(ativa),completa=chave(ativa);
 return new Set(pages.filter(p=>p.id!==current&&p.personaje===ativa.personaje&&
  !protegida?.(p.id)&&semPosicao(p)===conteudo&&chave(p)!==completa).map(p=>p.id));
}

// As cópias antigas da importação mudavam o ID da página, mas não os dos nós.
// Só os exemplos originais intactos podem ter todos os IDs diferentes.
let modelos;
function exemplo({nodes,...rest}){
 const indices=new Map(nodes.map((n,i)=>[n.id,i]));
 return JSON.stringify({...rest,nodes:nodes.map(({id,parent,...n})=>({...n,parent:indices.get(parent)??null}))});
}
function chave({id,...p}){
 // Dos mapas libres con los mismos apuntes siguen siendo dos mapas.
 if(p.libre)return JSON.stringify([id,p]);
 if(['cruzi','gondii','influenza'].includes(p.avatar)&&!p.links.length&&!p.memory?.length&&!p.study){
  modelos??=new Set(readBook(initial()).pages.map(({id,...p})=>exemplo(p)));
  if(modelos.has(exemplo(p)))return 'exemplo-'+p.avatar;
 }
 return JSON.stringify(p);
}

export function importarPaginas(book,data,now=Date.now()){
 const existentes=new Set(readBook(book).pages.map(chave)),novas=[];
 const {pages,repaso}=readBook(data);
 const usados=new Set(book.pages.map(p=>p.id)),reservados=new Set(pages.map(p=>p.id));
 for(const p of pages){
  suspendStudy(p,now);
  // Conservar el ID libre al restaurar. Si ya contiene otra edición, guardar
  // ambas sin volver a crear la misma copia al importar el archivo de nuevo.
  if(p.libre&&usados.has(p.id)&&!existentes.has(chave(p))){
   const original=p.id;
   for(let i=2;;i++){
    const sufijo='_'+i;
    p.id=original.slice(0,64-sufijo.length)+sufijo;
    if(!reservados.has(p.id)&&(!usados.has(p.id)||existentes.has(chave(p))))break;
   }
  }
  const key=chave(p);
  if(existentes.has(key))continue;
  existentes.add(key);
  if(!p.libre)p.id=uid();
  usados.add(p.id);
  novas.push(p);
 }
 const marcas=Object.entries(repaso||{}).filter(([k])=>!Object.hasOwn(book.repaso||{},k));
 return {novas,ignoradas:pages.length-novas.length,...(marcas.length?{repaso:Object.fromEntries(marcas)}:{})};
}

// Apenas páginas idênticas que ainda não têm uma base em comum. Não mexer
// nas outras abas do mesmo livro ou ressuscitar uma exclusão já sincronizada.
export function alinharNovas(base,local,remote,protegida){
 const novas=local.pages.filter(p=>!Object.hasOwn(base,p.id)&&!remote.has(p.id));
 if(!novas.length)return local;
 const originais=new Map(local.pages.map(p=>[p.id,p]));
 const candidatas=new Map();
 for(const p of remote.values()){
  if(!originais.has(p.id)&&!Object.hasOwn(base,p.id))candidatas.set(chave(p),p);
 }
 if(!candidatas.size)return local;
 let current=local.current;
 for(const p of novas){
  const key=chave(p),match=candidatas.get(key);
  if(!match||protegida?.(p.id))continue;
  if(current===p.id)current=match.id;
  originais.set(p.id,match);
  candidatas.delete(key);
 }
 return {...local,current,pages:[...originais.values()]};
}

// A limpeza manual conserva a aba ativa e não desvincula conversas locais.
export function copiasIguais(book,protegida){
 const grupos=new Map();
 for(const p of readBook(book).pages){
  if(p.study?.session||protegida?.(p.id))continue;
  const key=chave(p);
  if(!grupos.has(key))grupos.set(key,[]);
  const ids=grupos.get(key);
  if(p.id===book.current)ids.unshift(p.id);
  else ids.push(p.id);
 }
 return new Set([...grupos.values()].flatMap(ids=>ids.slice(1)));
}

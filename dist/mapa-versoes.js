import {indiceFichas,personajes,progreso} from './mapa-estudio.js?v=versoes-1';
import {readBook} from './mapa-modelo.js?v=tamano-1';

// Uma aba por forma do catálogo. Páginas livres e cópias intencionais
// sem personagem continuam independentes, mesmo com o mesmo título.
export function abasDoMapa({pages,current},escolhas=new Map()){
 const grupos=new Map(),abas=[],preferidas=indiceFichas(pages);
 for(const p of pages){
  if(!personajes.has(p.personaje)){abas.push({p,versoes:[p]});continue}
  if(!grupos.has(p.personaje)){
   const grupo={p:preferidas.get(p.personaje),versoes:[]};
   grupos.set(p.personaje,grupo);abas.push(grupo);
  }
  const grupo=grupos.get(p.personaje);
  grupo.versoes.push(p);
  if(p.id===current||grupo.p.id!==current&&p.id===escolhas.get(p.personaje))grupo.p=p;
 }
 return abas;
}

export function resumoVersao(p){
 const {hechos,total}=progreso(p);
 const palavras=p.nodes.length-1-total;
 const notas=p.nodes.filter(n=>n.note).length;
 const memoria=(p.memory?.length||0)+p.nodes.filter(n=>n.forgot).length;
 return [hechos+'/'+total+' temas',palavras+' '+(palavras===1?'palabra':'palabras'),
  notas&&notas+' '+(notas===1?'nota':'notas'),memoria&&memoria+' en Memoria',
  p.explanation&&'Con explicación',p.study?.session&&'Sesión en curso'].filter(Boolean).join(' · ');
}

// Só a revisão manual permite ignorar a disposição e os ramos recolhidos.
// Rotas (inclusive setas ocultas), notas, histórico e vínculos devem coincidir.
export function copiasDaFicha(book,protegida){
 const atual=book.pages.find(p=>p.id===book.current);
 if(!atual?.personaje||atual.study?.session)return new Set();
 const pages=book.pages.filter(p=>p.personaje===atual.personaje);
 const normalizadas=readBook({v:1,pages,current:book.current}).pages;
 const chave=({id,nodes,...dados})=>JSON.stringify({...dados,nodes:nodes.map(({dx,dy,collapsed,...n})=>n)});
 const base=chave(normalizadas.find(p=>p.id===book.current));
 return new Set(normalizadas.filter(p=>p.id!==book.current&&!p.study?.session&&!protegida?.(p.id)&&
  chave(p)===base).map(p=>p.id));
}

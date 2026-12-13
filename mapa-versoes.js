import {indiceFichas,personajes,progreso} from './mapa-estudio.js?v=errores-1';
import {readBook} from './mapa-modelo.js?v=errores-1';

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
 const errores=p.erroresTutor?.length;
 const puntos=p.puntosLibres?.length;
 const explicaciones=p.explicaciones?.length;
 return [hechos+'/'+total+' temas',palavras+' '+(palavras===1?'palabra':'palabras'),
  notas&&notas+' '+(notas===1?'nota':'notas'),memoria&&memoria+' en Memoria',
  errores&&errores+(errores===1?' error del Tutor':' errores del Tutor'),
  puntos&&puntos+' '+(puntos===1?'punto libre':'puntos libres'),
  explicaciones&&explicaciones+' '+(explicaciones===1?'explicación':'explicaciones'),
  p.explanation&&(explicaciones?'Explicación general':'Con explicación'),
  p.study?.session&&'Sesión en curso'].filter(Boolean).join(' · ');
}

// Só a revisão manual permite ignorar a disposição e os ramos recolhidos.
// Rotas (inclusive setas ocultas), notas, histórico e vínculos devem coincidir.
export function copiasDaFicha(book,protegida){
 const atual=book.pages.find(p=>p.id===book.current);
 if(!atual?.personaje||atual.study?.session)return new Set();
 const pages=book.pages.filter(p=>p.personaje===atual.personaje);
 const normalizadas=readBook({v:1,pages,current:book.current}).pages;
 const chave=({id,nodes,puntosLibres,...dados})=>JSON.stringify({...dados,
  puntosLibres:puntosLibres?.map(({x,y,...p})=>p),nodes:nodes.map(({dx,dy,collapsed,...n})=>n)});
 const base=chave(normalizadas.find(p=>p.id===book.current));
 return new Set(normalizadas.filter(p=>p.id!==book.current&&!p.study?.session&&!protegida?.(p.id)&&
  chave(p)===base).map(p=>p.id));
}

// El editor, el buscador y Personajes trabajan sobre una sola ficha por forma.
// El formato v1 sigue llevando todos los registros, incluso a equipos antiguos.
// Guardamos el orden original para que abrir el mapa no genere una revisión.
export function libroDeTrabajo(completo,anteriores=[]){
 const elegidas=new Map(anteriores.filter(p=>p.personaje).map(p=>[p.personaje,p.id]));
 const activas=abasDoMapa(completo,elegidas).map(a=>a.p);
 if(activas.length===completo.pages.length)return completo;
 const ids=new Set(activas.map(p=>p.id));
 return {...completo,pages:activas,resguardos:completo.pages.filter(p=>!ids.has(p.id)),
  orden:completo.pages.map(p=>p.id)};
}

export function libroCompleto(libro){
 if(!libro.resguardos)return libro;
 const {resguardos,orden,...resto}=libro;
 const pendientes=new Map([...libro.pages,...resguardos].map(p=>[p.id,p]));
 const pages=[];
 for(const id of orden)if(pendientes.has(id)){
  pages.push(pendientes.get(id));pendientes.delete(id);
 }
 pages.push(...pendientes.values());
 return {...resto,pages};
}

// Esta preferencia es del navegador. Sólo contiene IDs, no duplica los apuntes.
export function guardadoLocal(libro){
 const completo=libroCompleto(libro);
 if(!libro.resguardos?.length)return completo;
 const formas=new Set(libro.resguardos.map(p=>p.personaje));
 return {...completo,fichasActivas:libro.pages.filter(p=>formas.has(p.personaje)).map(p=>p.id)};
}

export function leerTrabajo(datos){
 const completo=readBook(datos);
 const elegidas=new Set(Array.isArray(datos.fichasActivas)?datos.fichasActivas:[]);
 return libroDeTrabajo(completo,completo.pages.filter(p=>elegidas.has(p.id)));
}

export function recuperarFicha(libro,ficha){
 const i=libro.resguardos?.indexOf(ficha)??-1;
 if(i===-1)return false;
 const j=libro.pages.findIndex(p=>p.personaje===ficha.personaje);
 if(j===-1)return false;
 libro.resguardos[i]=libro.pages[j];
 libro.pages[j]=ficha;
 libro.current=ficha.id;
 return true;
}

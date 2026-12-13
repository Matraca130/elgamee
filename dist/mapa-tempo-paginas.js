import {actStudy,tickStudy} from './mapa-tempo-modelo.js';

// Uma troca explícita de página suspende a sessão. Atualizar os dados da
// mesma página pela conta apenas substitui o objeto, sem pausar o relógio.
export function suspendStudy(page,now=Date.now()){
 const s=page?.study;
 if(!s?.session)return false;
 const ended=tickStudy(s,now);
 const paused=s.session?.at!=null&&actStudy(s,'pause',now);
 return Boolean(ended||paused);
}

export function restoreStudyAfterUndo(previous,next,now=Date.now()){
 const current=new Map(previous.pages.map(p=>[p.id,p]));
 if(previous.current!==next.current)suspendStudy(current.get(previous.current),now);
 for(const page of next.pages){
  const live=current.get(page.id);
  if(live?.study)page.study=live.study;
  else if(live)delete page.study;
  if(!live)suspendStudy(page,now);
 }
}

export function studyBackup(book,now=Date.now()){
 const copy=structuredClone(book);
 for(const p of copy.pages)suspendStudy(p,now);
 return copy;
}

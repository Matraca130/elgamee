// Las marcas son vistas de un tema. El enlace se guarda una sola vez, en
// la nota derecha o, si a la derecha hay una marca, en la nota izquierda.
function filas(p){
 const marcas=p.nodes.filter(n=>n.forgot).map(n=>({id:n.id,side:n.memorySide===1?1:0,flag:true}));
 return [...(p.memory??[]),...marcas];
}
function anotar(mapa,a,b){
 mapa.set(a.id,b.id);
 mapa.set(b.id,a.id);
}
function explicitos(rows,invalido){
 const mapa=new Map(),indice=new Map(rows.map(r=>[r.id,r]));
 for(const a of rows){
  if(!Object.hasOwn(a,'pair'))continue;
  const b=indice.get(a.pair);
  if(!b||a.flag||a.side===b.side||(!a.side&&!b.flag)||mapa.has(a.id)||mapa.has(b.id)){
   invalido?.(a);
  }else anotar(mapa,a,b);
 }
 return mapa;
}

export function pares(rows){
 const mapa=explicitos(rows),temas=new Map();
 // Las listas antiguas pueden compartir un tema. Solo deducir un par
 // cuando quedan exactamente dos candidatos, uno en cada columna.
 for(const r of rows){
  const tema=r.flag?r.id:r.topic;
  if(!tema||mapa.has(r.id))continue;
  if(!temas.has(tema))temas.set(tema,[]);
  temas.get(tema).push(r);
 }
 for(const grupo of temas.values()){
  if(grupo.length!==2)continue;
  const [a,b]=grupo;
  if(a.side!==b.side)anotar(mapa,a,b);
 }
 return mapa;
}

export function vincular(p,a,b){
 const rows=filas(p),uno=rows.find(r=>r.id===a?.id),otro=rows.find(r=>r.id===b?.id);
 if(!uno||!otro||uno.side===otro.side||uno.flag&&otro.flag)return false;
 const [izq,der]=uno.side?[otro,uno]:[uno,otro];
 soltar(p,izq.id);
 soltar(p,der.id);
 if(der.flag)izq.pair=der.id;
 else der.pair=izq.id;
 return true;
}

export function soltar(p,id){
 let total=0;
 for(const r of p.memory??[]){
  if(Object.hasOwn(r,'pair')&&(r.id===id||r.pair===id)){
   delete r.pair;
   total++;
  }
 }
 return total;
}

function revisar(p,limpiar){
 if(!p.memory?.some(r=>Object.hasOwn(r,'pair')))return 0;
 let total=0;
 explicitos(filas(p),r=>{
  if(limpiar)delete r.pair;
  total++;
 });
 return total;
}
export function limpiarPares(p){return revisar(p,true)}
export function paresValidos(p){return revisar(p,false)===0}

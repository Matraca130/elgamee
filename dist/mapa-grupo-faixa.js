// A ordem das palavras pode mudar com o arraste, sem mudar a ordem salva.
// Em telas estreitas, o lado gravado também pode diferir da coluna exibida.
export function faixaGrupo(p,graph,ancora,ate){
 if(!Array.isArray(p?.nodes)||!ancora)return [];
 const nos=new Map(p.nodes.map(n=>[n.id,n]));
 const inicio=nos.get(ancora),pai=nos.get(inicio?.parent);
 if(!pai)return [];
 const ancestrais=new Set();
 for(let n=pai;n;n=nos.get(n.parent)){
  if(n.collapsed||ancestrais.has(n.id))return [];
  ancestrais.add(n.id);
 }
 const visiveis=Array.isArray(graph?.visible)?new Map(graph.visible.map(q=>[q.n.id,q])):null;
 const posicoes=visiveis||(graph?.map instanceof Map?graph.map:null);
 const etapas=new Set(pai.ciclo?.etapas.map(e=>e.id));
 const centro=posicoes?.get(pai.id)?.x;
 function coluna(n){
  const q=posicoes?.get(n.id);
  return Number.isFinite(q?.x)&&Number.isFinite(centro)?Math.sign(q.x-centro):q?.n?.side??n.side;
 }
 const lado=coluna(inicio);
 const irmaos=p.nodes.filter(n=>n.parent===pai.id&&(!visiveis||visiveis.has(n.id))&&
  !etapas.has(n.id)&&(pai.parent||coluna(n)===lado));
 // Se o mapa ainda não tem medidas, preservar a ordem natural da lista.
 const y=n=>posicoes?.get(n.id)?.y;
 if(irmaos.every(n=>Number.isFinite(y(n))))irmaos.sort((a,b)=>y(a)-y(b));
 const de=irmaos.findIndex(n=>n.id===ancora);
 const fim=ate===undefined?irmaos.length-1:irmaos.findIndex(n=>n.id===ate);
 if(de<0||fim<0)return [];
 return irmaos.slice(Math.min(de,fim),Math.max(de,fim)+1).map(n=>n.id);
}

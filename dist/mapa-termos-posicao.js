// Coordenadas da área visível do mapa, independentes da escala dos tópicos.
const w=52,h=48;
const limitar=(n,min,max)=>Math.max(min,Math.min(max,n));

// Em uma altura, cada obstáculo proíbe um intervalo de posições de x.
// Os limites do intervalo são permitidos (os retângulos só se encostam).
function xLivre(y,x,min,max,caixas){
 let inicio=min,melhor=null;
 for(const r of caixas){
  if(y<=r.top||y>=r.bottom||r.right<=inicio)continue;
  if(r.left>=inicio){
   const ponto=limitar(x,inicio,r.left);
   if(ponto>=x||ponto===max)return melhor===null||ponto-x<x-melhor?ponto:melhor;
   melhor=ponto;
  }
  inicio=r.right;
  if(inicio>max)return melhor;
 }
 const ponto=Math.max(x,inicio);
 return melhor===null||ponto-x<x-melhor?ponto:melhor;
}

export function posicaoMiniatura({largura,altura,topo=0,base=altura,alvo,obstaculos=[],fixa}){
 const fimX=Math.max(0,largura-w),fimY=Math.max(0,altura-h);
 const cima=limitar(topo,0,fimY),baixo=limitar(base-h,cima,fimY);
 const lateral=Math.max(0,largura*.29-w),margem=Math.min(10,lateral);
 const centro=alvo?(alvo.left+alvo.right)/2:largura/2;
 const esquerda=fixa?fixa.lado==='esquerda':centro<largura/2-1;
 const y=fixa?cima+limitar(fixa.fracao,0,1)*(baixo-cima):
  alvo?limitar((alvo.top+alvo.bottom-h)/2,cima,baixo):(cima+baixo)/2;
 const objetos=alvo?[alvo,...obstaculos]:obstaculos;

 function procurar(esq,folga,lista){
  const lado=esq?'esquerda':'direita';
  const min=esq?margem:fimX-lateral,max=esq?lateral:fimX-margem;
  const borda=esq?min:max;
  const x=fixa||!alvo?borda:limitar(esq?alvo.left-46-w:alvo.right+46,min,max);
  const caixas=[];
  for(const r of lista){
   if(r.right+folga<=min||r.left-folga>=max+w||r.bottom+folga<=cima||r.top-folga>=baixo+h)continue;
   caixas.push({left:r.left-w-folga,right:r.right+folga,top:r.top-h-folga,bottom:r.bottom+folga});
  }
  if(!caixas.some(r=>x>r.left&&x<r.right&&y>r.top&&y<r.bottom))return {x,y,lado};
  caixas.sort((a,b)=>a.left-b.left);
  // A próxima faixa livre começa exatamente onde termina algum obstáculo.
  const alturas=new Set([y]);
  for(const r of caixas){
   if(r.top>=cima)alturas.add(r.top);
   if(r.bottom<=baixo)alturas.add(r.bottom);
  }
  let proxima;
  for(const py of [...alturas].sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))){
   const px=xLivre(py,x,min,max,caixas);
   if(px===null)continue;
   const ponto={x:px,y:py,lado};
   if(!fixa||px===borda)return ponto;
   proxima??=ponto;
  }
  return proxima;
 }

 // Conservar o lado da palavra. Se o espaço apertar, primeiro reduzir a
 // folga. Só passar para o outro lado quando o escolhido estiver cheio.
 for(const esq of fixa?[esquerda]:[esquerda,!esquerda]){
  const livre=procurar(esq,6,objetos)||procurar(esq,0,objetos);
  if(livre)return livre;
 }
 // Em uma tela saturada, proteger ao menos a palavra em uso.
 return (alvo&&procurar(esquerda,0,[alvo]))||procurar(esquerda,0,[]);
}

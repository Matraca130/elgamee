// Enquanto o ponteiro está pressionado, a árvore e as medidas ficam estáveis.
// Atualize só as posições visíveis do ramo e deixe o livro intacto até soltar.
function capturar(q,itens){
 itens.push({q,x:q.x,y:q.y});
 for(const filho of q.kids)capturar(filho,itens);
}
function deslocar(itens,dx,dy){
 const pos=dx||dy?dx+'px '+dy+'px':'';
 for(const {q,x,y} of itens){
  q.x=x+dx;q.y=y+dy;
  q.el.style.translate=pos;
 }
}

export function arrasteRamo(graph,node,compact,desenhar){
 const raiz=graph.visible[0],alvo=graph.map.get(node.id),ramo=[],abaixo=[];
 capturar(alvo,ramo);
 // No celular, a próxima fileira começa abaixo do maior dos dois ramos.
 // Calcule só quanto muda essa borda, como em layout() de mapa-modelo.js.
 let folga=0,anterior=0;
 if(compact&&!graph.oriented&&node.parent===raiz.n.id){
  const i=raiz.kids.indexOf(alvo),par=raiz.kids[i^1];
  const fim=q=>q.y+q.h/2+12+q.kids.reduce((s,c)=>s+c.block+12,0);
  const topo=alvo.y-alvo.h/2-(node.dy||0);
  folga=Math.max(topo,par?fim(par):topo)-fim(alvo);
  for(const q of raiz.kids.slice(i-i%2+2))capturar(q,abaixo);
 }
 let quadro=null,x=0,y=0;
 function atualizar(){
  quadro=null;
  deslocar(ramo,x,y);
  if(abaixo.length){
   const delta=Math.max(folga,y)-Math.max(folga,0);
   if(delta!==anterior)deslocar(abaixo,0,delta);
   anterior=delta;
  }
  desenhar();
 }
 return {
  mover(dx,dy){
   x=dx;y=dy;
   if(quadro===null)quadro=requestAnimationFrame(atualizar);
  },
  // A soltura pode chegar antes do quadro agendado. Uma interrupção
  // (pinça ou cancelamento) usa a última posição conhecida do gesto.
  soltar(dx=x,dy=y){
   if(quadro!==null)cancelAnimationFrame(quadro);
   deslocar(ramo,0,0);
   if(anterior)deslocar(abaixo,0,0);
   if(!dx&&!dy)return false;
   // El gesto empieza donde se ve la palabra, incluso si antes se apartó
   // de una etiqueta vecina. El ajuste heredado del padre ya está incluido.
   node.dx=(node.dx||0)+(alvo.ajusteX||0)+dx;
   node.dy=(node.dy||0)+(alvo.ajusteY||0)+dy;
   return true;
  }
 };
}

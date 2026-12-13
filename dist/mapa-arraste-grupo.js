import {arrasteRamo} from './mapa-arraste.js?v=afuera-1';
import {caja} from './mapa-recorrido.js';

// Na vertical x, procure o intervalo de colisões que contém y. Basta
// comparar suas duas bordas. Intervalos que só se tocam deixam espaço.
function livreEmX(rects,x,y){
 let topo=Infinity,fim=-Infinity;
 for(const r of rects){
  if(x<=r.l||x>=r.r)continue;
  if(r.t>=fim){
   if(topo<y&&y<fim)break;
   if(r.t>=y)return y;
   topo=r.t;
  }
  fim=Math.max(fim,r.b);
 }
 if(!(topo<y&&y<fim))return y;
 return y-topo<fim-y?topo:fim;
}

// No espaço dos deslocamentos cada par móvel/fixo proíbe um retângulo.
// O ponto livre mais próximo fica na mesma vertical ou em uma borda.
// Avaliar só ao soltar para o grupo acompanhar o mouse sem saltos.
function encaixe(moveis,fixos,dx,dy,raio=64){
 const rects=[];
 for(const a of moveis)for(const b of fixos){
  // Uma fileira compacta pode começar com menos de 20 px de folga.
  const l=b.l-a.r,r=b.r-a.l,t=b.t-a.b,bottom=b.b-a.t;
  // Não materializar todos os pares de um mapa grande. Basta verificar
  // os obstáculos que podem atingir a vizinhança do destino.
  if(l>dx+raio+20||r<dx-raio-20||t>dy+raio+20||bottom<dy-raio-20)continue;
  const margem=Math.min(20,Math.max(0,l,-r,t,-bottom));
  rects.push({l:l-margem,r:r+margem,t:t-margem,b:bottom+margem});
 }
 if(!rects.some(r=>dx>r.l&&dx<r.r&&dy>r.t&&dy<r.b))return [dx,dy];
 rects.sort((a,b)=>a.t-b.t);
 let x=dx,y=livreEmX(rects,x,dy),dist=Math.abs(y-dy);
 const bordas=new Set();
 for(const r of rects){
  if(r.t>=dy+dist||r.b<=dy-dist)continue;
  if(Math.abs(r.l-dx)<dist)bordas.add(r.l);
  if(Math.abs(r.r-dx)<dist)bordas.add(r.r);
 }
 for(const u of [...bordas].sort((a,b)=>Math.abs(a-dx)-Math.abs(b-dx))){
  if(Math.abs(u-dx)>=dist)break;
  const v=livreEmX(rects,u,dy),d=Math.hypot(u-dx,v-dy);
  if(d<dist){x=u;y=v;dist=d}
 }
 return dist<=raio?[x,y]:encaixe(moveis,fixos,dx,dy,Math.max(raio*2,dist));
}

export function arrasteGrupo(graph,raices,compact,desenhar,reais){
 const selecionadas=new Map(raices.map(n=>[n.id,n])),raizes=[],incluidos=new Set();
 const moveis=[],fixos=[],centro=graph.visible[0].n.id;
 // O layout já lista cada pai antes dos filhos. Não acumular o deslocamento
 // ao receber a pasta e um membro dela na mesma seleção.
 for(const q of graph.visible){
  const n=selecionadas.get(q.n.id);
  if(incluidos.has(q.n.parent))incluidos.add(q.n.id);
  else if(n){raizes.push(n);incluidos.add(n.id)}
  const b=caja(q,centro,compact);
  b.t=Math.min(b.t,q.y-q.h/2);b.b=Math.max(b.b,q.y+q.h/2);
  (incluidos.has(q.n.id)?moveis:fixos).push(b);
 }
 // Pai transitório, só para o gesto. O mesmo arraste que move um ramo
 // agenda um único quadro para todas as subárvores e suas conexões.
 const pai={id:null};
 const bloco={x:0,y:0,el:{style:{}},kids:raizes.map(n=>graph.map.get(n.id))};
 const gesto=arrasteRamo({visible:graph.visible,map:new Map([[pai.id,bloco]])},pai,false,desenhar);
 return {
  mover:gesto.mover,
  soltar(dx,dy){
   if(!gesto.soltar(dx,dy)||!raizes.length)return false;
   const [x,y]=encaixe(moveis,fixos,pai.dx,pai.dy);
   if(!x&&!y)return false;
   // Incorporar una sola vez las correcciones que ya veía el usuario.
   for(const id of incluidos){
    const q=graph.map.get(id),n=reais?.get(id)||selecionadas.get(id)||q.n;
    if(q.ajusteX)n.dx=(n.dx||0)+q.ajusteX;
    if(q.ajusteY)n.dy=(n.dy||0)+q.ajusteY;
   }
   for(const n of raizes){
    n.dx=(n.dx||0)+x;n.dy=(n.dy||0)+y;
   }
   return true;
  }
 };
}

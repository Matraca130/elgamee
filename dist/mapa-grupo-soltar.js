import {find,descendants} from './mapa-modelo.js';
import {agruparVarias} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {gruposVisuais} from './mapa-grupo-visual.js';

function movel(p,n,indice){
 return !!n?.parent&&!indice.destinos.has(n.id)&&
  !find(p,n.parent)?.ciclo?.etapas.some(e=>e.id===n.id);
}

// Congelar a área no início do gesto. A própria palavra em movimento não
// pode abrir um recorte na moldura onde o usuário pretende soltá-la.
export function prepararAlvos(p,n,graph,indice){
 if(!indice.destinos.size||!movel(p,n,indice))return [];
 const ramo=descendants(p,n.id),molduras=new Map(graph.molduras.map(f=>[f.g.pai.id,f]));
 // Uma palavra já dentro do contorno pode ser reposicionada livremente.
 const internos=new Set();
 for(let q=n;q;q=graph.map.get(q.parent)?.n){
  const pai=indice.membros.get(q.id)?.pai;
  if(pai)internos.add(pai.id);
 }
 const alvos=[];
 for(const q of graph.visible){
  const id=q.n.id;
  if(!indice.destinos.has(id))continue;
  const f=molduras.get(id);
  alvos.push({id,permitido:!ramo.has(id)&&!internos.has(id),
   titulo:{l:q.x-q.w/2,r:q.x+q.w/2,t:q.y-q.h/2,b:q.y+q.h/2},
   area:f?.a,recortes:f?.recortes||[]});
 }
 return alvos.reverse();
}

const contem=(a,{x,y})=>a&&x>=a.l&&x<=a.r&&y>=a.t&&y<=a.b;
export function grupoNoPonto(alvos,pt){
 // O título também funciona com a pasta fechada e em destinos mistos.
 const alvo=alvos.find(t=>contem(t.titulo,pt))||
  alvos.find(t=>contem(t.area,pt)&&!t.recortes.some(r=>contem(r,pt)));
 return alvo?.permitido?alvo.id:null;
}

export function incluirNoGrupo(p,n,id){
 const indice=gruposVisuais(p.nodes),grupo=indice.destinos.get(id);
 if(!grupo||find(p,n?.id)!==n||!movel(p,n,indice)||grupo.ramos.includes(n))
  throw Error('Escolha uma palavra fora deste grupo.');
 const pai=grupo.pai;
 if(n.parent===id){
  // Um destino misto pode ter filhos que não fazem parte da pasta.
  n.agrupado=true;n.dx=n.dy=0;delete n.route;
  pai.collapsed=false;
 }else{
  // A operação valida o ramo inteiro antes de mudar a árvore e conserva
  // identificadores, anotações, vínculos e subtópicos.
  agruparVarias(p,[n.id],{destino:id});
 }
 // Um "Grupo N" antigo tinha membros implícitos. Não perder a marca dos
 // outros membros ao inserir o primeiro com a marca explícita.
 for(const item of grupo.ramos)item.agrupado=true;
 return pai;
}

// A confirmação é local ao destino. Não abre diálogo nem muda o foco.
export function confirmarEntrada(graph,id,palavra){
 const alvo=graph.map.get(id)?.el,novo=graph.map.get(palavra)?.el;
 if(!alvo)return;
 alvo.classList.add('gv-confirmado');
 novo?.classList.add('gv-adicionado');
 setTimeout(()=>{
  alvo.classList.remove('gv-confirmado');
  novo?.classList.remove('gv-adicionado');
 },470);
}

export function entradaGrupo(p,n,graph,indice,board,aviso){
 const alvos=prepararAlvos(p,n,graph,indice);
 if(!alvos.some(t=>t.permitido))return;
 const molduras=new Map([...board.querySelectorAll('.gc-grupo')].map(el=>[el.dataset.grupo,el]));
 const origem=graph.map.get(n.id).el;
 let sobre=null;
 origem.classList.add('gv-arrastando');
 function destacar(id,ativo){
  if(!id)return;
  molduras.get(id)?.classList.toggle('gc-receber',ativo);
  graph.map.get(id)?.el?.classList.toggle('gv-receber',ativo);
 }
 function mover(pt){
  const id=pt?grupoNoPonto(alvos,pt):null;
  if(id===sobre)return;
  destacar(sobre,false);sobre=id;destacar(id,true);
  aviso.hidden=!id;
  if(id)aviso.textContent='Solte para incluir em “'+indice.destinos.get(id).pai.title+'”';
 }
 function soltar(pt){
  destacar(sobre,false);
  origem.classList.remove('gv-arrastando');
  if(sobre)aviso.hidden=true;
  return pt?grupoNoPonto(alvos,pt):null;
 }
 return {mover,soltar};
}

import {icon} from './mapa-icones.js?v=raton-1';

// O destino e as raízes movidas compartilham o mesmo código. A numeração
// inclui os ramos recolhidos para não mudar quando o mapa for dobrado.
const cores=['#71f1d6','#ffc57c','#c6abff','#89cbff','#ff9ebb','#d7ee85'];
export function gruposVisuais(nodes,rascunho){
 const filhos=new Map(),destinos=new Map(),membros=new Map(),reservados=new Set();
 for(const n of nodes){
  if(!n.parent||n.id===rascunho)continue;
  if(!filhos.has(n.parent))filhos.set(n.parent,[]);
  filhos.get(n.parent).push(n);
 }
 for(const n of nodes){
  const lista=filhos.get(n.id);
  if(!lista)continue;
  // Versões anteriores guardavam a árvore e o nome automático, sem marca.
  const numero=Number(/^grupo\s+([1-9]\d{0,3})$/i.exec(n.title.trim())?.[1]);
  let ramos=lista.filter(item=>item.agrupado===true);
  if(!ramos.length&&numero)ramos=lista;
  if(!ramos.length)continue;
  const g={pai:n,ramos};
  if(numero&&!reservados.has(numero)){g.numero=numero;reservados.add(numero)}
  destinos.set(n.id,g);
  for(const item of ramos)membros.set(item.id,g);
 }
 let livre=1;
 for(const g of destinos.values()){
  if(!g.numero){
   while(reservados.has(livre))livre++;
   g.numero=livre++;
  }
  g.codigo='G'+g.numero;
  g.cor=cores[(g.numero-1)%cores.length];
  g.conta=g.ramos.length+(g.ramos.length===1?' ramo':' ramos');
 }
 return {destinos,membros,filhos};
}

export function sinalGrupo(indice,id,titulo,escape){
 const pai=indice.destinos.get(id),grupo=indice.membros.get(id);
 if(!pai&&!grupo)return {titulo,aria:''};
 let aria='',cabeca='',marca='';
 if(pai){
  aria+=pai.pai.title==='Grupo '+pai.numero?' · '+pai.conta:' · Grupo '+pai.numero+' com '+pai.conta;
  cabeca='<span class="gv-pasta" aria-hidden="true" style="--gv:'+pai.cor+'">'+icon('folder')+
   '<b>'+pai.codigo+'</b><span>'+pai.conta+'</span></span>';
 }
 if(grupo){
  aria+=' · Grupo '+grupo.numero;
  if(grupo.pai.title!=='Grupo '+grupo.numero)aria+=' de '+escape(grupo.pai.title);
  marca='<span class="gv-marca" aria-hidden="true">'+grupo.codigo+'</span>';
 }
 const cor=(grupo||pai).cor;
 const linha='<span class="gv-linha" style="--gv:'+cor+'">'+marca+titulo+'</span>';
 return {titulo:'<span class="gv-titulo">'+cabeca+linha+'</span>',aria};
}

const curto=(s,max)=>s.length>max?s.slice(0,max-1)+'…':s;
export function resumoGrupo(g){
 const nomes=g.ramos.slice(0,5).map(n=>curto(n.title,36));
 if(g.ramos.length>nomes.length)nomes.push('+'+(g.ramos.length-nomes.length));
 const titulo=curto(g.pai.title,44);
 const prefixo=!g.codigo||titulo==='Grupo '+g.numero?titulo:g.codigo+' · '+titulo;
 return [prefixo,...nomes].join('  ·  ');
}

// Fora do plano ampliado, os nomes continuam legíveis mesmo em mapas grandes.
export function realceGrupos(board,nodes,indice,grafo,permitido){
 const painel=document.createElement('div');
 painel.id='gv-resumo';painel.hidden=true;painel.setAttribute('aria-hidden','true');
 board.append(painel);
 let alvos=[];
 function limpar(){
  for(const el of alvos)el.classList.remove('gv-foco');
  alvos=[];painel.hidden=true;
 }
 function mostrar(e){
  const el=e.target.closest('.node');
  if(!el||e.pointerType==='touch'||!permitido())return;
  const id=el.dataset.id,{destinos,membros,filhos}=indice();
  const g=e.target.closest('.gv-marca')?membros.get(id):destinos.get(id)||membros.get(id);
  limpar();
  // Em mapas antigos com título personalizado só temos a relação pai-filho.
  const ramos=g?.ramos||filhos.get(id);
  if(!ramos||(!g&&!grafo().map.get(id)?.n.parent))return;
  for(const n of [g?.pai||{id},...ramos]){
   const alvo=grafo().map.get(n.id)?.el;
   if(alvo){alvo.classList.add('gv-foco');alvos.push(alvo)}
  }
  if(!g&&ramos.length<2)return;
  const b=board.getBoundingClientRect(),r=el.getBoundingClientRect();
  painel.classList.toggle('gv-acima',r.top+r.height/2>b.top+b.height/2);
  painel.style.setProperty('--gv',g?.cor||'#b7b7dc');
  painel.textContent=resumoGrupo(g||{pai:grafo().map.get(id).n,ramos});
  painel.hidden=false;
 }
 const saiu=e=>{if(!e.target.closest('.node')?.contains(e.relatedTarget))limpar()};
 nodes.addEventListener('pointerover',mostrar);
 nodes.addEventListener('pointerout',saiu);
 nodes.addEventListener('focusin',mostrar);
 nodes.addEventListener('focusout',limpar);
 board.addEventListener('pointerdown',limpar,true);
 board.addEventListener('pointerleave',limpar);
 return limpar;
}

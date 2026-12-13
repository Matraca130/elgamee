import {clave,origenGrupo,raicesGrupo} from './mapa-reagrupar-modelo.js?v=agrupar-2';

// Reservar um nome livre na página inteira, inclusive em ramos recolhidos.
export function nomeLivre(p){
 const usados=new Set(p.nodes.map(n=>clave(n.title)));
 let i=1;
 while(usados.has('grupo'+i))i++;
 return 'Grupo '+i;
}

export function previaGrupo({p,ids,painel,guardar,voltar}){
 const mapa=new Map(p.nodes.map(n=>[n.id,n])),nome=nomeLivre(p);
 const pai=origenGrupo(p,ids),raizes=raicesGrupo(p,ids);
 const ramos=new Set(raizes.map(n=>n.id)),dentro=new Set();
 for(const n of p.nodes)if(ramos.has(n.parent)||dentro.has(n.parent))dentro.add(n.id);
 const irmaos=p.nodes.filter(n=>n.parent===pai.id);
 function caminho(n){
  const partes=[];
  for(;n;n=mapa.get(n.parent))partes.unshift(n.title);
  return partes.join(' › ');
 }

 painel.innerHTML=`<div class="gp-arvore">
  <div class="gp-origem">
   <div class="gp-caminho"></div>
   <input id="g-name" aria-label="Nome do grupo" maxlength="120" autocomplete="off">
  </div>
  <ul aria-label="Ramos que serão movidos" tabindex="0"></ul>
 </div>
 <div class="gp-busca" aria-label="Destinos existentes"></div>
 <div class="gp-erro" role="alert"></div>
 <div class="gp-acoes">
  <button type="button" class="gp-voltar">Voltar</button>
  <button type="button" class="gp-criar"></button>
 </div>`;
 const $=q=>painel.querySelector(q),campo=$('#g-name'),aceitar=$('.gp-criar');
 const origem=$('.gp-caminho'),filhos=$('ul'),opcoes=$('.gp-busca'),erro=$('.gp-erro');
 let destino=null;
 function atualizar(){
  const busca=clave(campo.value),iguais=irmaos.filter(n=>clave(n.title)===busca);
  if(!destino&&iguais.length===1)destino=iguais[0];
  const ambiguo=!destino&&iguais.length>1;
  const mover=raizes.filter(n=>n!==destino&&n.parent!==destino?.id);
  aceitar.disabled=!mover.length||ambiguo;
  aceitar.textContent=destino?'Mover para cá':'Criar grupo';
  erro.textContent=ambiguo?'Escolha o destino entre os nomes repetidos.':
   !mover.length?'Escolha outro destino.':'';
  origem.textContent=origem.title=destino?caminho(destino):caminho(pai);
  filhos.replaceChildren();
  for(const n of mover){
   const item=document.createElement('li');
   item.textContent=item.title=n.title;
   filhos.append(item);
  }
  opcoes.replaceChildren();
  if(destino||!busca||busca===clave(nome))return;
  for(const n of p.nodes){
   if(dentro.has(n.id)||!clave(n.title).includes(busca))continue;
   const b=document.createElement('button');
   b.type='button';
   b.textContent=b.title=caminho(n)+(ambiguo&&iguais.includes(n)?' · '+(iguais.indexOf(n)+1):'');
   b.onclick=()=>{destino=n;campo.value=n.title;atualizar()};
   opcoes.append(b);
  }
 }
 function confirmar(){
  if(aceitar.disabled)return;
  try{
   guardar(p,ids,destino?{destino:destino.id}:{titulo:clave(campo.value)?campo.value.trim():nome});
  }catch(e){erro.textContent=e.message}
 }
 campo.value=campo.placeholder=nome;
 campo.onfocus=()=>campo.select();
 campo.oninput=()=>{destino=null;atualizar()};
 campo.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  if(e.key==='Escape')voltar();else confirmar();
 };
 $('.gp-voltar').onclick=voltar;
 aceitar.onclick=confirmar;
 atualizar();
 return {confirmar};
}

import {criarCeu} from './mapa-cosmos.js';

// A entrada contínua atualiza a vista a cada evento. Só a pintura é agrupada.
export function porQuadro(pintar,agendar=requestAnimationFrame,cancelar=cancelAnimationFrame){
 let id=null;
 function pedir(){
  if(id===null)id=agendar(()=>{id=null;pintar()});
 }
 function descartar(){
  if(id===null)return;
  cancelar(id);id=null;
 }
 function concluir(){if(id!==null){descartar();pintar()}}
 return {pedir,descartar,concluir};
}

const curva='cubic-bezier(.18,.76,.28,1)';
const chave=({node,item})=>JSON.stringify([node,typeof item==='string'?'ramo':item.secuencia||item.ciclo||'manual',
 typeof item==='string'?item:item.b||item.a]);

// Um registro por valor sobrevive a edições no próprio modelo e à troca do DOM.
// Não retemos elementos antigos, textos de notas ou imagens nas animações.
export function movimentoMapa(board,plane,paths){
 const ativo=()=>board.classList.contains('fx-active')&&!board.classList.contains('fx-hidden');
 const rodando=new Map(),ceu=criarCeu(board,animar,parar);
 const ramos=new Map();
 let membros=new Set();
 let mapa,rotas,nos=new Map(),linhas=new Map(),fim;
 function parar(alvo){rodando.get(alvo)?.()}
 function pararTudo(){for(const limpar of rodando.values())limpar()}
 function animar(alvo,quadros,ms,fim,estatico=false,easing=curva){
  parar(alvo);
  if((!ativo()&&!estatico)||!alvo?.animate||rodando.size>=16){
   fim?.();
   return;
  }
  const a=alvo.animate(quadros,{duration:ms,easing});
  function limpar(){
   rodando.delete(alvo);
   fim?.();
   a.oncancel=a.onfinish=null;
  }
  a.onfinish=a.oncancel=limpar;
  rodando.set(alvo,()=>{limpar();a.cancel()});
 }
 function reagir(el,escala=.94){
  if(!el||el.classList.contains('draft'))return;
  // O centro e os botões do nó permanecem imóveis, inclusive durante o arraste.
  animar(el.querySelector('strong')||el,[{scale:escala,opacity:.75},{scale:1,opacity:1}],145);
 }
 function apagar({x,y,w,h}){
  const aro=document.createElement('i');
  aro.setAttribute('aria-hidden','true');
  Object.assign(aro.style,{position:'absolute',pointerEvents:'none',boxSizing:'border-box',
   left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px',
   borderRadius:'16px',border:'2px solid #d3c6ff'});
  plane.append(aro);
  animar(aro,[{scale:1,opacity:.7},{scale:.7,opacity:0}],135,()=>aro.remove());
 }
 function reiniciar(){
  pararTudo();
  mapa=rotas=undefined;
  nos.clear();linhas.clear();membros.clear();ramos.clear();
 }
 function organizar(id,visiveis,rascunho,esquecidos,modelo,vistaAnterior){
  const mesma=mapa===id,mostrar=ativo()&&mesma&&!rascunho;
  if(!mesma){
   pararTudo();
   if(mapa!==undefined&&!rascunho)animar(plane,[{opacity:.65},{opacity:1}],145);
  }
  // Um nó invisível pode estar recolhido. Só o livro confirma a criação
  // ou exclusão. A projeção do rascunho não faz parte desse conjunto.
  const ids=new Set(modelo?modelo.map(n=>n.id):visiveis.map(q=>q.n.id).filter(k=>k!==rascunho));
  const novos=new Map(),centro=visiveis[0]?.n.id;
  const cosmico=mesma&&ceu.ligado();
  let saldo=visiveis.length>=80?5:9;
  for(const {n,el,x,y,w,h,box,etapa,nested} of visiveis){
   const ant=nos.get(n.id),atual={x,y,w,h,centro:box?.x,tinta:el.style.getPropertyValue?.('--c'),pai:n.parent,grupo:n.agrupado,draft:n.id===rascunho,
    estrela:n.pulse,tamanho:n.textSize,memoria:n.forgot,esquecido:esquecidos.has(n.id),pronto:n.completo,
    fechado:n.collapsed,titulo:n.title,cor:n.color,correcao:n.correccionId,erro:n.errorInicial};
   novos.set(n.id,atual);
   const novo=cosmico&&n.parent!=null&&ids.has(n.id)&&!membros.has(n.id);
   if(novo){
    const tipo=etapa?'passo':n.parent===centro?'ramo':nested?'detalhe':'palavra';
    ceu.iniciar(n.id,atual,tipo,ramos.get(n.id));
   }
   if(cosmico)ceu.titulo(n.id,el,novo);
   if(novo||!mostrar||!saldo)continue;
   let escala;
   if(!ant||ant.draft)escala=.82;
   else if(atual.estrela!==ant.estrela||atual.tamanho!==ant.tamanho)escala=w>=ant.w?.8:1.12;
   else if(ant.pai!==n.parent||ant.grupo!==n.agrupado)escala=.85;
   else if(ant.fechado!==n.collapsed)escala=n.collapsed?1.09:.9;
   else if(ant.memoria!==n.forgot||ant.esquecido!==atual.esquecido||ant.pronto!==n.completo)escala=1.1;
   else if(ant.titulo!==n.title||ant.cor!==n.color||ant.correcao!==n.correccionId||ant.erro!==n.errorInicial)escala=.91;
   if(escala){reagir(el,escala);saldo--}
  }
  ceu.atualizar(novos,ramos);
  if(mesma&&ativo()){
   let saidas=0;
   for(const [key,ant] of nos)if(!ids.has(key)&&!ant.draft&&ant.pai!=null){
    if(cosmico)ceu.iniciar(key,ant,'saida',null,vistaAnterior);
    else if(mostrar)apagar(ant);
    if(++saidas===4)break;
   }
  }
  mapa=id;nos=novos;membros=ids;
 }
 function realcar(linha,retirar=false){
  if(!ativo()||!linha?.d)return;
  const linhaSvg=document.createElementNS('http://www.w3.org/2000/svg','path');
  for(const [k,v] of Object.entries({d:linha.d,pathLength:1,stroke:linha.col||'#d9c7ff',
   'stroke-width':4,'stroke-dasharray':'1 1','pointer-events':'none','aria-hidden':true}))linhaSvg.setAttribute(k,v);
  paths.append(linhaSvg);
  animar(linhaSvg,retirar?[{opacity:.8,strokeDashoffset:0},{opacity:0,strokeDashoffset:1}]:
   [{opacity:.8,strokeDashoffset:1},{opacity:1,strokeDashoffset:0,offset:.76},{opacity:0,strokeDashoffset:0}],190,()=>linhaSvg.remove());
 }
 function conectar(id,lista,rascunho){
  const atuais=new Map();
  ramos.clear();
  for(const l of lista){
   if(typeof l.item==='string')ramos.set(l.item,l.d);
   else if((l.item.secuencia||l.item.ciclo)&&l.item.a&&!ramos.has(l.item.a))ramos.set(l.item.a,l.d);
   atuais.set(chave(l),{d:l.d,col:l.col,manual:!!l.item.b,rascunho:!!rascunho&&l.item===rascunho});
  }
  if(id===rotas&&ativo()&&!rascunho){
   let saldo=3;
   // Ligações manuais têm seu próprio brilho no módulo de enlaces.
   for(const [k,l] of atuais)if(!linhas.has(k)&&!l.manual){realcar(l);if(!--saldo)break}
   for(const [k,l] of linhas)if(saldo&&!atuais.has(k)&&!l.rascunho){realcar(l,true);saldo--}
  }
  // Guardar só a geometria em vez de referências aos vínculos editáveis.
  linhas=atuais;
  rotas=id;
 }
 function indicar(marca){
  // A indicação de onde ocorreu o cruzamento precisa continuar legível em pausa.
  animar(marca,ativo()?[{opacity:1},{opacity:1,offset:.65},{opacity:0}]:[{opacity:1},{opacity:1}],1900,undefined,true);
 }
 function origem(suave){
  return suave&&rodando.has(plane)?getComputedStyle(plane).transform:plane.style.transform;
 }
 function navegar(de,ate){
  parar(plane);
  if(de&&de!==ate)animar(plane,[{transform:de},{transform:ate}],165);
 }
 function direto(){
  parar(plane);
  if(!ativo())return;
  if(!board.classList.contains('fx-interacting'))board.classList.add('fx-interacting');
  clearTimeout(fim);
  fim=setTimeout(()=>board.classList.remove('fx-interacting'),110);
 }
 new MutationObserver(()=>{
  if(!ativo())pararTudo();
  else if(!ceu.ligado())ceu.limpar();
 }).observe(board,{attributes:true,attributeFilter:['class']});
 return {organizar,reiniciar,reagir,realcar,conectar,navegar,direto,origem,indicar,interromper:()=>parar(plane),pararTudo};
}

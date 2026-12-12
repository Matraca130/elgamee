// Cada nó tem um céu próprio. A semente vem apenas do ID local, nunca do texto.
function sorteio(id){
 let n=2166136261;
 for(const c of String(id))n=Math.imul(n^c.charCodeAt(0),16777619);
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
export function perfilCeleste(id,tipo,denso){
 const proximo=sorteio(id);
 const giro=proximo()<.5?-1:1;
 const tempo=({ramo:730,palavra:645,detalhe:605,passo:560,saida:500})[tipo]+Math.floor(proximo()*110);
 const inclinacao=giro*(3+Math.floor(proximo()*7));
 const modo=['reunir','irradiar','cintilar'][Math.floor(proximo()*3)];
 const pontos=Array.from({length:denso?6:8},(_,i)=>{
  // Pontos ao longo de uma elipse, com duas trilhas fora do texto.
  const angulo=(i+proximo()*.65+.15)*2*Math.PI/(denso?6:8);
  const x=Math.cos(angulo),y=Math.sin(angulo);
  // A faixa da seleção cobre as pontas da elipse nas palavras curtas.
  const altura=tipo==='palavra'?Math.sign(y)*(.78+proximo()*.22):y;
  return {x,y:altura,raio:8+proximo()*18,atraso:Math.floor(proximo()*80)};
 });
 return {tempo,inclinacao,pontos,modo};
}
const pixel=n=>Math.round(n*10)/10+'px';
function elemento(pai,classe){
 const el=document.createElement('i');
 el.className=classe;
 pai.append(el);
 return el;
}

function constelacao(astro,pontos){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','astro-traco');
 svg.setAttribute('viewBox','0 0 100 100');
 svg.setAttribute('preserveAspectRatio','none');
 const curva=document.createElementNS('http://www.w3.org/2000/svg','path');
 curva.setAttribute('pathLength','1');
 curva.setAttribute('d',pontos.map(({x,y},i)=>
  (i===0||i===pontos.length/2?'M':'L')+(50+51*x)+' '+(50+56*y)).join(' '));
 svg.append(curva);
 astro.append(svg);
}

// O mapa refaz os títulos no Enter e no Tab. Esta camada continua no plano,
// atualizando somente sua geometria quando a próxima palavra desloca o ramo.
export function criarCeu(board,animar,parar){
 const ativos=new Map();
 const ligado=()=>board.classList.contains('fx-cosmos')&&board.classList.contains('fx-active')&&!board.classList.contains('fx-hidden');
 function limpar(){for(const {grupo} of ativos.values())parar(grupo)}
 function posicionar(efeito,no,linha){
  const {grupo,astro,cometa}=efeito;
  const x=no.centro??no.x;
  const w=Math.max(50,Math.min(320,no.w-2*Math.abs(x-no.x)));
  const margem=efeito.saida?0:22;
  Object.assign(astro.style,{left:pixel(x),top:pixel(no.y),
   width:pixel(w+margem),height:pixel(Math.min(no.h,110)+margem)});
  grupo.style.setProperty('--c',no.tinta||'#bdacff');
  if(cometa){
   cometa.hidden=!linha;
   if(linha)cometa.style.offsetPath='path("'+linha+'")';
  }
 }
 function iniciar(id,no,tipo,linha,vista){
  const anterior=ativos.get(id);
  if(anterior)parar(anterior.grupo);
  const denso=board.classList.contains('fx-dense');
  if(!ligado()||ativos.size>=(denso?2:4))return;
  const saida=tipo==='saida',perfil=perfilCeleste(id,tipo,denso);
  const grupo=elemento(board.querySelector(saida?'#poeira':'#cosmos'),'astro-evento astro-'+tipo);
  grupo.setAttribute('aria-hidden','true');
  if(!saida)grupo.setAttribute('data-ritmo',perfil.modo);
  // Ao excluir, o novo enquadramento já pode ter deslocado todo o mapa.
  if(saida)grupo.style.transform=vista;
  const {tempo,inclinacao,pontos}=perfil;
  grupo.style.setProperty('--dur',tempo+'ms');
  grupo.style.setProperty('--giro',inclinacao+'deg');
  const cometa=!saida&&linha?elemento(grupo,'astro-cometa'):null;
  const astro=elemento(grupo,'astro-foco');
  const efeito={grupo,astro,cometa,saida,inicio:performance.now()};
  posicionar(efeito,no,linha);
  if(tipo==='palavra')constelacao(astro,pontos);
  for(const [i,p] of pontos.entries()){
   const estrela=elemento(astro,'astro-estrela');
   const s=estrela.style;
   s.left=(50+p.x*51)+'%';
   s.top=(50+p.y*56)+'%';
   s.setProperty('--dx',pixel(p.x*p.raio-p.y*inclinacao));
   s.setProperty('--dy',pixel(p.y*p.raio+p.x*inclinacao));
   s.setProperty('--espera',(tipo==='passo'?i*25:p.atraso)+'ms');
  }
  ativos.set(id,efeito);
  animar(grupo,[{opacity:saida?1:0},{opacity:1,offset:.12},{opacity:1,offset:.76},{opacity:0}],tempo,()=>{grupo.remove();ativos.delete(id)},false,'linear');
 }
 // O título tem uma transição leve mesmo quando uma colagem ultrapassa o
 // limite de partículas. Um novo DOM no mesmo gesto continua a fase inicial.
 function titulo(id,el,novo){
  const efeito=ativos.get(id);
  if(!novo&&(!efeito||efeito.saida))return;
  const passado=efeito?performance.now()-efeito.inicio:0;
  if(passado>=230)return;
  const alvo=el.querySelector('strong');
  if(!alvo||alvo.classList.contains('astro-titulo'))return;
  const sorte=sorteio(id);
  const duracao=165+Math.floor(sorte()*65);
  if(passado>=duracao)return;
  const estilo=alvo.style;
  estilo.setProperty('--pouso-x',pixel((sorte()-.5)*6));
  estilo.setProperty('--pouso-y',pixel((sorte()-.5)*6));
  estilo.setProperty('--pouso-tempo',duracao+'ms');
  estilo.setProperty('--pouso-fase',-passado+'ms');
  alvo.classList.add('astro-titulo');
  const retirar=()=>alvo.classList.remove('astro-titulo');
  alvo.onanimationend=alvo.onanimationcancel=retirar;
 }
 function atualizar(novos,linhas){
  for(const [id,efeito] of ativos){
   if(efeito.saida)continue;
   const no=novos.get(id);
   if(no)posicionar(efeito,no,linhas.get(id));
   else parar(efeito.grupo);
  }
 }
 return {iniciar,titulo,atualizar,limpar,ligado};
}

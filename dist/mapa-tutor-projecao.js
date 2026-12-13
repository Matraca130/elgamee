import {cruza} from './mapa-recorrido.js?v=ramos-2';

// A prévia flutua acima da página. As medidas de texto e os controles já
// estão em pixels de tela, só os nós do mapa passam pela câmera.
function medir(titulo,maximo){
 const texto=titulo.trim().replace(/\s+/gu,' ');
 const largura=s=>Array.from(s).reduce((w,c)=>w+(/[ilI.,:·' ]/u.test(c)?4.5:/[MW@%]/u.test(c)?13:8.4),0);
 const pergunta=texto.startsWith('¿');
 const ancho=pergunta&&maximo===166?236:maximo;
 const width=Math.min(ancho,Math.max(102,Math.ceil(largura(texto))+40));
 let linha=0,total=1;
 for(const palavra of texto.split(' ')){
  const w=largura(palavra);
  if(linha&&linha+4.5+w>width-34){total++;linha=0}
  linha+=(linha?4.5:0)+w;
  while(linha>width-34){total++;linha-=width-34}
 }
 return {width,height:Math.max(36,Math.min(pergunta?4:3,total)*18+16)};
}

const caixa=(l,t,r,b)=>({l,t,r,b});
const ocupa=(a,b)=>a.l<b.r+7&&a.r+7>b.l&&a.t<b.b+7&&a.b+7>b.t;
const cabe=(a,b)=>a.l>=b.l&&a.r<=b.r&&a.t>=b.t&&a.b<=b.b;
const ponto=(x,y,inverter)=>inverter?{x:y,y:x}:{x,y};

// Cada conjunto de irmãos fica em uma coluna ou fileira. Pode-se dobrar
// uma cadeia comprida ao encontrar o balão, uma palavra ou a borda da tela.
function* alternativas(pai,filhos,area){
 const lados=[
  {eixo:'x',s:1,livre:area.r-pai.r},{eixo:'x',s:-1,livre:pai.l-area.l},
  {eixo:'y',s:1,livre:area.b-pai.b},{eixo:'y',s:-1,livre:pai.t-area.t}
 ];
 const sentido=l=>pai.lado?.eixo===l.eixo?l.s*pai.lado.s:0;
 lados.sort((a,b)=>sentido(b)-sentido(a)||b.livre-a.livre);
 for(const lado of lados){
  const {s}=lado,v=lado.eixo==='y',w=v?'height':'width',h=v?'width':'height';
  const borda=v?(s>0?pai.b:pai.t):(s>0?pai.r:pai.l);
  const centro=v?(pai.l+pai.r)/2:(pai.t+pai.b)/2;
  const origem=ponto(borda,centro,v);
  if(origem.x<area.l||origem.x>area.r||origem.y<area.t||origem.y>area.b)continue;
  const total=filhos.reduce((n,m)=>n+m[h]+10,-10);
  const min=v?area.l:area.t,max=(v?area.r:area.b)-total;
  if(max<min)continue;
  for(const distancia of [26,58]){
   if(filhos.some(m=>m[w]+distancia>lado.livre))break;
   const faixa=Math.round(borda+s*distancia);
   const tentativas=new Set([0,-52,52,-104,104,-158,158].map(d=>Math.round(Math.max(min,Math.min(max,centro-total/2+d)))));
   for(let y of tentativas){
    yield filhos.map(m=>{
     const x=s===1?faixa:faixa-m[w],destino=ponto(faixa,y+m[h]/2,v);
     const {x:l,y:t}=ponto(x,y,v);
     y+=m[h]+10;
     return {...caixa(l,t,l+m.width,t+m.height),lado,origem,destino};
    });
   }
  }
 }
}

export function projetarNos({pagina,acoes,graph,view,limites,lados}){
 if(!acoes?.length||acoes.length>30)return null;
 const area=caixa(limites.left,limites.top,limites.right,limites.bottom);
 const {x,y,z}=view;
 if(![x,y,z,area.l,area.t,area.r,area.b].every(Number.isFinite)||z<=0)return null;
 const pais=new Map(),ocupados=(limites.controles||[]).map(c=>caixa(c.left,c.top,c.right,c.bottom));
 for(const q of graph.visible){
  const l=q.box?.l??q.x-q.w/2,r=q.box?.r??q.x+q.w/2,t=q.box?.t??q.y-q.h/2,b=q.box?.b??q.y+q.h/2;
  const a=caixa(x+l*z,y+t*z,x+r*z,y+b*z);
  if(!ocupa(a,area))continue;
  pais.set(q.n.id,a);ocupados.push(a);
 }
 const existentes=new Set(pagina.nodes.map(n=>n.id)),refs=new Map(),grupos=new Map();
 for(const [i,acao] of acoes.entries()){
  if(acao?.op!=='criar'||typeof acao.titulo!=='string'||!acao.titulo.trim()||refs.has(acao.ref))return null;
  if(!refs.has(acao.pai)&&(!existentes.has(acao.pai)||!pais.has(acao.pai)))return null;
  if(acao.ref)refs.set(acao.ref,i);
  const lado=lados?.[i],chave=JSON.stringify([acao.pai,lado]);
  if(!grupos.has(chave))grupos.set(chave,{id:acao.pai,lado,indices:[]});
  grupos.get(chave).indices.push(i);
 }
 const familias=[...grupos.values()],posicoes=[];
 const larguras=familias.length>3?[116,166]:[166,116];
 for(const maximo of larguras){
  const medidas=acoes.map(a=>medir(a.titulo,maximo));
  // Busca limitada. Se não couber a árvore completa, o balão mantém a prévia.
  let restante=160;
  function colocar(i){
   if(i===familias.length)return true;
   if(--restante<0)return false;
   const {id,lado,indices}=familias[i];
   const pai=refs.has(id)?posicoes[refs.get(id)]:pais.get(id);
   if(lado&&!refs.has(id))pai.lado={eixo:'x',s:lado};
   for(const conjunto of alternativas(pai,indices.map(k=>medidas[k]),area)){
    if(conjunto.some(a=>!cabe(a,area)||ocupados.some(b=>ocupa(a,b)||
     b!==pai&&cruza(a.origem,a.destino,b,2)||b.origem&&cruza(b.origem,b.destino,a,2))))continue;
    conjunto.forEach((a,j)=>{posicoes[indices[j]]=a;ocupados.push(a)});
    if(colocar(i+1))return true;
    ocupados.length-=conjunto.length;
    if(restante<0)return false;
   }
   return false;
  }
  if(colocar(0))return {nos:posicoes.map(({l,t,r,b,origem,destino,lado})=>({
   left:l,top:t,width:r-l,height:b-t,origem,destino,horizontal:lado.eixo==='x'
  }))};
 }
 return null;
}

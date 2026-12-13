import {titulosNovos} from './mapa-tutor-previa.js';
import {icon} from './mapa-icones.js';
import {sugerirMapa} from './mapa-tutor-sugerir.js?v=rotacao-1';
import {projetarNos} from './mapa-tutor-projecao.js';
import {proporEdicaoTutor,cancelarEdicaoTutor} from './mapa-tutor-edicao.js';

// Los nodos sugeridos viven fuera del plano y del historial. La única
// operación que admite esta vía es crear los nodos que se ven en pantalla.
export function previaProativa({caixa,page,aceitar,descartar}){
 const bloco=caixa.querySelector('.tu-idea'),arvore=bloco.querySelector('.tu-arbol');
 const incorporar=bloco.querySelector('.tu-incorporar'),omitir=bloco.querySelector('.tu-omitir');
 const camada=document.createElement('div');
 camada.id='tu-proyeccion';camada.hidden=true;camada.lang='es-AR';
 camada.setAttribute('role','group');camada.setAttribute('aria-label','Nodos sugeridos');
 caixa.after(camada);
 const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
 let atual;
 function limpar(){
  if(atual)cancelarEdicaoTutor(atual.plano);
  atual=null;bloco.hidden=camada.hidden=true;
  camada.replaceChildren();arvore.replaceChildren();incorporar.textContent='';
  bloco.querySelector('p').textContent='';bloco.querySelector('details').querySelector('div').textContent='';
 }
 function mostrar(pedido,explicita){
  limpar();
  const pagina=page();
  const nomes=!explicita&&!pedido.vacunas&&pedido.rotulo==='ChatGPT'?titulosNovos(pagina,pedido.no.id,pedido.sugestoes):[];
  const s=explicita||(nomes.length?{
   titulo:'Agregar conceptos de la respuesta',
   motivo:nomes.length===1?'Te queda una palabra clave para recordar la respuesta.':'Podés repasar cada concepto por separado en esta rama.',
   acoes:nomes.map(titulo=>({op:'criar',pai:pedido.no.id,titulo}))
  }:sugerirMapa(pagina,pedido));
  if(!s||!s.acoes.every(a=>a.op==='criar'))return;
  const plano=proporEdicaoTutor(pagina,s.acoes);
  if(plano.error||plano.destrutivo)return;
  const total=s.acoes.length,rotulo=total===1?'Agregar 1 nodo':'Agregar los '+total+' nodos';
  const modelo=atual={plano,pedido,acoes:s.acoes,elementos:[]};
  const adicionar=()=>{
   if(atual===modelo&&!bloco.hidden)aceitar(pedido,plano,total);
  };
  incorporar.textContent='+ '+rotulo;incorporar.title=s.titulo;incorporar.onclick=adicionar;
  omitir.onclick=()=>{if(atual===modelo)descartar(pedido)};
  bloco.querySelector('p').textContent=s.motivo;
  const notas=s.acoes.filter(a=>a.nota);
  const detalhes=bloco.querySelector('details');
  detalhes.hidden=!notas.length;detalhes.open=false;
  detalhes.querySelector('div').textContent=notas.map(a=>a.titulo+' · '+a.nota).join('\n\n');
  const linhas=svg('svg');linhas.setAttribute('aria-hidden','true');camada.append(linhas);
  const titulos=new Map(pagina.nodes.map(n=>[n.id,n.title])),niveis=new Map();
  let anterior;
  for(const a of s.acoes){
   const titulo=a.titulo,origem=titulos.get(a.pai),nivel=niveis.get(a.pai)||0;
   const aria=titulo+' en '+origem+'. '+rotulo;
   const botao=()=>{
    const b=document.createElement('button');
    b.type='button';b.className='tu-borrador';
    b.innerHTML=icon('plus')+'<span></span>';
    b.querySelector('span').textContent=titulo;
    b.setAttribute('aria-label',aria);b.title=aria+(a.nota?'\n'+a.nota:'');
    b.onclick=adicionar;
    b.onkeydown=e=>e.stopPropagation();
    return b;
   };
   const no=botao(),linha=svg('path');
   linhas.append(linha);camada.append(no);
   modelo.elementos.push({no,linha});
   // En una pantalla angosta o con un destino oculto, presentar la misma
   // rama, con su destino explícito, dentro de la tarjeta del tutor.
   if(!nivel&&anterior!==a.pai){
    anterior=a.pai;
    const pai=document.createElement('small');
    pai.textContent='En '+origem;arvore.append(pai);
   }
   const compacto=botao();
   compacto.style.marginLeft=(Math.min(nivel,4)*12+9)+'px';
   arvore.append(compacto);
   titulos.set(a.ref,titulo);niveis.set(a.ref,nivel+1);
  }
  bloco.hidden=false;arvore.hidden=true;
  return true;
 }
 function posicionar(espaco){
  if(!atual||!espaco||bloco.hidden){camada.hidden=true;return}
  const resultado=projetarNos({...espaco,pagina:page(),acoes:atual.acoes,lados:atual.plano.lados});
  arvore.hidden=!!resultado;
  if(!resultado){camada.hidden=true;return}
  for(const [i,{left,top,width,height,origem,destino,horizontal}] of resultado.nos.entries()){
   const {no,linha}=atual.elementos[i];
   Object.assign(no.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
   const {x,y}=origem,{x:u,y:v}=destino;
   const meio=horizontal?(x+u)/2:(y+v)/2;
   linha.setAttribute('d',horizontal?'M'+x+' '+y+' C'+meio+' '+y+' '+meio+' '+v+' '+u+' '+v:
    'M'+x+' '+y+' C'+x+' '+meio+' '+u+' '+meio+' '+u+' '+v);
  }
  camada.hidden=false;
 }
 return {mostrar,limpar,posicionar,lado:()=>atual?.plano.lados?.[0]};
}

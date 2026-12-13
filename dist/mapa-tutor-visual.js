import {seleccionNodos} from './mapa-tutor-previa.js?v=rutas-2';
import {icon} from './mapa-icones.js';
import {sugerirEstudio} from './mapa-tutor-sugerir.js?v=relaciones-1';
import {projetarNos} from './mapa-tutor-projecao.js?v=rutas-2';

// Ambas representaciones comparten selección y autorización. Sólo el
// botón Agregar puede entregar un plan al historial del mapa.
export function previaProativa({caixa,page,paginas=()=>[],aceitar,descartar}){
 const bloco=caixa.querySelector('.tu-idea'),arvore=bloco.querySelector('.tu-arbol');
 const incorporar=bloco.querySelector('.tu-incorporar'),omitir=bloco.querySelector('.tu-omitir');
 const detalle=bloco.querySelector('details'),notas=detalle.querySelector('div'),motivo=bloco.querySelector('p');
 const camada=document.createElement('div');
 camada.id='tu-proyeccion';camada.hidden=true;camada.lang='es-AR';
 camada.setAttribute('role','group');camada.setAttribute('aria-label','Nodos sugeridos');
 caixa.after(camada);
 const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
 let atual;
 function limpar(){
  atual?.seleccion.cancelar();
  atual=null;bloco.hidden=camada.hidden=true;
  camada.replaceChildren();arvore.replaceChildren();incorporar.textContent='';
  incorporar.onclick=omitir.onclick=null;
  motivo.textContent=notas.textContent='';
 }
 function destacar(){
  if(!atual)return;
  atual.explicita=true;
  atual.enfocar=true;
 }
 function mostrar(pedido,explicita){
  limpar();
  const pagina=page(),s=explicita||sugerirEstudio(pagina,pedido,paginas());
  if(!s)return;
  const seleccion=seleccionNodos(page,s.acoes);
  if(!seleccion)return;
  const modelo=atual={seleccion,acoes:s.acoes,elementos:[],explicita:!!explicita};
  function actualizar(){
   const cantidad=seleccion.cantidad();
   incorporar.textContent=cantidad?'Agregar '+cantidad+(cantidad===1?' nodo':' nodos'):'Agregar';
   incorporar.disabled=!cantidad;
   for(const [i,{no,compacto,linha}] of modelo.elementos.entries()){
    const marcado=seleccion.marcada(i);
    for(const b of [no,compacto])b.setAttribute('aria-pressed',String(marcado));
    linha.setAttribute('opacity',marcado?'1':'0.3');
   }
   notas.textContent=s.acoes.filter((a,i)=>a.nota&&seleccion.marcada(i)).map(a=>a.titulo+' · '+a.nota).join('\n\n');
   detalle.hidden=!notas.textContent;
  }
  bloco.querySelector('.tu-rotulo').textContent=explicita?
   (s.acoes.length===1?'Vista previa · 1 nodo':'Vista previa · Tocá para elegir'):s.acoes.length===1?
   (pedido.proximaPregunta===''&&!pedido.vacunas?'Respuesta sugerida':'Nodo sugerido'):'Borradores · Tocá para elegir';
  incorporar.title=s.titulo;
  incorporar.onclick=()=>{
   if(atual!==modelo||bloco.hidden||incorporar.disabled)return;
   const plano=seleccion.confirmar();
   if(!plano){
    incorporar.disabled=true;
    motivo.hidden=false;motivo.textContent='El mapa cambió. Pedí una nueva propuesta.';
    return;
   }
   aceitar(pedido,plano,seleccion.cantidad());
  };
  omitir.onclick=()=>{if(atual===modelo)descartar(pedido)};
  motivo.textContent=s.motivo;motivo.hidden=!!explicita||!pedido.vacunas;
  detalle.open=false;
  const linhas=svg('svg');linhas.setAttribute('aria-hidden','true');camada.append(linhas);
  const existentes=new Map(pagina.nodes.map(n=>[n.id,n])),titulos=new Map(),niveis=new Map();
  function ruta(id){
   if(titulos.has(id))return titulos.get(id);
   const camino=[];
   for(let n=existentes.get(id);n;n=existentes.get(n.parent))camino.unshift(n.title);
   const texto=camino.join(' › ');
   titulos.set(id,texto);
   return texto;
  }
  let anterior;
  for(const [i,a] of s.acoes.entries()){
   const titulo=a.titulo,origem=ruta(a.pai),nivel=niveis.get(a.pai)||0;
   const botao=()=>{
    const b=document.createElement('button');
    b.type='button';b.className='tu-borrador';
    if(titulo.startsWith('¿'))b.classList.add('tu-pregunta');
    b.innerHTML=icon('check')+icon('plus')+'<span dir="auto"></span>';
    b.querySelector('span').textContent=titulo;
    b.setAttribute('aria-label',titulo+' · En '+origem);
    b.title=titulo+' · En '+origem+(a.nota?'\n'+a.nota:'');
    b.onclick=()=>{
     if(atual!==modelo||bloco.hidden)return;
     seleccion.alternar(i);actualizar();
    };
    b.onkeydown=e=>e.stopPropagation();
    return b;
   };
   const no=botao(),linha=svg('path');
   linhas.append(linha);camada.append(no);
   if(!nivel&&anterior!==a.pai){
    anterior=a.pai;
    const pai=document.createElement('small');
    pai.textContent='En '+origem.split(' › ').slice(-2).join(' › ');pai.title=origem;arvore.append(pai);
   }
   const compacto=botao();
   compacto.style.marginLeft=(Math.min(nivel,4)*12+9)+'px';
   compacto.style.setProperty?.('--sangria',compacto.style.marginLeft);
   arvore.append(compacto);
   modelo.elementos.push({no,compacto,linha});
   if(a.ref){titulos.set(a.ref,origem+' › '+titulo);niveis.set(a.ref,nivel+1)}
  }
  actualizar();
  bloco.hidden=false;arvore.hidden=false;
  if(explicita)destacar();
  return true;
 }
 // La lista compacta sólo ocupa espacio cuando los nodos no caben.
 // Medir el globo sin ella evita que su propio tamaño cambie el resultado.
 function alturaLista(){
  if(!atual||bloco.hidden||arvore.hidden)return 0;
  return (arvore.offsetHeight||0)+parseFloat(arvore.ownerDocument?.defaultView?.getComputedStyle(arvore).marginBottom||'0');
 }
 function reservar(espaco){
  if(!atual||bloco.hidden)return [];
  const proyeccion=projetarNos({...espaco,pagina:page(),acoes:atual.acoes,lados:atual.seleccion.lados});
  // Reservar también el tramo de unión para que la tarjeta del Tutor
  // no se interponga entre el nodo de origen y sus borradores.
  return proyeccion?.nos.map(({left,top,width,height,origem})=>({
   left:Math.min(left,origem.x)-8,top:Math.min(top,origem.y)-8,
   right:Math.max(left+width,origem.x)+8,bottom:Math.max(top+height,origem.y)+8
  }))||[];
 }
 function posicionar(espaco){
  if(!atual||bloco.hidden||!espaco){camada.hidden=true;return}
  if(atual.enfocar){
   atual.enfocar=false;
   incorporar.focus({preventScroll:true});
   incorporar.scrollIntoView?.({block:'nearest'});
  }
  const resultado=projetarNos({...espaco,pagina:page(),acoes:atual.acoes,lados:atual.seleccion.lados});
  arvore.hidden=!!resultado;
  if(!resultado){camada.hidden=true;return true}
  for(const [i,{left,top,width,height,origem,destino,horizontal}] of resultado.nos.entries()){
   const {no,linha}=atual.elementos[i];
   Object.assign(no.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
   const {x,y}=origem,{x:u,y:v}=destino;
   const meio=horizontal?(x+u)/2:(y+v)/2;
   linha.setAttribute('d',horizontal?'M'+x+' '+y+' C'+meio+' '+y+' '+meio+' '+v+' '+u+' '+v:
    'M'+x+' '+y+' C'+x+' '+meio+' '+u+' '+meio+' '+u+' '+v);
  }
  camada.hidden=false;
  // Si un título largo se cortara, la tarjeta lo muestra íntegro y
  // conserva exactamente los mismos botones y la misma selección.
  if(atual.elementos.some(({no})=>{
   const texto=no.querySelector('span');
   return texto.scrollHeight>texto.clientHeight+1;
  })){
   camada.hidden=true;arvore.hidden=false;return true;
  }
 }
 return {mostrar,limpar,posicionar,destacar,alturaLista,reservar,activa:()=>!!atual,explicita:()=>!!atual?.explicita,lado:()=>atual?.seleccion.lados?.[0]};
}

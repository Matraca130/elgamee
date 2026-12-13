import {galaxiasMapa} from './mapa-galaxias.js?v=cielos-2';

// O navegador desloca apenas os reflexos. O disco e o retrato ficam fixos.
function reflexos(plasma,orbitas){
 const svg=nome=>document.createElementNS('http://www.w3.org/2000/svg',nome);
 const camada=svg('svg');
 camada.setAttribute('viewBox','-320 -210 640 420');
 for(const {r,pontos} of orbitas){
  const arco=svg('path');
  arco.setAttribute('d','M'+pontos.join(' ')+'Z');
  arco.setAttribute('pathLength','100');
  arco.style.animationDuration=(4.8*r**1.5).toFixed(2)+'s';
  camada.append(arco);
 }
 plasma.append(camada);
}

export function horizonteMapa(){
 let disco;
 return halo=>{
  if(!disco){
   disco=document.createElement('span');
   disco.className='horizonte';
   disco.setAttribute('aria-hidden','true');
   const plasma=document.createElement('i');
   plasma.className='disco-fio';
   disco.append(plasma);
   const tela=document.createElement('canvas');
   tela.width=832;tela.height=546;
   const ctx=tela.getContext('2d');
   if(ctx){
    const mostrar=({pixels,orbitas})=>{
     const campo=ctx.createImageData(tela.width,tela.height);
     campo.data.set(pixels);
     ctx.putImageData(campo,0,0);
     disco.prepend(tela);
     disco.classList.add('pronto');
     reflexos(plasma,orbitas);
    };
    // Caso o ambiente bloqueie workers, o fundo em CSS mantém a silhueta.
    try{
     const tarefa=new Worker(new URL('./mapa-disco.js?v=lente-1',import.meta.url),{type:'module'});
     tarefa.onmessage=e=>{tarefa.terminate();mostrar(e.data)};
     tarefa.onerror=()=>tarefa.terminate();
     tarefa.postMessage([tela.width,tela.height]);
    }catch{}
   }
  }
  if(disco.parentElement!==halo)halo.prepend(disco);
 };
}

// O rótulo, o retrato e a árvore já estão estáveis antes de pintar a névoa.
// A preferência desligada dispensa o worker e os dois canvases do céu.
export function universoMapa(capa){
 const montar=horizonteMapa();
 let pintado=false,ativo=false,pendente=false;
 function pintar(){
  pendente=false;
  if(!ativo)return;
  galaxiasMapa(capa);
  pintado=true;
 }
 // Só o anel pertence ao nó. O céu conserva sua posição na janela.
 function atualizar(centro,ligado){
  ativo=ligado;
  if(!ativo)return;
  montar(centro.el.querySelector('.halo'));
  if(!pintado&&!pendente){
   pendente=true;
   if(typeof requestIdleCallback==='function')requestIdleCallback(pintar,{timeout:350});
   else requestAnimationFrame(pintar);
  }
 }
 return {atualizar};
}

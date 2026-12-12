import {galaxiasMapa} from './mapa-galaxias.js?v=profundidad-1';

export function horizonteMapa(){
 let disco;
 return halo=>{
  if(!disco){
   disco=document.createElement('span');
   disco.className='horizonte';
   disco.setAttribute('aria-hidden','true');
   const tela=document.createElement('canvas');
   tela.width=832;tela.height=546;
   const ctx=tela.getContext('2d');
   if(ctx){
    const mostrar=pixels=>{
     const campo=ctx.createImageData(tela.width,tela.height);
     campo.data.set(pixels);
     ctx.putImageData(campo,0,0);
     disco.prepend(tela);
     disco.classList.add('pronto');
    };
    // Caso o ambiente bloqueie workers, o fundo em CSS mantém a silhueta.
    try{
     const tarefa=new Worker(new URL('./mapa-disco.js',import.meta.url),{type:'module'});
     tarefa.onmessage=e=>{tarefa.terminate();mostrar(e.data)};
     tarefa.onerror=()=>tarefa.terminate();
     tarefa.postMessage([tela.width,tela.height]);
    }catch{}
   }
   const plasma=document.createElement('i');
   plasma.className='disco-fio';
   disco.append(plasma);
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

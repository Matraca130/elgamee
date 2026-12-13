// El iniciador de escritorio ya tiene su propio paquete firmado.
export function prepararSinRed(){
 const instalar=async()=>{
  try{
   if(!globalThis.isSecureContext||location.protocol!=='https:'||location.search||location.hash||
      !location.pathname.endsWith('/mapa-mental.html')||document.querySelector('meta[name="atlas-plan-local"]')||
      !document.querySelector('meta[name="atlas-edicao"]')||!navigator.serviceWorker)return;
   await navigator.serviceWorker.register('./mapa-sin-red.js',{scope:'./mapa-mental.html',updateViaCache:'none'});
  }catch{ /* No interrumpir el editor si el navegador deniega almacenamiento. */ }
 };
 if(document.readyState==='complete')void instalar();
 else addEventListener('load',instalar,{once:true});
}

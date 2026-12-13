// Confirmações temporárias ficam sobre o painel que as pediu. O foco e o
// teclado voltam ao controle de origem quando o diálogo é descartado.
export function confirmarNoMapa({titulo,texto,aceitar,perigo=false,idioma='pt-BR',cancelar='Cancelar',extra}){
 if(document.querySelector('dialog.av-mapa[open]'))return Promise.resolve(false);
 return new Promise(resolve=>{
  const aviso=document.createElement('dialog');
  aviso.className='av-mapa';aviso.lang=idioma;
  aviso.setAttribute('aria-labelledby','av-titulo');
  aviso.setAttribute('aria-describedby','av-detalhe');
  aviso.innerHTML='<h2 id="av-titulo"></h2><p id="av-detalhe"></p><section hidden></section><div class="av-acoes"><button type="button" autofocus></button><button type="button"></button></div>';
  aviso.querySelector('h2').textContent=titulo;
  aviso.querySelector('p').textContent=texto;
  const [voltar,confirmar]=aviso.querySelectorAll('button');
  voltar.textContent=cancelar;
  confirmar.textContent=aceitar;
  confirmar.className=perigo?'av-perigo':'av-sim';
  if(extra){
   const area=aviso.querySelector('section');
   area.hidden=false;extra(area);
  }
  voltar.onclick=()=>aviso.close();
  confirmar.onclick=()=>aviso.close('confirmar');
  aviso.onclick=e=>{
   if(e.target!==aviso)return;
   const r=aviso.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)aviso.close();
  };
  aviso.onclose=()=>{aviso.remove();resolve(aviso.returnValue==='confirmar')};
  document.body.append(aviso);
  aviso.showModal();
 });
}

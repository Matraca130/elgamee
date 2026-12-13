// A arena continua pausada. Só o botão Continuar do jogo retoma a partida.
export function prepararMapaDaPausa(doc){
 const abrir=doc.getElementById('pausa-estudar'),painel=doc.getElementById('pausa-mapa');
 const voltar=doc.getElementById('pausa-retorno'),aviso=doc.getElementById('pausa-aviso');
 const conta=doc.getElementById('pausa-conta');
 let quadro;
 function fechar(){
  const mapa=quadro?.contentDocument;
  conta.hidden=true;
  if(mapa?.querySelector('dialog[open]')){
   aviso.textContent='Feche primeiro o painel que está aberto no mapa.';
  }else if(mapa?.querySelector('#map-title-editor:not([hidden]),.tu-tentativa:not([hidden]),.recording,.tu-pensando')){
   aviso.textContent='Conclua a edição, o ditado ou a consulta antes de voltar.';
  }else{
   painel.close();
   return;
  }
  quadro.focus();
 }
 function navegar(e){
  const link=e.target.closest('a[href]');
  if(!link||e.defaultPrevented)return;
  if(link.matches('.brand')){
   e.preventDefault();
   fechar();
   return;
  }
  // O login não pode substituir a arena. A prévia do Pages também pode
  // oferecer o site oficial, que não pertence à origem deste painel.
  const login=link.target==='_top'&&link.origin===doc.location.origin&&link.pathname==='/signin-with-chatgpt';
  const site=!link.target&&link.origin!==doc.location.origin&&link.href==='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/mapa-mental.html';
  if(!login&&!site)return;
  e.preventDefault();
  aviso.textContent='A sincronização precisa abrir fora da partida.';
  conta.textContent=login?'Entrar em outra aba ↗':'Abrir o site em outra aba ↗';
  conta.href=link.href;
  conta.hidden=false;
  conta.focus();
 }
 abrir.addEventListener('click',()=>{
  if(quadro)return;
  quadro=doc.createElement('iframe');
  quadro.title='Mapa mental';
  quadro.src='./mapa-mental.html';
  aviso.textContent='Abrindo mapa…';
  quadro.addEventListener('load',()=>{
   aviso.textContent='';
   quadro?.contentDocument?.addEventListener('click',navegar,true);
  });
  painel.append(quadro);
  painel.showModal();
 });
 voltar.addEventListener('click',fechar);
 // Os atalhos do mapa já são tratados pelo próprio documento incorporado.
 // Não deixe P ou Esc no cabeçalho acionar os controles da arena.
 doc.defaultView.addEventListener('keydown',e=>{
  if(!painel.open||!['p','escape'].includes(e.key.toLowerCase()))return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if(e.key==='Escape'&&!e.repeat)fechar();
 },true);
 painel.addEventListener('cancel',e=>{
  e.preventDefault();
  if(doc.activeElement!==quadro)fechar();
 });
 painel.addEventListener('close',()=>{
  quadro.remove();quadro=null;
  aviso.textContent='';conta.hidden=true;conta.removeAttribute('href');
  abrir.focus({preventScroll:true});
 });
}

if(typeof document!=='undefined')prepararMapaDaPausa(document);

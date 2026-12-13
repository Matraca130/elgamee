// A tela é redesenhada em toda edição do mapa. Só o cruzamento de um
// marco do mesmo período produz um aviso. Nada é gravado nos apontamentos.
export function vigiarTempo(){
 let periodo,anterior;
 return (session,view)=>{
  if(!session||!view||view.remaining===null||view.remaining<=0||view.kind==='ready'){
   periodo=null;return null;
  }
  const etapa=session.mode==='limits'?view.phase:view.cycles;
  const chave=session.id+'/'+view.kind+'/'+etapa;
  const antes=periodo===chave?anterior:view.remaining;
  periodo=chave;
  anterior=Math.min(antes,view.remaining);
  if(!view.running)return null;
  // Ao voltar à aba, mostre só o marco mais urgente que foi atravessado.
  return [1,3,8].find(min=>antes>min*60000&&view.remaining<=min*60000)??null;
 };
}

export function preferenciasTempo(storage){
 const prefixo='atlas-mapa-tempo-';
 function ler(chave){
  try{return (storage??localStorage).getItem(prefixo+chave)!=='0'}catch{return true}
 }
 const estado={ondas:ler('ondas'),som:ler('som')};
 return {
  get ondas(){return estado.ondas},
  get som(){return estado.som},
  alternar(chave){
   const valor=!estado[chave];
   estado[chave]=valor;
   try{(storage??localStorage).setItem(prefixo+chave,valor?'1':'0')}catch{}
   return valor;
  }
 };
}

// A faixa de fundo acompanha o relógio. O aviso pontual tem sua própria
// duração para que o fim da legenda nunca corte uma onda em movimento.
export function faixaTempo(view){
 const ms=view?.remaining;
 if(!view?.running||!(ms>0&&ms<=480000))return null;
 return ms<=60000?'1':ms<=180000?'3':'8';
}

function margens(){
 const curvas=[
  'M0 50 C120 8 168 94 302 52 S490 21 610 54 S790 83 922 46 S1080 20 1200 52',
  'M0 46 C110 80 210 6 360 50 S532 77 704 45 S900 20 1032 55 S1150 62 1200 40',
  'M0 51 C135 18 194 82 335 47 S526 28 660 55 S803 88 954 45 S1110 39 1200 56'
 ];
 const ondas=curvas.map(d=>`<svg viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
  <path d="${d}" stroke-width="6" stroke-opacity=".11" vector-effect="non-scaling-stroke"/>
  <path d="${d}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
 </svg>`).join('');
 return `<div class="time-margem">${ondas}</div>`.repeat(4);
}

export function alertasTempo(preferencias){
 const legenda=document.getElementById('time-caption'),tela=document.getElementById('time-alert');
 const voz=document.createElement('div');
 voz.className='time-voz';voz.setAttribute('role','status');voz.setAttribute('aria-atomic','true');
 document.body.append(voz);
 let fim,pendente,fundo=null,aviso=null,segundos=60;
 // Mudar a duração no CSS deslocaria a posição das curvas em andamento.
 // Ajuste apenas a velocidade, mantendo a fase de cada onda.
 let ritmo=1;
 function ajustarRitmo(){
  for(const onda of tela.getAnimations?.({subtree:true})??[]){
   if(onda.animationName==='time-onda'&&onda.playbackRate!==ritmo)onda.updatePlaybackRate?.(ritmo);
  }
 }
 tela.addEventListener('animationstart',e=>{
  if(e.animationName==='time-entrada')ajustarRitmo();
 });
 function atualizar(){
  const marco=aviso??fundo;
  if(!preferencias.ondas||marco===null||document.hidden){
   if(!tela.hidden)tela.hidden=true;
   return;
  }
  if(!tela.firstElementChild)tela.innerHTML=margens();
  if(tela.dataset.marco!==marco)tela.dataset.marco=marco;
  const progresso=marco==='1'?1-segundos/60:0;
  tela.style.setProperty('--tm-urgencia',String(progresso));
  ritmo=marco==='1'?1.6+.55*progresso:marco==='3'?1.28:1;
  tela.removeAttribute('data-saida');
  if(tela.hidden)tela.hidden=false;
  else ajustarRitmo();
 }
 function fechar(){
  clearTimeout(fim);pendente=null;aviso=null;
  legenda.hidden=true;voz.textContent='';
  atualizar();
 }
 function mostrar(dados){
  if(!preferencias.ondas)return;
  if(document.hidden){pendente=dados;return}
  clearTimeout(fim);pendente=null;
  const {min,titulo,valor,etapa}=dados;
  aviso=legenda.dataset.marco=String(min);
  legenda.textContent=min?titulo+' · '+valor:'✓ '+titulo;
  voz.textContent=[titulo,valor,etapa].filter(Boolean).join('. ');
  legenda.hidden=false;
  atualizar();
  fim=setTimeout(()=>{
   if(fundo!==null){fechar();return}
   tela.setAttribute('data-saida','');
   fim=setTimeout(fechar,1200);
  },3600);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)fechar()});
 return {
  fechar,
  acompanhar(view){
   const faixa=faixaTempo(view);
   // O relógio também pode começar ou ser retomado dentro do último minuto.
   const saldo=faixa==='1'?Math.ceil(view.remaining/1000):60;
   if(fundo===faixa&&segundos===saldo)return;
   fundo=faixa;segundos=saldo;
   atualizar();
  },
  retomar(){if(pendente)mostrar(pendente);else atualizar()},
  aviso(min,valor,etapa){
   mostrar({min,titulo:min===1?'Último minuto':'Tempo restante',valor,etapa});
  },
  concluir(titulo,etapa){mostrar({min:0,titulo,etapa})}
 };
}

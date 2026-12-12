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

export function alertasTempo(){
 const tela=document.createElement('div');
 tela.id='time-alert';tela.hidden=true;
 tela.setAttribute('aria-hidden','true');
 // A camada manual também aparece sobre um diálogo aberto, sem receber
 // o foco, fechar o diálogo ou impedir cliques e toques no mapa.
 if(typeof tela.showPopover==='function')tela.setAttribute('popover','manual');
 const voz=document.createElement('div');
 voz.className='time-voz';voz.setAttribute('role','status');voz.setAttribute('aria-atomic','true');
 document.body.append(tela,voz);
 let fim,pendente;
 function fechar(){
  clearTimeout(fim);pendente=null;
  if(tela.hidden)return;
  if(tela.hasAttribute('popover')&&tela.matches(':popover-open'))tela.hidePopover();
  tela.hidden=true;tela.replaceChildren();voz.textContent='';
 }
 function mostrar(dados){
  fechar();
  if(document.hidden){pendente=dados;return}
  const {min,titulo,valor,legenda}=dados;
  tela.dataset.marco=String(min);
  tela.innerHTML=`
   <div class="time-campo">
    <div class="time-esfera">
     <div class="time-onda"></div>
     <svg viewBox="0 0 320 320" fill="none" class="time-anel" aria-hidden="true">
      <circle cx="160" cy="160" r="153" pathLength="60" stroke-width="4" stroke-dasharray=".08 .92" opacity=".46"/>
      <circle cx="160" cy="160" r="153" pathLength="12" stroke-width="9" stroke-dasharray=".028 .972" opacity=".85"/>
      <circle cx="160" cy="160" r="142" stroke-width="1" opacity=".26"/>
      <circle class="time-arco" cx="160" cy="160" r="142" pathLength="100" stroke-dasharray="100" stroke-width="2.2" stroke-linecap="round" transform="rotate(-90 160 160)"/>
      <circle cx="160" cy="18" r="4" stroke="none" fill="currentColor"/>
     </svg>
     <div class="time-centro">
      ${min?'<span class="time-chamada"></span><strong class="time-valor"></strong>':
      '<svg viewBox="0 0 40 40" class="time-check" aria-hidden="true"><path d="M5 21l10 10L35 9" pathLength="1"/></svg><strong class="time-chamada"></strong>'}
      <span class="time-legenda"></span>
     </div>
    </div>
   </div>`;
  tela.querySelector('.time-chamada').textContent=titulo;
  if(min)tela.querySelector('.time-valor').textContent=valor;
  tela.querySelector('.time-legenda').textContent=legenda;
  voz.textContent=[titulo,valor,legenda].filter(Boolean).join('. ');
  tela.hidden=false;
  if(tela.hasAttribute('popover')){
   try{tela.showPopover()}catch{tela.removeAttribute('popover')}
  }
  fim=setTimeout(fechar,min?2450:2950);
 }
 return {
  fechar,
  retomar(){if(pendente)mostrar(pendente)},
  aviso(min,valor,legenda){
   mostrar({min,titulo:min===1?'Último minuto':'Tempo restante',valor,legenda});
  },
  concluir(titulo,legenda){mostrar({min:0,titulo,legenda})}
 };
}

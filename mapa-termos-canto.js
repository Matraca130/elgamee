import {lateralTermo} from './mapa-termos-lateral.js?v=puntos-1';
import {arteTermo} from './mapa-termos-arte.js?v=aulas-1';

// A miniatura pertence à interface, fora do plano que recebe zoom e arraste.
// No ciclo, reutilizamos o lugar do ícone no cabeçalho do próprio diálogo.
export function cantoTermos({dibujar,board,indice,no,podeEspiar,expandir,rever=indice.rever,vista,ilustrarPista,simular}){
 const caixa=document.createElement('div');
 caixa.className='mt-canto';
 caixa.hidden=true;
 const botao=document.createElement('button');
 botao.type='button';
 botao.className='mt-mini';
 botao.setAttribute('aria-expanded','false');
 botao.setAttribute('aria-description','Passe o mouse ou toque para ampliar. Arraste ou use Alt e setas para fixar na lateral. Esc recolhe.');
 const previa=document.createElement('div');
 previa.className='mt-previa';
 if(!expandir)previa.setAttribute('aria-hidden','true');
 else {
  caixa.classList.add('mt-interativa');
  botao.setAttribute('aria-haspopup','dialog');
  botao.setAttribute('aria-description','Toque para estudar. Arraste ou use Alt e setas para fixar na lateral.');
  caixa.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')recolher()});
 }
 previa.hidden=true;
 caixa.append(botao,previa);
 const mapa=board.parentElement;
 mapa.append(caixa);
 const lateral=lateralTermo({board,caixa,botao,vista,recolher});
 let atual,espera,alvo,ciclo,referencia,finMini,finGrande;
 const movimento=()=>board.classList.contains('fx-active');
 const permitido=t=>t&&indice.ativo()&&!indice.oculto(t.id);
 function recolher(){
  if(previa.hidden)return;
  finGrande?.();finGrande=null;previa.hidden=true;
  botao.setAttribute('aria-expanded','false');
  previa.replaceChildren();
 }
 function ampliar(){
  if(caixa.hidden||!atual||!previa.hidden)return;
  const nome=document.createElement('span');
  nome.textContent=atual.lamina?.titulo||atual.nome;
  previa.innerHTML=atual.lamina?.imagen?.replaceAll('mini-'+atual.lamina.opciones[0].id+'-','vista-'+atual.lamina.opciones[0].id+'-')||arteTermo(atual.tipo,atual.id);
  if(!atual.lamina)finGrande=ilustrarPista?.(previa,atual,movimento());
  previa.append(nome);
  if(atual.lamina){
   const reto=document.createElement('button');
   reto.type='button';reto.lang='es';reto.textContent='Dibujar';
   reto.onclick=()=>{recolher();dibujar(atual,botao)};
   previa.append(reto);
   if(!atual.aula&&!atual.hallazgo)return abrirPrevia();
  }
  if(expandir){
   const estudar=document.createElement('button');estudar.type='button';estudar.textContent='Estudar';
   estudar.onclick=()=>{recolher();expandir(atual)};
   if(atual.hallazgo){
    const jugar=document.createElement('button');jugar.type='button';jugar.textContent='Simular';
    jugar.onclick=()=>{recolher();simular(atual)};previa.append(jugar);
    if(!atual.aula)return abrirPrevia();
   }
   previa.append(estudar);
  }
  abrirPrevia();
 }
 function abrirPrevia(){
  previa.hidden=false;
  botao.setAttribute('aria-expanded','true');
 }
 function cancelar(){
  clearTimeout(espera);alvo=null;
 }
 function limpar(){
  cancelar();recolher();lateral.limpar();referencia=null;
  caixa.hidden=true;atual=null;ciclo=null;
  finMini?.();finMini=null;botao.replaceChildren();
  if(caixa.parentElement!==mapa)mapa.append(caixa);
 }
 function atualizar(){
  caixa.classList.toggle('mt-estatico',!movimento());
  if(!permitido(atual))limpar();
 }
 function mostrar(t,dialogo=null,origem=null){
  cancelar();
  if(!permitido(t))return;
  const destino=dialogo?.querySelector('.bc-insignia')||mapa;
  recolher();
  if(caixa.parentElement!==destino)destino.append(caixa);
  ciclo=dialogo;referencia=origem;
  atual=t;
  caixa.classList.toggle('mt-estatico',!movimento());
  botao.setAttribute('aria-label',t.lamina?'Dibujar de memoria · '+t.lamina.titulo:'Miniatura · '+t.nome);
  const alternativa=t.lamina&&(t.hallazgo?'Simular':t.aula?'Explorar':'');
  botao.title=alternativa?'Dibujar de memoria · '+alternativa+' con Mayús + clic o Mayús + Enter':'';
  if(t.lamina)botao.dataset.lamina=t.lamina.opciones[0].id;
  else delete botao.dataset.lamina;
  finMini?.();botao.innerHTML=t.lamina?.imagen||arteTermo(t.tipo,t.id);
  finMini=t.lamina?null:ilustrarPista?.(botao,t,movimento());
  caixa.hidden=false;
  lateral.mostrar(origem);
 }
 // A prévia e o botão ficam no mesmo canto, fora da área de arraste.
 botao.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!e.buttons)ampliar();
 });
 if(!expandir)botao.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')recolher()});
 botao.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();
  lateral.iniciar(e);
 });
 botao.onclick=e=>{
  if(lateral.consumir(e))return;
  if(atual?.lamina&&!(e.shiftKey&&(atual.hallazgo||atual.aula))){recolher();dibujar(atual,botao);return}
  if(atual?.hallazgo&&simular){recolher();simular(atual);return}
  if(expandir&&atual){recolher();expandir(atual);return}
  if(!previa.hidden&&e.pointerType!=='mouse'){recolher();return}
  recolher();ampliar();
 };
 botao.onblur=e=>{if(!caixa.contains(e.relatedTarget))recolher()};
 botao.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.shiftKey&&atual?.lamina){
   e.preventDefault();e.stopPropagation();if(!e.repeat)botao.onclick(e);return;
  }
  lateral.teclado(e);
  if(e.key==='Enter'||e.key===' ')e.stopPropagation();
 });
 document.addEventListener('keydown',e=>{
  cancelar();
  if(e.target.closest?.('#lm-panel'))return;
  if(e.altKey&&e.key==='Enter'&&!e.isComposing&&!caixa.hidden&&atual?.lamina&&podeEspiar()&&
    (caixa.contains(e.target)||e.target.closest?.('.node')?.dataset.id===atual.lamina.nodo||e.target===board)){
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)botao.onclick(e);return;
  }
  if(expandir&&caixa.contains(e.target)&&e.key!=='Escape')return;
  if(e.key==='Escape'&&(!previa.hidden||lateral.arrastando())){
   lateral.cancelar();
   e.preventDefault();e.stopImmediatePropagation();
  }
  recolher();
 },true);
 document.addEventListener('pointerdown',e=>{
  cancelar();
  if(!caixa.contains(e.target))recolher();
 },true);
 document.addEventListener('wheel',()=>{cancelar();recolher()},{capture:true,passive:true});
 window.addEventListener('blur',()=>{cancelar();recolher();lateral.cancelar()});
 document.addEventListener('close',e=>{if(e.target===ciclo)limpar()},true);
 // Não contar uma nova confirmação, selecionar nem recriar o desenho durante
 // uma passagem rápida do mouse pelo mapa ou ao cruzar as partes do mesmo nó.
 board.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||e.buttons||!indice.ativo())return;
  const el=e.target.closest('.node:not(.draft)');
  if(!el||el.contains(e.relatedTarget)||!podeEspiar())return;
  cancelar();alvo=el;
  espera=setTimeout(()=>{
   if(alvo!==el||!el.isConnected||!podeEspiar())return;
   const t=rever(no(el.dataset.id));
   if(t&&((t.id!==atual?.id||t.lamina?.opciones[0].id!==atual?.lamina?.opciones[0].id||t.aula!==atual?.aula||t.passo!==atual?.passo||t.hallazgo?.clave!==atual?.hallazgo?.clave)||referencia?.id!==el.dataset.id))mostrar(t,null,{id:el.dataset.id});
  },260);
 });
 board.addEventListener('pointerout',e=>{
  if(alvo&&!alvo.contains(e.relatedTarget))cancelar();
 });
 new MutationObserver(()=>{
  if(['dragging','fx-hidden','fx-interacting'].some(k=>board.classList.contains(k))){
   cancelar();recolher();
  }else lateral.reposicionar();
  if(caixa.classList.contains('mt-estatico')===movimento())atualizar();
 }).observe(board,{attributes:true,attributeFilter:['class']});
 atualizar();
 return {mostrar,limpar,recolher,atualizar,lateral};
}

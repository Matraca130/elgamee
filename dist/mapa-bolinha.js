import {posicionarBolinha} from './mapa-bolinha-posicao.js?v=acoes-1';
import {ubicarAtajos} from './mapa-atajos.js?v=entrar-1';

// O menu usa os mesmos comandos e a seleção do mapa. A posição e a
// visibilidade são preferências deste dispositivo, independentes da ficha.
export function atalhosFlutuantes({area,estado,executar}){
 const raiz=document.getElementById('ba-area');
 const botao=raiz.querySelector('#ba-botao'),menu=raiz.querySelector('#ba-menu');
 const comandos=[...menu.querySelectorAll('[data-ba]')];
 const acao=k=>comandos.find(b=>b.dataset.ba===k);
 const contador=botao.querySelector('span'),resumo=menu.querySelector('small');
 const preferencia=document.getElementById('ba-exibir'),chave='atlas-bolinha-visivel-1';
 const foco=el=>el.focus({preventScroll:true});
 function posicionar(){
  if(menu.hidden)return;
  const r=botao.getBoundingClientRect();
  const limites={left:8,right:innerWidth-8,top:8,bottom:innerHeight-8};
  const {left,top}=ubicarAtajos(r,menu.offsetWidth,menu.offsetHeight,r.left<innerWidth/2,limites,[]);
  menu.style.left=left+'px';menu.style.top=top+'px';
 }
 const mover=posicionarBolinha({botao,area,mudou:posicionar});
 function fechar(voltar=false){
  menu.hidden=true;
  botao.setAttribute('aria-expanded','false');
  if(voltar)foco(botao);
 }
 function contar(n){
  contador.hidden=!n;
  contador.textContent=n>99?'99+':String(n);
  botao.setAttribute('aria-label','Bolinha de atalhos'+(n?' · '+n+(n===1?' selecionada':' selecionadas'):''));
 }
 function atualizar(){
  if(menu.hidden)return;
  const {quantidade:n,modo,desfazer,essenciais}=estado();
  acao('essenciais').querySelector('b').textContent=String(essenciais);
  resumo.textContent=n?n+(n===1?' selecionada':' selecionadas'):'Arraste a bolinha para mover';
  acao('unir').querySelector('span').textContent=modo==='unir'?'Cancelar':n>=2?'Juntar '+n:'Juntar';
  acao('unir').setAttribute('aria-label',acao('unir').textContent.trim());
  acao('multi').querySelector('span').textContent=modo==='multi'?'Sair da seleção':'Selecionar';
  acao('ligar').disabled=n>2;
  acao('desfazer').disabled=!desfazer;
  for(const b of comandos){
   if(['multi','unir','ligar','tramo'].includes(b.dataset.ba))b.setAttribute('aria-pressed',String(modo===b.dataset.ba));
  }
  posicionar();
 }
 botao.onclick=e=>{
  if(!menu.hidden){fechar(true);return}
  menu.hidden=false;
  botao.setAttribute('aria-expanded','true');
  atualizar();
  if(!e.detail)foco(comandos[0]);
 };
 for(const b of comandos)b.onclick=()=>{
  fechar(b.dataset.ba==='essenciais');
  executar(b.dataset.ba);
 };
 raiz.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();fechar(true);return}
  if(menu.hidden||e.altKey)return;
  const passo={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
  if(!passo)return;
  e.preventDefault();
  let i=comandos.indexOf(document.activeElement);
  i=i<0?0:(i+passo+comandos.length)%comandos.length;
  while(comandos[i].disabled)i=(i+1)%comandos.length;
  foco(comandos[i]);
 });
 const fora=e=>{if(!menu.hidden&&!raiz.contains(e.target))fechar()};
 document.addEventListener('pointerdown',fora,true);
 document.addEventListener('focusin',fora);
 function mostrar(){
  fechar();raiz.hidden=!preferencia.checked;
  if(!raiz.hidden)mover.atualizar();
 }
 try{preferencia.checked=localStorage.getItem(chave)!=='0'}catch{}
 preferencia.onchange=()=>{
  mostrar();
  try{localStorage.setItem(chave,preferencia.checked?'1':'0')}catch{}
 };
 document.getElementById('ba-repor').onclick=()=>{
  preferencia.checked=true;preferencia.onchange();mover.restaurar();
 };
 mostrar();
 return {contar,atualizar,fechar};
}

// Ler a ficha, inclusive os ramos recolhidos. Como o pai vem antes dos
// filhos, cada palavra herda o tema em uma única passagem pelo mapa.
export function verEssenciais({page,modal,escape,localizarPalabra}){
 const {id,nodes}=page(),centro=nodes[0],ramos=[],porId=new Map();
 for(const n of nodes){
  if(n===centro)continue;
  let ramo=porId.get(n.parent);
  if(n.parent===centro.id){
   ramo={tema:n,itens:[]};
   ramos.push(ramo);
  }else if(n.pulse)ramo.itens.push(n);
  porId.set(n.id,ramo);
 }
 const palavra=n=>'<button type="button" data-essencial="'+escape(n.id)+'"'+
  (n.forgot?' class="ba-memoria" aria-description="Na Memória"':'')+'>'+escape(n.title)+'</button>';
 const lista=ramos.filter(({tema,itens})=>tema.pulse||itens.length).map(({tema,itens})=>
  '<section><h3>'+(tema.pulse?palavra(tema):escape(tema.title))+'</h3>'+itens.map(palavra).join('')+'</section>').join('');
 const corpo=centro.pulse||lista?
  '<p>Toque em uma palavra para localizá-la no mapa.</p>'+(centro.pulse?palavra(centro):'')+
  '<div class="ba-ramos">'+lista+'</div>':
  '<p>Toque na estrela de uma palavra para ampliá-la no mapa e vê-la aqui.</p>';
 modal('Pontos essenciais','<div id="ba-leitura">'+corpo+'</div>');
 const painel=document.getElementById('ba-leitura');
 painel.onclick=e=>{
  const alvo=e.target.closest('[data-essencial]');
  if(!alvo)return;
  const atual=page();
  const n=atual.id===id&&atual.nodes.find(item=>item.id===alvo.dataset.essencial&&item.pulse);
  painel.closest('dialog').close();
  if(n)localizarPalabra(n);
 };
}

import {icon} from './mapa-icones.js';
import {botonEsencial,escalaTexto} from './mapa-tamano.js?v=acoes-1';

const botao=(id,desenho,nome,titulo=nome,attrs='')=>
 '<button type="button" data-do="'+id+'" title="'+titulo+'" aria-label="'+titulo+'" '+attrs+'>'+
 icon(desenho)+'<span>'+nome+'</span></button>';

const ferramentas=[
 ['multi','check','Várias','Selecionar várias palavras'],
 ['agrupar','folder','Agrupar','Agrupar palavras (G)'],
 ['hand','hand','Mover mapa','Mover o mapa (H)'],
 ['ciclo','cycle','Ciclo biológico'],
 ['link','link','Conectar','Conectar dois tópicos (L)'],
 ['reuse','copy','Reutilizar ramo'],
 ['organize','tree','Organizar mapa','Organizar e expandir o mapa']
];
const grupo=(nome,conteudo)=>conteudo?'<div class="ma-grupo" role="group" aria-label="'+nome+'">'+conteudo+'</div>':'';
export function outrasFerramentas(visiveis){
 return ferramentas.filter(([id])=>!visiveis.includes(id)).map(args=>botao(...args)).join('');
}

// A seleção ocupa o lugar da barra de criação. A edição direta continua junto ao campo.
export function acoesPalavra({no,ciclo,etapa,rotas,agrupar,marcas}){
 const criar=ciclo?botao('siguiente','plus','Etapa','Insertar la siguiente etapa'):
  botao('add','plus','Rama','Criar subtópico (Tab)');
 const edicao=botao('edit','edit','Editar','Editar e ver nota (Enter)');
 const avancadas=(ciclo?botao('rama-libre','plus','Rama libre','Agregar una rama sin secuencia'):'')+
  (etapa?botao('subciclo','orbit','Subciclo',(no.ciclo?'Abrir':'Crear')+' subciclo'):'')+
  botao('claves-tema','flow','Palabras','Agregar palabras en este tema (K)')+
  (rotas?botao('routes','tree','Ramas','Trazado de ramas'):'')+
  ferramentas.filter(([id])=>(id!=='agrupar'||agrupar)&&id!=='organize').map(args=>botao(...args)).join('')+
  botao('image','image','Imagem','Criar ou trocar imagem');
 const estudo=botao('explorar','flow','Explorar','Explorar las conexiones de esta palabra','aria-haspopup="dialog"')+
  botao('laminas','pen','Láminas','Láminas de memoria','aria-haspopup="dialog"')+
  botao('error','history',no.errorInicial?'Corregir':'Me equivoqué','Marcar o corregir un error','aria-controls="corregir-palabra"')+
  botao('chat','mic','Hablar con IA','Hablar con IA sobre esta rama');
 return criar+edicao+botonEsencial([no])+marcas+
  botao('secuencia','cycle','Secuencia','Secuencia desde esta palabra (S)')+
  '<button type="button" id="node-more" aria-expanded="false" aria-controls="node-options" title="Mais ações da palavra" aria-label="Mais ações da palavra">'+icon('more')+'</button>'+
  '<div id="node-options" class="ma-menu" role="group" aria-label="Mais ações da palavra" hidden>'+
  '<div class="ma-escala">Tamanho'+escalaTexto([no])+'</div>'+
  grupo('Edição',avancadas)+grupo('Estudo',estudo)+
  (no.parent?botao('delete','trash','Excluir ramo','Excluir ramo','class="danger"'):'')+'</div>';
}

export function iniciarAcoes(main){
 const tools=main.querySelector('.tools'),selecao=main.querySelector('#selection');
 const opcoes=main.querySelector('#tools-options');
 let aberto,origem;
 function fechar(foco=false){
  if(!aberto)return;
  aberto.hidden=true;
  origem.setAttribute('aria-expanded','false');
  if(foco)origem.focus({preventScroll:true});
  aberto=origem=null;
 }
 function abrir(btn){
  if(origem===btn)return fechar(true);
  fechar();
  origem=btn;
  aberto=main.querySelector('#'+btn.getAttribute('aria-controls'));
  if(aberto===opcoes){
   const visiveis=Array.from(tools.querySelectorAll('[data-do]')).filter(b=>b.offsetWidth).map(b=>b.dataset.do);
   opcoes.innerHTML=grupo('Edição',outrasFerramentas(visiveis)+botao('laminas','pen','Láminas','Láminas de memoria')+
    botao('punto-libre','plus','Punto libre','Nuevo punto libre','aria-haspopup="dialog"'));
  }
  aberto.hidden=false;
  btn.setAttribute('aria-expanded','true');
  aberto.scrollTop=0;
  if(aberto===opcoes){
   // Uma barra movida pelo aluno pode ficar junto de qualquer borda.
   const area=main.getBoundingClientRect(),r=btn.getBoundingClientRect();
   const acima=r.top-area.top-17,abaixo=area.bottom-r.bottom-17;
   opcoes.style.maxHeight=Math.max(48,acima,abaixo)+'px';
   opcoes.style.top=(acima>=abaixo?acima+6-opcoes.offsetHeight:r.bottom-area.top+11)+'px';
   opcoes.style.left=Math.max(6,Math.min(r.left-area.left-opcoes.offsetWidth/2,area.width-opcoes.offsetWidth-6))+'px';
  }
  aberto.querySelector('button:enabled')?.focus({preventScroll:true});
 }
 main.addEventListener('click',e=>{
  const btn=e.target.closest('#node-more,#tools-more');
  if(btn){abrir(btn);return}
  const acao=e.target.closest('[data-do]')?.dataset.do;
  // Ajustes repetidos de tamanho e o segundo clique de exclusão precisam do mesmo menu.
  if(aberto&&acao&&!acao.startsWith('texto-')&&acao!=='delete')fechar(true);
 });
 const fora=e=>{if(aberto&&!aberto.contains(e.target)&&!origem.contains(e.target))fechar()};
 document.addEventListener('pointerdown',fora,true);
 document.addEventListener('focusin',fora,true);
 window.addEventListener('keydown',e=>{
  if(!aberto||e.key!=='Escape'||e.isComposing)return;
  e.preventDefault();e.stopImmediatePropagation();fechar(true);
 },true);
 const medidas=new ResizeObserver(()=>{if(aberto===opcoes)fechar()});
 medidas.observe(main);medidas.observe(tools);
 return {
  fechar,
  atualizar(html,mesmoNo){
   const manter=mesmoNo&&aberto?.id==='node-options',y=manter?aberto.scrollTop:0;
   fechar();
   selecao.innerHTML=html;
   if(manter){
    const novo=selecao.querySelector('#node-more');
    if(novo){abrir(novo);aberto.scrollTop=y}
   }
  }
 };
}

import {buscar} from './mapa-revisao.js?v=pdf-curso-1';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim();
const equivalentes=new Map([
 ['transmissao','transmision'],['hospedeiro','hospedador'],['hospedeiro definitivo','hospedador definitivo'],
 ['hospedeiro intermediario','hospedador intermediario'],['prevencao','prevencion'],['vetor','vector'],
 ['vacina','vacuna'],['vacinacao','vacunacion'],['infeccao','infeccion'],['imunidade','inmunidad'],
 ['sangue','sangre'],['resposta imune','respuesta inmune'],['fezes','heces'],['ovo','huevo']
]);
for(const [pt,es] of [...equivalentes])equivalentes.set(es,pt);
const inclui=(s,k)=>k&&(' '+normal(s)+' ').includes(' '+k+' ');
export function pistas(docs,palavra,tema,pai){
 const chave=normal(palavra);
 if(!chave)return [];
 const contexto=[...new Set([tema,pai].filter(Boolean).map(normal))].filter(x=>x&&x!==chave);
 return buscar(docs,palavra,24).filter(r=>inclui(r.snippet,chave)||inclui(r.snippet,equivalentes.get(chave))).map(r=>{
  const d=docs.find(d=>d.id===r.id);
  const texto=d.title+' '+d.pages[r.page-1];
  return {...r,pdf:d.pdf,afinidade:contexto.filter(k=>inclui(texto,k)).length};
 }).sort((a,b)=>b.afinidade-a.afinidade||b.score-a.score).slice(0,5);
}

// Só trechos e referências visíveis podem ser anexados a uma pergunta.
export function fragmentosChat(docs,tema,pergunta,ramo=''){
 const consulta=[tema,ramo,pergunta.replace(/\bmorfo\b/giu,'morfología')].join(' ');
 return buscar(docs,consulta,3).map(r=>r.title+' · pág. '+r.page+'\n'+r.snippet).join('\n\n');
}

export function guiaPDF({nodes,page,docs,tema,conectado,editar,bloqueado,fontes,abrirPagina,notify}){
 const key='atlas-guia-pdf-1';
 const botoes=[...document.querySelectorAll('[data-guia-pdf]')];
 const card=document.createElement('aside');
 card.id='guia-pdf';card.hidden=true;
 card.setAttribute('aria-label','Guia do PDF');
 card.innerHTML=`<header><strong></strong><button title="Fechar" aria-label="Fechar">×</button></header>
 <small></small><p></p><button class="ler-pdf" aria-haspopup="dialog">Ler página no mapa</button>
 <footer><button>Outro trecho</button><button>Editar</button><button>+ Subtópico</button></footer>`;
 document.body.append(card);
 const [fechar,ler,mais,edit,add]=card.querySelectorAll('button');
 const trecho=card.querySelector('p');
 let ativo=false,timer,alvo;
 function ocultar(){clearTimeout(timer);card.hidden=true;alvo=null;ler.onclick=null}
 function dispensar(){if(!document.querySelector('#leitor-pdf[open]'))ocultar()}
 function ligar(on){
  ativo=on;ocultar();
  for(const b of botoes)b.setAttribute('aria-pressed',String(on));
 }
 try{ligar(localStorage.getItem(key)==='1')}catch{ligar(false)}
 for(const b of botoes)b.onclick=()=>{
  ligar(!ativo||!conectado()&&!!b.closest('header'));
  try{localStorage.setItem(key,ativo?'1':'0')}catch{}
  if(ativo&&!docs().length)fontes();
  notify(!ativo?'Guia do PDF desligado':docs().length?'Passe o mouse sobre uma palavra. Selecione um trecho para criar um subtópico.':conectado()?'Escolha um PDF para este tema.':'Conecte o acervo uma vez para começar.');
 };
 function mostrar(el){
  if(!ativo||!el.isConnected||bloqueado()){ocultar();return}
  const p=page(),n=p.nodes.find(x=>x.id===el.dataset.id);
  if(!n)return;
  const titulo=n.title,lista=docs(),pai=p.nodes.find(x=>x.id===n.parent);
  const central=tema(),raiz=n===p.nodes[0];
  let itens=pistas(lista,raiz?central:titulo,central,pai?.title);
  if(raiz&&!itens.length)itens=buscar(lista,central,5).map(r=>({...r,pdf:lista.find(d=>d.id===r.id)?.pdf}));
  let i=0;
  alvo=el;
  card.querySelector('strong').textContent=raiz?central:titulo;
  const valido=()=>ativo&&el.isConnected&&page()===p&&p.nodes.includes(n)&&n.title===titulo&&tema()===central&&!bloqueado();
  function desenhar(){
   const r=itens[i];
   card.querySelector('small').textContent=r?r.title+' · pág. '+r.page+' · '+(i+1)+'/'+itens.length:'Guia do PDF';
   trecho.textContent=r?.snippet||(lista.length?'Não encontrei essa expressão. Tente outra grafia ou escolha outro PDF.':conectado()?'Sem fonte para este tema. Escolha um PDF em Memória.':'Conecte seus PDFs em Memória para ver pistas aqui.');
   ler.hidden=!r;
   ler.onclick=r?()=>{if(valido())abrirPagina(r.id,r.page,'pt',r.snippet)}:null;
   mais.hidden=itens.length===1;mais.textContent=r?'Outro trecho':'Ver PDFs';
   add.hidden=!r;
   card.hidden=false;
   const a=el.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
   card.style.left=Math.max(8,Math.min(innerWidth-w-8,a.right+w+18<=innerWidth?a.right+10:a.left-w-10))+'px';
   card.style.top=Math.max(8,Math.min(innerHeight-h-8,a.top-24))+'px';
  }
  fechar.onclick=ocultar;
  mais.onclick=()=>{if(!itens.length){ocultar();fontes();return}i=(i+1)%itens.length;desenhar()};
  edit.onclick=()=>{if(valido())editar(n);ocultar()};
  add.onmousedown=e=>e.preventDefault();
  add.onclick=()=>{
   const sel=window.getSelection();
   const nome=trecho.contains(sel?.anchorNode)&&trecho.contains(sel?.focusNode)?sel.toString().trim().replace(/\s+/g,' '):'';
   if(valido())editar(n,itens[i],nome);
   ocultar();
  };
  desenhar();
 }
 function entrar(e){
  if(!ativo||e.buttons||e.pointerType==='touch')return;
  const el=e.target.closest('.node:not(.draft)');
  if(!el||el.contains(e.relatedTarget))return;
  clearTimeout(timer);
  if(el!==alvo)timer=setTimeout(()=>mostrar(el),480);
 }
 const sair=()=>{clearTimeout(timer);timer=setTimeout(dispensar,360)};
 nodes.addEventListener('pointerover',entrar);
 nodes.addEventListener('focusin',entrar);
 nodes.addEventListener('pointerout',e=>{
  const el=e.target.closest('.node');
  if(ativo&&el&&!el.contains(e.relatedTarget))sair();
 });
 card.onpointerenter=()=>clearTimeout(timer);
 card.onpointerleave=sair;
 card.onfocusin=()=>clearTimeout(timer);
 document.addEventListener('pointerdown',e=>{if(!card.contains(e.target))dispensar()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')dispensar()},true);
 window.addEventListener('resize',dispensar);
 document.querySelector('#source-choice').addEventListener('change',ocultar);
}

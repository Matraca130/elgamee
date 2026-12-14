import {consultarPDF} from './mapa-consulta-pdf.js?v=pdf-temas-2';
import {temasPDF} from './mapa-temas-pdf.js?v=pdf-temas-2';
import {buscar} from './mapa-revisao.js?v=pdf-curso-1';
import {ampliarPasaje,ordenarPasajes,pideForma} from './mapa-tutor-documentos.js?v=pdf-temas-2';
import {aliasRama,esCabeceraFamilia,familiaMapa,ramasMencionadas} from './mapa-familias.js?v=orden-4';
export {consultaGuiaPDF} from './mapa-guia-acervo.js?v=guia-acervo-1';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim();
const equivalentes=new Map([
 ['transmissao','transmision'],['hospedeiro','hospedador'],['hospedeiro definitivo','hospedador definitivo'],
 ['hospedeiro intermediario','hospedador intermediario'],['prevencao','prevencion'],['vetor','vector'],
 ['vacina','vacuna'],['vacinacao','vacunacion'],['infeccao','infeccion'],['imunidade','inmunidad'],
 ['sangue','sangre'],['resposta imune','respuesta inmune'],['fezes','heces'],['ovo','huevo']
]);
for(const [pt,es] of [...equivalentes])equivalentes.set(es,pt);
const inclui=(s,k)=>k&&(' '+normal(s)+' ').includes(' '+k+' ');
const contemTermo=(s,k)=>inclui(s,k)||inclui(s,equivalentes.get(k));
// Tentar primeiro uma janela que reúna o termo e o nome do ramo. O
// cabeçalho também pode estar longe do trecho em uma página comprida.
function procurar(docs,palavra,nomes,avaliar){
 const chave=normal(palavra),consulta=[palavra,...nomes].join(' ').trim();
 const consultas=nomes.length&&chave?[consulta,palavra]:[consulta];
 for(const q of consultas){
  const resultados=[];
  for(const r of buscar(docs,q,nomes.length?48:24)){
   if(chave&&!contemTermo(r.snippet,chave))continue;
   const doc=docs.find(d=>d.id===r.id);
   const afinidade=avaliar(r,doc,doc.pages[r.page-1]);
   if(afinidade>=0)resultados.push({...r,pdf:doc.pdf,afinidade});
  }
  if(resultados.length)return resultados.sort((a,b)=>b.afinidade-a.afinidade||b.score-a.score).slice(0,5);
 }
 return [];
}

export function pistas(docs,palavra,tema,pai){
 return pistasDoCaminho(docs,palavra,[tema,pai],[]);
}
function pistasDoCaminho(docs,palavra,titulos,distintos){
 const chave=normal(palavra);
 if(!chave)return [];
 const contexto=[...new Set(titulos.filter(Boolean).map(normal))].filter(x=>x&&x!==chave);
 return procurar(docs,palavra,distintos,(r,doc,pagina)=>{
  const texto=' '+normal(doc.title+' '+pagina)+' ';
  const consta=k=>texto.includes(' '+k+' ');
  if(!distintos.every(consta))return -1;
  return contexto.filter(consta).length+distintos.filter(k=>inclui(r.snippet,k)).length;
 });
}

// Em qualquer matéria, dois títulos iguais podem ter o mesmo pai imediato.
// Buscar o ancestral mais próximo que identifica o ramo escolhido.
function distinguir(p,n,caminho,ancestrais){
 const chave=normal(n.title),distintos=new Set();
 for(const outro of p.nodes){
  if(outro===n||normal(outro.title)!==chave)continue;
  const comuns=new Set(caminho(outro).slice(1).map(normal));
  const termo=ancestrais.find(k=>k&&!comuns.has(k));
  if(termo)distintos.add(termo);
 }
 return [...distintos];
}

export function pistasDoNo(docs,p,n,central,porTema){
 if(!docs.length&&!porTema)return [];
 const raiz=p.nodes[0];
 if(n===raiz){
  const itens=pistas(docs,central,central);
  return itens.length?itens:buscar(docs,central,5).map(r=>({...r,pdf:docs.find(d=>d.id===r.id)?.pdf}));
 }
 const porId=new Map(p.nodes.map(no=>[no.id,no]));
 function caminho(no){
  const termos=[];
  for(;no?.parent&&termos.length<p.nodes.length;no=porId.get(no.parent))termos.push(no.title);
  return termos;
 }
 const familia=familiaMapa(p),titulos=caminho(n);
 if(porTema){
  const ramo=titulos.slice(1,9).reverse().join(' › ');
  const temas=temasPDF({base:central,actual:n.title,ramo});
  const forma=pideForma(n.title);
  if(forma&&!temas.length)temas.push(central);
  if(forma||temas.length>1||temas.length&&!familia&&temas[0]!==central){
   const fuentes=consultarPDF({docs:porTema,base:central,actual:n.title,ramo,temas});
   if(fuentes){
    if(!fuentes.fonte)return [];
    const h=fuentes.fonte;
    return [h,...(h.complementos||[])].map(x=>({id:x.id,title:x.tema+' · '+x.titulo,page:x.pagina,snippet:x.snippet}));
   }
  }
 }
 // «Descripción general» dentro de VHH-3 continua falando de VHH-3.
 const ramos=familia?titulos.map(t=>esCabeceraFamilia(familia,t)).filter(Boolean):[];
 const id=ramos.find(k=>k!==familia)||ramos[0];
 if(!id){
  const ancestrais=titulos.slice(1).map(normal);
  const distintos=distinguir(p,n,caminho,ancestrais);
  return pistasDoCaminho(docs,n.title,[central,...ancestrais],distintos);
 }
 const geral=id===familia,cabecalho=esCabeceraFamilia(familia,n.title);
 const termos=aliasRama(familia,id).map(normal);
 if(geral)termos.push(normal(central));
 return procurar(docs,cabecalho?'':n.title,termos,(r,doc,pagina)=>{
  const mencoes=ramasMencionadas(familia,r.snippet);
  if(geral){
   // Uma descrição exclusiva de outro ramo não é uma regra da família.
   const ids=mencoes.length?mencoes:ramasMencionadas(familia,doc.title+' '+pagina);
   if(ids.length===1||cabecalho&&!termos.some(t=>inclui(r.snippet,t)))return -1;
   return Number(!mencoes.length);
  }
  if(mencoes.length)return mencoes.includes(id)?(mencoes.length===1?3:2):-1;
  if(cabecalho)return -1;
  // Uma menção fora do trecho só serve em páginas sem ambiguidade.
  const resto=ramasMencionadas(familia,pagina);
  const contexto=resto.length?resto:ramasMencionadas(familia,doc.title);
  return contexto.length===1&&contexto[0]===id?1:-1;
 });
}

// Enviar el desarrollo de cada página, no solo la ventana corta del buscador.
export function fragmentosChat(docs,tema,pergunta,ramo=''){
 const consulta=[tema,ramo,pergunta.replace(/\bmorfo\b/giu,'morfología')].join(' ');
 const forma=pideForma(pergunta);
 const hits=buscar(docs,consulta,forma?24:3);
 const lista=forma?ordenarPasajes(hits,pergunta,'',{docs,tema}).slice(0,3):hits;
 return lista.map(r=>{
  const doc=docs.find(d=>d.id===r.id);
  return r.title+' · pág. '+r.page+'\n'+(doc?ampliarPasaje(doc,r):r.snippet);
 }).join('\n\n');
}

export function guiaPDF({nodes,page,docs,porTema,tema,conectado,editar,bloqueado,fontes,abrirPagina,notify}){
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
  const titulo=n.title,lista=docs();
  const central=tema(),raiz=n===p.nodes[0];
  const itens=pistasDoNo(lista,p,n,central,porTema);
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

import {icon} from './mapa-icones.js';
import {paginaPrivada} from './mapa-revisao.js?v=pdf-curso-1';

const rotulos={
 pt:{leitor:'Texto do PDF',fechar:'Fechar leitura',anterior:'Página anterior',seguinte:'Página seguinte',
  pagina:'Página',de:'de',original:'Original ↗',externo:'Abrir PDF original em outra aba',
  vazia:'Esta página não tem texto no índice. Pode conter uma imagem.',
  ausente:'Página indisponível. Confira os PDFs conectados.'},
 es:{leitor:'Texto del PDF',fechar:'Cerrar lectura',anterior:'Página anterior',seguinte:'Página siguiente',
  pagina:'Página',de:'de',original:'Original ↗',externo:'Abrir el PDF original en otra pestaña',
  vazia:'Esta página no tiene texto en el índice. Puede contener una imagen.',
  ausente:'Página no disponible. Revisá los PDF conectados.'}
};

// A busca pode usar só um capítulo. A leitura usa o índice local completo
// com a numeração física, sem associar documentos por títulos coincidentes.
export function paginaDoIndice(docs,id,numero){
 const d=docs.find(doc=>doc.id===id);
 if(!Array.isArray(d?.pages)||!Number.isInteger(numero)||numero<1||numero>d.pages.length)return;
 const pdf=paginaPrivada(d.pdf,id);
 return {numero,total:d.pages.length,titulo:d.title,ocr:d.ocr,texto:d.pages[numero-1]||'',
  original:pdf?pdf+'#page='+numero:''};
}

function exibirTexto(area,texto,trecho){
 area.scrollTop=0;
 // O índice de busca comprime espaços e remove hifens de fim de linha.
 // Mantenha as quebras para a leitura e realce só o trecho encontrado.
 const s=texto.replace(/\u00ad/g,'').replace(/(\p{L})-\s*\n\s*(?=\p{Ll})/gu,'$1')
  .replace(/\s+/gu,m=>m.includes('\n')?'\n':' ').trim();
 const alvo=trecho?.replace(/^…\s*|\s*…$/g,'').trim();
 const pos=alvo?s.replace(/\n/g,' ').indexOf(alvo):-1;
 if(pos<0||alvo.length===s.length){area.textContent=s;return}
 const marca=document.createElement('mark');
 marca.textContent=s.slice(pos,pos+alvo.length);
 area.replaceChildren(s.slice(0,pos),marca,s.slice(pos+alvo.length));
 marca.scrollIntoView({block:'center'});
}

export function leitorPDF(documentos,notify){
 let dialogo;
 function abrirPagina(id,inicio,idioma='pt',trecho=''){
  if(dialogo?.open)return;
  const t=idioma==='es'?rotulos.es:rotulos.pt;
  const pagina=paginaDoIndice(documentos(),id,inicio);
  if(!pagina){notify(t.ausente);return}
  const origem=document.activeElement;
  const d=dialogo=document.createElement('dialog');
  d.id='leitor-pdf';d.lang=idioma==='es'?'es-AR':'pt-BR';
  d.setAttribute('aria-labelledby','leitor-titulo');
  if(origem?.getBoundingClientRect().left>innerWidth/2)d.classList.add('leitor-esquerda');
  d.innerHTML=`<div class="leitor-topo">
   <div><small>${icon('book')}${t.leitor}</small><h2 id="leitor-titulo" dir="auto"></h2></div>
   <button class="leitor-fechar" aria-label="${t.fechar}" title="${t.fechar}">${icon('close')}</button>
  </div>
  <article dir="auto" tabindex="0" autofocus></article>
  <div class="leitor-rodape">
   <form novalidate>
    <button type="button" aria-label="${t.anterior}" title="${t.anterior}">‹</button>
    <label><input type="number" inputmode="numeric" min="1" aria-label="${t.pagina}"> ${t.de} <span></span></label>
    <button type="button" aria-label="${t.seguinte}" title="${t.seguinte}">›</button>
   </form>
   <a hidden target="_blank" rel="noopener noreferrer" title="${t.externo}" aria-label="${t.externo}">${t.original}</a>
  </div>`;
  const area=d.querySelector('article'),campo=d.querySelector('input'),original=d.querySelector('a');
  const [fechar,anterior,seguinte]=d.querySelectorAll('button');
  let atual=inicio;
  d.querySelector('h2').textContent=pagina.titulo;
  if(pagina.ocr)d.querySelector('small').append(' · OCR');
  campo.max=String(pagina.total);
  d.querySelector('form span').textContent=String(pagina.total);
  function mostrar(p){
   if(!p){campo.value=String(atual);return}
   atual=p.numero;campo.value=String(atual);
   anterior.disabled=atual===1;seguinte.disabled=atual===p.total;
   original.hidden=!p.original;
   if(p.original)original.href=p.original;else original.removeAttribute('href');
   area.setAttribute('aria-label',t.pagina+' '+atual+' '+t.de+' '+p.total);
   exibirTexto(area,p.texto.trim()||t.vazia,atual===inicio?trecho:'');
  }
  const ir=n=>mostrar(paginaDoIndice(documentos(),id,n));
  anterior.onclick=()=>ir(atual-1);
  seguinte.onclick=()=>ir(atual+1);
  campo.onchange=()=>ir(campo.valueAsNumber);
  d.querySelector('form').onsubmit=e=>{e.preventDefault();ir(campo.valueAsNumber);area.focus()};
  d.onkeydown=e=>{
   e.stopPropagation();
   if(e.target!==area||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();ir(atual+(e.key==='ArrowLeft'?-1:1));
   }
  };
  fechar.onclick=()=>d.close();
  d.onclick=e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  };
  d.onclose=()=>{
   d.remove();
   if(dialogo!==d)return;
   dialogo=null;
   if(document.activeElement===document.body&&origem?.isConnected)origem.focus({preventScroll:true});
  };
  document.body.append(d);
  d.showModal();
  mostrar(pagina);
 }
 return {abrirPagina,fechar:()=>dialogo?.close()};
}

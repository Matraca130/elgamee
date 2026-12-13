import {icon} from './mapa-icones.js';
import {clave} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {caminhoTutor} from './mapa-tutor-estudo.js';
import {assinaturaEdicaoTutor,cancelarEdicaoTutor,proporEdicaoTutor} from './mapa-tutor-edicao.js';

// O tutor sugere palavras. O Atlas escolhe o destino pelo ID da conversa.
// Uma palavra comum em outro ramo pode fazer sentido aqui também.
export function titulosNovos(p,noId,titulos){
 const pai=p.nodes.find(n=>n.id===noId);
 if(!pai||!Array.isArray(titulos))return [];
 const vistos=new Set(caminhoTutor(p,pai).map(n=>clave(n.title))),novos=[];
 for(const n of p.nodes)if(n.parent===noId)vistos.add(clave(n.title));
 for(const nome of titulos){
  if(typeof nome!=='string')continue;
  const titulo=nome.trim().replace(/\s+/gu,' ');
  if(titulo.length>120||!/[\p{L}\p{N}]/u.test(titulo)||/[\p{Cc}\p{Cf}]/u.test(titulo))continue;
  const chave=clave(titulo);
  if(vistos.has(chave))continue;
  vistos.add(chave);novos.push(titulo);
  if(novos.length===3)break;
 }
 return novos;
}

export function previaNodos({page,turno,titulos,aplicar,fechar}){
 const p=page(),id=turno.no.id,pai=p.nodes.find(n=>n.id===id);
 const valido=pai&&(!turno.pagina||p.id===turno.pagina)&&pai.title===(turno.titulo??turno.no.title??pai.title);
 const nomes=valido?titulosNovos(p,id,titulos):[];
 const assinatura=assinaturaEdicaoTutor(p);
 const d=document.createElement('dialog');
 d.id='tu-previa';d.lang='es-AR';d.setAttribute('aria-labelledby','tp-titulo');
 d.innerHTML=`
  <div class="row"><h2 id="tp-titulo">${icon('flow')} Vista previa</h2>
   <button type="button" class="tp-cerrar" aria-label="Cerrar">${icon('close')}</button>
  </div>
  <p class="tp-camino" dir="auto"></p>
  <div class="tp-mapa">
   <strong dir="auto"></strong>
   <ul aria-label="Elegí los nodos que querés agregar"></ul>
  </div>
  <p class="tp-estado" role="status"></p>
  <div class="actions">
   <button type="button" class="tp-cancelar">Cancelar</button>
   <button type="button" class="tp-guardar" disabled>Agregar</button>
  </div>`;
 const $=s=>d.querySelector(s),guardar=$('.tp-guardar'),estado=$('.tp-estado');
 const aviso='El mapa cambió. Volvé a abrir la vista previa.';
 if(valido){
  const ruta=caminhoTutor(p,pai),grupos=new Map(ruta.map(n=>[n.parent,[]]));
  for(const n of p.nodes)grupos.get(n.parent)?.push(n);
  const camino=ruta.map(n=>{
   const iguales=grupos.get(n.parent).filter(m=>m.title===n.title);
   return n.title+(iguales.length>1?' ('+(iguales.indexOf(n)+1)+' de '+iguales.length+')':'');
  });
  $('strong').textContent=camino.pop();
  $('.tp-camino').textContent=camino.join(' › ');
 }
 $('.tp-camino').hidden=!$('.tp-camino').textContent;
 $('.tp-mapa').hidden=!nomes.length;
 const opcoes=nomes.map(nome=>{
  const item=document.createElement('li'),marcar=document.createElement('label');
  const campo=document.createElement('input'),rotulo=document.createElement('span');
  campo.type='checkbox';campo.checked=true;campo.onchange=atualizar;
  rotulo.dir='auto';rotulo.textContent=nome;
  marcar.append(campo,rotulo);item.append(marcar);$('ul').append(item);
  return campo;
 });
 let plano,encerrado=false;
 function desligar(){
  if(encerrado)return;
  encerrado=true;cancelarEdicaoTutor(plano);
  if(d.open)d.close();
  d.remove();fechar();
 }
 function erro(msg){
  guardar.disabled=true;
  estado.textContent=msg;estado.classList.add('tp-erro');
 }
 function atualizar(){
  if(encerrado)return;
  cancelarEdicaoTutor(plano);plano=null;
  if(!valido||assinaturaEdicaoTutor(page())!==assinatura)return erro(aviso);
  if(!nomes.length)return erro('No hay nodos nuevos para agregar en esta rama.');
  const lista=nomes.filter((_,i)=>opcoes[i].checked);
  const n=lista.length;
  guardar.textContent=n===1?'Agregar 1 nodo':n?'Agregar '+n+' nodos':'Agregar';
  guardar.disabled=!n;
  estado.classList.remove('tp-erro');
  if(!n){estado.textContent='Elegí al menos un nodo.';return}
  plano=proporEdicaoTutor(p,lista.map(titulo=>({op:'criar',pai:id,titulo})));
  if(plano.error)return erro(plano.error);
  // Os títulos e vínculos já estão na árvore. Mostre eventuais efeitos na ficha.
  estado.textContent=[...plano.items.slice(n),'Podés deshacer con Ctrl+Z.'].join(' ');
 }
 guardar.onclick=()=>{
  if(encerrado||guardar.disabled||!plano||!d.open)return;
  guardar.disabled=true;
  if(assinaturaEdicaoTutor(page())!==assinatura)return erro(aviso);
  try{aplicar(plano)}catch(e){erro(e.message||aviso);return}
  desligar();
 };
 $('.tp-cerrar').onclick=$('.tp-cancelar').onclick=d.onclose=desligar;
 d.oncancel=e=>{e.preventDefault();desligar()};
 d.onkeydown=e=>e.stopPropagation();
 atualizar();
 document.body.append(d);d.showModal();
 return {desligar,conexao(){}};
}

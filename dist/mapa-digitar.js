import {entradas} from './mapa-curso-indice.js';
import {crearTrazo} from './mapa-digitar-arte.js';
import {interpretarEscritura} from './mapa-digitar-claves.js';
import {posicionTrazo,posicionLamina} from './mapa-digitar-posicion.js?v=laminas-1';
import {projetarPalavra} from './mapa-termos-lateral.js?v=puntos-1';
import {arteTermo} from './mapa-termos-arte.js?v=aulas-1';
import {abrirPractica} from './mapa-digitar-practica.js';

// Sólo editores del mapa. Quedan fuera búsquedas, respuestas de examen y chats.
const editores='#map-title-editor,#fast-words,#speech,#pl-palabra,#pl-significado,#box #title,#box #note,#bio-ciclo #bc-nueva,#bio-ciclo input[data-campo],#bio-ciclo textarea[data-campo],#error-valor,textarea.memo-text';
const controles='#selection,#puntos-libres button,#teclas-nodo,#atajos-nodo,#tramo-bar,#mini,#ba-botao,.shelf.tools,.shelf.zoom,#fx-panel,#multi-bar,#pages,body>header,#edge-actions,#ex-flotante,#notice,#memo-pop';
// El panel lateral no usa <dialog>. La fila incluye tanto la palabra como
// Agregar. Reservarla entera evita medir cada tecla del teclado en pantalla.
const laterales='#recall .rec-head,#rec-nav,#recall .memo-row:focus-within,#recall .sheet-head,#explain .ex-row,#explain .ex-keys-top,#explain .ex-actions,#explain .rec-title,#explain textarea,#pin-speech,#review,#ex-keyboard,#ex-found,#ex-target,#ex-feedback,#ex-help,#rec-resize';
export function obstaculosEditor(campo,boton,raiz=document){
 const dialog=campo.closest('dialog'),panel=campo.closest('#recall');
 const selector=dialog?'input,textarea,button,select,summary':controles+','+(panel?laterales:'#recall');
 const barras=[];
 for(const el of (dialog||raiz).querySelectorAll(selector)){
  if(el===boton||el===campo||el.hidden)continue;
  const r=el.getBoundingClientRect();
  if(r.width&&r.height)barras.push(r);
 }
 return barras;
}
export function fragmentoActivo(campo){
 const s=campo.value||'',pos=campo.selectionStart??s.length;
 const fin=pos+(s.slice(pos,pos+120).match(/^[\p{L}\p{M}\p{N}]+/u)?.[0].length||0);
 // Una flecha empieza una etapa distinta. No se vuelve a analizar una nota entera.
 return s.slice(Math.max(0,fin-230),fin).split(/[\n→;,|]|->/u).at(-1).trimStart();
}
export function completarPista(t,texto,contexto){
 const {hallazgo:h,temas,clave}=interpretarEscritura(texto,contexto);
 // Una clase genérica (p. ej. «quiste» → Toxoplasma) también necesita
 // contexto al volver a tocar la miniatura después de cerrar el editor.
 if(!h)return t?.aula&&temas.length?{...t,elegirTema:clave}:t;
 const entrada=entradas.get(h.tema);
 const id=-(2**34+[...entradas.keys()].indexOf(h.tema)*9+h.eje*3+h.caso);
 return {...(t||{id,tipo:'livre'}),nome:entrada.titulo,hallazgo:h};
}
export function ilustrarPista(el,t,animar){
 if(!t.hallazgo)return;
 const lienzo=document.createElement('canvas');
 lienzo.setAttribute('aria-hidden','true');lienzo.className='dg-firma';
 el.replaceChildren(lienzo);
 const trazo=crearTrazo(lienzo);
 trazo.escribir(t.hallazgo.clave,t.hallazgo,animar);
 return trazo.destruir;
}

export function escrituraMapa({laminas,board,indice,canto,consultar,contexto,pausar,vista,expandir,repaso}){
 const reducido=matchMedia('(prefers-reduced-motion: reduce)');
 const movimiento=()=>board.classList.contains('fx-active')&&!reducido.matches;
 let activo=true;
 try{activo=localStorage.getItem('atlas-trazos-v1')!=='0'}catch{}
 const b=document.createElement('button');
 b.type='button';b.lang='es';b.className='dg-vivo';b.hidden=true;b.dataset.digitar='';
 b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-keyshortcuts','Alt+Enter');
 b.innerHTML='<canvas aria-hidden="true"></canvas><span class="dg-signo" hidden></span><i aria-hidden="true">↗</i>';
 const lienzo=b.querySelector('canvas'),signo=b.querySelector('.dg-signo');
 let campo,trazo,ultima,tema,anterior,frame=0,demo,escribiendo=false,modal=null,esperando=false;
 const tamano=new ResizeObserver(medir);
 function terminar(el=campo){
  if(el!==campo)return;
  if(frame)cancelAnimationFrame(frame);
  frame=0;clearTimeout(demo);esperando=false;tamano.disconnect();
  trazo?.destruir();trazo=campo=anterior=ultima=tema=null;b.hidden=true;b.remove();
  delete b.dataset.lamina;signo.replaceChildren();signo.hidden=true;lienzo.hidden=false;
 }
 function ubicar(){
  frame=0;
  if(!campo||modal||esperando)return;
  if(!campo.isConnected||campo.hidden||!campo.getClientRects().length){terminar();return}
  const vv=window.visualViewport,left=vv?.offsetLeft||0,top=vv?.offsetTop||0;
  const limites={left:left+5,top:top+5,right:left+(vv?.width||innerWidth)-5,bottom:top+(vv?.height||innerHeight)-5};
  const cajas=[],dialog=campo.closest('dialog');
  if(!dialog&&campo.id==='map-title-editor'){
   const {graph,view}=vista(),r=board.getBoundingClientRect();
   for(const item of graph?.visible||[]){
    const q=projetarPalavra(item,view);
    cajas.push({left:r.left+q.left,top:r.top+q.top,right:r.left+q.right,bottom:r.top+q.bottom});
   }
  }
  const f=campo.getBoundingClientRect(),barras=obstaculosEditor(campo,b);
  const panel=campo.closest('#recall');
  if(panel)cajas.push(panel.getBoundingClientRect());
  const obstaculos=[...barras,...cajas];
  const p=tema?.lamina?posicionLamina({campo:f,limites,obstaculos,anterior,
   ...(!dialog&&campo.id==='map-title-editor'?{...vista(),origen:board.getBoundingClientRect()}:{} )}):
   posicionTrazo({campo:f,limites,obstaculos,anterior})||posicionTrazo({campo:f,limites,obstaculos:barras,anterior});
  if(!p){b.hidden=true;return}
  const {x,y,tam}=p;b.dataset.tam=tam<42?'icono':'normal';b.dataset.lado=p.lado;
  b.style.setProperty('--dg-size',tam+'px');b.style.left=x+'px';b.style.top=y+'px';
  b.hidden=false;anterior=p;
 }
 function medir(){if(campo&&!frame&&!modal)frame=requestAnimationFrame(ubicar)}
 function digitar(el){
  if(!activo||!indice.ativo()||el?.closest?.('#lm-panel')||!el?.matches?.(editores)||modal||escribiendo)return;
  if(el.hasAttribute('data-titulo-libre'))return terminar();
  const texto=fragmentoActivo(el);
  if(!texto.trim())return terminar();
  const pista=consultar({title:texto.trim()});
  const t=laminas?.alEscribir(pista,el,texto)??pista;
  if(t&&indice.oculto(t.id))return terminar();
  if(campo!==el){
   terminar();canto.limpar();
   campo=el;(el.closest('dialog[open]')||document.body).append(b);
   trazo=crearTrazo(lienzo);tamano.observe(campo);
   const panel=el.closest('#recall');
   if(panel)for(const item of panel.querySelectorAll('.ex-row,.ex-actions,#ex-keyboard,#ex-found,#ex-target'))tamano.observe(item);
  }
  medir();
  const mover=movimiento();
  if(ultima===texto&&b.dataset.animar===String(mover))return;
  ultima=texto;tema=t;
  b.dataset.animar=String(mover);
  const elegir=!t?.lamina&&(t?.elegirTema||(!t?.hallazgo&&!t?.aula&&interpretarEscritura(texto,contexto()).temas.length>0));
  b.dataset.encontrado=elegir?'temas':t?.lamina?'lamina':t?.hallazgo?'caso':t?.aula?'aula':'libre';
  const etiqueta=elegir?'Elegir tema de la pista':t?.lamina?'Dibujar de memoria · '+t.lamina.titulo:t?.hallazgo?'Simular · '+t.nome:t?.aula?'Explorar · '+t.nome:'Probar otra palabra';
  const alternativa=t?.lamina&&(t.hallazgo?'Simular':t.aula?'Explorar':'');
  b.title=etiqueta+' · Alt + Enter'+(alternativa?' · '+alternativa+' con Mayús + clic o Alt + Mayús + Enter':'');
  b.setAttribute('aria-keyshortcuts',alternativa?'Alt+Enter Alt+Shift+Enter':'Alt+Enter');
  b.setAttribute('aria-label',etiqueta+(alternativa?' · '+alternativa+' con Alt + Mayús + Enter':''));
  clearTimeout(demo);esperando=false;signo.hidden=true;lienzo.hidden=false;
  if(t?.lamina){
   // El dibujo no se reproduce por escribir. La misma miniatura del editor
   // queda disponible para clic o Alt+Enter mientras el alumno sigue escribiendo.
   const id=t.lamina.opciones[0].id;
   // Esperar una pausa sin hacer parpadear una pista que ya estaba visible.
   if(b.dataset.lamina!==id||b.hidden){
    esperando=true;b.hidden=true;
    demo=setTimeout(()=>{esperando=false;medir()},/\s$/.test(texto)?0:380);
   }
   lienzo.hidden=true;signo.hidden=false;
   if(b.dataset.lamina!==id)signo.innerHTML=t.lamina.imagen;
   b.dataset.lamina=id;
   return;
  }
  delete b.dataset.lamina;
  trazo.escribir(texto,t?.hallazgo,mover);
  if(t&&!t.hallazgo&&t.tipo!=='livre'){
   demo=setTimeout(()=>{
    signo.innerHTML=arteTermo(t.tipo,t.id);signo.hidden=false;lienzo.hidden=true;
   },mover?260:0);
  }
 }
 // El diálogo toma el foco, pero jamás confirma o cancela una palabra pendiente.
 function abrir(fn){
  if(modal)return;
  const origen=campo,inicio=origen?.selectionStart,fin=origen?.selectionEnd,dir=origen?.selectionDirection;
  const restaurar=pausar?.();
  if(origen)origen.dataset.dgPausa="1";
  b.hidden=true;modal=true;
  function volver(){
   if(origen)delete origen.dataset.dgPausa;
   modal=null;restaurar?.();
   if(!origen||origen!==campo||!origen.isConnected||origen.hidden)return;
   if(origen.id!=='map-title-editor'){
    origen.focus({preventScroll:true});origen.setSelectionRange(inicio,fin,dir);
   }
   medir();
  }
  let d;
  try{d=fn()}finally{if(!d)volver()}
  if(!d)return;
  modal=d;d.addEventListener('close',volver,{once:true});return d;
 }
 function practicar(id,texto=''){
  return abrir(()=>abrirPractica({contexto:id??contexto(),texto,movimiento,expandir,repaso,consultar}));
 }
 function opcionesDelTermino(t){
  const h=t?.hallazgo;
  return {
   alSimular:h?()=>abrir(()=>repaso(h.tema,h)):undefined,
   alExplorar:t?.aula?()=>abrir(()=>expandir(t)):undefined
  };
 }
 function ejecutar(secundaria=false){
  if(!campo||modal)return;
  if(tema?.lamina&&!(secundaria&&(tema.hallazgo||tema.aula)))return abrir(()=>laminas.resolver(tema.lamina,campo,opcionesDelTermino(tema)));
  const h=tema?.hallazgo;
  if(h)return abrir(()=>repaso(h.tema,h));
  if(tema?.aula&&b.dataset.encontrado!=='temas')return abrir(()=>expandir(tema));
  return practicar(contexto(),ultima);
 }
 b.onpointerdown=e=>{e.preventDefault();e.stopPropagation()};
 b.onclick=e=>{e.stopPropagation();ejecutar(e.shiftKey)};
 document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.altKey||e.isComposing||escribiendo||e.target!==campo||modal)return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)ejecutar(e.shiftKey);
 },true);
 document.addEventListener('input',e=>{if(!e.isComposing)digitar(e.target)},true);
 document.addEventListener('selectionchange',()=>{
  if(campo&&document.activeElement===campo&&!modal&&!escribiendo&&fragmentoActivo(campo)!==ultima)digitar(campo);
 });
 document.addEventListener('compositionstart',e=>{
  if(!e.target.matches?.(editores))return;
  escribiendo=true;
  if(e.target===campo&&tema?.lamina){
   clearTimeout(demo);esperando=true;b.hidden=true;ultima=null;
  }
 },true);
 document.addEventListener('compositionend',e=>{escribiendo=false;digitar(e.target)},true);
 document.addEventListener('focusout',e=>{
  if(e.target!==campo||modal||e.relatedTarget===b||e.relatedTarget?.closest?.('#teclas-nodo'))return;
  escribiendo=false;terminar();
 },true);
 document.addEventListener('close',e=>{if(campo&&e.target.contains(campo))terminar()},true);
 document.addEventListener('scroll',medir,{passive:true,capture:true});
 for(const target of [window,window.visualViewport])target?.addEventListener('resize',medir);
 window.visualViewport?.addEventListener('scroll',medir);
 window.addEventListener('pagehide',()=>terminar());
 const ajustar=()=>{if(campo)digitar(campo)};
 reducido.addEventListener('change',ajustar);
 new MutationObserver(ajustar).observe(board,{attributes:true,attributeFilter:['class']});
 return {digitar,terminar,practicar,medir,abrir,opcionesDelTermino,visible:()=>!!campo,activo:()=>activo,
  habilitar(v){activo=v;if(!v)terminar();try{localStorage.setItem('atlas-trazos-v1',v?'1':'0');return true}catch{return false}}};
}

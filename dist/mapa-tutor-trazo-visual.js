import {icon} from './mapa-icones.js';
import {posicaoTutor} from './mapa-tutor-nos.js?v=relaciones-1';
import {proyectarRelacion,columnasRelacion} from './mapa-tutor-flechas.js';

export function dibujarRelacion({board,caixa,page,vista}){
 const root=document.createElement('section');
 root.id='tu-trazo';root.lang='es-AR';root.hidden=true;
 root.setAttribute('aria-label','Vista previa de relaciones');
 root.innerHTML=`
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <marker id="tt-rama" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8L2 4Z"/></marker>
    <marker id="tt-union" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8L2 4Z"/></marker>
  </defs></svg>
  <div class="tt-mapa" hidden>
   <svg width="100%" height="100%" aria-hidden="true"><g/></svg><div></div>
  </div>
  <div class="tt-resumen" role="group" aria-label="Revisar sugerencia">
   <header><strong>${icon('spark')}<span></span></strong><button type="button" class="tt-cerrar" aria-label="Descartar sugerencia" title="Descartar sugerencia">${icon('close')}</button></header>
   <p role="status" dir="auto"></p>
   <div class="tt-diagrama" hidden></div>
   <div class="tt-lista" hidden></div>
   <div class="tt-cambios" hidden></div>
   <form hidden><input aria-label="Pedir una corrección" placeholder="Ej. Mostrá solo la diferencia" autocomplete="off" required maxlength="350"><button>Probar</button></form>
   <div class="tt-aviso" role="status" hidden></div>
   <small></small>
   <footer><button type="button" class="tt-corregir">Corregir</button><button type="button" class="tt-aceptar">Aceptar</button></footer>
  </div>`;
 caixa.after(root);
 const $=q=>root.querySelector(q),capa=$('.tt-mapa'),panel=$('.tt-resumen'),lista=$('.tt-lista'),cambios=$('.tt-cambios');
 const enviar=$('form'),campo=$('form input'),salvar=$('.tt-aceptar'),editar=$('.tt-corregir'),avisoEl=$('.tt-aviso');
 const diagrama=$('.tt-diagrama'),cables=$('.tt-mapa>svg g'),puntos=$('.tt-mapa>div');
 let sesion,opciones,cuadro,fin,filas,ajustando,esquema;
 function aviso(msg){
  avisoEl.textContent=msg;avisoEl.hidden=!msg;posicionar();
 }
 function ocultar(){
  clearTimeout(fin);if(cuadro)cancelAnimationFrame(cuadro);cuadro=fin=null;
  root.hidden=true;sesion=opciones=null;campo.value='';
  diagrama.replaceChildren();lista.replaceChildren();cambios.replaceChildren();puntos.replaceChildren();cables.replaceChildren();
  board.classList.remove('tu-trazando');
 }
 function seleccionar(){
  const sel=sesion.seleccion;
  for(const [i,f] of filas.entries()){
   const activa=sel.marcada(i);
   for(const b of f.botones)b.setAttribute('aria-pressed',String(activa));
   f.linea.setAttribute('opacity',activa?'1':'.23');
   f.mini?.setAttribute('opacity',activa?'1':'.23');
   if(f.campo)f.campo.disabled=!activa||!!sesion.job;
  }
  const elegidas=sel?.elegidas()||[];
  salvar.disabled=!!sesion.job||!elegidas.length||elegidas.some(a=>a.op==='criar'&&!a.titulo.trim());
  salvar.textContent='Aceptar'+(elegidas.length?' ('+elegidas.length+')':'');
  const nombres=new Map(page().nodes.map(n=>[n.id,n.title]));
  for(const f of filas){
   const a=f.accion;
   if(a.ref)nombres.set(a.ref,a.titulo);
   const alta=a.op==='criar',origen=nombres.get(alta?a.pai:a.de),destino=alta?a.titulo:nombres.get(a.para);
   const titulo=alta?'En '+origen+' · '+destino:origen+' → '+destino;
   if(f.encabezado)f.encabezado.textContent='En '+origen;
   for(const b of f.botones){
    b.title=titulo;
    b.setAttribute('aria-label',titulo);
    const span=b.querySelector('span');
    if(span)span.textContent=alta?destino:titulo;
   }
  }
 }
 function modo(abrir,enfocar=false){
  ajustando=abrir;
  cambios.hidden=!abrir;enviar.hidden=!abrir||!opciones.conectado;
  editar.textContent=abrir?'Ver en mapa':'Corregir';
  editar.setAttribute('aria-expanded',String(abrir));
  if(abrir&&!opciones.conectado)aviso('Sin ChatGPT. Podés cambiar los títulos y elegir las flechas.');
  else aviso('');
  if(enfocar&&abrir){
   const input=enviar.hidden?cambios.querySelector('input:enabled'):campo;
   input?.focus({preventScroll:true});input?.select();
  }
 }
 function mostrar(s,op){
  const misma=sesion===s;
  sesion=s;opciones=op;filas=[];
  root.hidden=false;capa.hidden=lista.hidden=true;
  board.classList.add('tu-trazando');
  panel.style.visibility='hidden';panel.scrollTop=0;
  diagrama.replaceChildren();lista.replaceChildren();cambios.replaceChildren();puntos.replaceChildren();cables.replaceChildren();
  const acciones=s.propuesta?.acciones||[];
  $('header span').textContent=s.job?'ChatGPT · Pensando…':(s.origen||'ChatGPT')+' · Vista previa';
  $('p').textContent=s.job?'Buscando cómo se conectan las ideas…':s.propuesta?.mensaje||'';
  $('p').hidden=!$('p').textContent;
  $('small').textContent=acciones.length?s.efecto||'Tocá los nodos para elegir qué guardar.':'';
  $('small').hidden=!acciones.length;
  $('footer').hidden=!acciones.length||!!s.job;
  if(!misma||!op.editar)campo.value='';
  let ultimo;
  esquema=columnasRelacion(acciones);
  const niveles=new Map();
  for(const [i,a] of acciones.entries()){
   const alta=a.op==='criar',f={accion:a,botones:[]};
   filas.push(f);
   const linea=f.linea=document.createElementNS('http://www.w3.org/2000/svg','path');
   linea.setAttribute('class',alta?'tt-rama':'tt-union');cables.append(linea);
   function boton(texto=true){
    const b=document.createElement('button');
    b.type='button';b.className=alta?'tt-nodo':'tt-enlace';
    b.innerHTML=icon('check')+icon('plus')+(texto?'<span dir="auto"></span>':'');
    b.disabled=!!s.job;
    b.onclick=()=>{if(sesion!==s)return;s.seleccion.alternar(i);seleccionar()};
    f.botones.push(b);return b;
   }
   if(esquema&&alta)f.corto=boton();
   const nivel=niveles.get(a.pai)||0;
   if(a.ref)niveles.set(a.ref,nivel+1);
   if(alta&&!nivel&&ultimo!==a.pai){
    f.encabezado=document.createElement('div');lista.append(f.encabezado);ultimo=a.pai;
   }
   const compacto=boton();
   compacto.style.marginInlineStart=(alta?Math.min(nivel,3)*12:0)+'px';
   lista.append(compacto);
   if(alta){
    f.punto=boton();puntos.append(f.punto);
    const row=document.createElement('div'),input=f.campo=document.createElement('input');
    input.type='text';input.dir='auto';input.maxLength=120;input.value=a.titulo;
    input.setAttribute('aria-label','Corregir «'+a.titulo+'»');
    input.oninput=()=>{a.titulo=input.value.trim();seleccionar();aviso('')};
    row.append(boton(false),input);cambios.append(row);
   }else cambios.append(boton());
  }
  if(esquema){
   const nombres=new Map(page().nodes.map(n=>[n.id,n.title]));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('aria-hidden','true');diagrama.append(svg);
   esquema.extremos=new Map();
   for(const columna of esquema.columnas){
    const grupo=document.createElement('div');diagrama.append(grupo);
    let previo;
    for(const n of columna){
     if(n.padre&&n.padre!==previo&&nombres.has(n.padre)){
      const texto=document.createElement('b');texto.textContent='En '+nombres.get(n.padre);
      grupo.append(texto);previo=n.padre;
     }
     const el=n.i==null?document.createElement('b'):filas[n.i].corto;
     if(n.i==null)el.textContent=nombres.get(n.id);
     esquema.extremos.set(n.id,el);
     grupo.append(el);
    }
   }
   for(const {i} of esquema.enlaces){
    const f=filas[i];f.mini=f.linea.cloneNode(false);svg.append(f.mini);
   }
  }
  seleccionar();modo(!!op.editar);posicionar();
 }
 function ubicar(){
  cuadro=null;
  if(!sesion||root.hidden)return;
  const {graph,view,frame}=vista(),area=board.getBoundingClientRect();
  const rect=r=>({left:r.left-area.left,top:r.top-area.top,right:r.right-area.left,bottom:r.bottom-area.top});
  const visible=el=>el&&!el.hidden&&el.isConnected&&el.offsetWidth&&el.offsetHeight;
  const ancla=sesion.ancla?.()||graph.map.get(sesion.focoId)?.el;
  const w=Math.min(frame.w,board.clientWidth),h=board.clientHeight;
  const top=Math.max(6,frame.top),bottom=Math.max(top+50,h-frame.bottom);
  const a=visible(ancla)&&rect(ancla.getBoundingClientRect());
  if(!a||a.left>w||a.right<0||a.bottom<top||a.top>bottom||document.querySelector('dialog[open]')){
   panel.style.visibility='hidden';capa.hidden=true;return;
  }
  const controles=[];
  for(const el of document.querySelectorAll('#tu-menu,#tu-abrir,#map-title-editor,#selection,#atajos-nodo,#mini,button.dg-vivo,#ba-botao,#teclas-nodo,.shelf.tools,.shelf.zoom,.mt-canto')){
   if(visible(el))controles.push(rect(el.getBoundingClientRect()));
  }
  const otros=graph.visible.filter(q=>q.box).map(({box:b})=>({left:view.x+b.l*view.z,right:view.x+b.r*view.z,
   top:view.y+b.t*view.z,bottom:view.y+b.b*view.z}))
    .filter(b=>b.left<w&&b.right>0&&b.top<bottom&&b.bottom>top);
  const limites={left:7,right:w-7,top,bottom,controles,previa:true};
  panel.style.width=Math.min(ajustando?404:296,w-14)+'px';
  const acciones=sesion.propuesta?.acciones;
  const colocar=()=>{
   const alto=Math.min(panel.scrollHeight+2,bottom-top);
   const pos=posicaoTutor(a,panel.offsetWidth,alto,limites,otros,true);
   Object.assign(panel.style,{left:pos.left+'px',top:pos.top+'px',maxHeight:(pos.altura||bottom-top)+'px',visibility:'visible'});
  };
  diagrama.hidden=lista.hidden=capa.hidden=true;
  panel.classList.remove('tt-reducido');
  colocar();
  if(!acciones?.length||ajustando||sesion.job)return;
  const espacio={...limites,controles:[...controles,rect(panel.getBoundingClientRect())]};
  const mapa=proyectarRelacion({pagina:page(),acciones,graph,view,limites:espacio});
  if(mapa){
   for(const {i,left,top,width,height} of mapa.nodos){
    Object.assign(filas[i].punto.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
   }
   for(const {i,d} of mapa.flechas)filas[i].linea.setAttribute('d',d);
   capa.hidden=false;
   if(!mapa.nodos.some(({i})=>filas[i].punto.scrollHeight>filas[i].punto.clientHeight+2))return;
   capa.hidden=true;
  }
  const ancho=Math.min(w-14,esquema?.columnas.length===3?574:454);
  if(esquema&&ancho>=esquema.columnas.length*148){
   panel.classList.add('tt-reducido');
   panel.style.width=ancho+'px';diagrama.hidden=false;
   colocar();
   const origen=diagrama.getBoundingClientRect();
   for(const {i,de,para} of esquema.enlaces){
    const a=esquema.extremos.get(de).getBoundingClientRect(),b=esquema.extremos.get(para).getBoundingClientRect();
    const x=a.right-origen.left+2,y=(a.top+a.bottom)/2-origen.top;
    const u=b.left-origen.left-3,v=(b.top+b.bottom)/2-origen.top;
    const m=(x+u)/2;
    filas[i].mini.setAttribute('d','M'+x+' '+y+' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v);
   }
   return;
  }
  lista.hidden=false;colocar();
 }
 function posicionar(continua){
  if(root.hidden)return;
  if(continua===true){
   capa.hidden=true;panel.style.visibility='hidden';
   clearTimeout(fin);fin=setTimeout(()=>{fin=null;posicionar()},90);return;
  }
  if(!cuadro&&!fin)cuadro=requestAnimationFrame(ubicar);
 }
 $('.tt-cerrar').onclick=()=>opciones.descartar();
 salvar.onclick=()=>{if(!salvar.disabled)opciones.aceptar()};
 editar.onclick=()=>modo(!ajustando,true);
 enviar.onsubmit=e=>{e.preventDefault();opciones.ajuste(campo.value)};
 root.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&!e.isComposing){
   e.preventDefault();
   if(ajustando&&filas.length){modo(false);editar.focus({preventScroll:true})}
   else opciones.descartar();
  }
 };
 // No perder el foco del borrador por un toque en una línea o un botón.
 root.onpointerdown=e=>{if(e.target.closest('button'))e.preventDefault()};
 return {ocultar,mostrar,posicionar,aviso,visible:()=>!root.hidden};
}

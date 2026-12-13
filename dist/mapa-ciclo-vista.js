import {icon} from './mapa-icones.js';
import {personajes} from './mapa-estudio.js';

export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const px=n=>Math.round(n)+'px';
const centro=({x,y})=>'left:'+px(x)+';top:'+px(y);

// El menú comparte el plano de la tarjeta, fuera del botón y de su texto.
// El desplazamiento del mapa conserva la distancia entre ambos.
function situar(menu,tarjeta){
 const plano=tarjeta.parentElement,mapa=plano.parentElement;
 const r=tarjeta.getBoundingClientRect(),area=mapa.getBoundingClientRect();
 const {width:w,height:h}=menu.getBoundingClientRect();
 const left=Math.max(3,Math.min((r.left+r.right-w)/2-area.left,mapa.clientWidth-w-3));
 const eventos=Array.from(plano.querySelectorAll('.bc-evento'),b=>b.getBoundingClientRect());
 const opciones=[r.bottom+4,r.top-h-4];
 const costo=y=>Math.max(0,area.top+2-y,y+h+2-area.bottom)*100+
  eventos.filter(b=>b.left<area.left+left+w&&b.right>area.left+left&&b.top<y+h&&b.bottom>y).length;
 const top=costo(opciones[0])<=costo(opciones[1])?opciones[0]:opciones[1];
 menu.style.left=px(left);
 menu.style.top=px(top-plano.getBoundingClientRect().top);
 menu.classList.toggle('bc-arriba',top<r.top);
}

export function atajosEtapa(dlg,opciones){
 let tarjeta,menu,espera;
 function ocultar(){
  clearTimeout(espera);
  menu?.remove();
  tarjeta=menu=null;
 }
 function dentro(el){return !!el&&(tarjeta?.contains(el)||menu?.contains(el))}
 function solicitar(e){
  if(e.pointerType==='touch'||e.buttons)return;
  if(dentro(e.target)){
   if(menu)clearTimeout(espera);
   return;
  }
  const origen=e.target.closest('.bc-etapa');
  if(!origen||menu?.contains(document.activeElement))return;
  ocultar();
  tarjeta=origen;
  espera=setTimeout(()=>{
   if(!origen.isConnected||!dlg.open)return;
   const html=opciones(origen.dataset.etapa);
   if(!html)return;
   origen.insertAdjacentHTML('afterend',html);
   menu=origen.nextElementSibling;
   situar(menu,origen);
  },270);
 }
 function salir(e){
  if(!dentro(e.target)||dentro(e.relatedTarget))return;
  if(e.type==='pointerout'&&menu?.contains(document.activeElement))return;
  if(!menu){ocultar();return}
  clearTimeout(espera);
  espera=setTimeout(ocultar,210);
 }
 dlg.addEventListener('pointerover',solicitar);
 dlg.addEventListener('pointerout',salir);
 dlg.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))solicitar(e)});
 dlg.addEventListener('focusout',salir);
 return {ocultar,cerrar(){
  if(!menu)return false;
  if(menu.contains(document.activeElement))tarjeta.focus({preventScroll:true});
  ocultar();return true;
 }};
}

export function ubicaciones(total,width,height){
 // Dos columnas, bajando por la izquierda y volviendo por la derecha.
 const lista=width<545||total===1;
 const filas=lista?total:Math.ceil(total/2);
 const ancho=lista?Math.min(width-84,360):Math.min(270,Math.floor((width-162)/2));
 const margen=lista?0:Math.max(12,Math.min(66,(width-2*ancho-165)/3));
 const alto=104;
 const paso=Math.max(158,Math.min(206,(height-alto-40)/Math.max(filas-1,1)));
 const h=Math.max(height,(filas-1)*paso+alto+40);
 const inicio=(h-(filas-1)*paso)/2;
 const puntos=Array.from({length:total},(_,i)=>{
  const izq=i<filas;
  const y=izq?i:total-i-1;
  const x=lista?width/2-8:izq?margen+ancho/2:width-margen-ancho/2;
  const salto=!izq&&total-filas>1?(filas-1)/(total-filas-1):1;
  return {x,y:inicio+((!izq&&total-filas===1)?(filas-1)/2:y*salto)*paso,ancho,alto};
 });
 return {puntos,h,lista};
}
function linea(p,q,i,j,total,lista,w){
 const dx=q.x-p.x,dy=q.y-p.y;
 const normal=j===i+1||i===total-1&&j===0;
 const vertical=dx===0;
 const ajuste=total===2?(i?1:-1)*19:total===3&&!vertical?(i===1?14:-14):0;
 let d,x=(p.x+q.x)/2,y=(p.y+q.y)/2,espacio=146,extra=!normal;
 if(vertical&&normal&&(!lista||j===i+1)){
  x+=ajuste;
  d=`M${x} ${p.y+Math.sign(dy)*p.alto/2} V${q.y-Math.sign(dy)*(q.alto/2+5)}`;
  espacio=Math.min(p.ancho+18,270);
 }else if(!vertical&&normal){
  const a=p.x+Math.sign(dx)*p.ancho/2,b=q.x-Math.sign(dx)*(q.ancho/2+5);
  d=`M${a} ${p.y+ajuste} C${x} ${p.y+ajuste} ${x} ${q.y+ajuste} ${b} ${q.y+ajuste}`;
  y+=ajuste;espacio=Math.abs(b-a)-22;
 }else if(vertical){
  const lado=lista?1:p.x<w/2?1:-1;
  // El centro de esta curva queda a 3/4 del desvío. Dejar espacio para
  // media etiqueta y para el rótulo de la flecha vertical de la columna.
  const vx=p.x+lado*p.ancho/2,via=lista?w-16:vx+lado*(84+6*((i+j)%4));
  d=`M${vx} ${p.y} C${via} ${p.y} ${via} ${q.y} ${vx+lado*5} ${q.y}`;
  x=(vx+3*via)/4;espacio=lista?28:95;
 }else{
  const s=Math.sign(dx),a=p.x+s*p.ancho/2,b=q.x-s*(q.ancho/2+5);
  const offset=dy===0?38:0;
  d=`M${a} ${p.y} C${x} ${p.y+offset} ${x} ${q.y+offset} ${b} ${q.y}`;
  y+=offset*.75;espacio=Math.abs(b-a)-22;
 }
 return {d,x,y,espacio,extra};
}
const flecha=(id,color)=>`<marker id="bc-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 L2 5Z" fill="${color}"/></marker>`;
export function dibujar(el,p,ancla,actual,conectando,ocultas){
 const {etapas,enlaces}=ancla.ciclo;
 const nodes=new Map(p.nodes.map(n=>[n.id,n])),faltan=new Set((p.olvidos||[]).filter(o=>!o.text).map(o=>o.topic));
 const w=el.clientWidth;
 if(!w)return;
 const {puntos,h,lista}=ubicaciones(etapas.length,w,el.clientHeight);
 const indices=new Map(etapas.map((e,i)=>[e.id,i]));
 const libres=new Map();
 if(!ocultas&&!conectando){
  for(const n of p.nodes)if(indices.has(n.parent))libres.set(n.parent,(libres.get(n.parent)||0)+1);
 }
 const caminos=[],textos=[];
 for(const {de,a,texto} of enlaces){
  const i=indices.get(de),j=indices.get(a);
  const lineaActual=linea(puntos[i],puntos[j],i,j,etapas.length,lista,w);
  const {d,x,y,extra,espacio}=lineaActual;
  const activa=de===actual&&!conectando;
  const tipo=activa?'foco':extra?'rama':'base';
  const color=activa?'#70f4d7':extra?'#f3b1ee':'#8b9fca';
  caminos.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${activa?2.8:2.1}" ${extra?'stroke-dasharray="6 4"':''} marker-end="url(#bc-${tipo})"/>`);
  if(texto&&(!extra||activa)&&!ocultas&&!conectando&&espacio>48){
   textos.push(`<button class="bc-evento ${tipo}" style="${centro({x,y})};max-width:${px(espacio)}" data-evento="${de}" data-fin="${a}" title="${esc(texto)}" aria-label="Transición de ${i+1} a ${j+1} · ${esc(texto)}">${esc(texto)}</button>`);
  }
 }
 const tarjetas=etapas.map((et,i)=>{
  const n=nodes.get(et.id),pt=puntos[i],actualizada=actual===et.id,oculta=ocultas&&!ocultas.has(et.id);
  const tags=oculta?'':(et.infectante?'<b class="bc-inf">Infectante</b>':'')+(et.diagnostica?'<b class="bc-diag">Diagnóstica</b>':'');
  const detalle=oculta?'':esc([et.lugar,et.hospedador].filter(Boolean).join(' · '));
  const nombre=oculta?'¿Qué sigue?':esc(n.title);
  const marcas=oculta?'':(n.forgot?icon('flag'):'')+(faltan.has(n.id)?'<i>'+icon('doubt')+'</i>':'');
  const total=!oculta&&!conectando&&n.ciclo?.etapas.length;
  const cantidad=(libres.get(n.id)||0)-(total||0);
  const ramas=cantidad>0?'<span class="bc-cantidad-libre">'+icon('tree')+cantidad+(cantidad===1?' rama libre':' ramas libres')+'</span>':'';
  const rotulo=total?'Abrir subciclo de '+nombre+' · '+total+(total===1?' etapa':' etapas'):'';
  const acceso=total?`<button type="button" class="bc-atajo" data-bc="subciclo" data-id="${et.id}" style="${centro({x:pt.x-pt.ancho/2+29,y:pt.y+21})}" aria-label="${rotulo}" title="${rotulo}">${icon('cycle')}<span>${total}</span></button>`:'';
  return `<button class="bc-etapa ${oculta?'bc-oculta':total?'bc-con-sub':''}" style="${centro(pt)};width:${px(pt.ancho)};height:${px(pt.alto)}" data-etapa="${et.id}" aria-pressed="${actualizada}" title="${nombre}${detalle?' · '+detalle:''}" ${conectando&&actualizada?'disabled':''}>
   <span class="bc-nro">${i+1}</span><span class="bc-texto"><strong>${nombre}</strong>${detalle?'<span>'+detalle+'</span>':''}${tags?'<span class="bc-tags">'+tags+'</span>':''}</span>
   ${marcas?'<span class="bc-marcas">'+marcas+'</span>':''}${ramas}</button>${acceso}`;
 }).join('');
 const f=personajes.get(p.personaje);
 const hayCruces=enlaces.some(({de,a})=>indices.get(a)!==(indices.get(de)+1)%etapas.length);
 const centroLibre=!lista&&etapas.length>=4&&!hayCruces;
 const medio=centroLibre?`<div class="bc-orbita" style="${centro({x:w/2,y:h/2})}">${f?'<img src="./'+f.imagen+'" alt="">':icon('cycle')}</div>`:'';
 el.innerHTML=`<div class="bc-plano" style="height:${px(h)}">
  ${medio}<svg class="bc-trazos" width="${w}" height="${h}" aria-hidden="true"><defs>${flecha('base','#8b9fca')}${flecha('rama','#f3b1ee')}${flecha('foco','#70f4d7')}</defs>${caminos.join('')}</svg>
  ${textos.join('')}${tarjetas}</div>`;
}

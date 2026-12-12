import {accionEsencial} from './mapa-tamano.js?v=essencial-1';
import {find,clamp} from './mapa-modelo.js';
import {esCiclo} from './mapa-ciclo-plantillas.js';

// Un detalle es hijo de la etapa. La siguiente etapa comparte su padre.
export function destinoDelBoton(p,id,etapa){
 const n=find(p,id);
 if(!n)return;
 if(!etapa)return {padre:n};
 const padre=find(p,n.parent);
 if(padre?.ciclo?.etapas.some(e=>e.id===id))return {padre,desde:id};
 if(n.ciclo||esCiclo(n)&&!p.nodes.some(t=>t.parent===id))return {padre:n,desde:''};
}

// Medidas de pantalla. El botón conserva el tamaño incluso en un mapa alejado.
export function ubicarAtajos(rect,w,h,derecha,area,otros,ancla=rect,eje=h/2){
 const x=(ancla.left+ancla.right)/2,y=(ancla.top+ancla.bottom)/2;
 const izq=[rect.left-w-4,y-eje],der=[rect.right+4,y-eje];
 const lugares=[derecha?der:izq,derecha?izq:der,[x-w/2,rect.bottom+5],[x-w/2,rect.top-h-5]];
 let mejor,costo=Infinity;
 for(const [a,b] of lugares){
  const left=clamp(a,area.left,area.right-w),top=clamp(b,area.top,area.bottom-h);
  const cruce=r=>Math.max(0,Math.min(left+w,r.right)-Math.max(left,r.left))*
   Math.max(0,Math.min(top+h,r.bottom)-Math.max(top,r.top));
  const total=cruce(rect)*50+otros.reduce((sum,r)=>sum+cruce(r),0)+Math.abs(left-a)+Math.abs(top-b);
  if(total<costo){mejor={left,top};costo=total}
  if(!total)break;
 }
 return mejor;
}

export function atajosDelMapa({board,barra,page,activo,crear,seleccionar,obstaculos,destacar,enBorrador}){
 const mas=barra.querySelector('[data-atajo="palabra"]'),paso=barra.querySelector('[data-atajo="etapa"]');
 const estrella=barra.querySelector('[data-atajo="esencial"]');
 const asa=barra.querySelector('[data-atajo="mover"]');
 let espera;
 function ocultar(){
  clearTimeout(espera);barra.hidden=true;
  delete barra.dataset.id;
 }
 function mostrar(el){
  clearTimeout(espera);
  if(!activo()||el.classList.contains('draft'))return ocultar();
  const id=el.dataset.id,p=page(),n=find(p,id);
  if(!n)return ocultar();
  if(barra.dataset.id===id)return;
  barra.dataset.id=id;
  const destino=destinoDelBoton(p,id,true),detalle=destino&&destino.padre!==n;
  const grupo=el.classList.contains('gv-destino');
  barra.classList.toggle('grupo',grupo);
  if(grupo)barra.style.setProperty('--gv-saida',el.style.getPropertyValue('--gv-saida'));
  else barra.style.removeProperty('--gv-saida');
  const columna=grupo&&!destino;
  barra.classList.toggle('columna',columna);
  paso.hidden=!destino;
  mas.hidden=!grupo&&!!destino&&!detalle;
  const titulo=(b,texto)=>{
   b.title=texto;b.setAttribute('aria-label',texto+' · '+n.title);
  };
  estrella.hidden=enBorrador();
  estrella.setAttribute('aria-pressed',String(!!n.pulse));
  estrella.classList.toggle('en-memoria',!!n.forgot);
  titulo(estrella,accionEsencial(n.pulse));
  titulo(asa,'Clic para seleccionar o arrastrá para mover');
  titulo(mas,grupo?'Adicionar palavra ao grupo':detalle?'Agregar detalle':'Agregar palabra clave');
  if(grupo)mas.title=mas.getAttribute('aria-label');
  titulo(paso,detalle?'Insertar etapa a continuación':'Agregar etapa al final');
  barra.hidden=false;
  const area=board.getBoundingClientRect(),r=el.getBoundingClientRect();
  const rect={left:r.left,right:r.right,top:r.top,bottom:r.bottom};
  // Dejar libres los controles que sobresalen del nodo.
  for(const b of el.querySelectorAll('.fold,.flag,.miss-node,.wire-shortcut')){
   const t=b.getBoundingClientRect();
   if(!t.width&&!t.height)continue;
   rect.left=Math.min(rect.left,t.left);rect.right=Math.max(rect.right,t.right);
   if(grupo||b.classList.contains('wire-shortcut')){rect.top=Math.min(rect.top,t.top);rect.bottom=Math.max(rect.bottom,t.bottom)}
  }
  const ancla=grupo?el.querySelector('.gv-linha')?.getBoundingClientRect():r;
  const limites={left:area.left+4,top:area.top+4,right:area.right-4,bottom:area.bottom-4};
  const otros=obstaculos(id,area);
  // La tecla + queda a la altura del nombre, con el asa debajo.
  // En el lado que apunta al centro suele haber más espacio libre.
  const derecha=el.classList.contains('right')||!n.parent;
  const eje=columna?mas.offsetTop+mas.offsetHeight/2:barra.offsetHeight/2;
  const {left,top}=ubicarAtajos(rect,barra.offsetWidth,barra.offsetHeight,
   columna?!derecha:derecha,limites,otros,ancla,eje);
  barra.style.left=left-area.left+'px';barra.style.top=top-area.top+'px';
  barra.classList.toggle('antes',left<rect.left);
 }
 function salir(){clearTimeout(espera);espera=setTimeout(ocultar,270)}
 board.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||e.buttons)return;
  if(barra.contains(e.target)){clearTimeout(espera);return}
  const el=e.target.closest('.node');
  if(el)mostrar(el);
  else if(!barra.hidden)salir();
 });
 board.addEventListener('pointerleave',salir);
 barra.addEventListener('pointerleave',salir);
 barra.addEventListener('click',e=>{
  const boton=e.target.closest('[data-atajo]');
  if(!boton||barra.hidden||!activo())return;
  const id=barra.dataset.id;
  if(boton===asa){if(!e.detail)seleccionar(id);return}
  if(boton===estrella){
   const n=find(page(),id);
   ocultar();
   if(n)destacar(n);
   return;
  }
  const destino=destinoDelBoton(page(),id,boton===paso);
  if(destino&&boton===mas&&barra.classList.contains('grupo'))destino.noGrupo=true;
  ocultar();
  if(destino)crear(destino);
 });
 return {ocultar};
}

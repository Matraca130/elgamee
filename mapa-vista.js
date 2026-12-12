import {clamp} from './mapa-modelo.js';

// Al salir de un ciclo largo interesa una etapa, no la altura de todo el árbol.
export function centrarEtapa(view,q,frame){
 const ancho=Math.max(1,frame.w-32),alto=Math.max(1,frame.h-frame.top-frame.bottom-16);
 const z=Math.max(.8,Math.min(Math.max(view.z,1),ancho/q.w,alto/q.h));
 return {x:frame.cx-q.x*z,y:frame.cy-q.y*z,z};
}

// Ao distribuir os irmãos, o tópico de origem pode mudar de coordenadas no
// mapa. Compense esse deslocamento na vista, sem gravar offsets nos tópicos.
export function anchorBranch(view,before,after){
 if(!Number.isFinite(before?.x)||!Number.isFinite(after?.x))return view;
 return {x:view.x+(before.x-after.x)*view.z,y:view.y+(before.y-after.y)*view.z,z:view.z};
}

// Só percorra a distância que falta até a borda. Se o título for maior que
// a área disponível, mantenha o início legível sem mudar a escala.
export function revealWord(view,word,area){
 const shift=(start,end,low,high)=>clamp(0,low-start,Math.max(low-start,high-end));
 return {
  x:view.x+shift(word.left,word.right,area.left,area.right),
  y:view.y+shift(word.top,word.bottom,area.top,area.bottom),
  z:view.z
 };
}

// Mesmo com o mapa distante o campo de digitação permanece legível.
export function areaDoRascunho(label,area){
 const x=(label.left+label.right)/2,y=(label.top+label.bottom)/2;
 const w=Math.min(Math.max(144,label.width+26),Math.max(1,area.right-area.left-16));
 const h=Math.max(36,label.height+6);
 return {left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2};
}

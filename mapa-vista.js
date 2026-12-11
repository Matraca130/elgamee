import {clamp} from './mapa-modelo.js';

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

// O campo cede espaço ao ramo, e não o contrário. Evite trocar de posição
// entre palavras enquanto o campo não cobrir o pai nem o último tópico.
export function editorPosition(area,width,height,targets,previous){
 const {left,top}=area,right=Math.max(left,area.right-width),bottom=Math.max(top,area.bottom-height);
 const center=(left+right)/2;
 const positions=[previous,{x:center,y:bottom},{x:left,y:bottom},{x:right,y:bottom},
  {x:center,y:top},{x:left,y:top},{x:right,y:top}].filter(Boolean);
 const clear=(p,r)=>p.x+width+10<=r.left||p.x>=r.right+10||p.y+height+10<=r.top||p.y>=r.bottom+10;
 const options=positions.filter(p=>p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom);
 return options.find(p=>targets.every(r=>clear(p,r)))||
  options.find(p=>clear(p,targets[0]))||options[0];
}

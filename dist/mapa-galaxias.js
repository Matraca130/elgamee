import {textura} from './mapa-texturas.js?v=cielos-2';
import {proyectarDisco} from './mapa-paralaje.js?v=cielos-2';

// El horizonte puede montarse en un turno libre después de abrir la página.
const fondos=new WeakMap();
const discos=[
 {lado:205,forma:'anular',semente:137,bracos:2,volta:3.46,nevoa:'#5169c1',gas:'#8bd2ff',centro:'#ffcc9e'},
 {lado:122,forma:'irregular',semente:509,bracos:3,volta:-2.74,nevoa:'#24537b',gas:'#75f2d6',centro:'#e1e4ff'}
];

export function situar(marco,{x,y}){
 const sistema=marco.classList?.contains('sistema');
 const planeta=sistema||marco.classList?.contains('planetas');
 // Separar los planetas del minimapa y de la barra en pantallas bajas.
 const borde=sistema?'min(11vw,15vh,170px)':'min(7.2vw,11vh,114px)';
 const izq=x*100+'%',arriba=y*100+'%';
 marco.style.left=planeta&&x<.35&&y>.65?'max('+izq+',min(26%,calc(192px + '+borde+')))':izq;
 marco.style.top=planeta&&y<.35?'max('+arriba+',min(26%,136px))':arriba;
}
export function distribuirDisco(marco,tela,perfil){
 situar(marco,perfil);
 proyectarDisco(marco,tela,perfil.angulo,perfil.inclinacion,perfil.diametro,Math.sign(perfil.volta));
 const ctx=tela.getContext('2d');
 if(ctx)textura(ctx,'disco',perfil);
}

export function distribuirFondo(capa,plan){
 if(!capa)return;
 fondos.set(capa,plan);
 for(const [i,marco] of Array.from(capa.children).entries()){
  distribuirDisco(marco,marco.firstElementChild,plan.discos[i+1]);
 }
}
export function galaxiasMapa(capa){
 capa.setAttribute('aria-hidden','true');
 const doc=capa.ownerDocument;
 for(const [i,disco] of discos.entries()){
  const tela=doc.createElement('canvas');
  tela.width=tela.height=disco.lado*(doc.defaultView?.innerWidth<640?2:3);
  const ctx=tela.getContext('2d');
  if(!ctx)continue;
  const moldura=doc.createElement('div');
  moldura.append(tela);capa.append(moldura);
  const perfil=fondos.get(capa)?.discos[i+1];
  if(perfil)distribuirDisco(moldura,tela,perfil);
  else{
   proyectarDisco(moldura,tela,(i?16:-32)*Math.PI/180,i?.78:.51,1,i?-1:1);
   textura(ctx,'disco',disco);
  }
 }
}

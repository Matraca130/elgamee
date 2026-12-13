import {textura} from './mapa-texturas.js?v=volume-1';

import {proyectarDisco} from './mapa-paralaje.js?v=volume-1';

// Una sola proyección para el disco y sus estrellas.
const discos=[
 {lado:205,forma:'anular',semente:137,bracos:2,volta:3.46,nevoa:'#5169c1',gas:'#8bd2ff',centro:'#ffcc9e'},
 {lado:122,forma:'irregular',semente:509,bracos:3,volta:-2.74,nevoa:'#24537b',gas:'#75f2d6',centro:'#e1e4ff'}
];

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
  proyectarDisco(moldura,tela,(i?16:-32)*Math.PI/180,i?.78:.51,1,i?-1:1);
  textura(ctx,'disco',disco);
 }
}

import {textura} from './mapa-texturas.js?v=solar-2';

// O disco é pintado de frente uma vez. Cada moldura inclina o plano enquanto
// só a textura interna gira, de modo que o eixo da galáxia permanece estável.
const discos=[
 {lado:205,semente:137,bracos:2,volta:3.46,nevoa:'#5169c1',gas:'#8bd2ff',centro:'#ffcc9e'},
 {lado:122,semente:509,bracos:3,volta:-2.74,nevoa:'#7850b5',gas:'#a9caff',centro:'#e1e4ff'}
];

export function galaxiasMapa(capa){
 capa.setAttribute('aria-hidden','true');
 const doc=capa.ownerDocument;
 for(const disco of discos){
  const tela=doc.createElement('canvas');
  tela.width=tela.height=disco.lado*(doc.defaultView?.innerWidth<640?2:3);
  const ctx=tela.getContext('2d');
  if(!ctx)continue;
  textura(ctx,'disco',disco);
  const moldura=doc.createElement('div');
  moldura.append(tela);capa.append(moldura);
 }
}

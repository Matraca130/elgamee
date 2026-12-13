import trichinella from './trichinella.js';
import taenia from './taenia.js';
import echinococcus from './echinococcus.js';

export const formas = [trichinella,taenia,echinococcus];
export const fichas = {
  trichinella:{
    nome:'Trichinella spiralis', apelido:'Trichinella', local:'Músculo estriado', cor:'#f39c85',
    acao:'Mire e dê um soco de fibra. Esquive com as pernas para carregar o próximo soco.',
    corpo:'A espiral clara permanece visível enquanto as fibras formam punhos e pés.',
    fundo:'./arte/musculo.webp',
    perguntas:[
      ['Em que tecido a larva de Trichinella se enrola?','Músculo estriado esquelético','Epitélio intestinal','Tecido ósseo'],
      ['Qual forma aparece enrolada no músculo?','A larva','O ovo','O adulto'],
      ['Onde vive a forma adulta de Trichinella?','No intestino delgado','No músculo esquelético','No pulmão']
    ]
  },
  taenia:{
    nome:'Taenia solium', apelido:'Tênia', local:'Intestino delgado · forma adulta', cor:'#ffbc78',
    acao:'Dispare lâminas pelas proglotes. Dê a volta no alvo e recolha a fita com o especial.',
    corpo:'A cabeça guia uma fita de segmentos achatados. A forma adulta vive no intestino humano.',
    fundo:'../arena-jejuno.webp',
    perguntas:[
      ['Como se chamam os segmentos que formam a fita da tênia adulta?','Proglotes','Vesículas-filhas','Fibras musculares'],
      ['Em que local vive a Taenia solium adulta no hospedeiro humano?','Intestino delgado','Fígado','Músculo esquelético'],
      ['Qual é a forma larvária de Taenia solium encontrada nos tecidos?','Cisticerco','Cisto hidático','Proglote adulta']
    ]
  },
  echinococcus:{
    nome:'Echinococcus granulosus', apelido:'Echinococcus', local:'Fígado · cisto hidático', cor:'#96e2d8',
    acao:'Toque para disparar. Segure e solte para lançar um orbe maior. O especial rompe o orbe em voo.',
    corpo:'A parede perolada protege o corpo de olhos azuis. O orbe se forma à sua frente.',
    fundo:'../arena-hepatica.webp',
    perguntas:[
      ['Qual estrutura inspirou a esfera deste personagem?','Cisto hidático','Proglote','Ovo embrionado'],
      ['O que pode se formar dentro do cisto hidático?','Vesículas-filhas','Proglotes adultas','Fibras musculares'],
      ['Qual camada origina as vesículas e outras estruturas internas do cisto?','Membrana germinativa','Camada laminada','Cápsula fibrosa externa']
    ]
  }
};

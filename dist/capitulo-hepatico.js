import { hepaticGuide } from './guia-hepatica.js';

export const hepaticChapter = {
 id:'hepatites', title:'Fígado · Hepatites', short:'Fígado', topic:'Hepatites',
 group:'Atlas Viral · Fase hepática',
 lead:'Proteja um viajante ferido e reúna pistas de sorologia para descobrir quem chegou ao fígado com você.',
 canto:'Quinto círculo · Ira no Estige',
 passage:'Passagem do Estige',
 practice:[...Object.values(hepaticGuide.profiles),...Object.values(hepaticGuide.genes),
  hepaticGuide.morphology,hepaticGuide.vaccination,hepaticGuide.hepatitisA,hepaticGuide.epidemiology],
 stages:[
  {
   key:'margem', name:'Margem do Estige', art:0, rx:307, ry:284,
   spawn:{x:0,y:170}, x:8, y:434, exit:{x:5,y:604}, tone:'#edab72',
   label:'Arquivo sinusoidal', boss:'watch',
   targets:[[-146,286],[134,299],[-103,410]],
   caption:'Encontre um viajante ferido entre os hepatócitos e recolha a primeira pista.',
   task:'Aproxime-se do viajante e abra caminho até o arquivo sinusoidal.',
   ally:{x:-73,y:197,r:25,label:'Viajante ferido',
    line:'A sentinela me atingiu na travessia. Minha ficha ficou do outro lado. Se abrir caminho, ainda consigo chegar ao arquivo.'},
   lancetas:[{x:37,y:279},{x:-97,y:338,phase:.72},{x:127,y:390,phase:1.44}],
   study:{x:158,y:224,tone:'#ffe1a3',label:'Caso comparativo',
    hint:'Caso comparativo · à direita da entrada',questions:[hepaticGuide.hepatitisA,hepaticGuide.epidemiology]}
  },
  {
   key:'tribunal', name:'Tribunal do Estige', art:1, rx:316, ry:290,
   spawn:{x:0,y:168}, x:0, y:445, tone:'#ef9cb0',
   label:'Arquivo de sorologia', boss:'lungs',
   targets:[[-154,288],[153,291],[-118,450],[121,437]],
   caption:'Compare os marcadores no arquivo e enfrente a defesa do lóbulo hepático.',
   task:'Reúna os registros espalhados entre os hepatócitos e procure o arquivo de sorologia.',
   ally:{x:0,y:363,r:25,label:'Viajante ferido'},
   reveal:{speaker:'Dane',
    line:'Dane é o meu nome. Esses marcadores são da hepatite B. Eu sou o vírus que a sentinela estava procurando.',
    objective:'Encontre o viajante no arquivo para ler o registro de sorologia.'},
   lancetas:[{x:-55,y:278},{x:48,y:337,phase:.72},{x:-139,y:374,phase:1.44},
    {x:151,y:489,phase:2.16}],
   study:{x:164,y:356,tone:'#ffe1a3',label:'Posto de profilaxia',
    hint:'Posto de profilaxia · à direita do arquivo',afterReveal:true,
    questions:[hepaticGuide.vaccination,hepaticGuide.profiles.vaccinated]}
  }
 ],
 bosses:{
  watch:{name:'Sentinela sinusoidal',x:-12,y:500,health:103,r:27,speed:44,wave:86,rank:1,
   cue:'A sentinela fechou o arquivo. Saia do círculo antes do pulso.'},
  lungs:{name:'Macrófago de Kupffer',x:34,y:520,health:165,r:39,speed:48,wave:108,rank:3,
   pressure:{duration:2.4,speedFactor:.78},
   cue:'O macrófago avança entre os pulsos de anticorpos. Saia dos anéis e use o dash para cruzar as poças.'}
 },
 win:'Você leu a sorologia, descobriu a identidade de Dane e atravessou a defesa do fígado. +25 moedas.',
 loss:'A defesa hepática conteve o vírus.'
};

export const hepaticLabStage = {
 key:'bancada-hepatica', name:'Bancada hepática', art:1, rx:316, ry:290,
 spawn:{x:0,y:380}, x:0,y:550, tone:'#ef9cb0', label:'Alvos da bancada',
 task:'Mire nos hepatócitos. A lanceta à direita permite testar a defesa.',
 targets:[[-132,380],[132,380],[65,326]],
 lancetas:[{x:116,y:510,phase:.55}]
};

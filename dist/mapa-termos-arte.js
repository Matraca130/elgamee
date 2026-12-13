// Todos os desenhos cabem no mesmo quadro e podem aparecer várias vezes
// na página. Não há IDs globais, referências externas ou texto do mapa.
const linha=(d,cor,w,extra='')=>`<path d="${d}" stroke="${cor}" stroke-width="${w}" ${extra}/>`;
const forma=(d,cor)=>`<path d="${d}" fill="${cor}"/>`;
const ponto=(x,y,r,cor)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;
const mover=(classe,arte,ms=0)=>`<g class="mt-art-${classe}"${ms?' style="animation-delay:'+ms+'ms"':''}>${arte}</g>`;
const em=(transform,arte)=>`<g transform="${transform}">${arte}</g>`;
const repetir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const menta='#76f9d6',creme='#ffedd6',ouro='#ffca65',gelo='#cef7ff',marinho='#18243e';
const brilho=(x,y)=>em(`translate(${x} ${y})`,forma('M0-7 Q1-1 6 0 Q1 1 0 7 Q-1 1-6 0Q-1-1 0-7',creme));

// O trajeto luminoso percorre uma cópia do próprio ramo. A ponta fica
// visível em repouso e não depende das dimensões da prévia.
const fluxo=(d,cor,ms=0,w=5)=>linha(d,cor,w,`pathLength="100" stroke-dasharray="0.5 110" stroke-dashoffset="-99" class="mt-art-fluxo" style="animation-delay:${ms}ms"`);

function pulmoes(){
 const lado=(esquerda)=>{
  const contorno=esquerda?'M53 39C54 24 48 13 38 19C23 28 11 51 11 72Q11 88 29 81L48 74Q55 71 54 58Z':
   'M53 39C54 24 48 13 38 19C23 28 11 51 11 72Q11 88 29 81L46 75Q54 72 48 66Q42 60 53 50Z';
  const via='M60 38L45 47Q36 53 30 68';
  const alta='M45 47L38 39L39 30M38 39L29 41M32 63L23 69M36 56L39 66M31 53L24 49';
  return forma(contorno,'#cc486f')+
   forma('M49 29Q46 16 36 25Q15 45 15 71Q15 80 26 76L43 70Q36 63 46 48Z','#fa8291')+
   linha('M19 52Q24 35 39 24','#ffb3b6',4)+
   linha('M15 70Q32 59 48 49'+(esquerda?'M20 50Q28 54 40 53':''),'#c54167',1.8)+
   linha('M60 38L45 47Q36 53 30 68','#ab3759',7)+
   linha(via,creme,4.8)+linha(alta,creme,2.5)+linha('M40 51L30 53L23 60',creme,3.1)+
   pontoLuz(39,30)+pontoLuz(23,60)+pontoLuz(39,66)+
   fluxoAr(via,esquerda);
 };
 return mover('respirar',lado(true)+em('translate(120 0) scale(-1 1)',lado(false)))+
  linha('M60 11V37','#89a9cb',11)+linha('M60 11V37',gelo,7)+
  linha('M56 13H64M56 19H64M56 25H64M56 31H64','#5d8bb4',2)+
  ar('M60 10V38',menta,0,370);
}
function pontoLuz(x,y){return ponto(x,y,3.8,'#bd406c')+ponto(x,y,2,creme)}
function ar(d,cor,atraso,duracao){
 return linha(d,cor,5.4,`pathLength="100" stroke-dasharray="24 134" stroke-dashoffset="-104" data-dur="${duracao}" class="mt-art-fluxo" style="animation-delay:${atraso}ms"`);
}
function fluxoAr(via,esquerda){
 const inicio=esquerda?308:334;
 return ar('M60 38L45 47',menta,inicio,208)+
  ar('M45 47Q36 53 30 68',menta,inicio+168,343)+
  ar('M45 47L38 39L39 30',ouro,inicio+171,273)+
  ar('M40 51L30 53L23 60',ouro,inicio+248,270)+
  mover('alveolo',ponto(39,30,3.6,ouro),inicio+406)+
  mover('alveolo',ponto(23,60,3.6,menta),inicio+487)+
  mover('alveolo',ponto(30,68,3.6,menta),inicio+480);
}

function ovo(){
 const casca='M31 48L42 54L52 46L61 54L73 45L87 50C90 98 27 101 31 48Z';
 const broto='M49 59Q47 38 64 35C85 31 71 18 90 18';
 return mover('tampa',em('rotate(-22 31 48)',
  forma('M31 48Q32 31 45 19Q55 10 66 16Q81 24 87 50L73 45L61 54L52 46L42 54Z',ouro)+
  linha('M39 38Q43 24 54 21',creme,5)))+
  linha(broto,'#219698',12,'class="mt-art-broto" pathLength="100" stroke-dasharray="100 110"')+
  linha(broto,menta,8,'class="mt-art-broto" pathLength="100" stroke-dasharray="100 110"')+
  mover('revelar',ponto(90,18,5,menta),1030)+mover('revelar',brilho(103,10),1170)+
  forma(casca,'#eb8f42')+forma('M32 50L42 56L52 49L61 56L73 49L82 52C80 83 39 94 32 50',ouro)+
  linha('M39 60Q41 70 50 73',creme,4)+ponto(69,63,3,'#df8344')+ponto(62,71,2,'#df8344');
}

function larva(){
 // A cabeça percorre a curva primeiro. Cada trecho segue o mesmo caminho
 // com atraso crescente até a cauda. A pose do SVG sem CSS já é a final.
 const trilha='M9 70C15 24 35 16 45 49S69 86 80 55S93 20 108 24';
 const cabeca=74,avanco=25;
 const trecho=(pos,tamanho,largura,cor,extra='')=>linha(trilha,cor,largura,
  `pathLength="100" stroke-dasharray="${tamanho} 125" stroke-dashoffset="${-pos-avanco}" class="mt-art-tracao" style="--mt-inicio:${-pos};animation-delay:${(cabeca-pos)*5}ms" ${extra}`);
 // A sobreposição mantém a silhueta fechada durante a extensão do corpo.
 const partes=[[0,10,3],[5,12,6],[10,14,9],[16,15,12],[24,16,15],[33,19,17],[45,18,18],[56,15,18],[65,9,18],[cabeca,.1,22]];
 const pele=(cor,recuo)=>partes.map(([pos,tam,l])=>l>recuo?trecho(pos,tam,l-recuo,cor):'').join('');
 const detalhe=(x,y,l,cor)=>em(`translate(${x} ${y})`,trecho(cabeca,.1,l,cor));
 return pele('#18787f',0)+pele(menta,4)+
  repetir(7,i=>trecho(22+i*7,.75,7+Math.min(5,i*2),'#32bba2','stroke-linecap="butt"'))+
  em('translate(-1 -2)',trecho(13,17,2,'#c3ffe9')+trecho(25,26,2.7,'#c3ffe9')+trecho(45,21,3,'#c3ffe9'))+
  detalhe(-3,-5,4,'#d7ffed')+detalhe(2,-1,6,marinho)+detalhe(3,-2,2.4,creme);
}

// En Echinococcus la oncosfera liberada del huevo es redondeada y hexacanta.
function hexacanto(cubierta=false){
 const pares=repetir(3,i=>em('rotate('+(i*120)+' 60 48)',
  linha('M55 40Q47 27 56 29M65 40Q73 27 64 29','#79413b',3.2)));
 const borde=ponto(60,48,41,'#ad5b42')+ponto(60,48,38,'#ffbd68')+
  repetir(32,i=>em('rotate('+(i*11.25)+' 60 48)',linha('M60 10V17','#a8583a',1.8)));
 const larva=ponto(60,48,31,'#d5794e')+ponto(60,48,28,'#ffe4aa')+
  linha('M40 32Q50 21 61 24',creme,3)+pares;
 return cubierta?borde+mover('hexacanto',larva):mover('sair',larva);
}
function hidatide(){
 const filial=(x,y,r)=>ponto(x,y,r,'#5eacc8')+ponto(x,y,r-1.8,'#264975')+ponto(x-r*.36,y-r*.4,r*.19,gelo);
 return ponto(60,48,41,'#9cd8f2')+ponto(60,48,37,'#376490')+ponto(60,48,34,'#93e3de')+
  ponto(60,48,32,'#153760')+mover('hexacanto',filial(47,38,12)+filial(73,42,10)+filial(61,62,14))+
  linha('M30 30Q39 13 60 13',gelo,2.5);
}
function cisto(){
 const nucleo=ponto(0,0,10,'#16747f')+ponto(1,0,7,'#81e3c7')+ponto(0,1,4,'#215473')+ponto(-3,-4,2,gelo);
 return ponto(60,48,39,'#58d1ba')+ponto(60,48,36,'#183454')+ponto(60,48,32,'#339391')+
  linha('M30 34Q41 11 67 15',gelo,3)+
  mover('girar',repetir(14,i=>em(`rotate(${i*360/14} 60 48)`,ponto(60,21,i%2?2:1.3,'#9ff0cb')))+
   repetir(4,i=>em(`rotate(${i*90+18} 60 48) translate(60 33)`,nucleo))+ponto(60,48,4,ouro));
}

function oocisto(){
 const capsula='M47 18H73A30 30 0 0 1 73 78H47A30 30 0 0 1 47 18Z';
 const interior=forma('M0-19C20-19 20 19 0 19S-20-19 0-19','#e69355')+
  linha('M-6 7Q-9-5 1-11M0 11Q9 6 7-6',creme,4);
 return em('rotate(-21 60 48)',forma(capsula,'#63404f')+linha(capsula,ouro,6)+
  linha('M23 48Q25 25 47 24H61',creme,3)+
  em('translate(44 48)',mover('pulso',interior))+
  em('translate(76 48)',mover('pulso',interior,340)))+
  mover('pulso',brilho(24,18),210)+mover('pulso',brilho(98,76),530);
}

function crescente(cor,sombra,centro){
 return forma('M20 26C35 62 76 65 99 17C103 66 63 93 29 68Q12 54 20 26',sombra)+
  forma('M20 26C35 62 76 65 99 17C91 63 58 81 29 62Q15 50 20 26',cor)+
  ponto(47,60,10,sombra)+ponto(47,60,6,centro)+ponto(45,58,2,creme)+
  linha('M65 61Q81 53 86 41',centro,3)+ponto(30,50,2.5,creme);
}

function bradizoito(){
 return mover('respirar',crescente('#68d9bb','#288387',ouro))+
  mover('pulso',brilho(51,23),410)+ponto(67,30,2,gelo)+ponto(36,31,2.5,menta);
}

function taquizoito(){
 const rastros='M12 59L27 53M15 74L36 65M30 83L46 76';
 return linha(rastros,'#ae5366',4)+fluxo('M12 59L27 53',ouro)+fluxo('M15 74L36 65',ouro,160)+
  mover('corrente',em('rotate(-14 60 48)',crescente('#ff8867','#cb4366',creme)));
}

function rna(){
 const fio='M15 61C24 4 50 20 55 50S88 93 104 32';
 const bases=[menta,ouro,'#ff889b','#ac9cff'];
 return em('translate(0 96) scale(1 -1)',
  linha(fio,'#88bbef',5,'class="mt-art-onda"')+
  repetir(4,i=>linha(fio,bases[i],13,`class="mt-art-onda" pathLength="100" stroke-dasharray=".5 39.5" stroke-dashoffset="-${i*10}"`)));
}

function anticorpo(){
 const y='M60 79V52L34 26M60 52L86 26';
 const ligante=forma('M22 11L38 12L45 21L32 34L20 27Z','#f69656')+linha('M26 16L35 17',creme,4);
 return linha(y,'#4975c1',15)+linha(y,'#8adfff',9)+
  linha('M49 52L30 33M71 52L90 33',menta,6)+linha('M60 57V76',gelo,3)+
  mover('ligar',ligante)+em('translate(120 0) scale(-1 1)',mover('ligar',ligante,405))+
  mover('contato',ponto(34,26,8,creme),526)+mover('contato',ponto(86,26,8,creme),931)+
  ponto(60,51,6,ouro)+ponto(60,51,3,creme);
}

function mosquito(){
 const asa=forma('M51 43Q49 10 85 13Q103 17 51 43',gelo)+linha('M53 40L82 17M59 30L61 23','#82bece',2);
 const abdomen=forma('M52 48Q83 81 103 67Q89 57 59 39Z','#696798')+
  linha('M69 47L63 56M80 53L74 63M91 60L87 68',creme,4);
 return linha('M48 42L29 42L12 71M52 44L59 52L48 74M56 42L91 48L108 74','#889cb9',2.5,'class="mt-art-apoiar"')+
  linha('M49 45L31 54L21 81M51 45L52 67L37 83M57 44L72 59L66 85','#c6d8ee',2.8,'class="mt-art-pousar"')+
  mover('planar',linha('M41 44L10 64M38 41L25 39',creme,2)+
   em('rotate(21 51 43)',mover('bater',em('rotate(-13 51 43)',asa)))+
   mover('abdomen',abdomen)+
   em('rotate(27 51 43)',mover('bater',asa))+
   ponto(53,43,11,'#9183b8')+ponto(40,42,8,'#dbc7e7')+ponto(38,41,4,marinho)+ponto(37,40,1.5,gelo));
}

function sangue(){
 const celula=forma('M-24 0A24 16 0 1 0 24 0A24 16 0 1 0-24 0','#b83357')+
  forma('M-23-3A23 14 0 1 0 23-3A23 14 0 1 0-23-3','#ff6876')+
  forma('M-13-3A13 6 0 1 0 13-3A13 6 0 1 0-13-3','#d4385a')+
  linha('M-17-9Q-11-15 1-14','#ffc2b4',3);
 return linha('M10 56Q34 5 96 15M24 81Q83 91 110 44','#88395b',4)+
  mover('distante',em('translate(89 35) rotate(29) scale(.73)',celula))+
  mover('meio',em('translate(30 49) rotate(-40) scale(.73)',celula))+
  mover('perto',em('translate(61 61) rotate(-17)',celula))+
  mover('plasma',ponto(58,27,3,ouro)+ponto(95,60,3,creme));
}

function dna(){
 const corda='M14 48 C28 5 46 5 60 48 S92 91 106 48';
 const pares=[13,25,31,31,25,13];
 return mover('inclinar',repetir(12,i=>{
  const x=20+i*7.25,h=pares[i%6];
  return mover('pulso',linha(`M${x} ${48-h}V${48+h}`,'#779bc4',3.4),i*48);
 })+linha(corda,menta,7)+em('translate(0 96) scale(1 -1)',linha(corda,'#af90ff',7))+
  linha('M48.7 24Q55 32 60 48',menta,7)+fluxo(corda,creme,70,5));
}

function figado(){
 const vaso='M63 76L57 53L36 35M57 53L72 43L90 38M42 40L26 46';
 return forma('M15 76C9 54 13 30 37 22Q56 14 72 24C90 29 115 23 106 37Q95 53 62 58Q45 66 27 77Q18 82 15 76','#a53653')+
  forma('M16 66Q9 29 46 23Q66 20 70 26Q100 31 104 30Q92 46 68 49Q44 50 16 66','#eb615b')+
  linha('M23 44Q29 29 47 28','#ffaf8c',4)+linha('M67 25Q62 35 64 53','#bf3f49',3)+
  forma('M51 57C64 76 36 79 45 63Z','#99c967')+linha(vaso,'#5e475d',6)+linha(vaso,menta,3)+
  fluxo('M63 76L57 53L36 35',creme,80)+fluxo('M63 76L57 53L72 43L90 38',ouro,290);
}

function intestino(){
 const fora='M28 72V32Q26 21 40 21H82Q95 21 93 35V62Q93 78 78 76H60V86';
 const dentro='M29 63H70Q83 63 79 55Q78 50 67 50H48Q37 50 41 41Q43 37 50 37H79';
 return linha(fora,'#ba496f',17)+linha(fora,'#fc8291',12)+
  linha(fora,'#ffacac',12,'stroke-dasharray="3 8"')+
  linha(dentro,'#df765d',12)+linha(dentro,'#ffb77e',8)+
  fluxo(dentro,creme,0,7)+fluxo(fora,ouro,340,8);
}

function microscopio(){
 return linha('M71 78C101 61 96 30 67 27','#5268a2',16)+linha('M74 75C99 56 93 34 71 28','#9baff3',7)+
  linha('M32 60H71',gelo,6)+linha('M58 64L52 78','#7183bd',10)+
  forma('M26 85Q26 75 37 75H85Q94 76 94 85Z','#8da6da')+
  ponto(70,28,10,marinho)+ponto(70,28,7,'#85a7ed')+ponto(70,28,3,gelo)+
  mover('ajuste',linha('M70 22V25',marinho,2.4))+
  mover('objetiva',em('rotate(31 52 35)',linha('M52 10V48','#8194d6',13)+linha('M52 18V37',gelo,20)+
   linha('M45 8H59',menta,6)+linha('M46 42H58','#49619d',5)))+
  mover('feixe',forma('M40 45L49 50L49 57H27Z','#70eccc'))+
  linha('M28 56H49','#65a3c4',2.1)+mover('amostra',ponto(39,54,4,ouro)+ponto(38,53,1.6,creme));
}

function viral(){
 return mover('girar',repetir(12,i=>em(`rotate(${i*30} 60 48)`,
  linha('M60 22V10','#8b6edc',5)+linha('M56 10H64',i%3?'#c0a9ff':menta,6)))+
  ponto(60,48,31,'#ad93fb')+ponto(60,48,26,'#664aa4')+
  repetir(9,i=>em(`rotate(${i*40} 60 48)`,ponto(60,26,2.4,'#a789f5'))))+
  linha('M47 51C37 38 53 32 57 47S74 66 75 48S62 30 65 44',ouro,4.5)+ponto(51,60,3,menta);
}

const paletas=[
 [menta,'#31a6bf',ouro],['#dda6ff','#8a6cec',menta],['#ffa594','#d54e86',creme],
 ['#8fdcff','#5876de','#ffe88f'],['#bde970','#41b485','#ffba78'],['#ffdb78','#f18359','#9aedfb']
];
function livre(semente){
 const s=Math.imul(semente^(semente>>>16),0x9e3779b1)>>>0;
 const [a,b,c]=paletas[(s>>>3)%paletas.length];
 const n=4+(s>>>9)%4,angulo=(s>>>16)%60;
 const pecas=()=>repetir(n,i=>em(`rotate(${i*360/n} 60 48)`,[
  forma('M60 43Q39 30 60 10Q81 30 60 43',i%2?a:b)+ponto(60,23,4,c),
  linha('M60 20L48 34L60 43L72 34Z',i%2?b:a,5)+ponto(60,12,3,c),
  forma('M60 42Q35 14 67 10Q56 22 73 35Z',i%2?a:b)+ponto(68,16,3,c),
  linha('M60 13V39',b,5)+ponto(60,18,9,a)+ponto(60,18,4,c)
 ][s%4]));
 const movimento=['girar','pulso','inclinar'][(s>>>13)%3];
 return mover(movimento,em(`rotate(${angulo} 60 48)`,pecas()))+
  mover('pulso',ponto(60,48,11,marinho)+ponto(60,48,7,c)+ponto(58,46,2.5,creme),140);
}

const desenhos={oncosfera:()=>hexacanto(),huevoTaenido:()=>hexacanto(true),hidatide,pulmoes,ovo,larva,cisto,oocisto,bradizoito,taquizoito,anticorpo,mosquito,sangue,dna,rna,figado,intestino,microscopio,viral,livre};
export function arteTermo(tipo,semente=0){
 const nome=typeof tipo==='string'&&Object.hasOwn(desenhos,tipo)?tipo:'livre';
 const arte=desenhos[nome](Number.isFinite(semente)?semente>>>0:0);
 return `<svg class="mt-art mt-art-${nome}" viewBox="0 0 120 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">${arte}</svg>`;
}

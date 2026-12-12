// Las nueve viñetas sólo representan el dato de entrada. Cada SVG conserva su
// propia paleta y su pose de lectura al imprimir o al reducir el movimiento.
let serie=0;
const p=(d,f='none',s='none',w=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const l=(d,s,w=2)=>p(d,'none',s,w);
const e=(x,y,a,b,f,s='none',w=2)=>f.startsWith('url(')
 ?p(`M${x-a} ${y}a${a} ${b} 0 1 1 ${2*a} 0a${a} ${b} 0 1 1 ${-2*a} 0Z`,f,s,w)
 :`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const g=(tr,arte)=>`<g transform="${tr}">${arte}</g>`;
const en=(x,y,a,esc,arte)=>g(`translate(${x} ${y}) rotate(${a}) scale(${esc})`,arte);
const veces=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
function pincel(animar){
 const id='vc'+(++serie)+'-',defs=[];
 const url=n=>`url(#${id+n})`;
 function color(n,colores,radial=false){
  const modo=radial?'radialGradient':'linearGradient';
  const coord=radial?'cx="35%" cy="25%" r="80%"':'x2="0" y2="1"';
  const tonos=colores.map((c,k)=>`<stop offset="${k/(colores.length-1)}" stop-color="${c}"/>`).join('');
  defs.push(`<${modo} id="${id+n}" ${coord}>${tonos}</${modo}>`);
  return url(n);
 }
 function dentro(n,d,arte){
  defs.push(`<clipPath id="${id+n}"><path d="${d}"/></clipPath>`);
  return `<g clip-path="${url(n)}">${arte}</g>`;
 }
 // Las transformaciones van en grupos interiores. El centro de cada giro
 // se define en coordenadas locales y las curvas no tienen sobrepaso.
 const reglas=[];let numero=0;
 function mover(arte,desde,ms=1240,demora=0,origen='center'){
  if(!animar)return arte;
  const k=id+(++numero);
  reglas.push(`@keyframes ${k}{from{transform:${desde}}to{transform:none}}.${k}{transform-box:fill-box;transform-origin:${origen};animation:${k} ${ms}ms cubic-bezier(.24,.07,.18,1) ${demora}ms both}`);
  return `<g class="${k}">${arte}</g>`;
 }
 function svg(arte){
  const css=reglas.length?`<style>@media (prefers-reduced-motion:no-preference){${reglas.join('')}}</style>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="210" viewBox="0 0 280 210" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>${defs.join('')}</defs>${css}${arte}</svg>`;
 }
 return {color,dentro,mover,svg};
}
function vaso({color,dentro,mover},clave){
 const pared=color('pared',['#ffbb91','#ef5f65','#8b2753','#612448','#f57878']);
 const plasma=color('plasma',['#461533','#862646','#3d1435']);
 const disco=color('disco',['#ffdcad','#ff8871','#e73f57','#941841'],true);
 const centro=color('centro',['#98153a','#d6314c','#ff9774']);
 const bicho=color('bicho',['#e9ff84','#47f0bb','#12b29d','#126d7f']);
 const globulo=e(0,1,20,14,'#8a123b','#511735',1.8)+e(0,-1,19.5,13.7,disco)+
  e(0,-1,11,7.2,centro,'#ffa081',1.2)+l('M-15 -7Q-11 -12 -3 -12','#ffead1',2.5)+l('M11 9L14 7','#fc716c',1.6);
 const tripano=l('M15 -4C38 -20 33 15 16 20','#211a35',4)+l('M15 -4C38 -20 33 15 16 20','#c6ff80',1.8)+
  p('M-21 14Q-25 -4 -13 -9Q-8 -15 -3 -10Q2 -14 9 -8Q12 -4 19 -6Q14 3 3 2Q-14 -2 -18 14Q-20 18 -21 14Z',bicho,'#032f45',2)+
  l('M-18 6Q-13 -9 -2 -5T15 -4','#b5ff7c',1.8)+en(-7,-2,-17,1,e(0,0,5,2.8,'#9966c8','#512969',1.2))+
  e(-19,10,1.9,2.4,'#ed4d75','#362143',1);
 const libre=clave==='sangre';
 // Las dos fases usan la misma luz vascular y el mismo fondo de eritrocitos.
 const forma='M24 48Q90 56 161 46Q219 36 255 46C280 53 280 146 255 161Q222 153 160 163Q90 175 24 162C1 157 1 57 24 48Z';
 const luz='M24 59Q87 68 163 57Q213 48 252 57C272 72 271 134 252 150Q222 140 158 152Q90 163 24 151C6 139 6 72 24 59Z';
 const datos=libre?[[34,84,-34,1],[72,135,27,1.5],[113,88,-9,1.36],[157,127,-36,1.53],[205,72,24,1.17],[242,116,-9,1.34]]:
 [[16,130,-40,.8],[53,84,32,1],[91,149,10,.9],[95,102,15,.77],[131,67,-30,.86],[163,129,-32,.92],[200,97,23,.88],[245,64,45,.87],[248,142,-19,.8]];
 const bichos=clave==='aguda'?[[34,111,-26,.79],[81,130,164,.85],[92,81,25,.78],[143,105,-19,1.13],[177,74,146,.82],[212,125,-6,.84],[232,89,55,.72]]:
  clave==='cronica'?[[143,105,-19,1.13]]:[];
 const ecos=veces(25,k=>e(14+k*10,60+(k*43)%92,1.4+k%3,1.5+k%3,'#f9b6a53d'));
 const flujo=datos.map(([x,y,a,s],k)=>mover(en(x,y,a,s,globulo),`translateX(-${38+k%3*13}px) rotate(${k%2?-32:26}deg)`,1140+k*34)).join('');
 const formas=bichos.map(([x,y,a,s],k)=>mover(en(x,y,a,s,tripano),`translate(-${47+k%3*8}px,${k%2?-8:11}px) rotate(${k%2?37:-27}deg)`,1360,k*20)).join('');
 const todo=p(forma,pared,'#4c1a3d',3)+p(luz,plasma,'#ab354d',2)+dentro('luz',luz,ecos+flujo+formas)+
  l('M27 51Q74 57 121 53M144 51L159 49Q226 39 252 49','#ffcfab',3.6)+
  l('M41 159Q86 165 134 159M196 154Q222 150 248 156','#fa7775',2)+
  l('M23 52C2 63 4 148 24 158M254 52C274 64 274 138 254 155','#ffada0',3);
 return en(140,105,libre?-17:-10,libre?.94:1,g('translate(-140 -105)',todo));
}
function celula({color,mover}){
 const cuerpo=color('cuerpo',['#92e6ed','#6488d7','#43347c'],true);
 const nucleo=color('nucleo',['#f1a8e9','#a269cd','#5b328b'],true);
 const m=color('mitocondria',['#ffe7a0','#ff9862','#db5f5e']);
 const perfil='M32 102C25 57 71 20 114 23C161 28 173 5 212 38C258 76 259 130 222 163C199 183 163 169 137 183C82 213 42 155 32 102Z';
 const luz=l('M40 91C41 54 77 26 111 31S177 15 205 40','#def9fa',3.5);
 const organo=p('M-22 0C-23 -11 -11 -11 -3 -9C8 -6 19 -15 22 -5C26 6 14 12 1 10C-10 8 -21 12 -22 0Z',m,'#653054',2.3)+
  l('M-15 -4Q-8 -3 -12 4T-4 3Q2 -8 5 2T13 -1L15 -4','#b7484e',2.7);
 const mitos=[[73,72,-43,.8],[96,158,28,.89],[197,137,-25,1.08],[209,75,55,.7]].map(([x,y,a,s],k)=>
  mover(en(x,y,a,s,organo),`translate(${k%2?7:-5}px,${k%2?-10:11}px) rotate(-18deg)`,1120+105*k)).join('');
 const golgi=veces(4,k=>l(`M${174+k*4} ${58+k*7}q12 16 3 33`,'#464087',7)+l(`M${174+k*4} ${58+k*7}q12 16 3 33`,'#86e1ef',3.7));
 const vesiculas=veces(27,k=>en(137,103,k*137,1,e(48+(k*11)%26,0,1.7+k%4,1.7+k%4,'#cabaffaa','#443e7b',1.2)));
 const fondo=p(perfil,cuerpo,'#163257',7)+l(perfil,'#83ddeb',3)+luz+vesiculas+mitos+golgi;
 const centro=e(119,102,43,39,'#7469ba','#373063',3)+e(119,102,38,34,nucleo,'#f0beec',2)+
  e(108,98,16,14,'#703c98','#552974',2)+e(104,93,6,5,'#b57dd4')+
  l('M93 83Q103 72 119 73M143 116L138 120','#ffe3f8',3)+
  veces(6,k=>en(119,102,k*57+5,1,e(25,0,3,2,'#632875aa')));
 return fondo+mover(centro,'translate(-8px,6px) scale(.86)',1460);
}
function bebe({color,mover}){
 const piel=color('piel',['#fff2cc','#ffbf91','#e17b69'],true);
 const manta=color('manta',['#d4fff8','#56caba','#358899']);
 const bordeManta=color('orillo',['#f3fff9','#abeee5','#68baa9']);
 const pelo='#5b3641';
 const cabecita=e(0,-9,51,48,piel,'#663040',3)+e(-48,-2,9,10,'#f59075','#693645',3)+e(48,-2,9,10,'#f59075','#693645',3)+
  e(0,-7,50,46,piel)+e(-32,0,10,6,'#f58779')+e(32,0,10,6,'#f58779')+
  l('M-31 -11Q-22 -2 -13 -11M13 -11Q22 -2 31 -11',pelo,3.6)+l('M-28 -23Q-23 -27 -17 -24M17 -24Q23 -27 28 -23',pelo,2.6)+
  l('M-3 1Q0 4 3 1','#c76861',2)+p('M-9 11Q0 14 9 11Q2 21 -9 11Z','#9c4948',pelo,2)+
  p('M-26 -45Q-12 -60 2 -57C35 -54 16 -25 4 -38Q-1 -43 5 -46Q9 -45 8 -42Q14 -44 11 -49Q6 -57 -7 -45T-26 -45Z',pelo)+
  l('M-16 -49Q-9 -55 1 -54','#be7951',2.5);
 const capucha=p('M-66 8C-76 -87 76 -87 67 7Q62 57 0 72Q-61 48 -66 8Z',manta,'#1e334c',4)+
  l('M-61 3C-70 -81 68 -81 61 3','#eafffa',6);
 const envoltorio=p('M-61 -1Q-28 48 63 5C85 56 39 122 -2 119C-47 115 -87 57 -61 -1Z',manta,'#23314d',4)+
  p('M-64 6Q-55 32 -3 48L43 84Q13 123 -20 111C-52 96 -80 43 -64 6Z','#379998','#286279',2)+
  l('M-58 22Q-46 58 -26 67M-47 74Q-35 93 -19 98','#61c1af',3);
 const solapa=p('M63 -3Q46 18 8 32Q-46 50 -44 90Q-12 131 25 110Q66 80 68 31Q72 14 63 -3Z',manta,'#213653',3)+
  p('M63 -3Q46 18 8 32Q-46 50 -44 90L-34 101Q-33 62 20 46Q52 33 68 13Z',bordeManta,'#29586a',2.2)+
  l('M64 4Q52 23 12 38Q-31 53 -37 80','#f1fffb',3.4)+
  l('M10 71L15 80L25 82L15 86L12 96L8 86L-1 83L8 79Z','#b8fff1',2.8);
 const lados=veces(2,k=>en(k?230:41,k?73:134,k?9:-12,k?.9:.6,mover(p('M0 -19Q3 -2 15 0Q3 2 0 19Q-3 2 -15 0Q-3 -2 0 -19Z','#ffda90')+
  e(16,22,3,3,'#ffda90'),'scale(.2)',800,380+k*250)));
 return lados+en(143,78,-14,.98,capucha+mover(cabecita,'translateY(-6px)',1300)+envoltorio+mover(solapa,'rotate(-7deg)',1460,0,'50% 90%'));
}
function vinchuca({color,mover}){
 const ala=color('ala',['#b96949','#793a3c','#341e35']);
 const espalda=color('dorso',['#b3553c','#63363d','#312039'],true);
 const coraza='#241a2e',oro='#ffc676';
 const pares=fn=>fn()+g('scale(-1 1)',fn());
 const pata=(d,a,t)=>mover(l(d,coraza,8)+l(d,'#af5d45',4.5)+l(d,'#fbbc74',1.4),`rotate(${a}deg)`,t,0,'left center');
 const patas=pares(()=>pata('M17 -18L52 -43L64 -78L76 -86',16,1220)+
  pata('M21 -5L61 -8L85 12L98 13',-12,1050)+pata('M20 13L60 35L70 68L81 80',-11,1420)+
  mover(l('M4 -69L23 -91L48 -102',coraza,5)+l('M4 -69L23 -91L48 -102',oro,2),'rotate(-24deg)',1470,0,'left bottom'));
 const abdomen=p('M-31 -18C-63 37 -34 92 0 95C34 92 63 37 31 -18Z',espalda,coraza,4);
 const bandas=pares(()=>p('M31 -11L40 2L31 8L24 -2ZM36 14L43 21L41 30L31 25ZM34 37L41 44L38 54L29 49ZM29 58L35 64L30 74L20 68ZM18 75L24 81L15 89L6 85Z',oro,coraza,1.8));
 const elitros=pares(()=>p('M0 6L25 -19Q51 50 0 84Z',ala,coraza,2.8)+
  p('M2 21L27 -6Q33 20 11 44Z','#90403a','#dc8158',2)+
  l('M3 52Q15 49 25 29M3 65Q17 56 24 42','#b55e4b',2.4)+l('M30 9Q34 25 27 43',oro,2));
 const torax=p('M-12 -57L-31 -21Q0 -5 31 -21L12 -57Z',espalda,coraza,3.5)+
  p('M-20 -16L0 11L20 -16Z',ala,coraza,3)+
  pares(()=>l('M6 -49L13 -34L24 -28M10 -39L17 -45','#e7814c',2.5));
 const cabeza=p('M-7 -48L-9 -65L-4 -85Q0 -89 4 -85L9 -65L7 -48Z',espalda,coraza,3)+
  pares(()=>e(9,-59,5,7,coraza,'#ffac62',1.7)+e(10,-61,2,2,'#ffebad'))+l('M-2 -80L-3 -68','#ffc477',2);
 return en(136,106,37,.81,patas+abdomen+bandas+elitros+torax+cabeza);
}
function piel({color,dentro,mover},rota){
 const superficie=color('piel',['#ffe0ae','#ffb17a','#ed876a']);
 const dermis=color('dermis',['#da635d','#f39676','#bb5558']);
 const grasa=color('grasa',['#ffe6a6','#ffbc50','#d98153'],true);
 const lado='M32 82L180 110L249 79V148Q249 155 242 158L183 188Q178 191 171 189L39 163Q32 161 32 154Z';
 const plano='M32 82L96 46L249 73Q252 79 246 82L181 113L32 88Z';
 const fondo=p(lado,dermis,'#6a304a',3)+
  dentro('lado',lado,p('M29 142L178 169L250 133V195H29Z','#dc834c')+
   veces(13,k=>e(32+k*18,146+(k<8?k*3.5:28-(k-8)*8.8),11,10,grasa,'#c57349',1.5))+
   l('M35 132L60 135Q74 138 74 121Q74 111 82 114Q87 115 87 128Q87 140 98 142L149 152Q157 154 164 146','#a13e57',7)+
   l('M35 132L60 135Q74 138 74 121Q74 111 82 114Q87 115 87 128Q87 140 98 142L149 152Q157 154 164 146','#fc7166',3)+
   p('M180 112L250 77V163L179 199Z','#65234054')+
   l('M185 152L201 144Q208 140 210 127Q212 115 217 115Q223 114 222 124Q222 134 246 119','#753b6c',5)+
   l('M185 151L201 143Q208 139 210 126Q212 114 217 114Q223 113 222 123Q222 133 246 118','#7b80be',2)+
   l('M31 89L179 116L251 82','#9f4958',13)+l('M29 86L180 113L249 79','#ffb577',11)+
   l('M36 92L178 119L247 86','#ffcf9b',3));
 const nucleo=p(plano,superficie,'#c46752',2)+
  l('M38 84L178 109L243 77','#ffdfae',4)+
  veces(3,j=>veces(6,k=>e(60+23*k+18*j,82+4*k-j*10,2.9,1.5,'#c2604759')))+
  l('M95 49L132 55M193 66L227 72','#ffeac1',2.4);
 const vello=veces(3,k=>en([79,155,203][k],[74,68,88][k],[-15,-6,8][k],k===1?1.1:.85,
   e(0,0,5,2.7,'#aa4c3d')+p('M-2 0Q-7 -36 16 -45Q-3 -31 2 0Z','#70384b','#412639',1)));
 const tajo=p('M107 65L132 82L127 86L153 106L150 118L154 131L162 119L165 102L143 84L145 80Z','#f65849','#a63647',2.4)+
  p('M110 67L138 82L135 85L159 104L155 121L154 106L131 85L134 82Z','#8e2140')+
  l('M123 80L118 84L143 104M147 80L171 99','#ffefbf',2.6);
 const brillo=l('M55 84L176 106L228 81','#fff3cf',3.8);
 return fondo+nucleo+vello+(rota?mover(tajo,'scale(.08,.14)',950,125,'top left'):mover(brillo,'scaleX(.04)',1350,0,'left center'));
}
function ojo({color,dentro,mover}){
 const blanco=color('blanco',['#a97b96','#fff8eb','#ecf5ff','#d6a0ac']);
 const iris=color('iris',['#37a3a4','#07526b','#51d5b5']);
 const bordeOjo='#362039';
 const forma='M27 120Q113 15 224 89L253 107Q189 171 111 154Q73 146 27 120Z';
 const cara=p('M23 111Q107 2 230 79L255 105Q180 48 107 70Q70 79 23 111Z','#e39378')+
  l('M40 78Q121 5 225 68','#ffc28e',5)+
  l('M81 156Q151 196 222 144','#c97c75',4)+
  p('M27 120Q122 185 224 132Q142 209 27 120Z','#f4a47c');
 const fibras=veces(32,k=>en(0,0,k*11.25,1,l(`M0 25L${k%3-1} ${35+k%5}`,k%2?'#b6fbee80':'#02324985',1.7)));
 const centro=e(0,0,47,47,iris,'#183052',4)+fibras+e(0,0,25,25,'#13223d','#85dbbd',2)+
  e(-17,-14,10,10,'#fffef8')+e(2,-22,4.6,4.6,'#fffef8')+e(19,16,4,4,'#edffeda6');
 const pupila=dentro('abertura',forma,
  l('M29 120Q55 113 67 122T89 119M245 106Q215 123 199 110','#dc939d',1.7)+
  p('M23 122Q46 92 53 118Q56 140 25 130Z','#ed8581')+
  mover(en(145,109,0,1,centro),'translate(-28px,8px)',1210)+
  l('M23 114Q121 6 248 99','#411e4347',30));
 return cara+p(forma,blanco,bordeOjo,4)+pupila+
  p('M25 121Q111 7 234 87Q247 97 263 90Q256 102 245 104L254 106Q133 16 25 121Z',bordeOjo,'#9b595c',1.4)+
  l('M30 121Q153 202 252 108',bordeOjo,3)+
  l('M215 79Q233 87 245 73M202 73Q222 78 229 64M189 68Q203 70 213 58','#713950',4);
}
export function dibujoCaso(clave,animar=true){
 const a=pincel(animar&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 let arte;
 switch(clave){
  case 'aguda':case 'cronica':case 'sangre':arte=vaso(a,clave);break;
  case 'bebe':arte=bebe(a);break;
  case 'celula':arte=celula(a);break;
  case 'vector':arte=vinchuca(a);break;
  case 'sana':case 'lesion':arte=piel(a,clave==='lesion');break;
  case 'ojo':arte=ojo(a);break;
  default:return '';
 }
 return a.svg(arte);
}

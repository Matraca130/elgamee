// Viñetas del caso. Los nombres y las consignas accesibles viven en el panel.
// Los grupos conservan su posición final incluso si el lector no admite SMIL.
let instancia=0;
const tinta='#19162e',hielo='#edfffb',crema='#ffedc2';
const trazo=(d,f='none',b=tinta,w=4)=>`<path d="${d}" fill="${f}" stroke="${b}" stroke-width="${w}"/>`;
const linea=(d,b=tinta,w=4)=>trazo(d,'none',b,w);
const oval=(x,y,rx,ry,f,b='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${b}" stroke-width="${w}"/>`;
const bola=(x,y,r,...estilo)=>oval(x,y,r,r,...estilo);
const grupo=(transform,arte)=>`<g transform="${transform}">${arte}</g>`;
const poner=(x,y,s,arte)=>grupo(`translate(${x} ${y}) scale(${s})`,arte);
const ambos=fn=>[-1,1].map(fn).join('');
const ojo=(x,y)=>oval(x,y,6,8,tinta)+bola(x-1,y-3,2.4,hielo);

export function dibujoHuesped(clave,animar){
 const id='huesped-'+(++instancia)+'-';
 const mover=animar&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let defs='';
 function luz(nombre,a,b){
  defs+=`<radialGradient id="${id+nombre}" cx="30%" cy="16%" r="91%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  return 'url(#'+id+nombre+')';
 }
 // Una sola transición con aceleración y frenado. Sin temporizadores compartidos.
 function gesto(tipo,inicio,fin,duracion,arte){
  if(!mover)return arte;
  return `<g><animateTransform attributeName="transform" type="${tipo}" from="${inicio}" to="${fin}" dur="${duracion}s" fill="freeze" calcMode="spline" keySplines=".24 .04 .19 1"/>${arte}</g>`;
 }
 const girar=(a,x,y,d,arte)=>gesto('rotate',a+' '+x+' '+y,'0 '+x+' '+y,d,arte);
 const moverDesde=(x,y,d,arte)=>gesto('translate',x+' '+y,'0 0',d,arte);
 const crecer=(s,d,arte)=>gesto('scale',s,1,d,arte);
 const azul=luz('azul','#a2ffec','#2591b0'),oro=luz('oro','#fff5a8','#ed9e31');
 const rojo=luz('rojo','#ff9588','#ae3358'),piel=luz('piel','#ffd7a0','#cb7556');
 const fondo=luz('fondo','#343254','#15162c');
 const sombra=oval(140,188,94,11,'#060f2380');
 const huella=bola(0,5,7,crema)+bola(-9,-2,3.5,crema)+bola(0,-7,3.6,crema)+bola(9,-2,3.5,crema);

 function perro(){
  const canela=luz('canela','#ffde8a','#c46736');
  const orejas=ambos(u=>grupo('scale('+u+' 1)',girar(-20,46,-40,1.4,
   trazo('M36 -48Q78 -74 92 -25C103 25 89 41 56 16Z','#a95138')+
   linea('M63 -44Q80 -38 80 -16','#de8760',6))));
  const cara=trazo('M-62 -16Q-62 -68 0 -68T62 -16C64 10 83 36 44 55Q0 76 -44 55C-83 36 -64 10 -62 -16Z',canela)+
   trazo('M-6 -59Q-9 2 -33 9C-71 26 -28 59 0 59S71 26 33 9Q9 2 6 -59Z',crema,'none')+
   ambos(u=>ojo(30*u,-4)+linea('M'+u*25+' -22l'+u*8+' -2',crema,6))+
   trazo('M-14 14Q0 6 14 14Q14 25 0 28Q-14 25 -14 14Z',tinta)+
   oval(-4,16,5,2.4,'#9b849f')+linea('M-19 34Q-10 44 0 29Q10 44 19 34');
  return poner(140,87,1,
   trazo('M-44 34Q-61 67 -64 88Q0 110 64 88Q61 67 44 34Z',canela)+
   trazo('M-51 47Q0 65 51 47L56 65Q0 89 -56 65Z',rojo)+
   girar(-10,0,53,.98,orejas+cara)+
   girar(24,0,63,1.45,bola(0,84,17,oro,tinta)+poner(0,84,.8,huella)));
 }
 function oveja(){
  const lana=luz('lana','#fffcee','#b0d9df'),cara=luz('cara','#dc9076','#844e58');
  const orejas=ambos(u=>grupo('scale('+u+' 1)',girar(26,35,-10,1.32,
   trazo('M31 -20Q72 -49 104 -23Q82 5 37 -2Z',cara)+linea('M56 -14L83 -22','#f7aca0',6))));
  return poner(140,108,1,
   trazo('M-63 -10C-94 -70 -23 -102 -1 -75C39 -101 100 -54 70 -17Q106 8 70 36Q83 71 44 70Q31 98 0 81Q-31 98 -44 70Q-83 71 -70 36Q-106 8 -63 -10Z',lana)+
   girar(11,0,52,1,orejas+trazo('M-48 -18C-47 -72 47 -72 48 -18Q47 64 0 64T-48 -18Z',cara)+
    trazo('M-52 -23Q-78 -59 -41 -69Q-25 -96 0 -80Q28 -98 47 -67Q77 -58 53 -22Q37 -11 24 -25Q0 -7 -22 -25Q-40 -12 -52 -23Z',lana)+
    linea('M-38 -51Q-31 -63 -21 -61',hielo,6)+
    ambos(u=>ojo(23*u,1)+oval(28*u,16,8,4,'#f29489'))+
    oval(0,36,26,19,'#eab392')+trazo('M-9 27Q0 24 9 27L0 34Z',tinta)+
    linea('M0 34V39M-10 42Q-4 46 0 39Q4 46 10 42',tinta,3)));
 }
 function humano(){
  return trazo('M57 177Q60 128 117 122H163Q220 128 223 177Q140 204 57 177Z',azul)+
   trazo('M116 101L111 125Q140 165 169 125L163 101Z',piel)+
   linea('M82 173L87 161M198 173L193 161','#27789b',5)+
   girar(-8,140,125,1.12,
    ambos(u=>oval(140+47*u,84,10,14,piel,tinta))+
    trazo('M92 67C91 6 189 6 188 67Q188 133 140 133T92 67Z',piel)+
    trazo('M93 81C74 69 68 30 103 28Q119 1 165 16C194 23 206 46 187 81Q181 47 157 46Q137 62 103 59Z',fondo)+
    linea('M107 38Q122 25 137 27','#64617c',5)+
    ambos(u=>ojo(140+20*u,82)+linea('M'+(140+15*u)+' 68l'+(u*12)+' -1',tinta,3))+
    linea('M139 89L136 97H142','#b25f50',3)+linea('M129 108Q140 117 151 108',tinta,3));
 }
 function quiste(){
  const formar=clave==='higado'?crecer:(_s,_d,arte)=>arte;
  return bola(0,0,36,azul,'#72465c',4)+bola(0,0,31,'#126b88','#fff8cd',3)+
   [[-11,-9,12],[13,-12,8],[9,10,13],[-13,13,6]].map(([x,y,r],j)=>
    poner(x,y,1,formar(.12,.76+j*.2,bola(0,0,r,azul,hielo,1.5)+bola(-r*.26,-r*.37,r*.23,hielo)))).join('');
 }
 function higado(x,y,s){
  return poner(x,y,s,
   trazo('M-109 34Q-109 -77 6 -68L92 -55C141 -47 97 23 8 32Q-25 39 -66 67Q-109 97 -109 34Z',rojo,tinta,5)+
   linea('M20 -66Q9 -12 26 26','#822e47',6)+linea('M-90 -13Q-78 -42 -43 -49','#ffd0ad',7)+
   linea('M-39 27Q-5 3 35 2M-5 10L-23 -13M-1 8L-2 27','#ffbca6',4)+
   poner(-50,2,1,quiste()));
 }
 function visceras(){
  return oval(140,114,93,29,fondo,tinta,5)+moverDesde(-12,-24,.95,higado(140,95,.85))+
   trazo('M47 114Q140 159 233 114L250 166Q254 191 140 191T30 166Z',rojo,tinta,5)+
   linea('M49 115Q140 155 231 115','#ffd5ab',6)+linea('M60 135L53 157','#ffc1a2',6)+poner(140,163,1.45,huella);
 }
 function barrera(){
  const tapa=trazo('M67 51L74 38Q140 24 206 38L213 51Z','#8ce4d9')+
   trazo('M48 51H232Q242 51 242 60V74H38V60Q38 51 48 51Z',azul)+
   linea('M65 57H169',hielo,4);
  const cierres=ambos(u=>grupo('scale('+u+' 1)',girar(-58,77,71,1.47,
   trazo('M61 69H92L88 88Q76 97 65 88Z',oro)+linea('M70 80H82','#b97842',3))));
  return trazo('M48 66H232L221 166Q220 185 202 185H78Q60 185 59 166Z','#5195ae',tinta,5)+
   higado(140,127,.69)+trazo('M52 75H228L217 165Q217 181 202 181H78Q64 181 63 165Z','#abeef629','none')+
   linea('M70 102L75 154','#e3ffffac',6)+moverDesde(0,-25,1,tapa+poner(140,0,1,cierres));
 }
 function huevo(x,y,s,d){
  return moverDesde(0,-31,d,poner(x,y,s,
   bola(0,0,24,oro,'#783b3b',3)+
   '<circle r="20" fill="none" stroke="#9b5531" stroke-width="6" stroke-dasharray="3 4"/>'+
   bola(0,0,15,'#ffeabd','#a05e38',1)+
   [0,120,240].map(a=>grupo('rotate('+a+')',linea('M-2 -3Q-7 -13 -2 -11M2 -3Q7 -13 2 -11','#804237',2))).join('')));
 }
 function agua(){
  return trazo('M53 34L75 174Q140 205 205 174L227 34Z','#a3e4f143','#c3ecff',4)+
   trazo('M63 74L80 170Q140 195 200 170L217 74Z',azul,'#9cd9ea',2)+
   oval(140,74,77,11,'#adfff2','#62e9e9')+
   oval(140,34,87,13,'#5787a39c','#d2f8ff',4)+linea('M69 56L81 138',hielo,5)+
   huevo(118,110,.93,.96)+huevo(165,142,.82,1.42)+huevo(167,94,.52,1.25)+
   bola(113,155,6,'none',hielo,2)+bola(191,114,4,'none',hielo,2);
 }
 function suero(){
  return girar(9,137,160,1.07,
   trazo('M104 42H176V153C176 201 104 201 104 153Z','#caeffa','#5ca2b8')+
   trazo('M111 111H169V153C169 189 111 189 111 153Z',rojo,'none')+
   trazo('M111 77Q140 83 169 77V117Q140 123 111 117Z',oro,'none')+
   linea('M120 61V154','#ffffffac',5)+linea('M169 72H158M169 89H162M169 106H158M169 123H162M169 140H158',tinta,3)+
   trazo('M102 20H178Q184 20 184 26V50H96V26Q96 20 102 20Z',rojo)+
   linea('M108 28V40M118 28V40M128 28V40','#ffc5af',4))+
   moverDesde(12,-32,1.38,trazo('M209 88C201 107 183 118 183 137A26 26 0 0 0 235 137C235 118 217 107 209 88Z',rojo)+linea('M202 119Q195 125 196 135','#ffe8d9',5));
 }
 function heces(){
  // Corte longitudinal. El escólex queda fijado mientras se despliegan los segmentos.
  const mucosa=trazo('M101 38Q178 14 249 38V66Q173 43 101 66Z',rojo)+
   Array.from({length:7},(_,n)=>oval(113+n*21,63-11*Math.sin(n*Math.PI/6),12,14,'#ee927c','#803653',3)).join('');
  const cabeza=bola(151,85,25,azul,tinta,4)+
   ambos(u=>oval(151+u*14,80,7,9,'#886359',crema,3)+oval(151+u*14,95,6,7,'#886359',crema,3))+
   linea('M142 63L139 56M150 61V53M158 63L161 56','#802c3b',4);
  return poner(54,116,.45,perro())+mucosa+
   girar(4,151,94,.74,
    trazo('M143 95L160 95L165 128L146 128Z',azul)+oval(156,123,14,16,azul,tinta)+
    girar(10,159,135,1.08,
     grupo('rotate(-29 173 148)',oval(173,148,17,21,azul,tinta))+
     girar(11,190,157,1.43,grupo('rotate(-22 215 160)',
      oval(215,160,35,24,azul,tinta,4)+linea('M196 151Q209 140 226 148',crema,6)))))+cabeza;
 }
 const pintar={perro,oveja,humano,visceras,barrera,agua,higado:()=>higado(140,102,1.07),suero,heces};
 if(!Object.hasOwn(pintar,clave))return '';
 const arte=pintar[clave]();
 return `<svg class="sim-huesped" xmlns="http://www.w3.org/2000/svg" width="280" height="210" viewBox="0 0 280 210" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${sombra}${arte}</svg>`;
}

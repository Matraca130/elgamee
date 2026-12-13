import {conPista} from './mapa-firma-pistas.js';

// Motivos para reconocer cada herpesvirus en todas sus preguntas. Son esquemas,
// sin escala. El tiempo pertenece al visor para poder volver al mismo cuadro.
const tinta='#20162f',luz='#fff9dc',oro='#ffc86b',menta='#8affe0',tau=Math.PI*2;
const rutas=new Map();
function silueta(d){
 if(!rutas.has(d))rutas.set(d,new Path2D(d));
 return rutas.get(d);
}
function avance(t,a,b){
 const p=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return p*p*(3-2*p);
}
export function firma(c,id,t,caso,images,miniatura=false){
 conPista(c,id,t,caso,miniatura,()=>motivo(c,id,t,caso,images));
}
function motivo(c,id,t,caso,images){
 c.save();
 c.lineCap=c.lineJoin='round';
 const paso=(a,b)=>avance(t,a,b);
 function pintar(p,f,s,w){
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 const forma=(d,f,s=tinta,w=4)=>pintar(silueta(d),f,s,w);
 const linea=(d,s,w=4)=>forma(d,null,s,w);
 function oval(x,y,a,b,f,s=null,w=3,rot=0){
  if(a<=0||b<=0)return;
  c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 const bola=(x,y,r,f,s,w)=>oval(x,y,r,r,f,s,w);
 function posar(x,y,k,r,fn){
  if(k<.001)return;
  c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore();
 }
 function degradado(x,y,r,a,b){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 function retrato(x,y,r){
  if(images[id]&&r>0)c.drawImage(images[id],x-r,y-r,r*2,r*2);
  else bola(x,y,r*.84,'#f45789',tinta);
 }
 function vesicula(x,y,r,k){
  posar(x,y,k,0,()=>{
   bola(0,0,r,'#c63356','#922d55',1.8);
   bola(0,-1,r*.78,degradado(-3,-5,r*1.5,'#fffbdd','#ff966f'));
   oval(-r*.33,-r*.47,r*.28,r*.15,'#fffeef',null,0,-.45);
  });
 }
 function herpesLabial(){
  // La señal recorre la fibra hacia la periferia y aparecen vesículas agrupadas.
  const d='M-34 -53C13 -78 57 -50 46 4';
  linea(d,tinta,14);linea(d,'#cf744c',9);linea(d,'#ffce79',5);
  linea('M8 -63Q18 -61 32 -76M39 -37Q58 -42 69 -33M44 -25L24 -33',oro,4);
  const q=paso(.03,.59),a=1-q;
  bola(-34*a**3+39*a*a*q+171*a*q*q+46*q**3,-53*a**3-234*a*a*q-150*a*q*q+4*q**3,6,luz,'#ff9451',2);
  retrato(-37,-53,32);
  forma('M-85 9Q-65 16 -31 -7Q-18 -16 0 -5Q16 -17 32 -7Q65 14 85 9Q63 54 30 63Q0 71 -31 63Q-66 53 -85 9Z',degradado(-13,35,83,'#ff897c','#b62357'),tinta,5);
  forma('M-78 14Q-60 21 -28 -2Q-13 -10 0 1Q18 -11 32 1Q63 18 78 13Q62 25 26 25Q0 20 -26 25Q-51 27 -78 14Z','#dc4765',null);
  linea('M-78 14Q-48 29 -16 21Q0 19 16 21Q49 29 78 14','#7a2047',5);
  linea('M-44 37Q-22 51 2 48','#ffc4a6',5);oval(15,47,5,2.7,'#ffcfb5');
  for(const [i,[x,y,r]] of [[33,0,12],[49,4,11],[38,14,10],[56,16,7],[23,11,7]].entries())
   vesicula(x,y,r,paso(.46+i*.066,.68+i*.066));
 }
 function sacro(){
  // Cuatro pares de orificios del sacro y una aferencia hacia el ganglio.
  forma('M-9 -85H9L12 -65Q64 -79 63 -38Q52 -20 33 5Q23 21 15 64L7 82H-7L-16 63Q-21 23 -35 5Q-55 -21 -63 -38Q-64 -78 -12 -65Z',degradado(-19,-43,132,'#fff2d0','#bd785d'),tinta,5);
  linea('M-50 -48Q0 -28 50 -48M-32 -16Q0 -7 32 -16M-21 11Q0 18 21 11M-15 33Q0 38 15 33','#b46f58',5);
  linea('M-49 -54Q-26 -43 -4 -45M-14 -22L7 -20M-10 7H6','#fff7e4',4);
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   for(const [i,[x,y]] of [[32,-33],[24,-8],[18,16],[12,38]].entries()){
    oval(x,y,9-i,8-i,'#673c50','#ffebc3',2.8);
    const d=['M32 -32Q64 -20 82 -42','M24 -8Q54 12 86 6','M18 16Q52 35 68 54','M12 38Q40 48 45 71'][i];
    linea(d,tinta,9);linea(d,'#e79845',6);linea(d,'#ffe093',2.3);
    oval([58,53,43,32][i],[-30,3,30,51][i],10,6,oro,'#9e5835',2,[0,.15,.6,.7][i]);
   }
   c.restore();
  }
  const p=paso(.04,.72),z=paso(.52,.93);
  bola(43,30,18+15*z,degradado(43,30,18+15*z,'#ffe994eb','#ff929100'));
  retrato(68-25*p,54-28*p+4*p*p,14+9*p);
 }
 function zoster(){
  // Vista posterior. El exantema sigue un solo territorio torácico.
  forma('M-21 -85Q-20 -66 -30 -61L-65 -47Q-82 -41 -84 -8L-86 26L-67 36L-57 8Q-46 36 -50 72Q0 95 50 72Q46 36 57 8L67 36L86 26L84 -8Q82 -41 65 -47L30 -61Q20 -66 21 -85Z',degradado(-25,-24,121,'#ffe3b2','#ce795e'),tinta,4.6);
  linea('M-55 3Q-58 -13 -52 -20M55 3Q58 -13 52 -20M-41 -39Q-23 -31 -14 -11M41 -39Q23 -31 14 -11','#ab584f',3.5);
  linea('M-68 -32Q-66 -42 -36 -50M-6 -62V45','#ffedcd',4);
  linea('M0 -65V61','#ba715a',6);
  for(let j=0;j<9;j++)oval(0,-54+13*j,4,5,'#ffcf99');
  const q=paso(.04,.65);
  const canal='M5 -5Q20 -2 53 16';
  c.save();c.setLineDash([64,80]);c.lineDashOffset=64*(1-q);
  linea(canal,'#b73247',9);linea(canal,oro,3.5);c.restore();
  bola(5+30*q+18*q*q,-5+6*q+15*q*q,5,luz,'#b84559',2);
  for(const [j,[x,y,r]] of [[11,-8,6],[14,3,6],[23,-4,5],[27,7,7],[37,4,6],[39,15,6],[49,12,7],[48,23,5]].entries())
   vesicula(x,y,r,paso(.18+.076*j,.39+.076*j));
 }
 function ojoDeBuho(){
  // El volumen de la célula y el de la inclusión no aumentan al mismo tiempo.
  const p=paso(.02,.66),q=paso(.22,.92);
  for(let j=0;j<6;j++){
   const a=j*tau/6+.12,r=58+19*p;
   posar(r*Math.cos(a),r*Math.sin(a),1,a,()=>{
    oval(0,0,18,24,'#438a99','#19324f',3);
    oval(5,2,8,12,'#565483');
    oval(4,-12,5,3,'#99e9d8');
   });
  }
  posar(0,0,.5+.5*p,-.26,()=>{
   oval(0,0,72,76,degradado(-24,-33,107,'#c3fff1','#219698'),tinta,5);
   oval(0,0,66,70,null,'#79f9d8',3);
   for(let i=0;i<19;i++){
    const a=i*2.4,r=55+5*Math.sin(17*i);
    bola(r*Math.cos(a),r*Math.sin(a),2.5+i%3,i%3?'#4582a4':'#b5ffe4');
   }
   const n=34+14*q;
   bola(-3,-4,n,degradado(-22,-24,74,'#b798ff','#513573'),'#442558',4);
   bola(-3,-4,n-6,degradado(-9,-18,56,'#fff6db','#edd4ed'));
   bola(-3,-4,7+21*q,degradado(-12,-16,44,'#e285b5','#682150'),'#76275d',3);
   for(const [x,y] of [[-15,0],[2,10],[13,-7],[-1,-18]])bola(-3+x*q,-4+y*q,3*q,'#772465');
   linea('M-57 -26Q-53 -41 -37 -52','#e4ffef',4);
  });
 }
 function fiebreYExantema(){
  // El termómetro desciende y recién entonces aparece el exantema.
  const p=paso(.06,.57);
  const piel=degradado(-9,-36,105,'#ffdfb6','#d78962');
  forma('M-53 55Q-25 28 20 34Q58 32 72 58Q32 96 -17 84Q-44 73 -53 55Z','#58d9ce',tinta,4);
  forma('M-21 42Q8 31 50 39Q45 73 16 76Q-9 74 -21 42Z',piel,'#d7fff4',5);
  for(const s of [-1,1])oval(13+s*60,-3,14,18,'#f4a482',tinta,4);
  oval(13,-14,64,61,piel,tinta,4.5);
  linea('M-13 -66C11 -80 32 -64 23 -53C15 -43 5 -51 12 -57','#733f3b',6);
  for(const s of [-1,1]){
   const x=12+s*25;
   oval(x,-9,6,8,'#382035');
   bola(x-1,-12,2.5,luz);
   oval(12+s*42,5,10,6,'#ee866e');
   oval(12+s*44,3,4,2,'#ffb188');
  }
  c.beginPath();c.moveTo(1,16);c.quadraticCurveTo(12,12+17*p,24,16);c.strokeStyle='#702d47';c.lineWidth=4;c.stroke();
  for(const [i,[x,y]] of [[13,60],[30,52],[-2,50],[24,65],[41,24],[-16,22],[56,16],[50,31]].entries()){
   const k=paso(.48+.045*i,.62+.045*i);
   oval(x,y,(3.8+i%2)*k,3.5*k,'#cf4961','#ff9c9c',1.3);
  }
  posar(-58,8,.96,-.24,()=>{
   forma('M-10 31V-58A10 10 0 0 1 10 -58V31A17 17 0 1 1 -10 31Z','#dbfbff',tinta,4);
   linea('M0 -53V45','#91bad3',8);
   for(let j=0;j<5;j++)posar(0,16*j,1,0,()=>linea('M-9 -49h5','#406085',2.5));
   bola(0,44,12,'#e52d54');
   c.beginPath();c.moveTo(0,44);c.lineTo(0,-52+62*p);c.strokeStyle='#e52d54';c.lineWidth=7;c.stroke();
   bola(-4,40,3,'#ffceae');
  });
 }
 function saliva(){
  // El conducto atraviesa la mejilla. La gota crece al llegar la secreción.
  const p=paso(.05,.68),q=paso(.55,.93);
  forma('M-65 54Q-52 22 -66 2Q-97 -52 -37 -77Q18 -94 36 -46L36 -28L55 -3Q57 4 38 6L44 16L38 22Q44 43 24 45L5 45L8 78Q-38 89 -65 54Z',degradado(-13,-30,120,'#ffe5b4','#cf775d'),tinta,4.5);
  forma('M-61 3Q-87 -18 -72 -52Q-57 -90 -13 -83Q15 -80 26 -56Q-7 -62 -27 -41Q-48 -23 -42 5Z','#47304c',tinta,3.8);
  linea('M-65 -30Q-64 -58 -37 -68','#89526a',5);
  oval(19,-23,5,7,tinta);bola(20,-25,2.1,luz);
  oval(-49,-6,13,17,'#e8937a','#8d4c4b',3.5);
  linea('M-55 -7Q-48 -20 -44 -9','#a74b4d',3);
  linea('M12 15Q23 8 43 16','#8c244b',6);
  for(const [i,[x,y]] of [[-34,21],[-11,6],[-21,20],[-31,6],[-18,-5]].entries()){
   const k=paso(.01+i*.05,.32+i*.04);
   bola(x,y,11+2*k,degradado(x-4,y-6,18,'#ffabac','#af2a63'),'#782647',2);
   bola(x-3,y-4,3,'#ffdeb5');
  }
  const ducto='M-16 10Q-2 0 35 15';
  linea(ducto,'#685777',8);linea(ducto,'#7df2ff',4);
  bola(-16+28*p+23*p*p,10-20*p+25*p*p,4.5,'#e9ffff');
  posar(54,20+19*q,q,-.22,()=>{
   forma('M-4 -26Q-10 -14 -16 -6C-30 23 22 28 17 0Q11 -11 -4 -26Z',degradado(-7,-6,28,'#97fff6','#2786bf'),'#19365d',4);
   oval(-8,-3,3,7,'#eafffd',null,0,.35);
  });
 }
 function celulaB(){
  // El virión se acopla a un receptor. La célula B conserva un episoma.
  const p=paso(.03,.5),q=paso(.46,.82),r=paso(.59,.94);
  posar(-20,20,1,0,()=>{
   bola(0,0,61,degradado(-25,-34,103,'#b0f5ff','#3666b2'),'#1a2446',5);
   bola(0,0,55,null,'#c5ffff',3);
   for(let i=0;i<9;i++)posar(0,0,1,i*.698+.12,()=>{
    if(i!==8)linea('M0 -61V-69M-5 -75L0 -69L5 -75','#80e1e8',4);
    bola(0,-48,2+i%2,'#d4fff5');
   });
   oval(-5,3,41,39,degradado(-17,-21,66,'#907ade','#332769'),'#32386e',4);
   oval(-22,-10,10,6,'#b3a4ff',null,0,-.4);
   for(const [x,y] of [[-27,15],[17,16],[21,-6],[-13,30]])bola(x,y,3,'#6848a4');
   linea('M38 -43L46 -51L43 -60M46 -51L56 -51',oro,5);
  });
  retrato(53-14*p,-51+6*p,30-11*q);
  if(q>0)bola(30-49*q,-32+54*q,5-3*r,oro,luz,1.6);
  if(r>0){
   c.beginPath();c.arc(-21,23,18,-.83,-.83+r*tau);c.lineWidth=5;c.strokeStyle=oro;c.stroke();
   c.beginPath();c.arc(-21,23,13,-.83,-.83+r*tau);c.lineWidth=2;c.strokeStyle=luz;c.stroke();
  }
 }
 function kaposi(){
  // Crece una red vascular y se hacen visibles las células fusiformes.
  const vasos=[
   ['M-79 20Q-44 1 -7 6T76 -10',.02,.54,17],
   ['M-43 8Q-46 -20 -25 -38T4 -81',.14,.56,10],
   ['M-37 -24Q-43 -40 -61 -46',.34,.63,6],
   ['M-10 6Q-34 38 -30 76',.28,.7,10],
   ['M9 7Q42 31 56 59',.35,.75,12],
   ['M37 33Q30 50 18 78',.46,.82,6],
   ['M32 1Q57 -26 41 -56',.42,.8,8]
  ];
  for(const [d,a,b,w] of vasos){
   const k=w===17 ? .48+.52*paso(a,b):paso(a,b);
   if(!k)continue;
   c.save();c.setLineDash([172,240]);c.lineDashOffset=172*(1-k);
   linea(d,'#661b56',w+5);linea(d,'#bc2b58',w);linea(d,'#ff7885',w*.32);c.restore();
  }
  for(const [i,[x,y,a]] of [[-49,2,-.25],[-13,8,.06],[25,6,-.24],[62,-4,-.33]].entries()){
   oval(x,y,6*paso(.01+.1*i,.16+.1*i),4,'#ff9b8d','#a21850',1.5,a);
  }
  for(const [i,[x,y,a,s]] of [[-62,-18,.7,.9],[-18,-20,-1.1,1],[11,-27,-.8,.85],[-49,42,-1.06,.77],[2,37,.93,1.15],[59,17,.64,.94],[59,-35,-1.6,.77],[-8,61,.57,.77]].entries()){
   const k=paso(.1+.075*i,.38+.075*i);
   posar(x,y,s*(.38+.62*k),a,()=>{
    forma('M-28 0C-9 -1 -9 -12 0 -12C12 -12 9 -2 28 0C11 2 9 12 0 12C-11 12 -10 2 -28 0Z',degradado(-4,-6,22,'#d897ff','#6a2782'),'#391b56',2.8);
    oval(0,0,11,4.6,'#69207e');oval(-3,-4,6,1.7,'#f8b4fd');
   });
  }
 }
 switch(id){
  case 'herpes-simple-1':herpesLabial();break;
  case 'herpes-simple-2':sacro();break;
  case 'varicela-zoster':zoster();break;
  case 'citomegalovirus':ojoDeBuho();break;
  case 'herpesvirus-humano-6':fiebreYExantema();break;
  case 'herpesvirus-humano-7':saliva();break;
  case 'epstein-barr':posar(0,0,.94,0,celulaB);break;
  case 'herpesvirus-humano-8':kaposi();break;
 }
 c.restore();
}

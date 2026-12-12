import {conPista} from './mapa-firma-pistas.js';

// Claves visuales de los siete ciclos. La cámara permanece fija para que se
// pueda seguir una transición concreta incluso al arrastrar la barra de tiempo.
const tau=Math.PI*2,tinta='#221933',marfil='#fff4d8',nieve='#f6ffff';
function brocha(c,t){
 const p=(a,b)=>{
  const q=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return q*q*(3-2*q);
 };
 const forma=(d,f,b=tinta,w=4)=>{
  const path=typeof d==='string'?new Path2D(d):d;
  if(f){c.fillStyle=f;c.fill(path)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(path)}
 };
 const trazo=(d,b,w=3)=>forma(d,null,b,w);
 function oval(x,y,rx,ry,f,b=tinta,w=4,ang=0){
  const d=new Path2D();d.ellipse(x,y,rx,ry,ang,0,tau);forma(d,f,b,w);
 }
 const bola=(x,y,r,f,b,w)=>oval(x,y,r,r,f,b,w);
 function color(y,h,...cols){
  const g=c.createLinearGradient(0,y,0,h);
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
 }
 function foco(x,y,r,a,b){
  const g=c.createRadialGradient(x-r*.28,y-r*.36,1,x,y,r);
  g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 function pieza(x,y,ang,escala,fn,alpha=1){
  if(escala<=0||alpha<=0)return;
  c.save();c.translate(x,y);c.rotate(ang);c.scale(escala,escala);c.globalAlpha*=alpha;fn();c.restore();
 }
 function barrido(d,k,b,w=4){
  if(k<=0)return;
  c.save();c.setLineDash([Math.max(.2,210*k),600]);trazo(d,b,w);c.restore();
 }
 return {p,forma,trazo,oval,bola,color,foco,pieza,barrido,c};
}

// Escólex de T. solium. Las cuatro ventosas se abren de a pares y queda
// expuesta la doble corona. La larva tisular conserva un solo escólex.
function tenia({p,forma,trazo,oval,bola,color,foco,pieza},caso){
 const saco=['cerebro','cerdo','quiste'].includes(caso.destino);
 const fija=p(.03,.45);
 if(saco){
  const crece=p(.12,.89);
  bola(0,0,74+14*crece,foco(0,7,87,'#3970ad','#9cf7ec'),'#bffaf8',4);
  trazo('M-61 -39Q-44 -66 -14 -69',nieve,6);
  oval(-67,-22,3,6,nieve,null);
 }
 pieza(0,(saco?0:-21)+9*(1-fija),-.17*(1-fija),saco?.75:1,()=>{
  if(!saco){
   forma('M-19 17L-23 86Q0 89 23 86L19 17Z',color(10,85,'#ae7e89',marfil));
   for(let j=0;j<3;j++){
    const q=p(.17+j*.12,.62+j*.13);
    pieza(0,51+j*16.5,0,.91+.09*q,()=>{
     forma('M-24 -12Q0 -6 24 -12L28 9Q0 15 -28 9Z',color(-10,10,'#ffffdf','#e59f87'),tinta,3);
     trazo('M-15 -2Q-9 0 8 -1','#fff5d6',3);
    });
   }
  }
  forma('M-31 42C-72 25 -68 -49 -30 -52Q0 -65 30 -52C68 -49 72 25 31 42Q0 56 -31 42Z',foco(-8,0,62,'#fffbda','#de8c69'));
  for(const dir of [-1,1])for(const s of [-1,1]){
   const q=s<0?p(.08,.49):p(.22,.58);
   pieza(dir*(25+6*q),s*24,dir*s*-.45,1,()=>{
    oval(0,0,17,20,marfil,'#864251',3);
    oval(0,1,4+7*q,14,color(-15,14,'#5a224b','#ce506c'),'#a65356',2.3);
    trazo('M-7 -13Q-2 -18 5 -15',nieve,3);
   });
  }
  const avanza=p(.32,.94);
  pieza(0,0,.3*(1-avanza),.65+.35*avanza,()=>{
   bola(0,0,27,foco(0,-1,28,'#f8c373','#a45649'),tinta,3);
   for(let j=0;j<13;j++)pieza(0,0,j*tau/13,1,()=>{
    forma('M-3 -20L-2 -30Q-1 -38 6 -39L3 -34L4 -22Z','#fff8d3','#593040',2);
    pieza(0,0,tau/26,.70,()=>forma('M-3 -16L-3 -29Q-2 -36 6 -37L3 -31L5 -20Z','#ffc46e','#572637',2.5));
   });
   bola(0,0,10,'#9b4d47','#703345',3);bola(-2,-2,5,'#ffd781',null);
  });
 });
}

// El miocito conserva sus estrías y la larva se enrolla dentro de la cápsula.
function triquina({p,forma,trazo,oval,bola,color,pieza}){
 pieza(0,0,-.48,1,()=>{
  for(let j=-1;j<=1;j++)pieza(0,49*j,0,1,()=>{
   const r=j?62:86;
   oval(0,0,r,23,color(-22,23,'#ffb3a0','#dd5263','#87284e'));
   for(let x=-r+13;x<r-9;x+=12)trazo('M'+x+' -11l2 22','#ff9a8e',3);
   oval(-r+17,1,10,5,'#7e2d59',null);
  });
  const pared=p(.51,.94);
  oval(0,0,68+7*pared,38+10*pared,color(-44,45,'#653860','#301f49','#6d3660'),'#dc7d7e',5);
  pieza(0,0,0,1,()=>{
   oval(0,0,76,49,null,'#f7d7a6',6);
   trazo('M-56 -26Q-36 -47 1 -46',nieve,3);
  },pared);
  const q=p(.01,.84),d=new Path2D();
  let x,y;
  const pos=u=>{
   const a=u*tau*2.22-2.21;
   x=(54-46*u)*Math.cos(a);y=(30-24*u)*Math.sin(a);
  };
  const fin=.15+.85*q;
  for(let j=0;j<=100;j++){
   pos(j/100*fin);
   if(j)d.lineTo(x,y);else d.moveTo(x,y);
  }
  trazo(d,tinta,12);trazo(d,'#f59d45',8);trazo(d,'#fff3a6',4);
  bola(x,y,6,'#ffdb80','#894148',2);bola(x-1,y-1,2,nieve,null);
 });
}

// Ooquiste maduro con dos esporoquistes de cuatro esporozoítos cada uno.
// Para los tejidos se presenta un conjunto de bradizoítos en un quiste.
function toxo({p,trazo,forma,oval,bola,pieza,foco},caso){
 const maduro=caso.destino==='suelo';
 const latente=caso.destino==='quiste';
 const creciente=(x,y,ang,k)=>{
  pieza(x,y,ang,k,()=>{
   forma('M-40 16Q-10 -59 42 -6C16 -12 4 39 -40 16Z',foco(-8,0,42,'#fff9b6','#ee6b61'),'#472442',4);
   oval(-5,0,11,9,'#a64071','#692152',3,-.5);bola(-8,-2,3,'#ffd1cc',null);
   trazo('M-23 -1Q-16 -10 -5 -12',nieve,3);
  });
 };
 bola(0,0,82,foco(0,-2,86,'#216379','#103b55'),'#15314b',7);
 bola(0,0,78,null,'#67ddd1',maduro?8:4);
 trazo('M-60 -38Q-37 -70 -5 -70','#e1ffeb',4);
 if(maduro){
  for(const s of [-1,1]){
   const q=p(.05,.44);
   pieza(0,s*(17+14*q),-.17,.66+.34*q,()=>{
    oval(0,0,51,27,'#228c9b','#8bffdd',4);
    for(let i=0;i<4;i++)creciente(-30+i*20,0,-1.23,.18+.23*p(.18+i*.09,.66+i*.09));
   });
  }
 }else if(latente){
  for(let j=0;j<9;j++){
   const q=p(.02+j*.05,.4+j*.066);
   pieza(0,0,tau*j/9,.6+.4*q,()=>creciente(0,-46,-.42,.46),.45+.55*q);
  }
  creciente(0,0,-.4,.68);
 }else{
  // Formación de dos células hijas dentro de la madre (endodiogenia).
  const pares=p(.04,.48),emerge=p(.32,.92);
  pieza(0,0,-.47,1,()=>creciente(0,0,0,1.5),1-p(.13,.59));
  for(const s of [-1,1])pieza(-s*9+19*s*emerge,s*(10+20*emerge),-.47+emerge*(.13-s*.14),.23+.44*pares+.51*emerge,()=>creciente(0,0,0,1),pares);
 }
}
// Cuatro serotipos, una familia. Las bandas curvas evocan los dímeros de E.
// El color solo identifica el grupo, no representa una tinción real.
function dengue({p,pieza,bola,oval,trazo,foco,forma},caso){
 const perfiles=[['#afffeb','#148b96'],['#ffeb98','#de713d'],['#ffc4e9','#a849af'],['#b0dcff','#4e62da']];
 function particula(i){
  const [a,b]=perfiles[i];
  bola(0,0,34,foco(0,0,35,a,b),tinta,4);
  for(let k=0;k<5;k++)pieza(0,0,k*tau/5,1,()=>{
   trazo('M-21 -13Q-10 -31 10 -22',b,8);
   trazo('M-20 -15Q-10 -29 8 -23',a,3);
   trazo('M-9 -8Q-4 -16 8 -13',b,3);
  });
  oval(-9,-22,8,3,nieve,null,2,-.49);
  bola(0,0,7,a,b,3);
 }
 if(caso.entrada==='Otro serotipo'||caso.entrada==='Mismo serotipo'){
  const facilita=caso.entrada==='Otro serotipo',unir=p(.05,.41),descenso=p(.44,.92);
  forma('M-83 30Q-50 16 0 22T83 30Q72 77 0 85Q-62 84 -83 30Z',foco(0,39,77,'#c0abf6','#543c9d'));
  trazo('M-69 33Q-35 23 4 28T72 35','#dccfff',5);
  oval(28,59,25,13,'#4b316f','#9974e5',3);
  for(const s of [-1,1])trazo('M0 26L0 14L'+(s*9)+' 7','#ffffcc',7);
  const base=-53+descenso*(facilita?7:-3);
  pieza(0,base,0,1,()=>particula(1));
  const ig=(x,y,ang)=>pieza(x,y,ang,1,()=>{
   trazo('M-12 -19L0 -6L12 -19M0 -6V9',tinta,11);
   trazo('M-12 -19L0 -6L12 -19M0 -6V9','#69f2e4',6);
   bola(-12,-19,4,marfil,null);bola(12,-19,4,marfil,null);
  });
  if(facilita)ig(-49*(1-unir),base+48+11*(1-unir),.48*(1-unir));
  else{
   for(const s of [-1,1])ig(s*(65-19*unir),base+17,s*-1.2);
   ig(24*(1-unir),base+48+9*(1-unir),-.38*(1-unir));
  }
  return;
 }
 for(let i=0;i<4;i++){
  const q=p(.02+i*.095,.63+i*.10),s=i%2?-1:1,h=i<2?-1:1;
  pieza(s*(19+19*q),h*(19+19*q),s*h*.65*(1-q),.48+.52*q,()=>particula(i));
 }
}

// La ictericia se recuerda con un hígado y una gota de bilirrubina.
function amarilla({p,pieza,forma,trazo,oval,bola,color,foco}){
 const q=p(.05,.67);
 pieza(0,-15,0,1,()=>{
  forma('M-81 23Q-94 -21 -55 -40C-14 -61 9 -27 75 -32Q100 -29 78 1Q57 24 16 20Q-14 15 -55 49Q-75 65 -81 23Z',color(-48,51,'#ff9d70','#d74a47','#792948'));
  trazo('M-68 -9Q-58 -36 -25 -36','#ffd3a1',6);
  trazo('M10 -31C-8 -10 12 1 -4 20','#812c48',5);
  trazo('M-76 19Q-70 45 -61 39Q-27 10 -7 14','#ff7d63',3);
  trazo('M19 11Q49 15 68 -5','#ffab6d',4);
  pieza(0,0,0,1,()=>{
   forma('M-47 -4l12 -17 16 7 1 20 -18 10Z','#ffb740','#8b3931',3);
   forma('M-14 -11l14 -9 12 9 -4 18 -19 1Z','#ffe686','#8b3931',3);
   forma('M14 -10l16 -10 12 8 -2 16 -20 5Z','#ffa34f','#8b3931',3);
   for(const x of [-31,-1,28])bola(x,-3,5,'#cc5b41',null);
  },q);
 });
 const cae=p(.32,.93);
 pieza(9,-4+55*cae,0,.15+.85*cae,()=>{
  forma('M0 -33C9 -15 25 -3 24 12C22 42 -22 42 -24 12Q-26 -3 0 -33Z',foco(-1,10,29,'#fff7a2','#ff9f16'),'#77383c');
  oval(-9,3,4,9,nieve,null,3,.34);
  trazo('M6 25Q17 21 17 11','#fff380',4);
 },cae);
}

// La conjuntivitis es una de las pistas para diferenciar el exantema de Zika.
function zika({p,pieza,oval,bola,trazo,forma,color,foco,barrido,c}){
 const q=p(.01,.48),r=19+32*q;
 const ojo='M-84 0Q0 '+(-2*r)+' 84 0Q0 '+(2*r)+' -84 0Z';
 forma(ojo,color(-49,48,'#ffc1c3','#fffdfa','#ffd2d4'));
 c.save();c.clip(new Path2D(ojo));
 for(const s of [-1,1])pieza(0,0,s===1?0:Math.PI,1,()=>{
  barrido('M88 -4L60 -1L53 -10L25 -15',p(.20,.81)*.36,'#cf3857',4);
  barrido('M60 -1L47 4L35 0L25 4',p(.41,.87)*.2,'#f56768',3);
  barrido('M82 13L63 8L47 16L37 12L23 24',p(.30,.88)*.35,'#e73c52',4);
  barrido('M47 16L49 22L34 29',p(.57,.91)*.13,'#f56768',3);
 });
 const x=-9+9*q;
 bola(x,0,37,foco(x,-3,39,'#bdffee','#14768c'),tinta,4);
 for(let k=0;k<18;k++)pieza(x,0,k*tau/18,1,()=>trazo('M0 -32L2 -23','#4db8b4',3));
 bola(x,0,18+3*q,'#1a1936',null);bola(x-10,-14,9,nieve,null);bola(x+9,10,4,'#b0f7ff',null);
 c.restore();
 trazo(ojo,tinta,5);
 trazo('M-72 -30Q-20 -78 32 -58','#e6838d',6);
 for(const [i,x0] of [-53,-24,8,39,59].entries()){
  const y=66-16*(x0/60)**2;
  const k=p(.25+.09*i,.58+.08*i);
  pieza(x0,y,0,k,()=>bola(0,0,i%2?7:9,foco(0,0,9,'#ffacab','#e14d70'),'#832e57',2.7));
 }
}

// El colilargo aparece sobre el suelo y despliega la cola al acercarse.
function andes({p,pieza,forma,trazo,oval,bola,color,barrido}){
 const q=p(.03,.72),cola=p(.11,.93);
 oval(0,42,70,13,'#05092273',null);
 const d='M-49 20C-94 20 -96 -39 -57 -58C-18 -78 9 -36 50 -66';
 barrido(d,.11+1.15*cola,tinta,11);barrido(d,.11+1.15*cola,'#e38f85',6);
 pieza(-10+10*q,-4*q,0,1,()=>{
  oval(-34,41,20,7,'#ec9a90',tinta,3);
  oval(23,41,14,6,'#ec9a90',tinta,3);
  forma('M-59 22C-69 -21 -28 -41 16 -18C37 -9 47 21 23 36Q-3 46 -36 38Q-57 37 -59 22Z',color(-30,44,'#f7cf96','#b26a4c','#723748'));
  forma('M-34 27Q-9 35 22 13L31 19Q24 52 -26 35Z','#f8ddb1',null);
  trazo('M-48 14Q-45 -9 -20 -7','#ffdd9a',4);
  trazo('M-14 2Q3 23 -18 28','#88504a',4);
  pieza(26,8,-.24*q,1,()=>{
   bola(14,-32,17,'#a2644d',tinta,4);
   forma('M-16 -10C-10 -32 16 -33 32 -9Q37 -2 50 6Q52 16 26 21C8 27 -24 20 -16 -10Z',color(-31,24,'#f8cc94','#c37c56','#89484f'));
   forma('M-9 12Q11 10 27 4Q37 0 49 10Q37 26 8 20Z','#fbe3be',null);
   bola(-12,-22,22,'#dea777',tinta,4);
   bola(-12,-22,14,'#fb938d','#ac5a5b',3);
   trazo('M-22 -24Q-20 -31 -12 -32','#ffd7ab',3);
   bola(19,-7,7,'#201733',tinta,2);bola(17,-10,2.5,nieve,null);
   oval(49,7,6,5,'#f7848f',tinta,3);
   trazo('M40 9Q31 4 16 7M42 11Q32 12 21 17','#774050',2.2);
  });
 });
}
const dibujos={
 'taenia-solium-adulto':tenia,
 'trichinella-spiralis':triquina,
 'toxoplasma-gondii-taquizoito':toxo,
 'dengue-1':dengue,
 'fiebre-amarilla':amarilla,
 zika,
 'virus-andes':andes
};
export function firma(c,id,t,caso={},images,miniatura=false){
 if(!['dengue-1','fiebre-amarilla','zika','virus-andes'].includes(id))return motivo(c,id,t,caso,images);
 conPista(c,id,t,caso,miniatura,()=>motivo(c,id,t,caso,images));
}
function motivo(c,id,t,caso={},images){
 if(!Object.hasOwn(dibujos,id))return;
 c.save();c.lineJoin=c.lineCap='round';
 const b=brocha(c,t);
 if(id==='virus-andes'&&caso.entrada==='Disnea e hipoxemia')fuga(b,true);
 else if((id==='dengue-1'&&caso.entrada==='Mala perfusión')||(id==='virus-andes'&&['Hipotensión','Hematocrito en alza'].includes(caso.entrada)))fuga(b,false);
 else dibujos[id](b,caso);
 c.restore();
}

// En un capilar permeable el líquido sale, los eritrocitos quedan dentro.
// En la variante del síndrome pulmonar se ve el alvéolo llenarse de líquido.
function fuga({p,forma,trazo,oval,bola,foco,color,pieza,c},alveolo){
 const permeable=p(.05,.35),paso=p(.18,.87);
 if(alveolo){
  forma('M45 6L59 43Q60 85 1 87Q-60 85 -56 44L-49 6Z',color(8,82,'#522839','#a95b74','#f29091'));
  oval(0,47,45,29,foco(0,46,47,'#27345d','#222039'),'#fabbb1',4);
  c.save();
  c.beginPath();c.ellipse(0,47,43,27,0,0,tau);c.clip();
  const alto=79-49*paso;
  forma('M-55 '+alto+'q22 -12 52 0t58 0V90H-55Z',color(alto,80,'#a2ebf4','#256487'),'#84d5e4',3);
  c.restore();
 }
 pieza(0,alveolo?-22:-16,0,1,()=>{
  forma('M-72 -31H72Q91 0 84 31H-84Q-91 0 -72 -31Z',color(-32,31,'#71344b','#cf6365','#743348'),tinta,4);
  for(const s of [-1,1])pieza(s*(42+7*permeable),31,0,1,()=>{
   oval(0,0,40,10,'#ffb997',tinta,3);
   oval(s*5,-1,13,4,'#943454',null);
  });
  for(const s of [-1,1])pieza(s*38,-31,0,1,()=>{
   oval(0,0,38,10,'#fca077',tinta,3);
   oval(s*5,0,10,4,'#943454',null);
  });
  for(const [i,x] of [-56,-25,7,39].entries()){
   const y=(i%2?1:-1)*7;
   pieza(x+12*paso,y,.4-i*.35,.86,()=>{
    oval(0,0,17,12,foco(0,1,16,'#ffb483','#ea344a'),'#681b43',3);
    oval(0,1,9,5,'#b94a57',null);
    trazo('M-9 -6L-3 -7','#ffe4b0',2.5);
   });
  }
 });
 for(let j=0;j<4;j++){
  const k=p(.13+j*.09,.63+j*.10);
  pieza((j%2?1:-1)*(j<2?31:10)*k*k,1+(j<2?58:36)*k,0,(.4+.6*k)*(alveolo?1-p(.48+j*.08,.67+j*.09):1),()=>{
   forma('M0 -16Q8 -4 9 2C12 19 -11 18 -9 3Q-8 -4 0 -16Z',foco(0,0,11,'#c5fffb','#45bddc'),'#184465',2.4);
   bola(-3,0,2.5,nieve,null);
  },k);
 }
}

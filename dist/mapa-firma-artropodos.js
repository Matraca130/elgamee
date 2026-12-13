// Claves visuales de la cursada. Coordenadas propias para cada artrópodo,
// sin escala común. La marcha, la puesta y la distensión terminan en reposo.
const tinta='#271631',crema='#fff1c5',oro='#ffbf67',salmon='#ff8981',rosa='#c34767',menta='#85f4d7';
const pi=Math.PI;
function progreso(t,a,b){
 const k=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return k*k*(3-2*k);
}
export function firma(c,id,t,caso={},images={}){
 const f=(a,b)=>progreso(t,a,b);
 c.save();c.lineJoin='round';c.lineCap='round';
 function poner(x,y,s,r,fn){
  if(s<=.001)return;
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(r);fn();c.restore();
 }
 function simetria(fn){
  for(const lado of [-1,1]){c.save();c.scale(lado,1);fn(lado);c.restore()}
 }
 function tono(y,h,...colores){
  const g=c.createLinearGradient(0,y,0,y+h);
  colores.forEach((v,i)=>g.addColorStop(i/(colores.length-1),v));return g;
 }
 function forma(d,color,borde=tinta,w=3.4){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(borde){c.strokeStyle=borde;c.lineWidth=w;c.stroke(p)}
 }
 function linea(d,color=tinta,w=3){forma(d,null,color,w)}
 function el(x,y,rx,ry,color,borde=tinta,w=3,r=0){
  if(rx<=0||ry<=0)return;
  c.beginPath();c.ellipse(x,y,rx,ry,r,0,2*pi);
  if(color){c.fillStyle=color;c.fill()}
  if(borde){c.strokeStyle=borde;c.lineWidth=w;c.stroke()}
 }
 function punto(x,y,r,color){el(x,y,r,r,color,null)}
 function pata(d,color,grosor=5){
  linea(d,tinta,grosor+4);linea(d,color,grosor);
 }
 function huevo(x,y,s,r){
  poner(x,y,s,r,()=>{
   el(0,0,9.4,14,tono(-13,28,crema,oro,'#ca5d45'));
   el(-2,-4,3.5,6,'#fff8e0',null,0,.16);
  });
 }
 function ojo(x,y,s){
  poner(x,y,s,0,()=>{
   el(0,0,8,10,crema,tinta,2.7,-.37);
   punto(3,0,4.7,tinta);punto(2,-2,1.5,'white');
   linea('M-10 -11Q-1 -5 8 -5',tinta,3.2);
  });
 }
 function piel(){
  forma('M-86 40Q-80 29 -60 31Q-5 36 57 30Q83 28 86 39Q56 90 0 92Q-56 90 -86 40Z',tono(30,61,salmon,'#c04f71','#703770'));
  linea('M-76 42Q-7 51 76 41','#ffd0a8',12);
  linea('M-77 36Q2 44 77 35','#ffebce',3);
  for(let i=-3;i<=3;i++)el(i*20,58-1.2*i*i,8,5,'#e87882',null,0,i*-.13);
 }
 function vinchuca(){
  if(caso.entrada==='Antes de eclosionar'){
   for(let i=-1;i<=1;i++)poner(i*46,i?20:-10,1.73+.52*f(.05,.84),i*.34,()=>{
    huevo(0,0,1.68,0);el(0,-19,9,3,crema,tinta,1.6);
   });
   return;
  }
  if(caso.entrada==='Miocardio'||caso.entrada==='Intestino medio'){
   const mio=caso.entrada==='Miocardio';
   if(mio){
    el(0,0,87,65,tono(-65,132,'#ffbd8f','#f06f6f','#a24774'));
    el(-47,-1,25,31,'#a5548d','#803161');el(-51,-5,13,17,'#773462',null);
   }else{
    linea('M-61 -32Q0 -55 61 -32M-61 32Q0 55 61 32','#a94560',29);
    linea('M-61 -32Q0 -55 61 -32M-61 32Q0 55 61 32',salmon,19);
   }
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const u=f(.04,.44),v=f(.44,.91);
    poner((mio?23:0)+(i*2-1)*v*22,(j*2-1)*u*20,(i?v:1)*(j?u:1),mio ? .2 : -.55,()=>{
     el(0,0,16,mio?15:8,menta);
     punto(-2,0,5,'#774895');punto(7,0,2.8,'#a65164');
     if(!mio)linea('M7 -5Q20 0 26 -5T34 -3',menta,2.5);
    });
   }
   return;
  }
  const ninfa=caso.entrada==='Sin alas'||caso.entrada==='Hematofagia';
  // El rastro fecal parte del extremo abdominal, separado de la probóscide.
  const baja=f(0,.36),gota=f(.37,.58),sale=f(.61,.92);
  const limpia=caso.entrada==='Hematofagia'||caso.entrada==='Sangre ingerida';
  const intacta=caso.entrada==='Piel intacta';
  piel();
  if(!limpia){
   poner(-57+7*gota,0+32*gota,f(.24,.39),0,()=>{
    forma('M0 -10C-2 -4 -11 -2 -11 6C-11 18 11 18 11 6C11 0 4 -3 0 -10Z','#6c3657');
    el(-4,3,3,4,'#d6827b',null);
   });
   if(!intacta)poner(-48+46*sale,39+16*sale,.94*f(.57,.73),.28-.6*sale,()=>{
    linea('M-20 4Q-20 -10 -5 -5T24 -2',tinta,11);
    linea('M-20 4Q-20 -10 -5 -5T24 -2',menta,8);
    linea('M-16 0Q-10 -12 -1 -6Q5 -11 16 -4Q27 0 33 -8T42 -12','#55cebf',2.7);
    el(-4,-4,7,5,'#37c3a4',null);punto(-4,-4,3.4,'#624184');
    punto(-20,0,2,'#361938');
   });
  }
  poner(0,-42+28*baja,.91,.08*baja,()=>{
   for(const lado of [-1,1])for(let i=0;i<3;i++){
    const x=20-21*i+lado*5,y=18+lado*5;
    const z=x+32-i*33;
    pata('M'+x+' 3L'+(z-lado*6)+' '+y+'L'+(z+10*lado)+' '+(48+lado*6-.08*z),lado<0?'#822e4f':'#ed8357',4);
   }
   forma('M-72 6C-55 -20 4 -31 32 -12Q36 5 22 16Q-6 35 -67 16Z',tono(-20,48,'#f69c55','#9a3444','#572141'));
   for(let j=0;j<5;j++){
    const x=-62+15*j;
    linea('M'+x+' 7l3 '+(9+Math.min(j,3)*2),j%2?salmon:oro,6);
   }
   if(ninfa){
    for(let j=0;j<5;j++)linea('M'+(-48+j*14)+' '+(-6-7*Math.sin(j*.55))+'l-4 16','#662535',3);
   }else{
   forma('M21 -11Q-17 -37 -67 5Q-13 15 21 -11Z',tono(-20,28,'#e9985a','#9c4242','#482142'));
   linea('M-58 2Q-19 -22 12 -12','#ffce80',3);
   linea('M-26 1L-10 -12M-21 1L3 -3','#662535',2);
   }
   forma('M8 -19L29 -20L48 -8L28 8L17 4Z','#c64444');
   linea('M46 -10Q48 -37 24 -44M48 -7Q67 -39 75 -18','#ffa350',3);
   pata('M54 -3Q70 8 63 '+(30+21*baja),'#b4603d',4);
   el(45,-8,16,12,'#de5642',tinta,3,.46);ojo(47,-7,.85);
  });
  if(limpia)el(58,34-30*f(.44,.88),4,6,'#cf2e47','#ffd8b7',1);
 }
 function acaro(){
  const abre=f(.02,.82),x=-39+76*abre,larva=caso.entrada==='Tras la eclosión',inmaduro=larva||caso.entrada==='Tras la primera muda';
  // Galería limitada a la banda superficial de la epidermis.
  forma('M-91 -20Q-75 -42 -44 -37Q-5 -33 39 -39Q84 -44 92 -20L88 33Q54 81 0 81Q-58 82 -89 34Z',tono(-38,121,'#ffd595','#eb7f6d','#963773'));
  linea('M-75 -29Q-40 -36 -3 -29T75 -31','#ffebc4',5);
  for(let j=-3;j<4;j++){
   const y=50-1.5*j*j;
   el(j*23,y,11,14,'#dc6070','#9a395d',2);
   el(j*23,y+2,5,7,'#ad4064',null);
  }
  if(['Contacto canino','Tras la eliminación'].includes(caso.entrada)){
   for(let j=-2;j<3;j++){
    const r=1-.60*f(.02+Math.abs(j)*.1,.92);
    el(j*32,-25+7*(j%2),15*r,13*r,rosa,'#ffbd94');
   }
   return;
  }
  const trazo='M-68 -9Q-70 15 -35 10Q-6 7 '+x+' -3';
  linea(trazo,'#8b3754',33);linea(trazo,'#59334e',24);
  if(!inmaduro)for(let i=0;i<3;i++)huevo(-55+23*i,8-i*3,.76*f(.12+i*.19,.24+i*.19),.53-i*.49);
  poner(x,0,inmaduro ? .62 : .79,1.23+.18*abre,()=>{
   simetria(()=>{
    for(let i=0;i<(larva?3:4);i++){
     const y=-32+i*21;
     pata('M'+(20+i*4)+' '+y+'l14 -5q12 -1 12 13',oro,7);
    }
   });
   forma('M-11 -29L-12 -49L0 -56L13 -48L11 -27Z','#e58845');
   el(0,0,41,44,tono(-44,84,'#fff3c4','#ffcd6d','#c8714b'));
   for(let j=0;j<3;j++)linea('M-25 '+(-2+j*11)+'q12 12 24 0q12 12 24 0','#ad5645',3);
   for(let j=-2;j<3;j++)forma('M'+(j*10)+' -19l-4 -7q5 -6 8 1Z','#e5863b','#ad5645',2);
   linea('M-34 -16Q-27 -35 -8 -37',crema,4);
  });
 }
 function pelo(x,r,g){
  poner(x,0,1,r,()=>{
   linea('M0 -74Q-3 6 0 75',tinta,g+5);
   linea('M0 -74Q-3 6 0 75','#995039',g);
   linea('M-3 -72Q-6 0 -3 75','#f3b366',3);
  });
 }
 function liendre(x,y,s){
  poner(x,y,s,.25,()=>{
   el(0,0,11,17,tono(-17,34,'#fff7df','#d8a076','#975054'));
   el(-3,-1,4,8,'#fce2b2',null);
   el(0,-14,8,4,'#f5ffdd',tinta,2);
  });
 }
 function liendreDetalle(){
  pelo(17,.14,23);
  poner(-12,7,2.3+1.37*f(0,.81),-.2,()=>{
   liendre(0,0,1);
   el(-2,2,6,10,'#ab643d',null);punto(-4,-1,2.5,crema);
  });
 }
 function pediculus(){
  if(caso.entrada==='Antes de eclosionar')return liendreDetalle();
  const ninfa=caso.entrada==='Recién nacido';
  const tela=caso.entrada==='En las costuras'||caso.entrada==='B. recurrentis',avance=f(.06,.78);
  if(tela){
   for(let i=0;i<8;i++)linea('M'+(-60+i*16)+' -61l-14 119','#555b99',13);
   for(let i=-3;i<=3;i++)linea('M'+(28-i*2)+' '+(17*i)+'l8 3','#cdc2fb',5);
  }else{
   pelo(-46,-.03,10);pelo(38,.055,13);pelo(55,.024,6);
  }
  const suelta=caso.entrada==='Partícula suelta',vieja=caso.entrada==='A varios centímetros';
  if(!suelta)liendre(26,52,ninfa?1:f(.15,.43));
  liendre(29,26,suelta||ninfa?0:f(.40,.64));
  if(vieja)return;
  if(suelta){
   const cae=f(.05,.92);
   poner(31-33*cae,-37+101*cae,1,1.3*cae,()=>forma('M-13 -12Q1 -7 12 -10L10 8Q-2 18 -11 11Z','#e2f1f7','#90afc4',2));return;
  }
  poner(ninfa?13:-4,20-49*avance,ninfa ? .59 : .89,.1,()=>{
   // Tres pares de patas. Cada pinza cierra en un momento del ascenso.
   simetria(lado=>{
    for(let i=0;i<3;i++){
     const fin=f(.07+.16*i,.51+.16*i);
     const x=46+(lado-1)*.5,y=i*20-27;
     pata('M13 '+y+'Q27 '+(y+18-16*fin)+' '+x+' '+(y+2),'#da8850',6);
     const d='M'+x+' '+(y+2)+'q12 -9 0 -13q-7 -1 '+(-14+12*fin)+' '+(1+7*fin);
     pata(d,oro,4);
    }
   });
   const cuerpo=tono(-20,77,crema,'#ffba54','#c4623c');
   el(0,23,21,39,cuerpo);
   for(let j=0;j<5;j++){
    const r=21-Math.max(0,j-2)**2*1.15,y=4+j*11;
    forma('M'+(-r)+' '+y+'q-6 7 4 10q'+(r-4)+' 3 '+(r*2-8)+' 0q10 -3 4 -10',cuerpo,tinta,2.5);
    linea('M-10 '+(y+2)+'q9 3 18 0','#c16936',3);
   }
   el(0,-14,19,19,'#f5aa4d');
   linea('M-14 -20Q-8 -30 0 -28',crema,4);
   simetria(()=>{pata('M9 -42Q16 -56 27 -56',oro,3);punto(29,-56,3.3,crema)});
   el(0,-38,16,13,tono(-50,28,crema,oro,'#bd673e'));
   simetria(()=>ojo(7,-37,.53));
  });
 }
 function ladilla(){
  if(caso.entrada==='Estructura inmóvil')return liendreDetalle();
  const ninfa=caso.entrada==='Contenido intestinal';
  const cierra=f(.12,.72);
  pelo(48,.04,19);pelo(-48,-.04,19);
  if(!ninfa)liendre(-32,51,f(.67,.92));
  poner(0,-7,.95,-.06*(1-cierra),()=>{
   const piel=tono(-44,86,'#ffb8a8','#cd7282','#793765');
   simetria(lado=>{
    pata('M10 -20Q31 -47 44 -49L55 -43','#e68786',5);
    for(let j=0;j<2;j++){
     const y=-12+j*31,agarre=f(.02+j*.25,.6+j*.25);
     pata('M23 '+y+'q13 -9 23 0','#c46b81',11);
     poner(48+2*lado,y,1,.03,()=>{
      forma('M-2 -7Q15 -9 18 11Q10 6 5 9Q-9 10 -2 -7Z',piel);
      poner(15,7,1,-1.1*(1-agarre),()=>{
       forma('M-3 -4Q17 0 6 17Q-9 25 -23 14Q4 14 -3 -4Z',tono(-4,22,'#ffb88b','#ca6a80','#89486f'));
       linea('M2 0Q10 6 4 13',crema,2.3);
      });
     });
    }
   });
   forma('M0 50Q-19 46 -26 22L-34 15L-29 -1Q-45 -20 -15 -29Q0 -37 15 -29Q45 -20 29 -1L34 15L26 22Q19 46 0 50Z',piel);
   for(let j=0;j<3;j++)linea('M'+(-25+j*5)+' '+(j*13+1)+'q'+(25-j*5)+' -8 '+(50-j*10)+' 0','#873c65',3);
   if(ninfa)el(0,11,8,20*f(.31,.88),'#9d1538','#ffdc92',2);
   linea('M-25 -15Q-20 -24 -13 -22','#ffc8a9',4);
   simetria(()=>pata('M10 -41Q20 -55 25 -57','#ce8190',3));
   el(0,-36,19,15,tono(-52,31,'#ffcc97','#cd758a','#874163'));
   simetria(()=>ojo(8,-34,.63));
  });
 }
 function pulga(){
  if(caso.entrada==='En el ambiente'){
   forma('M-83 41Q0 0 83 41Q5 108 -83 41Z',tono(23,54,'#965944','#4f3041'));
   for(let j=-3;j<=3;j++)el(j*20,41+9*(j%2),7,4,'#e3a35f','#69324a',2);
   const toma=f(.63,.92);
   for(let j=0;j<3;j++)punto(68+5*j-9*toma,19+j*5,(4+j)*(1-toma),oro);
   for(let i=0;i<11;i++){
    const x=-68+i*11+21*f(.03*(10-i),.56+.03*(10-i)),y=10-22*Math.sin((x+60)*.026);
    const color=i===10?'#893d36':tono(y-12,24,crema,'#e9be7e');
    linea('M'+x+' '+(y-8)+'l-6 -10','#e2b07d',2);
    el(x,y,10,13,color,'#78403d',2.5);
    el(x-2,y-6,4,3,crema,null);
   }
   return;
  }
  if(caso.entrada==='En el capullo'){
   poner(0,0,1,-.44,()=>{
    el(0,0,51,76,tono(-76,149,'#ffe2b3','#da8553','#90504d'));
    el(0,-27,30,28,'#b76242','#8c4733');
    for(let i=0;i<5;i++)el(0,i*10,28-i*2,11,oro,'#99483d');
    simetria(()=>linea('M22 -14Q46 9 15 24L29 43','#713538',6));
    for(let j=0;j<17;j++){
     const y=-65+8*j,w=47*Math.sqrt(1-y*y/5400),p=f(.03*j,.36+.03*j);
     if(p>0)linea('M'+(-w)+' '+(y+6)+'l'+(2*w*p)+' '+(-12*p),j%2?'#ffd495':'#fceaba',2);
    }
   });
   return;
  }
  if(caso.entrada==='Pulga ingerida'){
   linea('M-63 -30Q28 -84 55 -26T-52 41','#a44555',45);
   linea('M-63 -30Q28 -84 55 -26T-52 41','#ffa277',34);
   const paso=f(0,.83);
   poner(-50+60*paso,-40+74*paso,.5+.5*paso,-.5,()=>{
    for(let i=7;i>=0;i--)el(-37+i*9,16*Math.sin(i*.7),9,16-i,crema,'#ad6b41',2);
    el(33,-15,13,14,oro);punto(29,-19,4,'#964448');punto(38,-14,4,'#964448');
   });
   return;
  }
  const salto=f(.13,.70),recoge=f(.01,.15),apoya=f(.56,.75),empuje=f(.14,.30)-apoya;
  const arco=4*salto*(1-salto);
  const x=-30+53*salto,y=17+6*recoge-65*arco-6*apoya;
  forma('M-66 63Q-13 56 67 59Q9 120 -66 63Z',tono(59,32,'#ffca86','#d25c64','#94335d'));
  const p=f(.74,.93);
  el(55,58,11*p,7*p,'#f66a60','#f78c7d',2);
  el(x,64,20-12*arco,4-2*arco,'#43213f77',null);
  poner(x,y,.94,-.21+.49*salto,()=>{
   for(let j=0;j<2;j++){
    const l=5+j*22;
    pata('M'+l+' -3L'+(l+13)+' 14L'+(l+7-7*arco)+' '+ (32-11*arco+apoya*(9-5*j))+'l10 5','#d16d42',4);
   }
   forma('M-53 1C-60 -40 6 -53 25 -26L45 -14L34 1Q-16 37 -53 1Z',tono(-40,63,'#ffbe65','#db5a3b','#793142'));
   for(let j=0;j<4;j++)linea('M'+(-34+j*15)+' '+(-26-9*Math.sin(j*.95))+'q-12 27 6 42','#752538',4);
   linea('M-45 -16Q-31 -39 7 -34',oro,4);
   el(35,-15,18,18,'#f39452',tinta,3,.27);ojo(42,-13,.76);
   pata('M44 -2L'+(45-3*p)+' '+(14+24*p),'#eeb967',2.5);
   const a=-31-4*empuje,b=16-2*recoge+10*empuje+5*apoya;
   pata('M-16 9L'+a+' '+b+'L'+(-48-9*empuje)+' '+(b+20+5*empuje+24*apoya)+'l13 4','#e87a46',6);
   el(-13,10,27,12,tono(-5,32,'#ffbe68','#c15836','#8c2d3d'),tinta,3,-.44-.34*empuje);
   linea('M-28 12L-9 3',oro,3);
  });
 }
 function garrapata(blanda){
  const esLarva=['Seis patas','Primer estadio móvil'].includes(caso.entrada);
  const macho=caso.entrada==='Escudo completo';
  const ingesta=f(.04,.67),retirada=blanda&&!esLarva?f(.46,.91):0;
  const volumen=esLarva||macho ? .04 : blanda ? .12 : .54;
  const radio=43+volumen*ingesta*36,alto=48+volumen*ingesta*30;
  const cuerpo=blanda?['#ffc5a1','#c26d83','#673b69']:['#e8fa93','#91b755','#36503f'];
  if(blanda){
   forma('M-88 -4Q-62 -77 0 -87Q67 -73 87 -9L53 12Q3 -59 -54 9Z',tono(-90,110,'#94637a','#563657','#351e45'));
   linea('M-77 -15L-55 -49L-22 -66','#bb7589',5);
   linea('M28 -64L49 -54L67 -21','#72475f',6);
   forma('M-70 53Q-38 42 0 54T70 52Q8 110 -70 53Z',tono(45,30,crema,salmon,rosa));
   if(caso.entrada==='Puestas separadas'){
    for(let i=0;i<3;i++)huevo(23+i*11,38-.65*i,.62*f(.62+i*.05,.81+i*.05),-.46+i*.4);
   }
  }
  poner(0,blanda?7-23*retirada:2,esLarva ? .76 : blanda ? .76 : .89,blanda?pi-.26*retirada:0,()=>{
   // En las garrapatas duras el escudo no crece al distenderse el cuerpo.
   simetria(lado=>{
    for(let j=0;j<(esLarva?3:4);j++){
     const anclaje=-29+j*19,alcanza=f(j*.08,.5+j*.08);
     const a=61+(j===0?-7:6);
     const b=-45+28*j+(10*retirada*lado)-(1-alcanza)*5;
     const x=a+16-j*1.4,y=b+(j-1.24)*16;
     const d='M25 '+anclaje+'Q43 '+(b+4)+' '+a+' '+b+'Q'+x+' '+b+' '+x+' '+y;
     pata(d,cuerpo[1],8);
     el(a,b,5.5,5.5,cuerpo[0],tinta,2);
    }
   });
   if(!blanda||esLarva){
    forma('M-12 -41L-12 -60L-5 -65L0 -80L5 -65L12 -60L12 -41Z',tono(-76,36,...cuerpo));
    linea('M0 -70L0 -61',crema,3);
   }
   const y=alto-47;
   el(0,y,radio,alto,tono(-49,2*alto,...cuerpo),tinta,4);
   if(blanda){
    for(let j=0;j<6;j++){
     const w=30+10*Math.sin(j*.62);
     const d='M'+(-w)+' '+(-33+j*14)+'q14 -8 '+w+' -1t'+w+' -1';
     linea(d,j%2?'#913c66':'#e68787',4);
    }
    for(let j=0;j<20;j++){
     const a=2*pi*j/20;
     punto((radio-6)*Math.sin(a),y+(alto-6)*Math.cos(a),1.9,'#ffe0aa');
    }
    el(0,-1,6,15,'#a44a67','#f59c89',2,.12);
   }else{
    for(let j=0;j<5;j++)el((j-2)*12,15+y-3*(j%2),3.5,8,'#446e48',null,0,.13*(2-j));
    const escudo=macho?'M0 -48Q44 -44 43 0Q39 50 0 50Q-39 50 -43 0Q-44 -44 0 -48Z':'M0 -48Q31 -45 37 -20Q30 -4 0 4Q-30 -4 -37 -20Q-31 -45 0 -48Z';
    forma(escudo,tono(-50,58,'#baf095','#36826d','#1b4344'),tinta,4);
    linea('M-31 -23Q-27 -39 -7 -42','#e1ffd4',4);
    linea('M-18 -22Q0 -42 18 -22L0 -12Z','#6ec98e',3);
    if(!macho)linea('M-28 -6Q-6 8 20 -3','#d5f190',3);
    if(!macho)el(-radio*.68,y+10,6,15,'#f6ffb7aa',null,0,-.23);
    // El contorno se completa sobre el escudo, de extensión distinta por sexo.
    const borde=new Path2D(escudo),l=macho?320:215,p=f(.38,.92);
    if(p>0){
     c.save();c.setLineDash([p*l,450]);c.strokeStyle='#eeffa7';
     c.lineWidth=3.2;c.stroke(borde);c.restore();
    }
   }
  });
 }
 function aedes(){
  const agua=caso.escena===1||['Cepillar paredes','Evitar agua acumulada'].includes(caso.entrada);
  if(agua){
   const nivel=f(.03,.41),seca=caso.entrada==='Evitar agua acumulada',pared=caso.entrada==='Pared seca';
   const quita=caso.entrada==='Cepillar paredes';
   forma('M-67 -58L-54 62Q0 88 54 62L67 -58',tono(-58,126,'#23405b66','#607cb458'), '#7a97bb',7);
   const y=seca? -14+68*f(.01,.65) : quita||pared?51:27-47*nivel;
   c.save();if(seca||quita||pared)c.globalAlpha=seca?1-f(.38,.66):0;
   forma('M-53 '+y+'Q-37 '+(y+6)+' 0 '+y+'T53 '+y+'L49 56Q0 79 -49 56Z',tono(y,59-y,'#76f2f3','#257ea3'),'#9ce7ef',3);
   c.restore();
   for(let j=0;j<4;j++){
    const x=-50+j*2,sy=-39+j*14,m=quita?f(j*.12,.48+j*.12):0;
    const tam=pared ? .48+.52*f(j*.14,.44+j*.14):1-m;
    el(x+18*m,sy+25*m,4*tam,7*tam,tinta,oro,1.6,-.15);
   }
   if(seca){
    poner(0,5,f(.52,.88),0,()=>{
     forma('M0 -35Q24 -9 24 7A24 24 0 0 1 -24 7Q-24 -9 0 -35Z','#4498ce','#bbe8fb');
     linea('M-12 1Q-18 13 -6 19','#9effff',4);pata('M-31 -29L31 32',salmon,6);
    });
   }else if(quita){
    poner(-27,-36+70*f(.03,.82),1,-.13,()=>{
     for(let j=-1;j<=1;j++)linea('M-21 '+(j*8)+'h15',crema,6);
     linea('M-4 -14V14',rosa,11);pata('M-4 0H70',salmon,9);
    });
   }else if(!seca&&caso.entrada!=='Pared seca'){
    const pupa=caso.entrada==='Antes del vuelo',nace=f(.37,.9);
    poner(-32+42*nace,12,1,.45-.57*nace,()=>{
     for(let j=7;j>=0;j--){
      const a=j*.32,desvio=Math.sin(a)*13;
      el(desvio,25-j*6,4+4*j/7,5,'#3b5b67','#a9ecbf',1.6);
     }
     el(9,-18,pupa?20:10,pupa?19:9,'#314356','#efc18d',3);punto(9,-20,3,crema);
     if(pupa)linea('M-2 -33V-43M12 -36V-43','#fff8ce',4);
    });
   }
   return;
  }
  const malla=caso.entrada==='Mosquiteros',baja=f(.06,.59)*(malla ? .34 : 1),alas=f(.04,.44);
  piel();
  poner(0,-35+17*baja,.87,0,()=>{
   simetria(()=>{
    for(let j=0;j<3;j++){
     const a=[50,73,64][j],b=[-24,17,46][j];
     const x=a+[8,10,3][j],y=b+[-8,18,8][j]-(1-baja)*7;
     const d='M9 1L'+a+' '+b+'L'+x+' '+y;
     pata(d,'#695671',3.5);
     linea('M'+(a*.64)+' '+(b*.64)+'l6 '+(b*.12),crema,3.8);
     linea('M'+a+' '+b+'l'+((x-a)*.61)+' '+((y-b)*.61),'#eee9fa',4);
    }
    poner(10,0,1,-.4+.3*alas,()=>{
     forma('M0 1C14 -19 64 -19 71 -3Q75 15 0 7Z',tono(-18,34,'#fff8e1','#a7d6df','#666d95'));
     linea('M1 2L62 -6M4 3L49 8M32 -2L42 -11','#576d8c',1.9);
    });
   });
   const bebe=caso.entrada==='Primera exposición'?f(.54,.88):0;
   el(0,-33,15+5*bebe,37,tono(-70,72,'#855a72',bebe?'#b04156':'#42283c','#1c1527'));
   for(let k=0;k<3;k++)linea('M'+(-10-k*2)+' '+(-57+k*12)+'q'+(10+k*2)+' -5 '+(20+4*k)+' 0',crema,4);
   el(0,0,19,23,tono(-21,42,'#50354b','#2b1b2c'));
   simetria(()=>linea('M6 -16Q21 1 8 16M4 -5V7',crema,3));
   pata('M0 24V66','#c87869',2.5);
   linea('M-5 30L-15 41M5 30L15 41','#d69675',2.4);
   el(0,25,12,11,'#583249');simetria(()=>ojo(6,26,.62));
  });
  if(malla){
   c.save();
   const avance=f(.02,.58);c.globalAlpha=avance;c.translate(0,12*(1-avance));
   for(let j=-4;j<5;j++)linea('M'+(j*18-8)+' 26l16 30M'+(j*18+8)+' 26l-16 30','#afe3f6',2.5);
   linea('M-84 26H84','#caefff',4);linea('M-78 56H78','#71add2',4);
   c.restore();
  }
  if(caso.entrada==='Nueva picadura')for(let j=0;j<3;j++){
   const p=f(.56+j*.08,.78+j*.08);
   punto((j-1)*20*p,35+21*p,6*p,menta);punto((j-1)*20*p,35+21*p,3*p,'#2b7284');
  }
 }
 const escala=id==='triatoma-infestans'?1:id==='pulex-irritans' ? .94 : .95;
 c.scale(escala,escala);
 // En los diferenciales, el ejemplar sigue los rasgos de la consigna.
 if(caso.entrada==='En vello grueso')ladilla();
 else if(['Cuerpo alargado','Uñas prensiles','B. recurrentis'].includes(caso.entrada))pediculus();
 else if(caso.entrada==='Cuerpo redondeado')acaro();
 else if(['Escudo dorsal','Placa dorsal','B. burgdorferi'].includes(caso.entrada))garrapata(false);
 else if(id==='triatoma-infestans')vinchuca();
 else if(id==='sarcoptes-scabiei')acaro();
 else if(id==='pediculus-humanus')pediculus();
 else if(id==='pthirus-pubis')ladilla();
 else if(id==='pulex-irritans')pulga();
 else if(id==='ixodidae'||id==='argasidae')garrapata(id==='argasidae');
 else if(id==='aedes-aegypti')aedes();
 c.restore();
}

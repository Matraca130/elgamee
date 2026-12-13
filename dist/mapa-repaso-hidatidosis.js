// Esquema de E. granulosus. Las escalas cambian para distinguir huevo, larva y adulto.
// Ciclo y hospedadores: https://www.cdc.gov/dpdx/echinococcosis/index.html
const tinta='#190f2c', menta='#64efcc', oro='#ffcf77', blanco='#fff8ec';
const pi=Math.PI, vuelta=2*pi;
function tramo(t,a,b){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return u*u*(3-2*u);
}

// Textura repetible del corte ecográfico, sin ruido nuevo entre fotogramas.
let ecos;
function moteado(){
 if(ecos)return ecos;
 ecos=[new Path2D(),new Path2D(),new Path2D()];
 let semilla=391;
 const azar=()=> (semilla=semilla*16807%2147483647)/2147483647;
 for(let j=0;j<2900;j++)ecos[j%3].rect(azar()*440-220,azar()*328,1+azar()*5,1+azar());
 return ecos;
}
export function hidatidosis(c,i,t,images,claveCaso='',entrada){
 c.save();
 const marco=new Path2D();marco.rect(0,0,800,380);c.clip(marco);
 c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';

 const ficha=forma=>images['echinococcus-granulosus-'+forma];
 function pintar(p,f,b=tinta,w=4){
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(p)}
 }
 function forma(d,...args){pintar(new Path2D(d),...args)}
 function oval(x,y,r,h,f,b,w,a=0){
  const p=new Path2D();p.ellipse(x,y,r,h,a,0,vuelta);pintar(p,f,b,w);
 }
 function bola(x,y,r,...args){oval(x,y,r,r,...args)}
 function luz(x,y,r,a,b){
  const g=c.createRadialGradient(x-r*.35,y-r*.44,r*.08,x,y,r);
  g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 function rotulo(txt,x,y,color=blanco,alinear='center'){
  c.font='bold 26px "DejaVu Sans",sans-serif';c.textAlign=alinear;
  c.lineWidth=6;c.strokeStyle='#110f2ee6';c.strokeText(txt,x,y);
  c.fillStyle=color;c.fillText(txt,x,y);
 }
 // Cada trayecto se dibuja a partir del tiempo de la escena, sin estados
 // acumulados. El rastro y la pieza en tránsito comparten la misma parábola.
 function ruta(curva,u,color=menta){
  const [x,y,m,n,a,b]=curva;
  const k=x+(m-x)*u,l=y+(n-y)*u;
  const X=k+(m+(a-m)*u-k)*u,Y=l+(n+(b-n)*u-l)*u;
  c.save();c.setLineDash([3,9]);
  forma(`M${x} ${y}Q${m} ${n} ${a} ${b}`,null,'#a9dfec77',3);
  forma(`M${x} ${y}Q${k} ${l} ${X} ${Y}`,null,color,3);
  c.restore();
  // Una única punta conserva el sentido del recorrido al detener el tiempo.
  if(u>.61){
   c.save();c.globalAlpha*=tramo(u,.61,.9);
   c.translate((x+2*m+a)/4,(y+2*n+b)/4);c.rotate(Math.atan2(b-y,a-x));
   forma('M-4 -6L4 0L-4 6',null,color,4);c.restore();
  }
  return [X,Y];
 }
 function destello(x,y,r,f){
  if(f<=0||f>=1)return;
  c.save();c.globalAlpha*=1-f;
  bola(x,y,r*(.7+.55*f),null,menta,4);c.restore();
 }
 function huevo(x,y,r,cascaron=true,giro=0){
  c.save();c.translate(x,y);c.scale(r/50,r/50);c.rotate(giro);
  if(cascaron){
   bola(0,0,50,luz(0,0,50,'#fff5ba','#ca6737'));
   for(let j=0;j<26;j++){
    c.rotate(vuelta/26);forma('M0 -46V-35',null,'#773533',3);
   }
  }
  bola(0,0,33,luz(0,0,33,'#fff9c7','#efae52'),'#7e423b',3);
  for(let j=0;j<3;j++){
   c.rotate(vuelta/3);
   forma('M-5 -8Q-13 -25 -4 -23 M5 -8Q13 -25 4 -23',null,'#813938',3);
  }
  oval(-20,-21,8,4,'#fff9d6',null,0,-.65);c.restore();
 }
 function perro(x,y,s,bocado=0){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.14*bocado);
  forma('M-53 12Q-87 9 -68 -40Q-57 -71 -23 -45H23Q57 -71 68 -40Q87 9 53 12Z','#9c513e');
  forma('M-48 -16Q-48 -54 0 -54T48 -16C51 5 68 25 36 43Q0 61 -36 43C-68 25 -51 5 -48 -16Z',luz(0,-5,63,'#ffd893','#cf7244'));
  forma('M-6 -46Q-6 2 -30 8Q-47 43 0 47Q47 43 30 8Q6 2 6 -46Z','#ffe8c0',null);
  for(const u of [-1,1]){
   oval(23*u,-5,6,9,tinta,null);bola(23*u-1,-8,2,blanco,null);
  }
  forma('M-10 11Q0 6 10 11Q10 19 0 22Q-10 19 -10 11Z',tinta);
  if(bocado>0)oval(0,31,13*bocado,9*bocado,'#9f4654',tinta,3);
  forma('M-15 28Q-9 35 0 23Q9 35 15 28',null,tinta,3);c.restore();
 }
 function higado(x,y,s,q){
  c.save();c.translate(x,y);c.scale(s,s);
  forma('M-109 34Q-109 -77 6 -68L92 -55C141 -47 97 23 8 32Q-25 39 -66 67Q-109 97 -109 34Z',luz(-16,-25,118,'#ff9980','#962e50'),tinta,6);
  forma('M20 -66Q9 -12 26 26',null,'#7a3044',6);
  forma('M-90 -13Q-78 -42 -43 -49',null,'#ffd0ad',7);
  forma('M-40 27Q-5 3 35 2M-5 10L-23 -13M-1 8L-2 27',null,'#fda59e',4);
  const quiste=ficha('quiste-hidatidico');
  if(q>0&&quiste)c.drawImage(quiste,-49-q,-1-q,2*q,2*q);
  c.restore();
 }
 function adulto(){
  // Una sola contracción desde el escólex fijo hasta la proglótide grávida.
  const img=ficha('adulto');
  const piezas=[
   [78,30,.05,'M0 0H264V130H105Q76 125 57 149H0Z'],
   [81,132,.10,'M0 149Q60 145 74 129L110 128L137 154Q91 157 81 184H0Z'],
   [100,165,.12,'M75 181Q93 146 142 151L151 172Q123 197 128 229H73Z'],
   [135,190,.19,'M145 170Q125 182 121 210L116 264H264V115H164Z']
  ];
  function giro(u,j){
   const f=u-.043*j;
   return piezas[j][2]*(tramo(f,.06,.24)-1.72*tramo(f,.24,.4)+.72*tramo(f,.4,.72));
  }
  c.save();c.translate(280,65);c.scale(1.13,1.13);c.translate(-78,-30);
  piezas.forEach(([x,y,,d],j)=>{
   c.translate(x,y);c.rotate(giro(t,j));c.translate(-x,-y);
   c.save();c.clip(new Path2D(d));
   if(img)c.drawImage(img,0,0,264,264);
   c.restore();
  });
  c.restore();
  // Anclar al segmento en el momento de partida, incluso al retroceder el reloj.
  function salida(u){
   let x=218,y=172;
   for(let j=3;j>=0;j--){
    const [a,b]=piezas[j],r=giro(u,j),dx=x-a,dy=y-b;
    x=a+dx*Math.cos(r)-dy*Math.sin(r);
    y=b+dx*Math.sin(r)+dy*Math.cos(r);
   }
   return [280+1.13*(x-78),65+1.13*(y-30)];
  }
  const destinos=[[705,111,22],[740,228,28],[551,253,25],[633,187,76]];
  destinos.forEach(([a,b,r],k)=>{
   const inicio=.36+.062*k,f=tramo(t,inicio,.75+.064*k);
   if(!f)return;
   const [x,y]=salida(inicio),v=1-f;
   const X=v*v*x+2*f*v*530+f*f*a,Y=v*v*y+2*f*v*(94+42*k)+f*f*b;
   huevo(X,Y,7*tramo(f,0,.08)+(r-7)*tramo(f,.12,1),true,1.52*f+.32*k);
  });
 }
 function intestino(){
  forma('M0 0H800V66Q600 35 400 58T0 50Z','#8b3151');
  for(let j=0;j<17;j++){
   const x=50*j,y=54+Math.sin(j*.79)*9;
   const u=t-.021*j,empuje=tramo(u,0,.12)-tramo(u,.12,.35);
   oval(x,y,29,24+6*empuje,luz(x,y,31,'#ffb58c','#d65369'),tinta,3);
   oval(x-6,y+4*empuje,10,6,'#af475b',null);
  }
  forma('M0 0H800V39Q614 24 402 40T0 34Z','#ba4960',null);
  rotulo('Intestino delgado del perro',400,32);
  perro(103,190,1.02);rotulo('Definitivo',103,343,oro);
  adulto();rotulo('Adulto',316,343,menta);
  rotulo('Huevos en las heces',642,343,oro);
 }
 function migracion(){
  // Las dos vías de ingreso convergen en el mismo esquema intestinal.
  const agua=claveCaso==='agua';
  const viajes=[];
  for(const j of agua?[1]:[0,1]){
   const f=tramo(t,.02+.095*j,.24+.095*j);
   const g=tramo(t,.24+.095*j,.425+.045*j);
   const a=ruta([65,184,145,j?230:60,245,j?252:96],f,oro);
   const b=ruta([245,j?253:95,334,j?262:64,424,185],g,oro);
   viajes.push([a,f,b,g]);
  }
  huevo(65,184,49);rotulo('Huevo',65,263,oro);
  c.save();c.translate(245,65);
  if(agua){
   forma('M-46 -44H46L34 48H-34Z','#b8ecff42','#b1dfed',4);
   forma('M-37 -14Q-18 -23 1 -14T37 -14L30 43H-30Z','#328dd5',null);
   huevo(0,14,19,true,.4*tramo(t,0,.28));
  }else{
   for(const u of [-1,1])oval(u*45,5,20,10,'#b47678',tinta,3,-u*.38);
   oval(0,8,33,36,'#d19886');
   for(let n=0;n<5;n++)bola(n*15-30,-30+2*(n-2)**2,15,blanco,null);
   for(const u of [-1,1])bola(u*15,5,4,tinta,null);
   forma('M-7 21L0 26L7 21M0 26V32',null,tinta,4);
  }
  c.restore();
  rotulo(agua?'Agua':'Ovino',245,135);rotulo(agua?'contaminada':'Intermediario',245,167,menta);
  forma('M202 297Q202 260 245 260T288 297Z',luz(245,267,45,'#98ffff','#3486bf'));
  bola(245,244,27,'#edab89');
  forma('M218 248Q206 213 244 212Q278 211 272 244Q259 243 253 230Q241 243 218 248Z','#563a52');
  rotulo('Humano',245,322);rotulo('Accidental',245,354,oro);
  for(const [[x,y],f,[a,b],g] of viajes){
   if(f>0&&f<1)huevo(x,y,18*(1-tramo(f,.86,1)),true,f*2);
   if(g>0&&g<1)huevo(a,b,12*tramo(g,0,.4),true,g*2);
  }
  // La pared intestinal y el vaso portal separan la ingesta de la llegada al hígado.
  const eclosion=tramo(t,.435,.595),viaje=tramo(t,.56,.805),crece=tramo(t,.77,.96);
  const conducto='M473 185Q540 145 618 181';
  forma(conducto,null,'#76304b',28);forma(conducto,null,'#ea727c',15);
  const [x,y]=ruta([424,185,520,144,613,183],viaje,oro);
  higado(663,184,1.02,43*crece);
  bola(424,185,62,'#412843','#c95e72',8);
  for(let j=0;j<19;j++){
   const a=vuelta*j/19;
   oval(424+65*Math.cos(a),185+65*Math.sin(a),9,12,'#ee8f83','#692c4b',2,a);
  }
  if(eclosion<1){
   c.save();c.globalAlpha*=1-eclosion;
   huevo(424,185,49+12*eclosion);c.restore();
  }
  if(eclosion>0)huevo(424,185,49+8*eclosion,false);
  if(viaje>0&&crece<.6)huevo(x,y,22*(1-tramo(crece,.02,.6)),false,viaje*2);
  destello(613,183,42,tramo(t,.84,.97));
  rotulo('Intestino',424,89);rotulo(eclosion<.53?'Eclosión':'Oncosfera',424,285,oro);
  rotulo('Hígado',663,293,menta);
 }
 function corte(){
  // La capa germinal produce cápsulas. Los protoescólices brotan en su interior.
  bola(189,169,145,luz(189,169,145,blanco,'#cd9683'),tinta,6);
  bola(189,169,132,luz(189,169,132,'#47b8c3','#15375a'),menta,7);
  for(let k=0;k<15;k++){
   const a=2.4*k,r=12+7*k-11*tramo(t,.13,.54);
   bola(189+r*Math.sin(a),169+r*Math.cos(a),1+k%3,'#e3fff54f',null);
  }
  forma('M92 101Q135 50 187 53',null,'#d9ffff80',6);
  let pared,proto;
  for(let j=0;j<4;j++){
   const u=t-.045*j,f=tramo(u,0,.32);
   const a=[-.53,1.68,2.88,3.95][j],h=120-32*f;
   const x=189+h*Math.cos(a),y=169+h*Math.sin(a),r=8+28*f;
   if(!j)pared=[x+.82*r,y-.57*r];
   c.save();c.translate(x,y);c.rotate(a);
   forma('M0 0H'+(130-h),null,menta,8);
   bola(0,0,r,luz(0,0,r,'#a3f9eb','#498999'),blanco,3);
   for(let k=0;k<4;k++){
    const g=tramo(u,.235+.035*k,.425+.035*k),d=r*(.86-.33*g);
    c.rotate(pi/2);
    if(!j&&!k)proto=[x-d*Math.sin(a),y+d*Math.cos(a)];
    if(g>0){
     oval(d,0,11*g,8*g,oro,'#733448',2*g);
     bola(d-3*g,0,4*g,'#ac6143',null);
    }
   }
   c.restore();
  }
  function clave(x,y,h,txt,col){
   forma('M'+x+' '+y+'L378 '+h+'H417',null,col,2.5);
   bola(x,y,5,col,tinta,2);rotulo(txt,431,h,col,'left');
  }
  clave(229,43,42,'Capa germinal',menta);
  clave(...pared,103,'Cápsula prolígera',blanco);
  if(t>.235)clave(...proto,164,'Protoescólices',oro);
  else rotulo('Protoescólices',431,164,'#dfc598','left');
  rotulo('Quiste hidatídico',189,349,menta);
  // Un fragmento de víscera con quiste llega a la boca. El perro recibe
  // los protoescólices de esa víscera, nunca los huevos de la primera escena.
  if(claveCaso==='barrera'){
   // Con la barrera puesta, ni la línea ni la pieza cruzan al perro.
   const f=tramo(t,.49,.78),tope=tramo(t,.73,.88);
   higado(461,267,.64,45);perro(712,270,.79);
   const x=515+62*f;
   forma('M515 257H'+x,null,oro,5);
   forma('M'+(x-12)+' 247L'+x+' 257L'+(x-12)+' 267',null,oro,5);
   if(entrada)rotulo(entrada,588,200,oro);
   forma('M598 226V303',null,tinta,19);forma('M598 226V303',null,menta,10);
   bola(598,257,14+10*tope,'#52263f',blanco,3);
   forma('M587 246L609 268M587 268L609 246',null,'#ffb59b',6);
   rotulo('Sin acceso',473,349);rotulo('Perro',712,349,oro);
   return;
  }
  const f=tramo(t,.575,.895),bocado=tramo(t,.73,.865)-tramo(t,.87,.955);
  const [x,y]=ruta([446,270,600,205,712,294],f,oro);
  higado(477,270,.64,45);
  perro(712-9*bocado,270+5*bocado,.79,bocado);
  if(f>0&&f<1){
   const s=tramo(f,0,.09)*(1-tramo(f,.84,1));
   c.save();c.translate(x,y);c.rotate(.83*f);c.scale(s,s);
   forma('M-34 14Q-29 -31 4 -27Q25 -23 33 3Q18 38 -34 14Z','#df716b',tinta,3);
   const quiste=ficha('quiste-hidatidico');
   if(quiste)c.drawImage(quiste,-22,-23,42,42);
   c.restore();
  }
  destello(712,270,58,tramo(t,.85,.97));
  rotulo('Vísceras ovinas',484,349);rotulo('Perro',712,349,oro);
 }
 function ecografia(){
  higado(175,211,1.3,43);
  rotulo('Hígado',174,339,menta);
  const f=tramo(t,0,.84),giro=.696-1.44*f,fin=tramo(t,.785,.96);
  c.save();c.translate(116+48*f,86-5*Math.sin(pi*f));c.rotate(.2+giro*.21);
  forma('M0 0L-105 184Q-23 229 79 188Z','#63f9e52e',null);
  forma('M0 -49Q-12 -77 42 -90',null,'#bfcfeb',7);
  forma('M-14 -47Q0 -57 14 -47L15 -20L34 1Q0 24 -34 1L-15 -20Z','#eef1fb');
  forma('M-31 0Q0 17 31 0',null,'#4bcbbf',7);
  c.restore();
  c.save();c.translate(548,0);
  const sector='M-25 45Q0 59 25 45L214 247Q0 418 -214 247Z';
  forma(sector,'#10182a','#adc2d6',3);
  c.clip(new Path2D(sector));
  // Se revela exactamente la zona recorrida por el haz. El corte no retrocede.
  const barrido=new Path2D();
  barrido.moveTo(0,0);barrido.arc(0,0,400,pi,pi/2+giro,true);barrido.closePath();
  c.clip(barrido);
  forma(sector,'#495567','#adc2d6',3);
  moteado().forEach((p,j)=>pintar(p,['#ffffff63','#10111a66','#e2f7ff99'][j],null));
  forma('M-138 191Q-62 116 29 124T127 145M-226 238Q-140 364 154 272',null,'#dedfeb9e',7);
  bola(0,209,80,'#222b3a','#edf6ff',5);
  for(const [x,y,r] of [[-26,-21,39],[37,-22,24],[28,28,26],[-22,39,20]]){
   bola(x,209+y,r,'#080e1b','#c3d3e9',3);
  }
  if(fin>0){
   c.save();c.globalAlpha*=fin;
   bola(0,209,89,null,menta,3);c.restore();
  }
  c.globalAlpha*=1-fin;c.rotate(giro);forma('M0 0L-30 335H0Z','#64efcc38',null);
  forma('M0 0V335',null,menta,4);
  c.restore();
  rotulo('Ecografía',548,27);rotulo('Quiste con vesículas hijas',548,351,oro);
  if(claveCaso==='suero'){
   c.save();c.globalAlpha=tramo(t,.55,.8);
   forma('M26 18H205Q217 18 217 30V87Q217 99 205 99H26Q14 99 14 87V30Q14 18 26 18Z','#202f49',oro,3);
   rotulo('Serología',116,43,blanco);rotulo('negativa',116,75,oro);
   c.restore();
  }
 }
 [intestino,migracion,corte,ecografia][i]();
 c.restore();
}

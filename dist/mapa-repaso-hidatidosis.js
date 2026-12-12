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
export function hidatidosis(c,i,t,images){
 c.save();
 const marco=new Path2D();marco.rect(0,0,800,380);c.clip(marco);
 c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';
 const fase=vuelta*t, onda=Math.sin(3*fase);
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
 function ruta(d){
  c.save();c.setLineDash([3,11]);c.lineDashOffset=-t*112;
  forma(d,null,'#a9dfecaa',3);c.restore();
 }
 function huevo(x,y,r,cascaron=true){
  c.save();c.translate(x,y);c.scale(r/50,r/50);c.rotate(.32*onda);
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
 function perro(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(.07*onda);
  forma('M-53 12Q-87 9 -68 -40Q-57 -71 -23 -45H23Q57 -71 68 -40Q87 9 53 12Z','#9c513e');
  forma('M-48 -16Q-48 -54 0 -54T48 -16C51 5 68 25 36 43Q0 61 -36 43C-68 25 -51 5 -48 -16Z',luz(0,-5,63,'#ffd893','#cf7244'));
  forma('M-6 -46Q-6 2 -30 8Q-47 43 0 47Q47 43 30 8Q6 2 6 -46Z','#ffe8c0',null);
  for(const u of [-1,1]){
   oval(23*u,-5,6,9,tinta,null);bola(23*u-1,-8,2,blanco,null);
  }
  forma('M-10 11Q0 6 10 11Q10 19 0 22Q-10 19 -10 11Z',tinta);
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
  // Escólex anclado a la mucosa. Cada proglótide sigue a la anterior
  // con retraso y conserva los píxeles del retrato de la ficha.
  const img=ficha('adulto');
  c.save();c.translate(280,65);c.scale(1.13,1.13);c.translate(-78,-30);
  function pieza(x,y,giro,d){
   c.translate(x,y);c.rotate(giro);c.translate(-x,-y);
   c.save();c.clip(new Path2D(d));
   if(img)c.drawImage(img,0,0,264,264);
   c.restore();
  }
  pieza(78,30,.036*onda,'M0 0H264V130H105Q76 125 57 149H0Z');
  pieza(81,132,.075*Math.sin(3*fase-.7),'M0 149Q60 145 74 129L110 128L137 154Q91 157 81 184H0Z');
  pieza(100,165,.085*Math.sin(3*fase-1.3),'M75 181Q93 146 142 151L151 172Q123 197 128 229H73Z');
  pieza(135,190,.13*Math.sin(3*fase-2),'M145 170Q125 182 121 210L116 264H264V115H164Z');
  // Punto de salida calculado en las coordenadas del último segmento.
  for(let k=0;k<4;k++){
   const u=(t*2+k/4)%1;
   c.save();c.globalAlpha=1-tramo(u,.68,1);
   huevo(206+130*u,168-44*u-26*Math.sin(pi*u),6+11*u);c.restore();
  }
  c.restore();
 }
 function intestino(){
  forma('M0 0H800V66Q600 35 400 58T0 50Z','#8b3151');
  for(let j=0;j<17;j++){
   const x=50*j,y=54+Math.sin(j*.79)*9;
   oval(x,y,29,23+3*Math.sin(3*fase-j),luz(x,y,31,'#ffb58c','#d65369'),tinta,3);
   oval(x-6,y,10,6,'#af475b',null);
  }
  forma('M0 0H800V39Q614 24 402 40T0 34Z','#ba4960',null);
  rotulo('Intestino delgado del perro',400,32);
  perro(103,190,1.02);rotulo('Definitivo',103,343,oro);
  adulto();rotulo('Adulto',316,343,menta);
  huevo(643,191,82+2*onda);rotulo('Huevos en las heces',642,343,oro);
 }
 function migracion(){
  ruta('M69 186Q139 66 245 66Q352 65 436 185Q511 185 632 185');
  ruta('M69 186Q139 264 245 264Q352 263 436 185');
  huevo(65,184,49);rotulo('Huevo',65,263,oro);
  for(const u of [-1,1]){
   const f=tramo(t,.04,.29);
   if(f>0&&f<1)huevo(65+f*178,184+(u===1?80:-118)*Math.sin(f*pi/2),17);
  }
  // Ovino. El humano es un intermediario accidental sin retorno habitual al perro.
  c.save();c.translate(245,65+2*onda);
  for(const u of [-1,1])oval(u*45,5,20,10,'#b47678',tinta,3,-u*.38);
  oval(0,8,33,36,'#d19886');
  for(let n=0;n<5;n++)bola(n*15-30,-30+2*(n-2)**2,15,blanco,null);
  for(const u of [-1,1])bola(u*15,5,4,tinta,null);
  forma('M-7 21L0 26L7 21M0 26V32',null,tinta,4);c.restore();
  rotulo('Ovino',245,135);rotulo('Intermediario',245,167,menta);
  forma('M202 297Q202 260 245 260T288 297Z',luz(245,267,45,'#98ffff','#3486bf'));
  bola(245,244,27,'#edab89');
  forma('M218 248Q206 213 244 212Q278 211 272 244Q259 243 253 230Q241 243 218 248Z','#563a52');
  rotulo('Humano',245,322);rotulo('Accidental',245,354,oro);
  const eclosion=tramo(t,.27,.44);
  if(eclosion<1){
   c.save();c.globalAlpha=1-eclosion;
   huevo(435,185,53+27*eclosion);c.restore();
  }
  huevo(435,185,53+6*eclosion,false);rotulo(eclosion<.5?'Ingesta':'Oncosfera',435,252,oro);
  const viaje=tramo(t,.42,.67);
  if(viaje>0&&viaje<1)huevo(435+170*viaje,185,21,false);
  higado(663,184,1.02,43*tramo(t,.61,.87));rotulo('Hígado',663,293,menta);
 }
 function corte(){
  // La capa germinal produce cápsulas. Los protoescólices se forman dentro de ellas.
  bola(189,169,145,luz(189,169,145,blanco,'#cd9683'),tinta,6);
  bola(189,169,132,luz(189,169,132,'#47b8c3','#15375a'),menta,7);
  for(let k=0;k<15;k++){
   const a=2.4*k+.08*onda,r=12+7*k;
   bola(189+r*Math.sin(a),169+r*Math.cos(a),1+k%3,'#e3fff54f',null);
  }
  forma('M92 101Q135 50 187 53',null,'#d9ffff80',6);
  let pared,proto;
  for(let j=0;j<4;j++){
   const a=[-.53,1.68,2.88,3.95][j],x=189+88*Math.cos(a),y=169+88*Math.sin(a);
   const r=36*(.36+.64*tramo(t,.04+j*.045,.38+j*.045))+onda;
   const g=tramo(t,.31,.58);
   if(!j){
    pared=[x+.82*r,y-.57*r];
    proto=[x-19*g*Math.sin(a+.11*onda),y+19*g*Math.cos(a+.11*onda)];
   }
   c.save();c.translate(x,y);c.rotate(a);
   forma('M0 0L40 0',null,menta,8);
   bola(0,0,r,luz(0,0,r,'#a3f9eb','#498999'),blanco,3);
   c.rotate(.11*onda);
   for(let k=0;k<4&&g>0;k++){
    c.rotate(pi/2);
    oval(19*g,0,11*g,8*g,oro,'#733448',2);
    bola(16*g,0,4*g,'#ac6143',null);
   }
   c.restore();
  }
  function clave(x,y,h,txt,col){
   forma('M'+x+' '+y+'L378 '+h+'H417',null,col,2.5);
   bola(x,y,5,col,tinta,2);rotulo(txt,431,h,col,'left');
  }
  clave(229,43,42,'Capa germinal',menta);
  clave(...pared,103,'Cápsula prolígera',blanco);
  if(t>.43)clave(...proto,164,'Protoescólices',oro);
  rotulo('Quiste hidatídico',189,349,menta);
  ruta('M490 273H704');
  const f=tramo(t,.57,.95);
  higado(474+83*f,270-20*Math.sin(pi*f),.64,45);
  perro(712,270,.79);
  rotulo('Vísceras ovinas',484,349);rotulo('Perro',712,349,oro);
 }
 function ecografia(){
  higado(175,211,1.3,43);
  rotulo('Hígado',174,339,menta);
  const giro=.67*Math.sin(fase*1.5);
  c.save();c.translate(140,87);c.rotate(.20+giro*.24);
  forma('M0 0L-105 184Q-23 229 79 188Z','#63f9e52e',null);
  forma('M0 -49Q-12 -77 42 -90',null,'#bfcfeb',7);
  forma('M-14 -47Q0 -57 14 -47L15 -20L34 1Q0 24 -34 1L-15 -20Z','#eef1fb');
  forma('M-31 0Q0 17 31 0',null,'#4bcbbf',7);
  c.restore();
  c.save();c.translate(548,0);
  const sector='M-25 45Q0 59 25 45L214 247Q0 418 -214 247Z';
  forma(sector,'#495567','#adc2d6',3);
  c.clip(new Path2D(sector));
  moteado().forEach((p,j)=>pintar(p,['#ffffff63','#10111a66','#e2f7ff99'][j],null));
  forma('M-138 191Q-62 116 29 124T127 145M-226 238Q-140 364 154 272',null,'#dedfeb9e',7);
  bola(0,209,80,'#222b3a','#edf6ff',5);
  for(const [x,y,r] of [[-26,-21,39],[37,-22,24],[28,28,26],[-22,39,20]]){
   bola(x,209+y,r,'#080e1b','#c3d3e9',3);
  }
  c.rotate(giro);forma('M0 0L-23 335H23Z','#64efcc2b',null);
  forma('M0 0V335',null,menta,2);
  c.restore();
  rotulo('Ecografía',548,27);rotulo('Quiste con vesículas hijas',548,351,oro);
 }
 [intestino,migracion,corte,ecografia][i]();
 c.restore();
}

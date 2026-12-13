import {conPista} from './mapa-firma-pistas.js';

// Escala común de las cinco láminas. Cada pose depende sólo del avance.
const PI=Math.PI, TAU=2*PI;
const paso=(t,a,b)=>{
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
function tinta(c,p,color,linea,g=3) {
  if (color){ c.fillStyle=color; c.fill(p); }
  if (linea){ c.strokeStyle=linea;c.lineWidth=g;c.stroke(p); }
}
function trazo(c,d,relleno,linea,g) { tinta(c,new Path2D(d),relleno,linea,g); }
function ovalo(c,x,y,r,s,color,linea,g,ang=0) {
  const p=new Path2D();p.ellipse(x,y,r,s,ang,0,TAU);tinta(c,p,color,linea,g);
}
function arco(c,r,a,b,color,g) {
  if (b<=a) return;
  const p=new Path2D();p.arc(0,0,r,a,b);tinta(c,p,null,color,g);
}
function luz(c,x,y,r,a,b,d) {
  const f=c.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,a);f.addColorStop(.56,b);f.addColorStop(1,d);return f;
}
function esfera(c,x,y,r,a,b,d,linea,g=2.3) {
  ovalo(c,x,y,r,r,luz(c,x-r*.35,y-r*.45,r*1.4,a,b,d),linea,g);
}
function pt(r,a) {return [r*Math.cos(a),r*Math.sin(a)];}
function cara(c,puntos,relleno,borde,g=3) {
  trazo(c,'M'+puntos.map(p=>p.join(' ')).join('L')+'Z',relleno,borde,g);
}

// VHA. La membrana de la célula cubre al virión en sangre y se pierde en la bilis.
function picorna(c,t,sangre) {
  const abrir=sangre?1-paso(t,.03,.95):paso(t,.08,.95);
  const f=1-abrir;
  c.save();c.globalAlpha=.65*f;
  esfera(c,0,0,78,'#c5ffff','#1b9fb4','#045080','#38e0e3',4);
  c.restore();
  c.save();c.rotate(-.19+.34*paso(t,0,.90));
  c.scale(1+.13*abrir,1+.13*abrir);
  const v=[],h=[];
  for (let i=0;i<5;i++){
    v.push(pt(60,-PI/2+i*TAU/5));h.push(pt(32,-PI/2+(i-.5)*TAU/5));
  }
  const cobre='#872e26',borde='#ffe2a2';
  for(let i=0;i<5;i++){
    const j=(i+1)%5;
    const q=pt(55,-PI/2+(i+.5)*TAU/5);
    cara(c,[v[i],q,h[j]],['#ffbc46','#e46924','#a73621','#ef701d','#ffd367'][i],cobre);
    cara(c,[h[j],q,v[j]],['#ff8725','#cf4a23','#ef6e19','#ffae26','#fff590'][i],cobre);
    cara(c,[v[i],h[i],h[j]],['#ffdf64','#f79a1b','#e6511d','#ff9226','#ffe478'][i],cobre);
    cara(c,[[-5,-4],h[i],h[j]],['#fff5ab','#ffce47','#ff9f1a','#ffb620','#ffe35b'][i],'#c96b19',2.4);
  }
  for(const [x,y] of h) esfera(c,x,y,6.2,'#fffad4','#ffaf17','#df5a15',borde,2);
  esfera(c,-5,-4,10,'#fffdb7','#ffb828','#f37714','#fffaac',2.8);
  c.restore();
  c.save(); c.globalAlpha=f;
  ovalo(c,0,0,77,77,'#adffff2a');
  for (let i=0;i<5;i++){
    const a=TAU*i/5+.06+abrir*.1;
    arco(c,76+abrir*10,a,a+TAU/5*f,'#105884',10);
    arco(c,76+abrir*10,a,a+TAU/5*f,'#55eee8',5);
    arco(c,70+abrir*10,a,a+TAU/5*f,'#bffffb',2);
  }
  arco(c,66,3.72,4.28,'#e8ffff',5);
  c.restore();
  for(let i=0;i<9;i++){
    const u=paso(abrir,.02+i%3*.065,.76+i%3*.11);
    if(u<=0||u>=1)continue;
    const [x,y]=pt(75+14*u,TAU*i/9+u*.22);
    c.save();c.globalAlpha=1-u*u;
    esfera(c,x,y,(5+i%3)*Math.sin(PI*u),'#ecfffb','#51e0da','#3298cc','#adfff7',2);c.restore();
  }
}

// VHB. Corte de la envoltura y la cápside. El tramo de una sola hebra sigue visible al final.
function hepadna(c,t) {
  const u=paso(t,.04,.96);
  c.save();c.rotate(-.3+.32*u);
  for (let i=0;i<14;i++){
    c.save();c.rotate(i*TAU/14);
    trazo(c,'M0 -72V-86',null,'#ffca4f',6);
    ovalo(c,0,-87,8,5,'#ff9a30','#ffe49a',2.6);
    c.restore();
  }
  esfera(c,0,0,76,'#7ff2ff','#2576b9','#123475','#81dbe9',4);
  for(let i=0;i<34;i++) {
    const [x,y]=pt(70,i*TAU/34);
    ovalo(c,x,y,3.8,3.8,i<17?'#57abc8':'#a7fffe');
  }
  const esquinas=Array.from({length:10},(_,i)=>pt(63,TAU*i/10));
  cara(c,esquinas,luz(c,-16,-27,93,'#5a3888','#352365','#120f35'),'#c3adff',4.2);
  for(const [x,y] of esquinas)ovalo(c,x,y,3.6,3.6,'#d4ccff','#714586',1.8);
  c.restore();
  const a=-1.65,b=a+TAU-.12;
  arco(c,45,a,b,'#a63947',9);
  arco(c,45,a,b,'#ff9871',6);
  arco(c,44,a,a+.91,'#ffe69a',3.3);
  const inicio=-1.18,fin=inicio+4.06*paso(t,.06,.92);
  for(let i=0;i<15;i++) {
    const q=inicio+.28*i;
    if(q>=fin) break;
    const [x,y]=pt(43,q),[x2,y2]=pt(43-13*paso(fin,q,q+.12),q);
    trazo(c,'M'+x+' '+y+'L'+x2+' '+y2,null,i%2?'#f2caff':'#f9df91',3);
  }
  arco(c,29,inicio,fin,'#088a8c',9);
  arco(c,29,inicio,fin,'#60f9da',6);
  const [x,y]=pt(29,fin);
  esfera(c,x,y,6.4,'#feffcb','#a7ffde','#29ceda','#ddffff',2.2);
  esfera(c,...pt(45,a),5,'#fff594','#ff9d4a','#eb6238','#fff0b8',2.1);
}


// VHC. Manifestación extrahepática por depósito de inmunocomplejos en un vaso pequeño.
function globulo(c,x,y,a) {
  c.save();c.translate(x,y);c.rotate(a);c.scale(1,.64);
  esfera(c,0,0,17,'#ffb39f','#fa5260','#9a0f40','#ff9393',3);
  ovalo(c,1,1,9,8,'#ab1c48','#ff7777',2.1);
  c.restore();
}
function anticuerpo(c,x,y,a,r,color){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
  const d='M-14 -19L0 0L14 -19M0 0V21';
  trazo(c,d,null,'#261d4c',12);trazo(c,d,null,color,8.4);
  trazo(c,'M-14 -19L-9 -12M14 -19L9 -12',null,'#fff9cd',6.2);
  c.restore();
}
function hepaci(c,t,caso) {
  const sinARN=caso?.origen==='anticuerpo'||caso?.origen==='test';
  const deposito=!caso||caso.origen==='piel'||!caso.origen;
  const conAc=deposito||sinARN||caso?.destino==='sangre';
  c.rotate(-.23);
  trazo(c,'M-82 -43Q-3 -25 79 -46L81 43Q5 58 -81 44Z',luz(c,-12,32,92,'#d04b6c','#81244c','#44183b'));
  const rodar=paso(t,0,.86);
  globulo(c,-64+103*rodar,-19,.48-.82*rodar);
  globulo(c,-33+97*rodar,18,-.55+.83*rodar);
  globulo(c,-70+19*rodar,9,.33+.39*rodar);
  for(let i=0;i<5;i++){
    const x=(i-2)*32;
    ovalo(c,x,-39-.0017*x*x,16.6,7.6,'#e6657c','#ff9c99',2.4,-.003*x);
    ovalo(c,x,49-.0016*x*x,16.6,8.4,'#ea617c','#ffaaaa',2.5,-.003*x);
    ovalo(c,x,49-.0016*x*x,6.2,3.8,'#9a345b');
  }
  const av=paso(t,.17,.82), enc=paso(t,0,.47), inf=paso(t,.78,.99);
  c.save();
  c.translate(-8+10*av,deposito?-17+33*av:-11+12*av);
  c.rotate(.33*(1-av));
  if (!sinARN) {
    if(!conAc)c.scale(1.15+.17*av,1.15+.17*av);
    for(let i=0;i<10;i++){
      c.save();c.rotate(TAU*i/10);
      trazo(c,'M0 -17V-25',null,'#58e9c9',3.5);
      ovalo(c,0,-25,4,3.1,'#b6ffe7','#42a99c',1.9);c.restore();
    }
    esfera(c,0,0,20,'#b3ffec','#14b7b3','#18568a','#b2ffec',3.2);
    trazo(c,'M-12 -3C-12 -13 3 -15 -1 -6S-11 10 1 6S12 -2 10 7',null,'#fada71',3.2);
  }
  if(conAc){
    anticuerpo(c,36+11*(1-enc),-11,4.45,.94,'#ffbe40');
    anticuerpo(c,-40-7*(1-enc),-3,1.68,.97,'#ffd36a');
    anticuerpo(c,3,sinARN?-14-7*(1-enc):-38-6*(1-enc),3.22,.86,'#f9af47');
  }
  c.restore();
  if(!deposito)return;
  c.save();c.globalAlpha=inf;
  for(let i=0;i<5;i++) {
    const ang=(i-2)*.48;
    c.save();c.translate(1,48);c.rotate(ang);
    trazo(c,'M0 14V'+(19+inf*(i%2?5:12)),null,'#ffce62',4);c.restore();
  }
  c.restore();
}

// VIH-1. Dos copias de ARN bajo la malla cónica de p24, expuestas en un corte lateral.
function cono(c,t) {
  const u=paso(t,.02,.92),apertura=paso(t,.21,.98);c.scale(1.11,1.11);
  c.rotate(.25+.38*u);
  const sil='M-21 -60C-17 -78 17 -78 21 -60L55 46C59 82 -59 82 -55 46Z';
  trazo(c,sil,luz(c,-32,-28,112,'#a9ebff','#5166cd','#231e6e'),'#b0eeff',4);
  c.save();c.clip(new Path2D(sil));
  c.translate(0,15*(1-u));
  for (let i=-3;i<=3;i++)for(let j=-4;j<=3;j++) {
    const x=21*i, y=21*j+10.5*(Math.abs(i)%2);
    const hex=Array.from({length:6},(_,k)=>[x+14*Math.cos(k*PI/3),y+12*Math.sin(k*PI/3)]);
    cara(c,hex,'#ade9ff24','#9cd6fe',2.5);
  }
  c.restore();
  ovalo(c,0,-60,19.5,9,'#252968','#bcf8ff',3.5);
  trazo(c,'M-54 46C-49 23 48 23 54 46',null,'#a7e6fb',3.4);
  trazo(c,'M-50 55C-29 74 38 69 52 54',null,'#9d98ff',3.8);
  c.save();c.scale(.03+.97*apertura,1);c.globalAlpha=paso(apertura,0,.25);
  const corte='M-9 -49Q0 -53 9 -49L39 43Q41 55 1 56Q-41 55 -39 43Z';
  trazo(c,corte,luz(c,13,21,74,'#3a2166','#292053','#170f35'),'#b2fff7',3.7);
  c.clip(new Path2D(corte));c.scale(1/(.03+.97*apertura),1);
  for(const i of [-1,1]) {
    c.save();c.scale(i,1);
    trazo(c,'M5 -39C0 -30 18 -33 8 -22S20 -14 12 -2S25 3 16 16S26 26 16 39Q9 46 21 46',null,i===1?'#ffb941':'#68ffcf',5.4);
    c.restore();
  }
  for(const [x,y] of [[0,25],[-3,-11],[-27,39]]) {
    esfera(c,x,y,5,'#fff9ea','#fd83b0','#b13686','#ffd2ee',2);
  }
  c.restore();
}

// VIH-2. El ADN viral se intercala en el cromosoma del linfocito y permanece como provirus.
function provirus(c,t) {
  const u=paso(t,0,.88),sello=paso(t,.78,1);
  c.rotate(-.44);
  c.save();c.globalAlpha=.8;
  esfera(c,0,0,73,'#608cca','#344989','#231849','#979bf1',4);
  arco(c,66,3.32,5.04,'#abc3fd',3);
  for(const [x,y,r] of [[-47,-22,9],[-34,-47,5],[21,-45,10],[31,39,7],[16,53,4],[-53,21,5]]) {
    esfera(c,x,y,r,'#a8d6ff','#6d94d5','#404c9e');
  }
  c.restore();
  // Los segmentos de la doble hélice se conectan al alcanzar el plano del cromosoma.
  const ondas=(x)=>Math.cos(PI*x/54)*24;
  function tramo(a,b,viral) {
    const ladoA=viral?'#ffe28f':'#7df7e8',ladoB=viral?'#ff8589':'#669eff';
    for(let x=a+4.5;x<b;x+=9){
      const y=ondas(x);
      trazo(c,'M'+x+' '+y+'V0',null,ladoA,4.7);
      trazo(c,'M'+x+' 0V'+(-y),null,ladoB,4.7);
    }
    for(const i of [1,-1]) {
      let d='M'+a+' '+(ondas(a)*i);
      for(let x=a+1;x<=b;x++)d+='L'+x+' '+(ondas(x)*i);
      trazo(c,d,null,'#111341',12);
      trazo(c,d,null,i===1?ladoA:ladoB,8);
      c.save();c.translate(0,-1.4);
      trazo(c,d,null,i===1?'#ffffe8':'#efe7ff',2.2);c.restore();
    }
  }
  tramo(-87,-27,false);tramo(27,87,false);
  c.save();c.translate(0,-61*(1-u));c.rotate(-.19*(1-u));tramo(-27,27,true);c.restore();
  for(const x of [-27,27]){
    c.save();c.globalAlpha=sello;
    esfera(c,x,0,6,'#fffbd4','#ffd559','#ed6b33','#fff3c9',2);c.restore();
  }
}

export function firma(c,id,t,caso,images,miniatura=false){
 conPista(c,id,t,caso,miniatura,()=>motivo(c,id,t,caso,images));
}
function motivo(c,id,t,caso,images){
  const u=Math.max(0,Math.min(1,t/.94));
  c.save();c.lineJoin='round';c.lineCap='round';
  switch (id) {
    case 'hepatitis-a': picorna(c,u,caso?.entrada==='Sangre'||caso?.destino==='envoltura'); break;
    case 'hepatitis-b': hepadna(c,u); break;
    case 'hepatitis-c': hepaci(c,u,caso); break;
    case 'vih-1': cono(c,u); break;
    case 'vih-2': provirus(c,u); break;
  }
  c.restore();
}

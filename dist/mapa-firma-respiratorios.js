import {conPista} from './mapa-firma-pistas.js';

// Esquemas cinéticos de la estructura o la lesión característica. Las escalas
// son independientes de los retratos y cada figura se calcula desde el tiempo.
const tinta='#0b1733',blanco='#fff8de',aqua='#83ffe9',sol='#ffce67',rojo='#ff7b83',lila='#cea1ff';
const pi=Math.PI,tau=pi*2;
const fase=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
function estilo(c,p,f,b,w){
 if(f){c.fillStyle=f;c.fill(p)}
 if(b&&w){c.lineWidth=w;c.strokeStyle=b;c.stroke(p)}
}
function tr(c,d,f=null,b=tinta,w=3){estilo(c,new Path2D(d),f,b,w)}
function el(c,x,y,a,b,f,s=tinta,w=3){
 const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);estilo(c,p,f,s,w);
}
function en(c,x,y,a,s,pintar){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);pintar();c.restore();
}
function vol(c,x,y,r,u,v,z){
 const f=c.createRadialGradient(x-r*.3,y-r*.4,r*.04,x,y,r);
 f.addColorStop(0,u);f.addColorStop(.64,v);f.addColorStop(1,z);return f;
}
function esfera(c,x,y,r,a,b,aro=tinta,w=2.6){
 el(c,x,y,r,r,vol(c,x,y,r,blanco,a,b),aro,w);
}
function hilo(c,x,y,escala,color){
 en(c,x,y,-.1,escala,()=>{
  const s='M-4 -18C9 -15 8 -8 -1 -5S-9 3 0 6S8 16 -3 18';
  tr(c,s,null,tinta,9);tr(c,s,null,color,5.5);tr(c,'M-4 -18Q-1 -17 1 -15',null,blanco,2);
 });
}
function membrana(c,x,y,r,a,b){
 el(c,x,y,r,r,vol(c,x,y,r,a,b,tinta),tinta,4);
 el(c,x,y,r-5,r-5,'#132643bb',a,3);
 en(c,x,y,0,r/50,()=>tr(c,'M-41 -24Q-31 -43 -8 -47',null,blanco,2.5));
}
// Influenza A y B tienen dos clases de espículas. Influenza C reúne las
// funciones de unión, esterasa y fusión en HEF y conserva siete segmentos.
function influenza(c,t,tipo){
 const uno=tipo===0,dos=tipo===1;
 const r=uno?64:dos?53:57,cy=uno?0:dos?20:-13;
 const interior=uno?aqua:dos?lila:'#ffa265',profundo=uno?'#19758a':dos?'#714b99':'#ac394f';
 const carga=fase(t,.02,.58);
 en(c,0,cy,(1-carga)*(uno?-.36:dos?.26:-.16),.89+.11*carga,()=>{
  const n=uno?18:dos?14:12;
  for(let i=0;i<n;i++){
   const a=i*tau/n;
   en(c,0,0,a,1,()=>en(c,0,-r,0,1,()=>{
    if(!uno&&!dos){
     tr(c,'M-4 1L-5 -8Q-18 -14 -8 -20Q-3 -26 0 -20Q4 -26 8 -20Q18 -14 5 -8L4 1Z',vol(c,0,-15,14,blanco,sol,'#be5929'));
     tr(c,'M-6 -16L-2 -11M6 -16L2 -11',null,'#af5129',2);
    }else if(i%3===1){
     tr(c,'M0 1V-14',null,tinta,9);tr(c,'M0 1V-14',null,lila,4);
     tr(c,'M-9 -18Q-8 -23 -2 -20Q5 -25 9 -19L7 -11H-7Z',vol(c,0,-17,11,blanco,lila,'#67399e'));
    }else{
     tr(c,'M-3 0V-9Q-13 -19 -2 -23Q10 -23 6 -11L3 -7V0Z',vol(c,0,-14,13,blanco,sol,'#dc742c'));
     tr(c,'M-2 -18L0 -19',null,blanco,2);
    }
   }));
  }
  membrana(c,0,0,r,interior,profundo);
  for(let i=0;i<(uno||dos?8:7);i++){
   const j=i%4,p=fase(t,.07+i*.05,.49+i*.05);
   const x=(j-1.5+(!uno&&!dos&&i>3?.5:0))*r*.31,y=(i<4?-1:1)*r*.315;
   const vivo=uno?(i===1||i===6?sol:aqua):dos?'#dda8ff':'#ffb572';
   const dx=uno?(i%2?1:-1)*(1-p)*10:0;
   c.save();c.globalAlpha=.3+.7*p;
   hilo(c,x+dx,y+(1-p)*(dos?9:0),r/64*(.45+.35*p),vivo);c.restore();
  }
 });
 if(dos){
  // El anticuerpo alcanza la hemaglutinina de la superficie.
  const a=fase(t,.31,.9);
  en(c,-26*(1-a),-82+25*a,.45*(1-a),1,()=>{
   const d='M0 -7V4L-15 19M0 4L15 19';
   tr(c,d,null,tinta,15);tr(c,d,null,'#18b89e',10);tr(c,d,null,aqua,5);
   tr(c,'M-15 19L-10 14M15 19L10 14',null,blanco,5);
  });
 }else if(!uno){
  // El receptor se aproxima a la cara basal de HEF.
  const y=84-fase(t,.36,.89)*9;
  en(c,0,y,0,1,()=>{
   tr(c,'M-33 2Q0 -4 33 2',null,tinta,10);tr(c,'M-33 2Q0 -4 33 2',null,aqua,5);
   tr(c,'M0 0V-12',null,aqua,5);esfera(c,0,-11,6,aqua,'#229698');
  });
 }
}
// La fusión abre un puente de citoplasma. Los dos núcleos quedan separados.
function sincitio(c,t){
 const acercar=fase(t,.01,.4),fusion=fase(t,.4,.87);
 const x=48-9*acercar,w=1+38*fusion;
 en(c,0,0,-.42,1,()=>{
  const f=vol(c,0,-4,94,'#e6ffec','#49cec2','#136478');
  if(fusion===0){
   for(const k of [-1,1]){
    c.save();c.scale(k,1);c.translate(8*(1-acercar),0);
    tr(c,'M82 0C82 -41 54 -65 25 -49C9 -40 0 -21 0 0C0 21 9 40 25 49C54 65 82 41 82 0Z',f,'#b7fff1',4);
    c.restore();
   }
  }else{
   const u=15*fusion,v=21+18*fusion;
   const d=`M-82 0C-82 -41 -54 -65 -25 -49C-9 -40 ${-u} ${-v} 0 ${-w}C${u} ${-v} 9 -40 25 -49C54 -65 82 -41 82 0C82 41 54 65 25 49C9 40 ${u} ${v} 0 ${w}C${-u} ${v} -9 40 -25 49C-54 65 -82 41 -82 0Z`;
   tr(c,d,f,'#b7fff1',4);
  }
  for(const k of [-1,1]){
   const cx=k*(x-6*fusion);
   el(c,cx,0,22,26,vol(c,cx,0,26,'#dcadff','#754aab','#39275e'),'#234264',3.5);
   esfera(c,cx+4,5,7,'#bc78f9','#763bb6','#58317d',2);
   for(let j=0;j<5;j++)el(c,cx+Math.cos(j*2)*29,Math.sin(j*2)*36,3,4,'#26788b',null,0);
   tr(c,'M'+(cx-11)+' -38q8 -6 16 -3',null,'#e4fff5',4);
  }
  for(let j=0;j<3;j++)esfera(c,-x+11+25*fusion,-31+j*30,3,sol,rojo,tinta,1.3);
 });
}
// Corte de vía aérea. La mucosa edematosa estrecha la luz subglótica.
function crup(c,t){
 const edema=fase(t,.07,.77),v=47-edema*28;
 el(c,0,0,78,84,vol(c,0,0,96,'#fcb29a','#c64666','#622647'),tinta,5);
 for(let k=0;k<14;k++)en(c,0,0,tau*k/14,1,()=>{
  tr(c,'M-11 -65Q-2 -74 11 -65',null,'#ffb59e',5);
 });
 el(c,0,0,59,66,vol(c,0,0,68,'#ffc98a','#ff8275','#be384e'),'#7e2442',3);
 el(c,0,0,v,51-16*edema,'#101e37','#ffe3bc',4);
 for(let i=0;i<3;i++){
  const f=fase(t,.13+i*.09,.72+i*.09),y=9-20*f;
  en(c,0,y+13*i,0,1,()=>{
   tr(c,'M-8 -6L0 0L8 -6',null,aqua,3.3);
  });
 }
 for(const k of [-1,1]){
  for(let i=0;i<3;i++)el(c,k*(v+8+4*i),-14+13*i,3.2,3.6,'#b33a50',null);
 }
}
// Una sola hebra, ocho genes. Las bandas no representan ocho segmentos.
function metapneumo(c,t){
 const f=fase(t,.03,.69);
 en(c,0,0,-.45,1,()=>{
  tr(c,'M-9 -72Q-62 -32 -10 3Q37 38 -7 74',null,tinta,22);
  tr(c,'M-9 -72Q-62 -32 -10 3Q37 38 -7 74',null,'#235469',15);
  tr(c,'M-9 -72Q-62 -32 -10 3Q37 38 -7 74',null,aqua,7);
  for(let i=0;i<8;i++){
   const q=(i+.5)/8,u=q<.5?q*2:q*2-1,v=1-u;
   const x=q<.5?-9*v*v-124*v*u-10*u*u:-10*v*v+74*v*u-7*u*u;
   const y=q<.5?-72*v*v-64*v*u+3*u*u:3*v*v+76*v*u+74*u*u;
   const k=fase(t,.025+.072*i,.36+.073*i);
   en(c,x+(i%2?-1:1)*24*(1-k),y,-.28+.52*Math.cos(q*3*pi),.73+.27*k,()=>{
    tr(c,'M-27 -5Q-22 -12 1 -6Q24 -3 27 2Q30 9 18 10L-20 4Q-29 4 -27 -5',vol(c,0,0,28,'#dafaff','#5abce6','#284eaa'));
    tr(c,'M-18 -4L12 0',null,'#c7fbff',2.8);
   });
  }
  en(c,37+10*(1-f),19-43*(1-f),0,1,()=>{
   esfera(c,4,-4,15,lila,'#6548b3');esfera(c,-5,12,10,sol,'#c5652a');
  });
 });
}
function poligono(n,r,angulo=-pi/2){
 return Array.from({length:n},(_,i)=>(i?'L':'M')+[r*Math.cos(angulo+i*tau/n),r*Math.sin(angulo+i*tau/n)].join(' ')).join('')+'Z';
}
function rinovirus(c,t){
 const f=fase(t,.02,.73),b=fase(t,.61,.91);
 en(c,0,-36+18*f,(1-f)*.7,1,()=>{
  const colores=['#7d62b6','#cc9fee','#8568d2','#a889ff','#5c53b0'];
  tr(c,poligono(10,52,-pi*.5),'#3e376c',tinta,6);
  for(let k=0;k<5;k++)en(c,0,0,k*tau/5,1,()=>{
   tr(c,'M0 -51L30 -41L20 -25L-20 -25L-30 -41Z',colores[k]);
   tr(c,'M20 -25L30 -41L48 -16L30 11Z',colores[(k+3)%5]);
   tr(c,'M-20 -25L0 0L20 -25Z',colores[(k+1)%5]);
   esfera(c,0,-34,6,'#d9baff','#512f7e',tinta,2);
  });
  tr(c,poligono(5,17,pi/2),vol(c,0,0,20,'#ffe9c6',sol,'#b95536'));
  el(c,0,1,5,6,'#693948',null);
 });
 tr(c,'M-56 68Q-22 54 0 63Q22 72 56 62Q3 116 -56 68',vol(c,0,72,58,'#76ffd8','#39bcaa','#0a5666'),tinta,3);
 tr(c,'M-55 67Q-22 53 0 62Q22 71 55 61',null,aqua,4);
 tr(c,'M-7 64Q-10 54 -6 39L-12 33Q-7 23 0 32Q7 23 12 33L6 39Q10 54 7 65Z',vol(c,0,39,28,blanco,'#4dd8c7','#277580'));
 el(c,0,34,5,4,'#ffe6b6',tinta,2);
 c.save();c.globalAlpha=b;el(c,0,34,4,3,sol,null);c.restore();
 for(let j=0;j<2;j++)tr(c,'M-6 '+(44+j*10)+'h12',null,'#157081',2.2);
}
function adenovirus(c,t){
 const f=fase(t,.04,.77);
 en(c,0,0,(1-f)*-.48,1,()=>{
  for(let i=0;i<12;i++)en(c,0,0,i*pi/6,1,()=>{
   const y=-57-26*fase(t,.04+i*.035,.51+i*.035);
   tr(c,'M0 -46V'+y,null,tinta,10);tr(c,'M0 -46V'+y,null,'#ffc85f',5);
   esfera(c,0,y,8,'#ffcf73','#c45938');
   tr(c,'M-5 '+(y+7)+'h10',null,'#bf5c36',2);
  });
  tr(c,poligono(12,58),vol(c,0,0,68,'#fff5c5','#ff9166','#ba4250'),tinta,4);
  for(let k=0;k<12;k++)en(c,0,0,k*pi/6,1,()=>{
   en(c,0,-48,0,1,()=>tr(c,poligono(5,11),vol(c,0,0,11,blanco,'#ffb579','#bc5958'),tinta,2));
  });
  tr(c,poligono(6,39,0),'#573349','#ffcec2',3);
  en(c,0,0,.45,.48+.52*f,()=>{
   for(let i=0;i<7;i++){
    const y=-24+8*i,x=13*Math.cos(i*pi/3);
    tr(c,'M'+(-x)+' '+y+'h'+(2*x),null,'#bcbaf0',2.5);
   }
   tr(c,'M-13 -24C-13 -5 13 -19 13 0S-13 5 -13 24',null,aqua,5);
   tr(c,'M13 -24C13 -5 -13 -19 -13 0S13 5 13 24',null,sol,5);
  });
 });
}
// La proteína S encaja con ACE2 antes de la fusión. Los elementos de la
// membrana del huésped permanecen en el mismo plano durante todo el gesto.
function corona(c,t){
 const f=fase(t,.02,.74),g=fase(t,.68,.91);
 tr(c,'M-70 54Q-30 26 3 42T70 55Q0 128 -70 54Z',vol(c,0,57,76,'#8ffff2','#268da1','#163b69'),tinta,4);
 tr(c,'M-69 54Q-30 26 3 42T69 55',null,aqua,5);
 tr(c,'M-6 51V31L-20 26Q-26 11 -16 9L-6 15H8L13 9Q25 9 20 24L8 30V51Z',vol(c,-5,18,27,blanco,'#4bc7b7','#217890'));
 tr(c,'M-9 32L7 34',null,'#b2ffea',3);
 for(let i=0;i<4;i++)el(c,-25+i*18,60+Math.sin(i)*10,4,3,'#105875',null);
 en(c,0,-61+21*f,.34*(1-f),.66+.34*f,()=>{
  for(let i=0;i<9;i++)en(c,0,0,i*tau/9,1,()=>{
   tr(c,'M-4 27L-5 39Q-18 44 -8 50Q0 58 9 50Q17 44 4 39L4 27Z',vol(c,0,42,14,'#ffdcc9',rojo,'#ad335a'));
   tr(c,'M-5 44L0 46L5 44',null,'#ffcbc1',2.4);
  });
  membrana(c,0,0,33,'#ffad88','#a34569');
  tr(c,'M-17 4Q-23 -17 -8 -18Q7 -19 4 -5T15 12Q10 24 -4 18T-13 3Q-7 -5 -3 4',null,sol,4.5);
 });
 if(g>0){
  c.save();c.globalAlpha=g;
  tr(c,'M-11 12Q-1 21 11 12',null,blanco,3.2);c.restore();
 }
}
export function firma(c,id,t,caso,images,miniatura=false){
 conPista(c,id,t,caso,miniatura,()=>motivo(c,id,t,caso,images));
}
function motivo(c,id,t,caso,images){
 c.save();c.lineJoin=c.lineCap='round';
 switch(id){
  case 'influenza-a':influenza(c,t,0);break;
  case 'influenza-b':influenza(c,t,1);break;
  case 'influenza-c':influenza(c,t,2);break;
  case 'virus-sincicial-respiratorio':sincitio(c,t);break;
  case 'parainfluenza-1':crup(c,t);break;
  case 'metapneumovirus-humano':metapneumo(c,t);break;
  case 'rinovirus':rinovirus(c,t);break;
  case 'adenovirus':adenovirus(c,t);break;
  case 'sars-cov-2':corona(c,t);break;
 }
 c.restore();
}

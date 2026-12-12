// Insignias de repaso, esquemas sin escala. El reloj y el halo los da el visor.
// Study.Orimed, Parásitos intestinales (2025), pp. 1–14 y fichas de CDC DPDx.
const tau=2*Math.PI,tinta='#211830',marfil='#fff6ce',luz='#fffde7',oro='#ffbc52';
function tramo(t,a,b){
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return x*x*(3-2*x);
}
function pincel(c,t){
 function pintar(p,f,b,w){
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
 }
 const forma=(d,f,b=tinta,w=4)=>pintar(new Path2D(d),f,b,w);
 const linea=(d,b,w=3)=>forma(d,null,b,w);
 function el(x,y,r,h,f,b=tinta,w=4,a=0){
  const p=new Path2D();p.ellipse(x,y,r,h,a,0,tau);pintar(p,f,b,w);
 }
 const bola=(x,y,r,f,b,w)=>el(x,y,r,r,f,b,w);
 function color(y1,y2,...colores){
  const g=c.createLinearGradient(0,y1,0,y2);
  colores.forEach((s,i)=>g.addColorStop(i/(colores.length-1),s));
  return g;
 }
 function grupo(x,y,a,s,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
 }
 function espejo(fn){fn();c.save();c.scale(-1,1);fn();c.restore()}
 function brillo(x,y,r){
  grupo(x,y,0,r,()=>forma('M0 -1Q.13 -.1 .8 0Q.13 .1 0 1Q-.13 .1 -.8 0Q-.13 -.1 0 -1',luz,null));
 }
 return {c,forma,linea,el,bola,color,grupo,espejo,brillo,p:(a,b)=>tramo(t,a,b)};
}

// La luz intestinal se va cerrando al juntarse varios adultos cilíndricos.
// Las capas se pintan en el orden de cruce para conservar el volumen del ovillo.
function ascaris({c,forma,linea,bola,color,grupo,p}){
 bola(0,0,94,color(-90,94,'#fca48c','#b0455f','#623252'));
 bola(0,0,77,'#54213f','#8c3455',4);
 for(let j=0;j<17;j++){
  grupo(0,0,tau*j/17,1,()=>{
   const y=69+(j*7%6);
   forma('M-14 -79Q0 -104 14 -79L10 -'+y+'Q0 -'+(y-15)+' -10 -'+y+'Z',color(-90,-58,'#ed8279','#a63c55'),'#842e4a',2);
   linea('M-8 -80Q0 -89 7 -82','#ffc0a2',3);
  });
 }
 const recorridos=[
  'M-43 -39C-18 -69 82 -49 45 16C18 67 -48 32 -12 3',
  'M18 51C-23 78 -82 19 -42 -18C-23 -36 41 7 57 -19',
  'M49 23C30 -23 -69 6 -34 -38C-7 -73 45 -20 13 16',
  'M-42 35C6 9 -27 69 38 33C65 18 39 -25 8 -9'
 ];
 recorridos.forEach((d,j)=>{
  const f=p(j*.157,.422+j*.16);
  if(!f)return;
  c.save();
  c.setLineDash([264*f,500]);
  const pal=j%2?['#bd5353','#ffa070','#ffdea2']:['#ce7564','#ffd59d','#fff5c5'];
  linea(d,tinta,24);linea(d,pal[0],18);
  c.translate(0,-2);linea(d,pal[1],13);
  c.translate(0,-3);linea(d,pal[2],4);
  c.restore();
 });
 // Boca trilabiada en el primer plano.
 const z=p(.79,.938);
 if(z)grupo(8,-9,0,z,()=>{
  for(let i=0;i<3;i++)grupo(0,0,i*tau/3,1,()=>bola(0,-7,8,color(-14,0,marfil,'#fd915e'),tinta,2));
  bola(0,0,3,tinta,null);
 });
}

// Huevo en barril con sus dos tapones. La luz recorre la cáscara y deja los
// dos polos destacados. No se dibuja una larva en los huevos recién emitidos.
function trichuris({c,forma,linea,el,color,grupo,brillo,p},caso){
 const u=p(0,.59);
 grupo(0,0,.27-.9*u,.76+.24*u,()=>{
  const d='M-70 -14C-47 -62 47 -62 70 -14L70 14C47 62 -47 62 -70 14Z';
  forma(d,color(-52,48,'#fff6a2','#efa035','#b74b1c','#5e1f23'));
  forma('M-59 -10Q-38 -40 0 -37Q42 -37 59 -10V10Q28 45 -21 32Q-46 28 -59 10Z',
   color(-33,31,'#ffa54b','#ac421f','#802730'),'#763222',3);
  const v=caso.entrada==='Tras la ingestión'?1:caso.entrada==='Huevo recién salido'?p(.35,.82):0;
  if(v){
   c.save();c.setLineDash([v*153,300]);
   const larva='M-42 4C-26 -40 13 45 42 -1Q39 -26 15 -15';
   linea(larva,'#642035',15);linea(larva,'#ffd375',9);c.restore();
  }
  c.save();c.globalAlpha*=1-v;
  for(let i=0;i<19;i++){
   const x=i%7*12-36+(i*13%7)-4,y=Math.floor(i/7)*13-12+(i*17%9)-4;
   el(x+(i%2)*4,y,4+i%3,3+i%4,i%2?'#ffb45682':'#ffe99451',null);
  }
  c.restore();
  linea('M-39 -28Q-13 -45 21 -36',marfil,5);
  linea('M31 -33L40 -28','#ffd57d',4);
  c.save();c.clip(new Path2D(d));c.translate(-99+200*p(.27,.84),0);
  forma('M-9 -54L12 -54L-11 54H-32Z','#fff6b727',null);c.restore();
  for(const lado of [-1,1]){
   const v=lado<0?p(.35,.64):p(.61,.925);
   grupo(69*lado,0,Math.PI*(lado<0),1,()=>{
    forma('M-6 -16C11 -20 20 -13 20 0S11 20 -6 16Q-14 0 -6 -16Z',
     color(-16,18,'#fffae9','#ffc569','#c16526'));
    linea('M-5 -13Q2 0 -5 13','#93361b',3);
    el(7,-6,4,6,'#fff7c2',null);
    if(v)brillo(12,-14,10*v);
   });
  }
 });
}

// Dos pares de dientes cortos en Ancylostoma. Necator tiene placas curvas.
// El borde bucal primero se abre. La sangre aparece después de la fijación.
function uncinaria({forma,linea,el,bola,color,grupo,espejo,p},placas){
 const base=placas?['#9cf9e8','#1ab8bf','#176887','#102f4c']:['#ffbea1','#ff6c79','#c02d57','#601d43'];
 const u=p(.01,.48),corte=p(.24,.62),flujo=p(.5,.935);
 grupo(0,0,(placas ? .38 : -.38)*(1-u)+.08,.83+.17*u,()=>{
  el(0,0,82,89,color(-90,86,...base),tinta,5);
  linea('M-69 -22Q-51 -83 8 -76',base[0],7);
  linea('M-61 40Q-31 82 19 74',base[3],6);
  el(0,0,68,50+16*u,base[3],tinta,4);
  el(0,0,60,42+15*u,color(-56,53,'#300e28','#65142d','#ad2943'),tinta,3);
  el(0,7,36,32,'#2a1026',null);
  if(flujo){
   grupo(0,24-25*flujo,0,.87*flujo,()=>{
    forma('M0 -27C-4 -14 -21 -4 -21 8A21 21 0 0 0 21 8C21 -4 4 -14 0 -27Z',
     color(-19,27,'#ffad8d','#ff3955','#b50937'),'#6a0c31',3);
    linea('M-3 -10Q-14 0 -12 7','#fff4d8',4);
   });
  }
  const esmalte=color(-47,53,'#fffeca','#fffbe3','#ffd188','#df8e5a');
  if(placas){
   espejo(()=>grupo(-13*(1-corte),0,-.18*(1-corte),1,()=>{
    forma('M-18 -50C-86 -58 -85 44 -26 52Q-45 25 -41 0Q-39 -29 -18 -50Z',esmalte);
    linea('M-37 -39Q-66 -22 -55 16',luz,5);
    linea('M-54 24L-48 33','#fdac61',4);
   }));
  }else{
   espejo(()=>{
    for(const s of [-1,1]){
     grupo(-32+5*corte,s*(35-5*corte),s<0?0:-2.18,.95,()=>{
      forma('M-21 0Q-20 -24 5 -24Q22 -22 15 6L9 29Q-2 12 -21 0Z',esmalte);
      linea('M-10 -9Q-2 -19 7 -13',luz,5);
     });
    }
   });
  }
 });
}

// Un circuito de retorno rodea las vellosidades del delgado. La larva recorre
// el arco de cabeza a cola, sin repetir la trayectoria al completar la vuelta.
function strongyloides({c,forma,linea,el,bola,color,grupo,p}){
 const giro=p(0,.89),v=p(.63,.93);
 const arco=(r,inicio,fin,b,w)=>{
  c.beginPath();c.arc(0,0,r,inicio,fin);c.lineWidth=w;c.strokeStyle=b;c.stroke();
 };
 arco(75,0,tau,'#14253b',19);
 arco(75,-1.07,3.98,'#3b978e',4);
 const angulo=3.98;
 grupo(75*Math.cos(angulo),75*Math.sin(angulo),angulo,1,()=>{
  forma('M-14 -6L0 13L14 -6L0 -3Z','#ffde8e',tinta,2);
 });
 grupo(0,5,0,.88+.12*v,()=>{
  for(let i=-1;i<=1;i++)grupo(i*29,Math.abs(i)*12,0,1,()=>{
   forma('M-14 18V-23Q-14 -54 0 -53Q14 -52 14 -23V18Z',
    color(-52,20,'#ffc9a2','#ee7680','#8e3555'),tinta,3);
   linea('M-6 -24Q-7 -40 1 -43','#ffedc9',4);
   linea('M1 12V-18','#983249',7);
   bola(4,-5,4,'#e45062',null);
  });
  forma('M-45 9Q0 25 45 9Q41 43 0 45Q-41 43 -45 9Z',color(6,44,'#ea8074','#a54253'));
  linea('M-29 25Q0 39 29 25','#fdb580',4);
 });
 const a=.43+3.19*giro;
 const larva=(ancho,b,offset)=>{
  c.beginPath();
  for(let i=0;i<=40;i++){
   const u=i/40,ang=a-1.52+1.52*u;
   const r=74+6*Math.sin(u*7.5-3.1*giro)-offset;
   const x=r*Math.cos(ang),y=r*Math.sin(ang);
   if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
  }
  c.lineWidth=ancho;c.strokeStyle=b;c.stroke();
 };
 larva(19,tinta,0);larva(13,'#6dc293',0);larva(7,'#c6edbb',2);
 const radio=74+6*Math.sin(7.5-3.1*giro);
 grupo(radio*Math.cos(a),radio*Math.sin(a),a,1,()=>{
  el(0,1,9,12,'#cef4b7',tinta,3);
  linea('M-4 3L-2 7',luz,3);
 });
 const cola=a-1.52,r=74+6*Math.sin(-3.1*giro);
 grupo(r*Math.cos(cola),r*Math.sin(cola),cola,1,()=>{
  forma('M-6 -3L-5 -16L0 -10L5 -16L6 -3Z','#75ca90',tinta,2.5);
 });
}

// Cuatro núcleos en el quiste maduro. Al abrirse deja dos trofozoítos
// piriformes, cada uno con disco ventral, dos núcleos y cuatro pares de flagelos.
function giardia({c,forma,linea,el,bola,color,grupo,espejo,p}){
 const u=p(.13,.84),v=p(.16,.65),s=p(.17,.49);
 const nucleo=(x,y,r)=>{
  bola(x,y,r,color(y-r,y+r,'#d8aeff','#9f5bd9','#522672'),tinta,3);
  bola(x-r*.28,y-r*.26,.28*r,'#fff4fb',null);
 };
 if(v<1)grupo(0,0,-.36+.36*p(.01,.28),1,()=>{
  c.globalAlpha*=1-p(.29,.65);
  espejo(()=>grupo(27*v,0,.27*v,1,()=>{
   forma('M0 -83C32 -83 58 -46 58 0S32 83 0 83L5 48L-2 28L5 7L-2 -8L5 -32Z',
    color(-80,84,'#c8ff9a','#6daa72','#194353'));
   linea('M4 -73C34 -69 49 -43 49 0Q49 55 9 72','#def1b4',4);
   linea('M11 14Q37 41 17 53','#86d599',5);
   nucleo(22,-37,12);nucleo(22,-6,12);
  }));
  c.globalAlpha*=1-p(.06,.27);
  forma('M-10 -79Q0 -83 10 -79L10 77Q0 83 -10 77Z',color(-80,84,'#c8ff9a','#6daa72','#194353'),null);
 });
 if(!s)return;
 c.save();c.globalAlpha*=s;
 for(const lado of [-1,1])grupo(lado*(21+24*u),-6+lado*(12-10*u),-.19*lado,.36+.51*u,()=>{
  const largo=14+22*p(.46,.935);
  espejo(()=>{
   const d='M-27 -34Q-49 -32 -49 -8M-31 -16Q-48 -10 -48 10M-25 3Q-40 21 -36 33M-5 36Q-17 48 -9 '+(37+largo);
   linea(d,tinta,7);linea(d,'#f8c973',3.7);
  });
  forma('M0 47C-13 23 -46 -2 -39 -36C-32 -75 32 -75 39 -36C46 -2 13 23 0 47Z',
   color(-65,46,'#e8fb8b','#9bce65','#018181','#124558'),tinta,4);
  linea('M-29 -39Q-17 -62 6 -55','#faffcf',4);
  el(0,-20,28,30,'#2a8883','#99e9ac',4);
  nucleo(-13,-25,10);nucleo(13,-25,10);
  linea('M-8 -5L7 -8','#f0ec9a',3);
  linea('M0 11L0 34','#8bd695',3);
 });
 c.restore();
}

// La cara plana del huevo queda apoyada en la cinta. El esquema separa la
// recogida perianal de la búsqueda en materia fecal.
function enterobius({c,forma,linea,el,color,grupo,brillo,p}){
 const contacto=p(0,.36),sube=p(.43,.9),tension=p(.28,.43)-sube;
 const y=-42+43*contacto-35*sube;
 forma('M-84 21Q-56 6 -35 26T4 25Q36 2 83 22Q76 69 15 78Q-62 86 -84 21Z',
  color(16,79,'#ffb997','#e97c78','#823552'));
 linea('M-72 26Q-48 23 -34 36T6 32Q36 13 72 29','#ffd9bd',5);
 linea('M-51 48Q-23 67 6 51T53 44','#a63258',6);
 grupo(0,1-35*sube,0,1,()=>{
  c.scale(1+.02*tension,1-.06*tension);
  forma('M-52 0L49 0Q67 0 53 22C29 58 -34 56 -56 20Q-66 0 -52 0Z',
   color(0,47,'#daffff','#8fd8ef','#5398d4'),tinta,4);
  const d='M-38 13C-35 37 5 43 27 30Q47 17 32 13Q14 10 8 20Q1 29 -15 16';
  linea(d,'#386086',10);linea(d,'#e2f3fa',6);
  el(30,14,5,4,'#faf9e1',null);
  linea('M-44 21L-33 32',luz,3);
 });
 grupo(0,y,0,.88,()=>{
  forma('M-59 -27L56 -27Q73 -28 78 -7L76 0H-75L-78 -7Q-76 -24 -59 -27Z',
   color(-28,0,'#c5f9ffde','#6098ceea','#dff8ff'),tinta,3);
  linea('M-54 -20H24','#e4ffff',4);
  linea('M39 -20H53','#efffff',4);
  if(sube)brillo(54,-8,12*sube);
 });
}
// Las tres variantes conservan el relieve mamelonado. Solo el huevo maduro
// lleva una larva. Un óvalo más largo y gránulos señalan el huevo infértil.
function huevoAscaris({c,el,bola,color,grupo,p,linea,brillo},caso){
 const fertil=caso.entrada!=='Sin fecundar',maduro=caso.entrada==='Verdura con tierra';
 const h=fertil?62:42,g=p(0,.64);
 grupo(0,0,.06-.6*g,.74+.26*g,()=>{
  const brilloCasca=color(-84,84,'#fff798','#f5942f','#883023');
  el(0,0,79,h+5,brilloCasca);
  for(let i=0;i<22;i++){
   const a=tau*i/22,r=10+i%3;
   const x=78*Math.cos(a),y=(h+5)*Math.sin(a);
   bola(x,y,r,color(y-r,y+r,'#ffea89','#da7937','#7e2925'),tinta,2.5);
   bola(x-3,y-4,3,'#fff5b4',null);
  }
  el(0,0,73,h,brilloCasca,tinta,4);
  el(0,0,63,h-10,color(-54,51,'#ec8d3b','#7e3038'),'#ffd478',3);
  if(maduro){
   const d='M-38 19C-85 -27 14 -66 42 -16S-11 43 -11 24S23 11 11 -4Q-4 -22 -20 -4';
   c.save();c.setLineDash([2+308*p(.1,.933),700]);
   linea(d,'#571e2d',16);linea(d,'#ffc068',10);c.translate(0,-2);linea(d,marfil,4);c.restore();
  }else if(fertil){
   el(1,0,45,39,color(-40,41,'#ffd47a','#e7954d','#b94e28'),'#9f3d2f',3);
   el(-5,0,18,17,'#ce6743','#ffc36d',2);
  }else for(let i=0;i<17;i++){
   const a=i*2.4,r=Math.sqrt(i/17);
   bola(r*53*Math.cos(a),r*26*Math.sin(a),4+i%4,'#ef9b4b','#9f4c31',1.5);
  }
  const z=p(.48,.94);
  if(z)brillo(-54,-h*.76,13*z);
 });
}

// Con heces y huevo de uncinaria, ver una boca con placas o dientes daría
// una falsa identificación de especie. Se enfoca la cubierta fina común.
function huevoUncinaria({el,bola,grupo,color,p,linea,brillo}){
 const u=p(0,.62),foco=p(.28,.86);
 grupo(0,0,.19-u*.65,.72+.28*u,()=>{
  el(0,0,88,55,color(-55,55,'#defbffe0','#a9e2e363','#509abb7d'),'#dbf6ff',3);
  el(0,0,84,51,null,'#6796a8',1.7);
  const membrana=color(-40,40,'#fff8b6','#df9c4b','#b04e38');
  for(const [x,y,r] of [[-47,-8,20],[-26,20,19],[-11,-18,20],[13,17,20],[30,-20,18],[49,8,19]]){
   bola(x,y,r,membrana,'#84482e',2);
   for(let i=0;i<7;i++){
    const a=i*2.39,radio=3+i*1.5;
    bola(x+Math.cos(a)*radio,y+Math.sin(a)*radio,1.6+(i%2),'#7741337a',null);
   }
   el(x-6,y-7,5,2.5,'#ffedb8',null);
  }
  linea('M-71 -20Q-57 -41 -21 -45',luz,4);
  if(foco)brillo(61,-38,13*foco);
 });
}

// El quiste es el desenlace en heces formadas o tránsito al colon.
function quisteGiardia({el,bola,color,grupo,p,linea}){
 const u=p(.01,.69);
 grupo(0,0,.22-.62*u,.77+.23*u,()=>{
  el(0,0,61,83,color(-80,84,'#c8ff9a','#6daa72','#194353'));
  el(0,0,54,75,null,'#cffcad',4);
  linea('M-23 -42Q-10 11 21 59M-18 -52Q33 13 15 59M-8 -59Q-1 10 -19 57','#28676c',4);
  linea('M-27 16Q-13 3 17 24M-29 22Q-9 12 14 30','#bdedc5',4);
  for(let j=0;j<4;j++){
   const x=(j%2)*32-16,y=Math.floor(j/2)*30-49,esc=p(.08+j*.13,.51+j*.13);
   if(esc)grupo(x,y,0,esc,()=>{
    bola(0,0,12,color(-12,12,'#d8aeff','#9f5bd9','#522672'),tinta,3);
    bola(-3,-3,4,'#fff4fb',null);
   });
  }
 });
}

// En un diagnóstico diferencial se dibuja el hallazgo de la consigna,
// aunque corresponda a otra especie que la de la ficha abierta.
const ilustraciones={
 'ascaris-lumbricoides-adulto':(a,b)=>['Verdura con tierra','Recién eliminado','Sin fecundar'].includes(b.entrada)?huevoAscaris(a,b):ascaris(a),
 'trichuris-trichiura-adulto':(a,b)=>{
  if(b.entrada==='Asimetría')return enterobius(a);
  if(b.entrada==='Relieve externo')return huevoAscaris(a,b);
  trichuris(a,b);
 },
 'ancylostoma-duodenale':(a,b)=>b.entrada==='Coproparasitológico'?huevoUncinaria(a):uncinaria(a,b.entrada==='Borde de la boca'),
 'necator-americanus':(a,b)=>['Salida del huésped','Dos uncinarias'].includes(b.entrada)?huevoUncinaria(a):uncinaria(a,true),
 'strongyloides-stercoralis':strongyloides,
 'giardia-intestinalis-trofozoito':(a,b)=>['Tránsito al colon','Heces formadas'].includes(b.entrada)?quisteGiardia(a):giardia(a),
 'enterobius-vermicularis':(a,b)=>b.entrada==='Huevo en barril'?trichuris(a,b):enterobius(a)
};
export function firma(c,id,t,caso={},images){
 if(!Object.hasOwn(ilustraciones,id))return;
 c.save();c.lineCap=c.lineJoin='round';
 ilustraciones[id](pincel(c,t),caso);
 c.restore();
}

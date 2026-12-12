// Esquemas de repaso. La anatomía distintiva y los colores siguen las tres
// formas del catálogo. El cuerpo y la onda del flagelo se trazan en cada pose.
const tau=2*Math.PI, tinta='#170e2c', agua='#64efcc', oro='#ffcf77', blanco='#eff7ff';
const rampa=(t,desde,hasta)=>{
 const f=Math.min(1,Math.max(0,(t-desde)/(hasta-desde)));
 return f*f*(3-2*f);
};
export function chagas(c,i,t,images){
 const w=t*tau;
 function trazo(p,f,s=tinta,a=4){
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=a;c.stroke(p)}
 }
 const forma=(d,...estilo)=>trazo(new Path2D(d),...estilo);
 function oval(x,y,rx,ry,f,s=null,a=3,rot=0){
  const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,tau);trazo(p,f,s,a);
 }
 function grad(y,h,...colores){
  const g=c.createLinearGradient(0,y,0,y+h);
  colores.forEach((color,j)=>g.addColorStop(j/(colores.length-1),color));
  return g;
 }
 function rotulo(texto,x,y,color=blanco,tam=27){
  c.font='bold '+tam+'px "DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=color;c.strokeStyle='#10172a';c.lineWidth=7;c.strokeText(texto,x,y);c.fillText(texto,x,y);
 }
 function objeto(x,y,escala,angulo,fn){
  c.save();c.translate(x,y);c.rotate(angulo);c.scale(escala,escala);fn();c.restore();
 }
 function retrato(id,x,y,lado,angulo=0){
  const img=images[id];if(!img)return;
  objeto(x,y,1,angulo,()=>c.drawImage(img,-lado/2,-lado/2,lado,lado));
 }
 function lente(x,y,r,interior,borde,fn){
  const p=new Path2D();p.arc(x,y,r,0,tau);
  trazo(p,interior,'#0b1020',13);trazo(p,null,borde,5);
  c.save();c.clip(p);fn();c.restore();
  const luz=new Path2D();luz.arc(x,y,r-9,3.55,4.73);trazo(luz,null,'#ffffff5a',5);
 }
 function tripomastigota(x,y,s,a,fase){
  objeto(x,y,s,a,()=>{
   const f=w*3+fase,aleta=8*Math.sin(f),cola=15*Math.cos(f-1);
   // El filamento nace del extremo anterior. La onda viaja hasta la punta.
   const hilo=new Path2D();hilo.moveTo(54,-14);
   for(let k=1;k<=48;k++){
    const p=k/48;
    hilo.lineTo(54+61*Math.sin(p*3.1)+5*p*Math.sin(f-4*p),
      -14+75*p-40*Math.sin(p*4.1)+p*20*Math.sin(f-7*p));
   }
   trazo(hilo,null,tinta,7);trazo(hilo,null,'#c6ef6e',3);
   forma(`M-100 ${48+cola} Q-114 ${13+cola} -83 ${-15+aleta} Q-78 -33 -60 -25 Q-33 ${-61+aleta} -7 -41 Q8 -49 31 ${-24+aleta} Q45 -10 62 -19 Q47 15 5 11 Q-63 -3 -84 ${47+cola} Q-92 ${62+cola} -100 ${48+cola}Z`,
      grad(-50,110,'#ffe86e','#97d74d','#0e9d90','#065171'));
   forma(`M-97 ${36+cola} Q-66 ${-54+aleta} -15 -29 Q45 1 58 -16 Q40 20 -6 10 Q-74 -1 -88 ${51+cola}Z`,
      grad(-30,79,'#41f0bc','#08b79a','#005472'),tinta,2.8);
   oval(-41,-4,22,10,grad(-16,23,'#b182c5','#3f286d'),tinta,3,-.19);
   oval(-91,35+cola,5,7,'#dc266b',tinta,2.5);
   forma('M12 -18 Q23 10 42 -8Z','#ffffbf',tinta,3);
   oval(30,-9,4,5,tinta);forma('M5 -20 L44 -7',null,tinta,5);
   forma('M14 0 Q21 6 26 4',null,tinta,2);
  });
 }
 function globulo(x,y,s,a){
  objeto(x,y,s,a,()=>{
   oval(0,0,41,28,grad(-28,56,'#ffb098','#d74861','#902046'),'#4f123b',3);
   oval(0,0,22,12,grad(-12,24,'#9a203f','#e8515d'),'#ff8e83',2);
   oval(-20,-17,9,3,'#ffd6b5',null,0,-.42);
  });
 }
 function sangre(x,y,r,muchos){
  lente(x,y,r,grad(y-r,2*r,'#7e2c50','#351b3d','#611f46'),'#ff948b',()=>{
   for(let k=0;k<12;k++){
    const dx=((k*141+260*t)%(2*r+90))-r-45,dy=(k*99)%(2*r)-r;
    globulo(x+dx,y+dy+10*Math.cos(w+k),.55+k%3*.12,k*.7+t);
   }
   if(muchos){
    tripomastigota(x-28+52*t,y+10*Math.sin(w),.78,.24*Math.cos(w),1);
    tripomastigota(x+40-93*t,y-76+12*Math.sin(w),.44,2.94,0);
    tripomastigota(x+42-74*t,y+69+9*Math.cos(w),.47,3.3,2);
   }
  });
 }
 function anticuerpo(x,y,a,s=1){
  objeto(x,y,s,a,()=>{
   const d='M-17 -17 L0 2 L17 -17 M0 2V24';
   forma(d,null,tinta,14);forma(d,null,oro,8);
   forma('M-17 -17 L-12 -11 M17 -17 L12 -11',null,'#fff5c2',8);
  });
 }
 if(i===0){
  // La gota queda detrás de la vinchuca. La lupa identifica la forma infectante.
  forma('M-5 237Q94 222 237 245T815 222V400H-5Z',grad(226,170,'#ffbd85','#c4566c','#54325a'));
  for(let fila=0;fila<3;fila++)for(let k=0;k<12;k++){
   const x=k*77+fila%2*39;
   oval(x,273+fila*43+13*Math.sin(x/95-1.6),36,20,'#fc969153','#6929434d',3);
   oval(x-8,274+fila*43+13*Math.sin(x/95-1.6),10,6,'#74294a55');
  }
  const avance=rampa(t,.12,.56);
  retrato('triatoma-infestans',202+120*avance,148+4*Math.sin(w*6),290,.025*Math.sin(w*6));
  const gota=rampa(t,.08,.29);
  oval(108,174+52*gota,10+15*gota,12+6*gota,'#985141',tinta,3);
  oval(102,167+52*gota,7,4,'#ffc383');
  c.save();c.setLineDash([6,10]);
  if(t>=.32)forma('M143 245Q297 338 499 253',null,'#ffe0ad',4);c.restore();
  rotulo('Vinchuca',208,42,oro);rotulo('Heces',103,285,oro);
  lente(616,157,132,grad(25,270,'#224e57','#111e36'),agua,()=>{
   if(t<.32)retrato('trypanosoma-cruzi-epimastigota',616,150+13*Math.cos(w*3),242,.11*Math.sin(w*3));
   else tripomastigota(610+11*Math.sin(w),145+13*Math.cos(w),.94,.15*Math.sin(w),0);
  });
  rotulo(t<.32?'Epimastigota':'Tripomastigota',615,314,agua);
  rotulo(t<.32?'en el intestino':'metacíclico',615,346,agua);
  if(t<.32){c.setLineDash([6,10]);forma('M257 135L477 128',null,oro,4);c.setLineDash([])}
 }else if(i===1){
  const a='trypanosoma-cruzi-amastigota';
  lente(194,177,127,grad(49,260,'#6b5f9c','#433969'), '#c4aeff',()=>{
   oval(122,154,47,62,grad(88,129,'#c793e4','#603991'),'#392450',4,.3);
   oval(111,137,19,21,'#734196');
   for(let k=0;k<13;k++)oval(188+105*Math.cos(k*2.7),180+94*Math.sin(k*2.7),7,5,'#dbc0ff59');
   const uno=rampa(t,.05,.31),dos=rampa(t,.33,.55);
   for(let j=0;j<(uno?2:1);j++)for(let k=0;k<(dos?2:1);k++){
    const dx=(2*k-1)*dos*27,dy=(2*j-1)*uno*32;
    retrato(a,222+dx+4*Math.sin(w+j),168+dy+5*Math.cos(w+k),107-uno*12-dos*6,.18*Math.sin(w+j+k));
   }
  });
  sangre(608,177,127,false);
  const viaje=rampa(t,.48,.84);
  if(t>.46)tripomastigota(264+viaje*343,186+Math.sin(viaje*Math.PI)*24+7*Math.sin(w*2),(.51+.27*viaje)*rampa(t,.46,.57),.28*Math.cos(w),2);
  rotulo('Dentro de la célula',194,25);rotulo('En sangre',608,25);
  rotulo('Amastigota',194,338,oro,30);rotulo('Tripomastigota',608,338,agua,30);
 }else if(i===2){
  sangre(200,175,119,true);sangre(600,175,119,false);
  for(let k=0;k<5;k++){
   const a=w*.12+k*tau/5;
   anticuerpo(600+68*Math.cos(a),174+66*Math.sin(a),a+Math.sin(w*2+k)*.3,1.15);
  }
  rotulo('Aguda',200,26,agua,30);rotulo('Crónica',600,26,oro,30);
  rotulo('Métodos directos',200,331);rotulo('Dos serologías',600,331);
 }else{
  const salto=rampa(t,.26,.65);
  forma('M229 192H565',null,'#7792b4',5);
  forma('M229 192H'+(230+335*salto),null,agua,6);
  oval(230+335*salto,192,10,10,agua,'#14443a');
  for(let k=0;k<3;k++){
   const f=(t*1.3+k/3)%1;
   if(f<.86)anticuerpo(288+233*f,123+19*Math.sin(w+k),Math.cos(w+k)*.5,1-f*.72);
  }
  rotulo('IgG materna',391,61,oro,25);
  objeto(155,175,1,.12*Math.sin(w),()=>{
   forma('M-46 -69H46V74A46 46 0 0 1 -46 74Z',grad(-80,210,'#cdefff','#5b83b0'),tinta,6);
   forma('M-36 -9Q-13 -21 10 -13T36 -13V74A36 36 0 0 1 -36 74Z',grad(-20,126,'#fa6c76','#971f44'),tinta,3);
   forma('M-52 -100H52V-59H-52Z',grad(-100,43,'#ac92fd','#6e4cbe'),tinta,6);
   for(let k=-4;k<5;k++)forma('M'+(k*11)+' -90v20',null,'#543989',4);
   forma('M-26 -40V54',null,'#ffffffa0',7);
  });
  objeto(636,185,1,0,()=>{
   const p=new Path2D();p.roundRect(-107,-97,214,193,23);trazo(p,'#e1f0ff',tinta,6);
   forma('M-104 -40V-73Q-104 -94 -84 -94H84Q104 -94 104 -73V-40Z','#50ddbc',tinta,5);
   for(const x of [-60,60])forma('M'+x+' -112v37',null,'#42536a',13);
   c.fillStyle='#1b2852';c.font='bold 76px "DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText('10',0,8);c.font='bold 26px "DejaVu Sans",sans-serif';c.fillText('meses',0,61);
  });
  rotulo('Al nacer',155,31,agua,28);rotulo('Desde los',635,31,agua,28);
  rotulo('PCR o micrométodo',160,335);rotulo('Dos serologías',636,335);
  rotulo('Si da negativo',383,232,oro,25);
 }
}

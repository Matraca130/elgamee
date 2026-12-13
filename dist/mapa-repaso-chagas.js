// Esquemas de repaso. La anatomía distintiva y los colores siguen las tres
// formas del catálogo. El cuerpo y la onda del flagelo se trazan en cada pose.
const tau=2*Math.PI, tinta='#170e2c', agua='#64efcc', oro='#ffcf77', blanco='#eff7ff';
const rampa=(t,desde,hasta)=>{
 const f=Math.min(1,Math.max(0,(t-desde)/(hasta-desde)));
 return f*f*(3-2*f);
};
export function chagas(c,i,t,images,clave='',entrada){
 // La animación es función de t, incluso cuando se recorre hacia atrás.
 // Las señales avanzan una sola vez y se asientan antes del cuadro final.
 const paso=(desde,hasta)=>rampa(t,desde,hasta);
 function intensidad(a,fn){
  if(a<=0)return;
  c.save();c.globalAlpha*=a;fn();c.restore();
 }
 function camino(d,longitud,f,color){
  c.save();
  c.setLineDash([longitud,longitud]);c.lineDashOffset=longitud*(1-f);
  if(f>0){forma(d,null,tinta,8);forma(d,null,color,3)}
  c.restore();
 }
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
 function tripomastigota(x,y,s,a,u){
  objeto(x,y,s,a,()=>{
   const alza=rampa(u,0,.5), cola=12-15*rampa(u,.24,.95);
   const aleta=11*(alza-rampa(u,.52,1));
   // El filamento nace del extremo anterior. La onda viaja hasta la punta.
   const hilo=new Path2D();hilo.moveTo(54,-14);
   for(let k=1;k<=48;k++){
    const p=k/48;
    const empuje=rampa(u,.38*p,.52+.47*p);
    hilo.lineTo(54+61*Math.sin(p*3.1)-p*p*(58-28*empuje),
      -14+62*p-34*Math.sin(p*4.1)+p*24*(1-empuje));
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
 function sangre(x,y,r,contenido){
  lente(x,y,r,grad(y-r,2*r,'#7e2c50','#351b3d','#611f46'),'#ff948b',()=>{
   // Centros fijos en el campo final. El flujo afecta también a su ángulo.
   const posiciones=[[-105,-7],[-78,-84],[18,-109],[96,-54],[105,45],
    [55,94],[-48,98],[-80,48],[24,11],[-20,-45]];
   for(const [k,[dx,dy]] of posiciones.entries()){
    const avance=paso(0,.67+.022*k);
    const desfase=(1-avance)*(131-65*Math.abs(dy)/r);
    globulo(x+dx-desfase,y+dy+desfase*(k%2?.13:-.08),.56+k%3*.09,k*.7+.66*avance);
   }
   contenido?.();
  });
 }
 function anticuerpo(x,y,a,s=1){
  objeto(x,y,s,a,()=>{
   const d='M-17 -17 L0 2 L17 -17 M0 2V24';
   forma(d,null,tinta,14);forma(d,null,oro,8);
   forma('M-17 -17 L-12 -11 M17 -17 L12 -11',null,'#fff5c2',8);
  });
 }
 function contacto(){
  const ojo=clave==='ojo',sana=clave==='sana';
  const llega=paso(.16,.57),final=paso(.57,.86);
  lente(155,157,114,grad(43,228,'#2e5b66','#111e36'),agua,()=>{
   tripomastigota(149+20*paso(0,.33),157,.84,-.3*(1-llega),paso(0,.7));
  });
  rotulo('Tripomastigota',155,309,agua,25);
  rotulo('metacíclico',155,342,blanco,25);
  rotulo(entrada||(ojo?'Conjuntiva':sana?'Piel intacta':'Rascado'),552,36,oro,30);
  if(entrada&&(ojo||sana))rotulo(ojo?'Conjuntiva':'Piel intacta',552,76,blanco,24);
  if(ojo){
   forma('M355 212Q555 59 750 212Q552 353 355 212Z',grad(133,150,'#dbe7fb','#fff9e3','#fa9f93'),'#ef958e',9);
   oval(580,209,66,66,grad(143,132,'#245571','#57d5c4'),tinta,4);
   oval(580,209,33,33,tinta);oval(559,190,12,12,blanco);
   forma('M357 212Q397 182 428 174Q391 218 430 250Q398 243 357 212Z','#e48185','#893b5a',3);
   camino('M377 197Q426 163 478 153',124,final,oro);
  }else{
   const capa=sana?'M351 185H752':'M351 185H516L546 261L578 185H752';
   forma(capa+'V290H351Z',grad(185,105,'#ffa580','#b84969','#653251'),'#803b55',4);
   for(let fila=0;fila<2;fila++)for(let k=0;k<7;k++){
    if(k===3&&!sana)continue;
    const x=381+k*56,y=222+fila*42;
    oval(x,y,25,15,'#ffb79766','#792c4a80',3);oval(x-5,y,8,5,'#74294ab0');
   }
   forma(capa,null,'#702949',22);forma(capa,null,'#ffcb93',13);
   if(sana)camino('M350 175H752',404,final,agua);
  }
  // El contacto termina sobre la piel sana. La ruta ocular usa otra
  // superficie y nunca muestra una herida o una entrada por la piel.
  const x=ojo?408:546,y=ojo?188:155;
  const u=1-llega,X=246*u*u+2*404*u*llega+x*llega*llega,Y=94*u*u+2*34*u*llega+y*llega*llega;
  if(llega>0)forma('M246 94Q'+(246*u+404*llega)+' '+(94*u+34*llega)+' '+X+' '+Y,null,oro,4);
  const descenso=ojo?12:sana?0:69;
  if(descenso)camino('M'+x+' '+y+'v'+descenso,descenso+1,final,oro);
  if(llega>0)tripomastigota(X,Y+descenso*final,.27*paso(.16,.28),.1+.7*llega,paso(.18,.78));
  if(sana)intensidad(final,()=>{
   oval(546,239,28,28,'#512135',blanco,4);
   forma('M530 223L562 255M562 223L530 255',null,'#ffb39c',7);
  });
  intensidad(final,()=>rotulo(ojo?'Posible entrada ocular':sana?'Sin entrada por esa piel':'Posible entrada cutánea',552,330,agua,26));
 }
 if(i===0&&['sana','lesion','ojo'].includes(clave)){
  contacto();
 }else if(i===0){
  // Una lente señala el intestino del vector y la otra amplía la deposición.
  // Ningún cambio de rótulo borra la comparación de las formas.
  forma('M-5 234Q90 224 230 244T815 229V400H-5Z',grad(226,170,'#ffbd85','#c4566c','#54325a'));
  for(let fila=0;fila<3;fila++)for(let k=0;k<12;k++){
   const x=k*77+fila%2*39,y=274+fila*43+13*Math.sin(x/95-1.6);
   oval(x,y,36,20,'#fc969153','#6929434d',3);
   oval(x-8,y+1,10,6,'#74294a55');
  }
  const foco=paso(.04,.32),descarga=paso(.29,.47),apoyo=paso(.46,.56);
  const acercar=paso(.6,.87);
  retrato('triatoma-infestans',146,147+3*descarga,258);
  rotulo('Vinchuca',140,40,oro);
  camino('M112 133Q197 67 324 112',255,paso(0,.2),oro);
  oval(112,133,7,7,oro,tinta);
  lente(396,139,101,grad(38,201,'#644b36','#242131'),oro,()=>{
   retrato('trypanosoma-cruzi-epimastigota',373+23*foco,143-8*foco,132+69*foco,-.24*(1-foco));
  });
  rotulo('Epimastigota',390,274,oro,24);rotulo('en el intestino',390,309,blanco,24);
  intensidad(paso(.26,.32),()=>{
   const y=165+55*descarga*descarga;
   oval(42,y,10+10*apoyo,12+5*descarga-4*apoyo,'#985141',tinta,3);
   oval(38,y-5,4+3*apoyo,3,'#ffc383');
  });
  rotulo('Heces',75,277,oro,26);
  camino('M21 229C-7 338 53 351 286 351S501 329 522 263Q534 218 575 204',765,paso(.47,.75),agua);
  lente(655,139,110,grad(29,220,'#224e57','#111e36'),agua,()=>{
   intensidad(.2+.8*acercar,()=>{
    tripomastigota(632+22*acercar,142-11*acercar,.43+.38*acercar,-.37*(1-acercar),paso(.62,.95));
   });
  });
  rotulo('Tripomastigota',655,274,agua,25);rotulo('metacíclico',655,309,blanco,25);
 }else if(i===1){
  const a='trypanosoma-cruzi-amastigota';
  const uno=paso(.02,.22),dos=paso(.23,.46);
  const salida=paso(.49,.64),viaje=paso(.57,.9);
  lente(194,177,127,grad(49,260,'#6b5f9c','#433969'), '#c4aeff',()=>{
   oval(122,154,47,62,grad(88,129,'#c793e4','#603991'),'#392450',4,.3);
   oval(111,137,19,21,'#734196');
   for(let k=0;k<13;k++)oval(188+105*Math.cos(k*2.7),180+94*Math.sin(k*2.7),7,5,'#dbc0ff59');
   // Cada hija comienza en el punto de división. La última se diferencia
   // dentro de la célula antes de cruzar la membrana.
   for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const x=222+(2*k-1)*dos*28,y=167+(2*j-1)*uno*33;
    const hija=(j?rampa(uno,.05,.85):1)*(k?rampa(dos,.05,.85):1);
    const factor=j&&k?1-salida:1;
    intensidad(hija*factor,()=>retrato(a,x,y,(118-uno*12-dos*10)*(.82+.18*factor),.14*((2*j-1)*uno+(2*k-1)*dos)));
   }
  });
  sangre(608,177,127);
  const curva='M250 200 C350 276 473 132 608 177';
  intensidad(.56,()=>camino(curva,425,viaje,agua));
  const v=1-viaje;
  const x=250*v**3+3*350*v*v*viaje+3*473*v*viaje**2+608*viaje**3;
  const y=200*v**3+3*276*v*v*viaje+3*132*v*viaje**2+177*viaje**3;
  const giro=Math.atan2(76*v*v-288*v*viaje+45*viaje**2,100*v*v+246*v*viaje+135*viaje**2);
  if(salida>0)tripomastigota(x,y,(.45+.36*viaje)*salida,giro*(1-paso(.79,.93)),paso(.52,.94));
  rotulo('Dentro de la célula',194,25);rotulo('En sangre',608,25);
  rotulo('Amastigota',194,338,oro,30);rotulo('Tripomastigota',608,338,agua,30);
 }else if(i===2){
  const directo=paso(.06,.41);
  sangre(200,175,119,()=>{
   tripomastigota(127+71*directo,182-7*directo,.73,-.36*(1-directo),paso(.07,.5));
   tripomastigota(234-48*directo,114-7*directo,.4,2.91+.21*directo,paso(.09,.54));
   tripomastigota(265-49*directo,250-4*directo,.41,3.3-.32*directo,paso(.04,.49));
   // Las esquinas encuadran al parásito con una única toma de foco.
   intensidad(paso(.21,.42),()=>objeto(200,182,1+.4*(1-directo),0,()=>{
    forma('M-87 -24V-51H-60 M60 -51H87V-24 M87 28V55H60 M-60 55H-87V28',null,agua,4);
   }));
  });
  sangre(600,175,119,()=>{
   for(let k=0;k<5;k++){
    const f=paso(.35+.063*k,.66+.063*k),a=k*tau/5-.46;
    const r=91-30*f;
    intensidad(.16+.84*f,()=>anticuerpo(600+r*Math.cos(a),174+r*Math.sin(a),a+.35*(1-f),.72+.46*f));
   }
  });
  rotulo('Aguda',200,26,agua,30);rotulo('Crónica',600,26,oro,30);
  rotulo('Métodos directos',200,331);rotulo('Dos serologías',600,331);
 }else{
  const avance=paso(.24,.81),muestra=paso(.01,.27);
  forma('M211 192H552',null,'#7792b4',5);
  forma('M211 192H'+(217+297*avance),null,agua,6);
  oval(217+297*avance,192,9,9,agua,'#14443a');
  // La IgG materna decrece sin volver a aparecer. El trazo alcanza el
  // calendario sólo después del resultado inicial negativo.
  for(let k=0;k<3;k++){
   const f=paso(.21+.13*k,.59+.13*k);
   intensidad(1-.68*f,()=>anticuerpo(288+80*k+30*f,117+17*f,.34*k-.3,1.1-.69*f));
  }
  rotulo('IgG materna',391,61,oro,25);
  objeto(155,175,1,0,()=>{
   forma('M-46 -69H46V74A46 46 0 0 1 -46 74Z',grad(-80,210,'#cdefff','#5b83b0'),tinta,6);
   const nivel=70-80*muestra;
   forma(`M-36 ${nivel}q18 -5 36 -1t36 0V74A36 36 0 0 1 -36 74Z`,grad(-20,126,'#fa6c76','#971f44'),tinta,3);
   forma('M-52 -100H52V-59H-52Z',grad(-100,43,'#ac92fd','#6e4cbe'),tinta,6);
   for(let k=-4;k<5;k++)forma('M'+(k*11)+' -90v20',null,'#543989',4);
   forma('M-26 -40V54',null,'#ffffffa0',7);
  });
  objeto(636,185,1,0,()=>{
   const p=new Path2D();p.roundRect(-107,-97,214,193,23);trazo(p,'#e1f0ff',tinta,6);
   forma('M-104 -40V-73Q-104 -94 -84 -94H84Q104 -94 104 -73V-40Z','#50ddbc',tinta,5);
   for(const x of [-60,60])forma('M'+x+' -112v37',null,'#42536a',13);
   const fecha=paso(.67,.89);
   intensidad(.25+.75*fecha,()=>{
    c.fillStyle='#1b2852';c.font='bold 76px "DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('10',0,8);c.font='bold 26px "DejaVu Sans",sans-serif';c.fillText('meses',0,61);
   });
  });
  rotulo('Al nacer',155,31,agua,28);rotulo('Desde los',635,31,agua,28);
  rotulo('PCR o micrométodo',160,335);rotulo('Dos serologías',636,335);
  intensidad(.3+.7*paso(.15,.37),()=>rotulo('Si da negativo',383,232,oro,25));
 }
}

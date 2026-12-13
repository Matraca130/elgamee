// Viñetas del dato de entrada y del desenlace. Las coordenadas locales van de
// 0 a 100. El tiempo es normalizado y cada trazo conserva su pose terminada.
const TAU=2*Math.PI, NEG='#191930',ROJO='#fa7085',VINO='#ae3e68',DURAZNO='#ffb389',
 DORADO='#ffcb68',CREMA='#fff0c8',VERDE='#6defc9',TURQUESA='#238e9b',HIELO='#e9f7ff',
 AZUL='#79ceff',CIELO='#4382cf',LILA='#c6a8ff',MORADO='#7751ba';
const cache=new Map();
export const paso=(v,a=0,b=1)=>{const f=Math.min(1,Math.max(0,(v-a)/(b-a)));return f*f*(3-2*f)};
function ruta(d){
 if(!cache.has(d)){
  if(cache.size>=360)cache.clear();
  cache.set(d,new Path2D(d));
 }
 return cache.get(d);
}
export function ilustrar(c,tipo,u,imagen,tema=''){
 const t=paso(u,0,.93),q=1-t;
 const figura=(d,f,b=NEG,w=2.7)=>{
  const p=ruta(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(p)}
 };
 const tr=(d,s=CREMA,w=3)=>figura(d,null,s,w);
 const oval=(x,y,a,b,f,s=null,w=2.5,r=0)=>{
  c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 };
 const bola=(x,y,r,f,b=null,w)=>oval(x,y,r,r,f,b,w);
 const par=(x,y,r,f,b)=>{bola(x,y,r,b||NEG);bola(x,y,r*.84,f);bola(x-r*.34,y-r*.42,r*.2,HIELO)};
 const sitio=(x,y,r,s,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()};
 const giro=(n,x,y,fn)=>{for(let i=0;i<n;i++)sitio(x,y,i*TAU/n,1,()=>fn(i))};
 const mx=(fn)=>{fn();c.save();c.translate(100,0);c.scale(-1,1);fn();c.restore()};
 function degradado(a,b,y=10,h=80){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 const piel=degradado('#ffd3a3','#ec856e'),tejido=degradado('#ffafb1','#cd416e'),frio=degradado('#b4faff',CIELO);
 const rojo=degradado('#ff9185','#b1375b'),verde=degradado('#a2ffde',TURQUESA);
 function globulo(x,y,r,s){
  sitio(x,y,r,s,()=>{oval(0,0,19,13,ROJO,'#782749',2);oval(0,-1,11,7,VINO);tr('M-15-3Q-9-12 7-10','#ffb29e',2.7)});
 }
 function cara(esBebe){
  oval(50,51,32,36,piel,NEG);
  mx(()=>{oval(21,53,6,9,DURAZNO,NEG,2);oval(38,51,3.5,5,NEG);bola(37,49,1.4,HIELO);oval(33,61,5,2.8,'#ed7e70')});
  tr('M45 65Q50 71 55 65',NEG,2.3);
  if(esBebe){
   tr('M39 24Q52 39 57 20C62 5 43 11 52 20','#824630',4);
   bola(50,66,9,TURQUESA,NEG);bola(50,68,6,VERDE,NEG,1.7)
  }else figura('M18 45Q10 13 41 9T82 46Q62 43 49 28Q41 42 18 45Z','#614262');
 }
 function anticuerpo(x,y,rot,s,color){
  sitio(x,y,rot,s,()=>{
   tr('M0 29V-1L-21-24M0-1L21-24',NEG,14);
   tr('M0 29V-1L-21-24M0-1L21-24',color,9);
   tr('M-15-18L-21-24M15-18L21-24',CREMA,9);
  });
 }
 function genoma(doble){
  const f=doble?1:0;
  for(let b=0;b<=f;b++){
   c.beginPath();
   for(let i=0;i<=82;i++){
    const a=i*.125+b*Math.PI;
    const x=9+i,y=50+Math.sin(a)*20;
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.lineWidth=6;c.strokeStyle=b?LILA:VERDE;c.stroke();
  }
  for(let i=0;i<11;i++){
   const x=13+i*7.4,y=50+Math.sin((x-9)*.125)*20;
   c.beginPath();c.moveTo(x,y);c.lineTo(x,y+(50-y)*(doble?1.8:.72)*paso(t,i*.042,.53+i*.042));
   c.strokeStyle=[DORADO,ROJO,AZUL,LILA][i%4];c.lineWidth=3;c.stroke();
  }
 }
 function vaso(){
  figura('M3 34Q30 42 52 30T97 21V66Q73 58 51 72T3 82Z',degradado('#861f52','#d5546a'),'#ff978c',4);
  for(let j=0;j<4;j++)globulo(13+j*22+10*t,[59,55,48,42][j],j*.82,.62);
 }
 function muestra(tapa){
  sitio(47,48,-.23+.23*t,1,()=>{
   figura('M-17-31H17V21Q17 39 0 39T-17 21Z',frio,NEG);
   figura('M-13 3Q0-1 13 3V22Q13 35 0 35T-13 22Z',tipo==='orina'?DORADO:rojo,null);
   tr('M-9-22V22',HIELO,3);
   figura('M-22-38H22V-24H-22Z',tapa);
   tr('M-13-34H13',CREMA,2.5);tr('M15-15H6M15-7H9M15 1H6',NEG,2.2);
  })
 }
 function celula(x,y,r,m=1){
  bola(x,y,r,verde,NEG);bola(x,y,r*.83,'#24657d');
  for(let j=0;j<7;j++)bola(x+r*.62*Math.sin(j*TAU/7),y+r*.62*Math.cos(j*TAU/7),r*.08,VERDE);
  bola(x-3,y,r*.4*m,MORADO,NEG);bola(x-5,y-4,r*.22*m,LILA);
 }
 function larva(){
  const d='M9 74C22 61 10 22 31 22S46 88 65 73S72 24 90 24';
  c.save();c.setLineDash([95+130*t,300]);tr(d,NEG,16);tr(d,VERDE,11);tr(d,'#c8ffe6',2.2);c.restore();
 }
 function pielBase(){
  figura('M6 37C22 23 38 45 52 36S78 26 94 36V82H6Z',piel);
  figura('M6 67Q24 59 43 67T94 66V82H6Z',tejido);
  tr('M9 38Q21 30 36 38T64 35Q80 29 91 37',CREMA,3.2);
 }
 function organismo(){
  if(imagen&&imagen.width){c.drawImage(imagen,1,1,98,98);return}
  bola(50,50,30,verde,NEG);
  giro(10,50,50,()=>{tr('M0 30V39',VERDE,5);bola(0,39,4,CREMA)});
  tr('M30 49Q40 29 47 50T70 50',VINO,5);
 }
 c.save();c.lineCap=c.lineJoin='round';
 switch(tipo){
  case 'pulmon':
   mx(()=>{
    figura('M45 38Q46 14 32 23C13 35 5 59 8 77Q9 88 27 82L43 74Q48 70 45 38Z',tejido);
    tr('M50 36L35 47L24 64M35 47V34M31 54L18 53M26 61L33 68',CREMA,4);
    bola(50-26*t,36+28*t,3.8,VERDE);
   });tr('M50 10V36','#65aacc',11);tr('M50 10V36',HIELO,6);break;
  case 'intestino':
   tr('M47 85V72H79V24H20V72H29',NEG,20);
   tr('M47 85V72H79V24H20V72H29',ROJO,14);
   tr('M22 24H78M21 35V64M79 35V64','#ffc0b5',3);
   for(let j=0;j<4;j++){tr('M15 25H25M74 25H83','#b24262',1.5);c.translate(0,13)}
   c.translate(0,-52);
   tr('M34 40H60Q72 40 64 47L37 53Q29 61 44 61H63',DURAZNO,8);
   bola(33+30*t,40,3.7,CREMA);break;
  case 'higado':
   figura('M8 67C14 18 26 15 60 23Q81 28 93 32C98 49 75 61 57 61Q43 60 31 73Q4 93 8 67Z',rojo);
   tr('M16 54Q21 21 47 28','#ffbca6',5);
   tr('M56 25Q63 38 55 61M51 65L43 47L35 41M43 47L48 36','#8a3750',3.6);
   oval(52,65,6,11,VERDE,NEG,2,-.25);break;
  case 'cerebro':
   mx(()=>{
    figura('M50 30C48 10 29 7 25 22Q8 21 13 40Q1 47 12 59Q9 79 28 77Q42 91 50 72Z',tejido);
    tr('M30 22Q25 35 39 38M13 41Q30 41 27 55Q42 50 43 65M15 63L28 55M26 75Q26 65 34 65',VINO,3.5);
    tr('M21 31Q16 32 18 36M37 21L42 26','#ffcac1',3.4)
   });break;
  case 'corazon':
   tr('M43 47Q37 16 58 22Q73 25 67 37M47 30V13M56 26V10M65 28L72 17',VINO,10);
   tr('M36 49L21 21M43 49L79 33',CIELO,12);
   figura('M51 42C65 23 86 46 79 79C73 95 31 78 23 58C12 37 32 24 51 42Z',rojo);
   tr('M54 43Q38 62 72 81M52 58L39 54M59 66L65 56','#ffb594',3.2);break;
  case 'rinon':case 'bazo':
   figura('M26 69C4 43 30 3 59 15S86 72 69 83Q49 93 44 72C49 53 34 51 26 69Z',tipo==='bazo'?degradado(LILA,MORADO):rojo);
   tr('M28 45Q33 20 55 25','#ffa9ad',4);
   if(tipo==='rinon')tr('M48 51Q28 51 32 88M44 56L57 44',CREMA,6);break;
  case 'musculo':case 'medula':
   if(tipo==='medula'){
    figura('M17 66L62 21C57 5 77 3 78 18C95 18 94 38 80 37L34 83C36 100 14 94 19 82C2 82 4 63 17 66Z',CREMA);
    tr('M23 77L73 27',ROJO,10);break;
   }
   for(let i=0;i<3;i++)sitio(37+i*12,36+i*12,-.8,1,()=>{
    tr('M-38 0H38',NEG,18);tr('M-38 0H38',ROJO,14);tr('M-27 -4V4M-12 -4V4M3 -4V4M18 -4V4M33 -4V4','#ffb48c',3)
   });break;
  case 'nervio':case 'latencia':
   tr('M32 60L6 63M32 63L17 80M36 64L37 89M32 54L14 37M30 53L30 28M33 56Q46 53 58 31L72 13M58 31L88 25M61 28L79 49',DORADO,4);
   par(32,59,17,LILA,MORADO);
   if(tipo==='latencia')tr('M58 68H86M58 76H86',HIELO,4);
   else bola(36+33*t,55-34*t,4.5,CREMA);break;
  case 'piel':case 'picadura':case 'erupcion':case 'ulcera':case 'pelo':case 'tejido':case 'inflamacion':
   pielBase();
   if(tipo==='pelo')for(let i=0;i<3;i++)sitio(24+24*i,57,0,1,()=>{tr('M0 0Q8-28-9-49','#643e45',5);oval(0,0,5,9,VINO)});
   if(tipo==='picadura'||tipo==='ulcera'||tipo==='inflamacion'){
    oval(48,39,8+14*t,9+7*t,'#ff5b7090');oval(48,35,12,8,VINO,ROJO);
    if(tipo==='picadura')tr('M64 8L48 36',NEG,4);
    if(tipo==='ulcera')oval(48,35,7,5,CREMA)
   }
   if(tipo==='erupcion'||tipo==='tejido')for(let i=0;i<6;i++)bola(17+(i*13),42+(i%2)*13,5*paso(u,i*.08,.45+i*.08),tipo==='erupcion'?VINO:CREMA);
   break;
  case 'ojo':
   figura('M5 50Q49-5 95 50Q49 109 5 50Z',HIELO);bola(50,50,24,verde,NEG);
   bola(50,50,12+4*q,NEG);bola(44,43,5,HIELO);tr('M14 23Q34 10 48 13',LILA,4);break;
  case 'boca':case 'manoBoca':
   figura('M6 49Q36 21 50 31Q65 20 94 49Q52 102 6 49Z',tejido);
   figura('M15 49Q47 42 85 49Q48 76 15 49Z','#632944');tr('M26 50Q48 53 73 50',HIELO,6);
   if(tipo==='manoBoca'){tr('M7 89L36 60',NEG,15);tr('M7 89L36 60',DURAZNO,10)}
   break;
  case 'nariz':case 'garganta':case 'oido':
   if(tipo==='oido'){
    figura('M21 34C24 1 77 4 78 38Q79 54 61 73Q40 111 26 76Z',piel);
    tr('M34 37Q34 16 53 24C78 38 43 45 51 60Q53 70 43 74',VINO,6);break;
   }
   figura('M36 9Q27 26 25 33L12 49L26 52L25 61L30 66Q26 80 49 77V91H80V7Z',piel);
   tr('M24 46Q59 28 61 53V85M30 61H59',VINO,8);
   bola(tipo==='nariz'?38:60,tipo==='nariz'?42:66,8+4*t,'#e8295988');break;
  case 'cabeza':case 'bebe':cara(tipo==='bebe');break;
  case 'placenta':case 'embarazo':
   oval(50,50,33,41,tejido,NEG);
   oval(50,49,25,34,'#ffdbb6');tr('M28 37Q46 50 32 65T55 68',VINO,4);
   bola(55,39,12,DURAZNO,NEG,2);tr('M60 52Q76 67 50 70L46 61',ROJO,10);
   tr('M25 23Q7 57 31 77','#ac3b63',9);
   bola(25+10*t,40+14*t,3.5,CREMA);break;
  case 'mano':
   figura('M24 82L11 49Q10 37 20 43L30 55V20Q35 9 40 18L42 41V13Q49 4 54 15V41L57 17Q64 10 68 20V44L72 29Q82 20 83 36L78 69Q74 84 66 89H34Z',piel);
   tr('M31 55Q44 50 50 67M56 49H68','#c0615d',3);break;
  case 'vasos':case 'trombo':case 'sangre':
   vaso();
   if(tipo==='trombo')for(let i=0;i<10;i++)bola(52+Math.sin(i*3)*12,48+Math.cos(i*2)*12,8*paso(u,i*.035,.5+i*.035),i%2?VINO:ROJO,NEG,1);break;
  case 'globulo':case 'plaqueta':
   if(tipo==='globulo'){
    globulo(25,33,-.4,1);globulo(70,37,.45,1.1);globulo(47+q*8,68,-.2,1.18);
   }else for(let j=0;j<8;j++)oval(50+28*Math.sin(j*2),50+28*Math.cos(j*3),9,5,LILA,MORADO,2,j);
   break;
  case 'celula':case 'linfocito':case 'nucleo':case 'replicacion':case 'fusion':case 'salida':
   if(tipo==='replicacion'||tipo==='fusion'){
    const f=tipo==='replicacion'?t:q;
    celula(50-23*f,50,36-14*f);celula(50+23*f,50,36-14*f);
   }else if(tipo==='salida'){celula(36,58,33);par(40+40*t,56-34*t,11,DORADO)}
   else celula(50,50,40,tipo==='celula'?1:1.53);break;
  case 'ganglio':
   tr('M56 10Q26 42 58 86M40 42Q56 53 77 18M47 63L17 80',VERDE,4);
   for(let i=0;i<4;i++)par([52,41,61,32][i],[23,43,43,68][i],13,verde,NEG);break;
  case 'igg':case 'igm':case 'anticuerpo':case 'memoria':
   if(tipo==='igm')giro(5,50,50,i=>anticuerpo(0,-25,.12*q,.59,DORADO));
   else if(tipo==='memoria'){
    celula(38,55,29);anticuerpo(69,42,.32,1,AZUL)
   }else anticuerpo(50,49,-.12-.26*q,1.25,VERDE);
   if(tipo==='igg'||tipo==='igm'){
    c.font='bold 16px system-ui';c.textAlign='center';c.fillStyle=HIELO;c.fillText(tipo==='igg'?'IgG':'IgM',50,97)
   }
   break;
  case 'receptor':case 'antigeno':case 'proteina':
   if(tipo==='receptor'){
    tr('M9 69Q50 54 91 69',AZUL,10);tr('M50 61V42L29 27M50 42L71 27',VERDE,8);
    par(50,14+10*t,12,DORADO)
   }else if(tipo==='antigeno'){
    oval(50,84,36,9,AZUL);tr('M50 81V43',LILA,12);
    figura('M50 7L76 30L62 52H38L24 30Z',degradado(CREMA,DORADO));
    tr('M41 24L50 16L60 25',HIELO,3)
   }else{
    tr('M14 52C8 12 52 7 48 44S95 77 84 34S18 85 34 82',MORADO,9);
    for(let i=0;i<8;i++)par([15,23,39,49,61,80,84,72][i],[52,28,24,43,59,56,34,30][i],9,i%2?LILA:AZUL)
   }break;
  case 'adn':case 'arn':case 'mutacion':
   genoma(tipo==='adn');
   if(tipo==='mutacion'){bola(45,41,12,'#ffd46650');bola(45,41,6,DORADO,NEG)}
   break;
  case 'capsula':case 'envoltura':
   if(tipo==='envoltura'){
    giro(12,50,50,()=>{tr('M0 30V42',DURAZNO,4);bola(0,42,4,CREMA)});
    bola(50,50,35,VERDE,NEG);bola(50,50,29,TURQUESA);
   }
   sitio(50,50,-q*.38,tipo==='capsula'?1:.6,()=>{
    figura('M-36-17L0-40L36-17L36 21L0 40L-36 21Z',degradado(LILA,MORADO,-40,80));
    tr('M0-40L-19 9H21L0-40M-36-17L-19 9L-36 21M21 9L36-17M21 9L36 21M-19 9L0 40L21 9',CREMA,2.4);
   });break;
  case 'muestra':case 'orina':case 'analisis':muestra(tipo==='orina'?DORADO:LILA);break;
  case 'pcr':
   sitio(48,51,-.48,.85,()=>{c.translate(-50,-50);genoma(true)});
   tr('M8 19H27M17 10V28M73 82H92M82 73V91',HIELO,4);break;
  case 'lupa':
   par(28,44,12,DORADO);par(49,62,9,VERDE);
   sitio(44-9*q,43-8*q,0,1,()=>{
    tr('M21 21L42 42',NEG,15);tr('M21 21L42 42',LILA,9);
    bola(0,0,30,'#5ed4f835',NEG,10);bola(0,0,30,null,AZUL,6);
    tr('M-21-3Q-18-20-1-21',HIELO,3.6)
   });break;
  case 'cinta':
   figura('M8 24H92V74H8Z',frio);
   figura('M18 38H56Q72 38 81 12L95 22Q81 60 58 60H18Z','#fff6c3c7',DORADO,2.2);
   for(let i=0;i<3;i++)oval(24+i*15,50,4,7,CREMA,VINO,1.7,i*.5);break;
  case 'vacuna':
   figura('M50 8L82 20V43Q83 74 50 91Q16 73 18 43V20Z',verde);
   tr('M50 32V63M35 47H65',HIELO,9);break;
  case 'test':
   figura('M20 8H78V92H20Z',frio);figura('M28 18H70V64H28Z',HIELO);tr('M35 33H63',ROJO,4);
   par(49,77,8,LILA);break;
  case 'calendario':
   figura('M12 19H88V86H12Z',degradado(HIELO,'#a3cef3'));
   figura('M12 19H88V36H12Z',ROJO);tr('M28 11V23M72 11V23',HIELO,6);
   for(let i=0;i<8;i++)bola(26+i%4*16,52+16*(i>>2),i===6?7:4,i===6?VINO:CIELO);break;
  case 'reloj':
   bola(50,50,39,frio,NEG);bola(50,50,33,'#26345a');giro(12,50,50,()=>tr('M0 27V30',HIELO,2));
   tr('M50 50L36 39',DORADO,5);sitio(50,50,t*3,1,()=>tr('M0 0V-24',VERDE,4));bola(50,50,4,HIELO);break;
  case 'fiebre':
   tr('M47 19V73',NEG,27);tr('M47 19V73',HIELO,21);bola(47,74,17,HIELO,NEG);bola(47,74,12,ROJO);
   tr('M47 74V23',ROJO,7);tr('M62 23H73M62 38H69M62 52H73',CREMA,3.5);break;
  case 'barrera':case 'alerta':
   if(tipo==='barrera'){
    figura('M8 30H92V65H8Z',DORADO);
    for(let i=0;i<4;i++)sitio(17+i*19,48,.4,1,()=>tr('M0-13V13',NEG,8));
    tr('M22 68V87M78 68V87',LILA,8)
   }else{figura('M50 9L93 84H7Z',degradado(CREMA,DORADO));tr('M50 37V55',NEG,8);bola(50,69,4,NEG)}
   break;
  case 'agua':case 'gotas':case 'diarrea':case 'aire':
   if(tipo==='agua'){
    figura('M20 14H80L72 88H28Z','#c4edff67',HIELO,3);
    figura('M25 38Q33 28 51 38T75 38L69 84H31Z',frio,null);tr('M33 23L38 73','#d3f8ff',4);
   }else if(tipo==='aire'){tr('M9 39H62Q82 38 76 22Q72 12 59 20M18 54H86M10 70H50Q67 70 58 84',AZUL,6)}
   else{
    for(let i=0;i<3;i++)sitio([26,70,47][i],[32,37,66][i]-q*(i+1)*6,-.06,.8,()=>{
     figura('M0-24C-38 22 37 22 0-24Z',tipo==='diarrea'?DORADO:AZUL);tr('M-6-3Q-8 1-4 4',HIELO,2.7)});
   }break;
  case 'suelo':
   figura('M5 56Q37 39 53 51T94 57V83H5Z',degradado(DURAZNO,'#97504a'));tr('M7 55Q37 39 53 51T92 56','#8bdb7a',8);
   tr('M54 52V32',VERDE,4);oval(42,28,17,7,VERDE,NEG,2,.6);oval(64,24,16,8,'#a5dd5b',NEG,2,-.7);
   for(let i=0;i<6;i++)bola(13+i*14,67+i%2*7,3,'#592c3b');break;
  case 'heces':
   figura('M20 83Q2 71 20 58Q9 46 30 39Q28 31 43 27L44 9Q69 16 69 40Q93 42 80 59Q99 70 81 83Z',degradado('#e9ae65','#965547'));
   tr('M21 58Q47 68 80 59M30 39Q53 46 69 40','#75404a',4);break;
  case 'verduras':
   oval(50,76,43,12,frio,NEG);
   sitio(50,76,0,.97,()=>{
    for(let j=-2;j<=2;j++)sitio(0,0,j*.46,.92-.05*Math.abs(j),()=>{
     figura('M0 1C-14-6-21-32-13-42Q-16-59 0-65Q13-69 14-46C25-34 14-9 0 1Z',j%2?'#6eb960':'#98df72');
     tr('M0-4V-52M0-21L-9-30M0-30L8-41','#d6f78a',2.5);
    });
   });
   for(let i=0;i<4;i++)bola(19+i*21,55+6*(i%2),3.2,'#986248','#613b33',1.5);
   break;
  case 'carne':
   oval(50,68,45,19,frio,NEG);oval(50,64,40,15,'#d0eafa');
   figura('M9 53L12 70C20 89 53 77 62 67C79 62 96 54 90 34L74 29Z',VINO);
   figura('M9 55C7 33 23 22 44 25C58 27 66 8 85 27C99 42 77 53 63 54C45 77 12 73 9 55Z',CREMA);
   figura('M16 54C13 39 24 28 42 31Q57 31 66 25Q79 19 84 34Q88 47 59 49C45 65 20 70 16 54Z',rojo,VINO,2);
   tr('M22 43Q38 47 40 60M30 34Q47 35 53 50','#ffb399',3);
   oval(68,36,8,6,CREMA,VINO,2,-.2);bola(68,36,3,VINO);break;
  case 'chacinados':
   tr('M14 44Q34 59 57 39T82 35',NEG,29);
   tr('M14 44Q34 59 57 39T82 35',VINO,24);
   tr('M14 40Q34 55 57 35T82 31',ROJO,15);
   tr('M19 36Q27 43 38 41',DURAZNO,3);
   for(let j=0;j<3;j++)sitio(39+j*18,74-5*j,-.37,1,()=>{
    oval(0,0,14,11,VINO,NEG,2);oval(0,-4,14,10,ROJO,NEG,2);
    bola(4,-7,3,CREMA);bola(-6,-2,2.3,CREMA);bola(4,0,1.7,CREMA);
   });
   break;
  case 'ninfaTriatoma':
   mx(()=>tr('M42 22L36 9L22 5M40 40L24 32L17 17M36 49L15 48L9 57M39 63L24 70L15 89',DORADO,3));
   oval(50,62,23,30,NEG,DORADO,3);
   for(let i=0;i<4;i++){
    const y=46+i*10;
    tr('M32 '+y+'Q50 '+(y+8)+' 68 '+y,ROJO,3);
   }
   oval(50,33,14,12,VINO,NEG);oval(50,20,8,14,NEG,DURAZNO,1.8);
   mx(()=>bola(43,22,3,ROJO));break;
  case 'pupaAedes':
   tr('M9 18Q20 11 33 18T58 18T91 18',AZUL,3);
   tr('M39 32L32 17M57 34L61 16',CREMA,6);
   tr('M66 43C100 63 55 96 33 69',NEG,15);
   tr('M66 43C100 63 55 96 33 69',DURAZNO,10);
   oval(48,44,26,23,tejido,NEG);par(36,42,8,NEG,HIELO);
   oval(23,65,11,5,DORADO,NEG,2,.56);oval(24,75,11,5,DORADO,NEG,2,-.3);break;
  case 'huevoBipolar':
   mx(()=>oval(15,50,9,12,CREMA,VINO,2));
   figura('M19 38Q49 12 81 38V62Q50 87 19 62Z',DORADO,VINO,4);
   oval(50,50,23,12,'#b36a42');tr('M33 38Q51 28 67 38',CREMA,3);break;
  case 'huevoPlano':
   figura('M34 12V88C84 85 84 12 34 12Z',CREMA,DORADO,3);
   tr('M43 24C76 46 46 91 45 64T55 47',TURQUESA,4);break;
  case 'huevoMamelonado':case 'huevoInfertil':{
   const infertil=tipo==='huevoInfertil',r=infertil?21:30;
   oval(50,50,r,36,'#955733',NEG);
   for(let j=0;j<24;j++)bola(50+r*Math.cos(TAU*j/24),50+36*Math.sin(TAU*j/24),4.9,DORADO,'#944334',1);
   oval(50,50,r-4,31,CREMA,VINO,2);
   if(infertil){
    for(let j=0;j<22;j++)bola(50+12*Math.sin(j*2.8),25+2.4*j,3+j%2,'#bd764a');
   }else oval(50,50,18,23,DURAZNO,VINO,2);
   tr('M44 30Q36 38 38 45',HIELO,3);break;
  }
  case 'placas':
   oval(50,50,39,41,tejido,NEG);oval(50,50,29,32,'#54233c');
   mx(()=>figura('M50 81Q26 78 22 52Q34 59 48 58Z',CREMA,VINO,2.3));
   tr('M45 21L50 43L55 21',DORADO,3);break;
  case 'ropa':
   figura('M9 30L34 13Q50 35 66 13L92 30L78 53L70 48V85H30V48L20 53Z',degradado(AZUL,MORADO));tr('M31 18Q48 46 68 18',HIELO,4);
   tr('M35 75H64',LILA,4);break;
  case 'oveja':
   mx(()=>oval(21,44,10,20,'#985F55',NEG,3,.94+.16*q));
   oval(50,54,28,35,'#9d6658',NEG,3);
   for(let i=0;i<5;i++)bola(24+i*13,27-8*Math.sin(i*Math.PI/4),13,CREMA,NEG,2.2);
   for(let i=0;i<5;i++)bola(24+i*13,27-8*Math.sin(i*Math.PI/4),11,CREMA);
   mx(()=>{oval(38,50,4,6,NEG);bola(37,48,1.6,HIELO)});
   oval(50,70,17,10,DURAZNO,NEG);tr('M43 68L47 71M57 68L53 71',NEG,3);
   break;
  case 'pareja':
   for(const x of [29,71])sitio(x,50,Math.PI/2,.75,()=>{c.translate(-50,-50);larva()});
   break;
  case 'luna':
   figura('M61 9A42 42 0 1 0 92 64A34 34 0 0 1 61 9Z',DORADO,NEG,3);
   sitio(73,30,0,.5+.5*t,()=>figura('M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z',HIELO,NEG,2));
   break;
  case 'cerdo':case 'gato':case 'roedor':case 'perro':{
   const gato=tipo==='gato',perro=tipo==='perro',cerdo=tipo==='cerdo';
   const base=cerdo?'#fc98a7':gato?'#efa353':perro?'#eaa05e':'#a697b9';
   mx(()=>{
    if(gato||cerdo)figura('M13 45L15 11L40 25Z',base);
    else oval(22,29,16,perro?23:16,perro?'#99544a':base,NEG,2.7,perro?.48:0);
    if(!perro)oval(23,27,6,8,'#f88388',null,0,-.5)
   });
   oval(50,53,37,34,base,NEG);
   mx(()=>{oval(35,48,4,6,NEG);bola(34,46,1.8,HIELO);if(gato)tr('M30 65L6 60M30 71L5 75',NEG,2)});
   oval(50,68,cerdo?19:16,12,cerdo?ROJO:CREMA,NEG,2);
   if(cerdo)mx(()=>oval(43,68,3,5,VINO));else {oval(50,59,6,4,NEG);tr('M50 62V68M43 71L50 68L57 71',NEG,2.5)}
   break;
  }
  case 'larva':case 'helminto':
   if(['ixodidae','argasidae','sarcoptes-scabiei'].includes(tema)){
    mx(()=>tr('M36 50L12 30M36 55L11 58M38 60L20 81',DORADO,5));
    oval(50,51,19,26,DURAZNO,NEG);oval(50,27,9,8,VINO,NEG)
   }else larva();
   break;
  case 'quiste':
   if(imagen){organismo();break}
   bola(50,50,37,verde,NEG);bola(50,50,30,TURQUESA);giro(4,50,50,()=>par(0,-14,8,CREMA));break;
  case 'huevo':
   if(imagen){organismo();break}
   if(tema==='triatoma-infestans'){
    oval(50,54,24,34,CREMA,DURAZNO,4);oval(50,23,16,6,DURAZNO,VINO,2);
    tr('M36 46Q32 61 43 74',HIELO,5);
   }else if(tema==='pediculus-humanus'||tema==='pthirus-pubis'){
    tr('M32 6L41 96',NEG,12);tr('M32 6L41 96','#976949',7);
    oval(56,49,18,28,CREMA,DORADO,3,.3);oval(64,23,12,5,DURAZNO,VINO,2,.3);
    tr('M46 67L37 77',CREMA,7);
   }else if(tema==='taenia-solium-adulto'){
    bola(50,50,39,DORADO,VINO);giro(25,50,50,()=>tr('M0-31V-36','#a3423b',2));
    bola(50,50,27,CREMA);giro(3,50,50,()=>tr('M-5-7Q-12-19-3-17M5-7Q12-19 3-17','#943942',2.4));
   }else if(tema==='enterobius-vermicularis'){
    figura('M37 14V86Q80 88 76 48T37 14Z',CREMA,DORADO);
    tr('M45 26Q80 69 55 73T55 45',TURQUESA,5)
   }else{
    const aedes=tema==='aedes-aegypti';
    oval(50,50,aedes?17:28,39,aedes?'#303249':CREMA,aedes?AZUL:DORADO,4,.29);
    if(!aedes)for(let j=0;j<4;j++)bola(43+16*(j%2),40+20*(j>>1),8,DURAZNO);
    tr('M35 43Q39 24 52 21',HIELO,3)
   }break;
  case 'mosquito':case 'vector':
   if(imagen){organismo();break}
   tr('M45 53L21 54L7 73M45 53L30 74L18 89M52 57L74 71L86 94M48 58L51 80L43 90',DORADO,3);
   oval(33,33,24,9,'#82d6efcb',HIELO,2,.7);oval(53,27,24,8,'#b2e6fdbb',HIELO,2,1.25);
   oval(34,59,25,7,VINO,NEG,2,-.3);bola(52,51,11,DURAZNO,NEG);bola(67,47,8,NEG);bola(70,45,3,ROJO);
   tr('M68 51L91 74',DORADO,2.6);break;
  case 'garrapata':
   mx(()=>tr('M39 40L25 11M36 47L10 34M35 55L8 61M39 61L22 85',DORADO,5));
   oval(50,50,21,29,DURAZNO,NEG);oval(50,22,10,6,VINO,NEG);break;
  case 'articulacion':
   sitio(50,50,-.35,1,()=>{for(let i=0;i<2;i++)sitio(0,0,i*Math.PI,1,()=>{
    figura('M-10-41H10V-25C29-20 19 2 0-8C-25 0-25-22-10-25Z',CREMA)
   });oval(0,0,27,22,'#ff546535',ROJO,2)});break;
  case 'condon':
   figura('M29 77V33Q29 19 43 17V13Q50 3 57 13V17Q71 19 71 33V77Z',frio);
   tr('M26 78H74',NEG,15);tr('M26 78H74',VERDE,10);tr('M38 35V62',HIELO,4);break;
  case 'epimastigota':case 'tripomastigota':case 'amastigota':case 'protozoo':
   if(!imagen){tr('M18 70Q23 12 47 50T86 28',VERDE,10);bola(39,41,5,MORADO);tr('M86 28Q89 12 76 9',VERDE,2);break}
   organismo();break;
  case 'personaje':case 'adulto':case 'virus':organismo();break;
  default:c.restore();throw Error('Falta una viñeta para '+tipo);
 }
 c.restore();
}

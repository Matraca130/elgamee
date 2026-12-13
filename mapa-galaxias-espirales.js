// Una misma escala de 300 unidades para las texturas del plano y del fondo.
// Se genera solo al montar cada galaxia. La vista mueve la textura ya pintada.
export function pintarDisco(ctx,{semente,bracos,volta,nevoa,gas,centro,forma}){
 const azar=()=>((semente=(Math.imul(semente,1664525)+1013904223)>>>0)/4294967296);
 const ruido=()=>azar()+azar()+azar()-1.5;
 const fase=azar()*2*Math.PI;
 function nube(x,y,r,color,alfa){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(.32,color+'82');
  g.addColorStop(.7,color+'19');
  g.addColorStop(1,color+'00');
  ctx.globalAlpha=Math.min(1,Math.max(0,alfa));
  ctx.fillStyle=g;
  ctx.fillRect(x-r,y-r,2*r,2*r);
 }

 const puntos=[];
 function segmento(x,y,ux,uy,ancho,luz,color){
  nube(x,y,ancho*(1.7+azar()),nevoa,.26*luz);
  nube(x+ux*ruido()*ancho,y+uy*ruido()*ancho,ancho*(.5+azar()),color,.56*luz);
  puntos.push({x,y,ux,uy,ancho,luz:Math.max(0,Math.min(luz,1)),color});
 }

 // Dos brazos nacen en los extremos de una barra de estrellas viejas.
 // El polvo recorre un lado de la barra y se curva al entrar en el brazo.
 function barrada(){
  nube(0,0,143,nevoa,.31);
  for(const lado of [-1,1]){
   for(let j=0;j<40;j++){
    const t=j/40,x=lado*49*t;
    const y=ruido()*5+lado*(1.4*Math.sin(t*5)-7*t**4);
    segmento(x,y,0,lado,7+4*(1-t),.54+.12*ruido(),centro);
   }
   for(let j=0;j<80;j++){
    const t=j/80,a=volta*(1.17*t-.17*t*t)+.05*Math.sin(t*21);
    const r=49+88*t**1.35+3*Math.sin(t*12*lado);
    const ux=lado*Math.cos(a),uy=lado*Math.sin(a);
    const luz=(.69+.19*Math.sin(t*31)+.12*Math.cos(t*54))*(1-.59*t*t);
    segmento(r*ux,r*uy,ux,uy,11+6*t,luz,azar()<.21?'#adcfff':gas);
    if(j%2===0)nube(ux*(r+13),uy*(r+13),6+8*azar(),'#8bb2ff',luz*.32);
    nube(ux*(r-6),uy*(r-6),8,'#080c1c',luz*.81);
   }
  }
 }

 // Una onda de formación estelar rodea un espacio interior más despejado.
 // Los arcos exteriores se fragmentan y quedan descentrados respecto del anillo.
 function anular(){
  nube(0,0,138,nevoa,.23);
  for(let j=0;j<240;j++){
   const anillo=j<136;
   const a=anillo?j/136*2*Math.PI:(j-136)/104*3*Math.PI;
   const ux=Math.cos(a),uy=Math.sin(a);
   const r=(anillo?56:68+(j-136)*.68)+3*Math.sin(3*a+fase)+2*Math.cos(7*a);
   const x=r*ux+5,y=r*uy-4;
   const luz=(anillo ? .9 : .39)*(.75+.16*Math.cos(5*a)+.2*Math.sin(19*a)+.16*ruido());
   const ancho=anillo?8+azar()*5:13+azar()*6;
   segmento(x,y,ux,uy,ancho,luz,azar()<.12?'#ff94bf':gas);
   nube(x-ux*7,y-uy*7,ancho*.7,'#080c1c',.66*luz);
  }
 }

 // Condensaciones asimétricas enlazadas por una cola de marea. En la
 // pareja, dos concentraciones luminosas sustituyen el núcleo único.
 function marea(doble){
  const zonas=doble?[[36,11],[-40,-12]]:[[-46,22],[-27,-27],[-34,-16],[11,-3],[32,3],[53,-26],[14,52]];
  for(let j=0;j<240;j++){
   const [x,y]=zonas[j%zonas.length];
   const t=j/240,a=fase+j*2.4;
   const r=doble?t*47:t*34;
   const c=Math.cos(a),s=Math.sin(a);
   if(j<144){
    const luz=(j%3===0 ? .76 : .49)+.26*ruido();
    segmento(x+r*c,y+r*s,c,s,(doble?14:10)+6*azar(),luz,azar()<.2?'#ff8fa9':gas);
   }else{
    const u=(j-144)/96,lado=j%2?1:-1;
    const ang=(doble ? .25+u*1.75 : lado*(.41+u*1.03))+ruido()*.18;
    const ux=lado*Math.cos(ang),uy=lado*Math.sin(ang);
    const d=32+106*u;
    segmento(ux*d,uy*d,ux,uy,11+11*azar(),(.6+.24*ruido())*(1-.62*u),gas);
   }
  }
 }

 // En la lente, el polvo corta la concentración dorada de estrellas.
 function lente(){
  nube(0,0,87,centro,.48);
  for(let j=0;j<240;j++){
   const x=(j-120)*1.12;
   const y=Math.sin(x*.049)*4+ruido()*(23-Math.abs(x)*.13);
   const luz=.82*(1-.71*Math.abs(x)/135);
   segmento(x,y,0,1,13+azar()*9,luz,azar()<.25?gas:centro);
  }
 }

 // Un solo brazo envuelve el centro y se deshace en una cola de marea.
 // El paso se abre hacia la punta para que no cierre un segundo anillo.
 function remolino(){
  nube(0,0,115,nevoa,.51);
  for(let j=0;j<240;j++){
   const t=(j+azar())/240;
   const a=fase+.83*volta*Math.log(t+.085)+.042*Math.cos(33*t+fase);
   const r=10+126*t+2.5*Math.sin(17*t);
   const c=Math.cos(a),s=Math.sin(a);
   const ancho=7+10*t+2*Math.sin(21*t+fase);
   const luz=(.67+.17*Math.sin(53*t)+.13*ruido())*(1-.71*t**3);
   segmento(c*r,s*r,c,s,ancho,luz,azar()<.13?'#ffc6c1':gas);
   if(j%2===0)nube(c*(r-7),s*(r-7),ancho*.62,'#080c1c',.72*luz);
  }
 }

 // El bulbo redondeado sobresale del disco fino. Se reparten los
 // cúmulos entre el halo y los dos bordes de la banda ecuatorial.
 function sombrero(){
  nube(0,0,133,nevoa,.33);
  nube(0,0,83,centro,.86);
  for(let j=0;j<240;j++){
   const a=j*2.39996;
   if(j<72){
    const r=8+azar()*51,c=Math.cos(a),s=Math.sin(a);
    segmento(r*c,r*s,c,s,15,.46*(1-r/75),centro);
   }else{
    const x=(j-156)*1.61;
    const y=Math.sin(a)*19*Math.sqrt(1-(x/136)**2);
    segmento(x,y,0,1,10+7*azar(),.72-.32*Math.abs(x)/136,azar()<.35?centro:gas);
   }
  }
 }

 // Los parches de gas comparten un sentido de giro pero cada arco
 // tiene un nacimiento, longitud y brillo propios.
 function floculenta(){
  nube(0,0,135,nevoa,.45);
  for(let i=0;i<30;i++){
   const base=15+i*3.62+ruido()*6;
   const inicio=fase+2.39996*i+.6*ruido();
   const tramo=volta*(.13+azar()*.15);
   const color=azar()<.22?'#ffd0af':gas;
   const fuerza=(.64+.25*azar())*(1-base/310);
   for(let j=0;j<8;j++){
    const t=(j+azar())/8;
    const a=inicio+tramo*t;
    const c=Math.cos(a),s=Math.sin(a),r=base+17*t+2*ruido();
    const luz=fuerza*(.4+.65*Math.sin(t*Math.PI));
    segmento(c*r,s*r,c,s,8+6*azar(),luz,color);
    nube(c*(r-6),s*(r-6),6+4*azar(),'#080c1c',.64*luz);
   }
  }
 }

 function espiral(){
  nube(0,0,148,nevoa,.36);
  nube(0,0,109,centro,.28);
  const pasos=240/bracos;
  const brazos=[];
  for(let i=0;i<bracos;i++){
   const inicio=fase+2*Math.PI*i/bracos+.23*ruido();
   const largo=i===0?124:93+azar()*32;
   const fuerza=i===0?1:.72+azar()*.28;
   const paso=volta*(1+.065*ruido());
   brazos.push({inicio,largo,fuerza,paso});
   for(let j=0;j<pasos;j++){
    const t=(j+azar())/pasos,r=9+t*largo;
    const a=inicio+paso*Math.log(t+.13)+.125*Math.sin(13*t+inicio)+.045*Math.cos(42*t+i);
    const ux=Math.cos(a),uy=Math.sin(a);
    const ancho=7+14*t+2*Math.sin(22*t+inicio);
    const luz=fuerza*(1-.78*t*t)*(.7+.16*Math.sin(31*t+inicio)+.14*Math.cos(72*t+i));
    // Cada segmento tiene un campo difuso, más ancho que los cúmulos jóvenes.
    const x=ux*r,y=uy*r;
    if(j%3===0)nube(x,y,ancho*(1.9+.7*azar()),nevoa,.52*luz);
    const d=r+ruido()*ancho*.95;
    const color=azar()<.14?'#ff8caa':gas;
    nube(ux*d,uy*d,ancho*(.32+.99*azar()),color,.64*luz);
    puntos.push({x,y,ux,uy,ancho,luz,color});
   }
  }
  // En el exterior, la espiral se abre en filamentos de gas. Una desviación
  // compartida mantiene unidos el surco oscuro y los nudos de formación estelar.
  // El mismo relieve avanza por los lados cuando crece el radio visible.
  for(const {inicio,largo,paso,fuerza} of brazos){
   const arco=Math.sign(paso)*(1.85+azar()*.75);
   const n=240/bracos;
   for(let j=0;j<n;j++){
    const t=j/n;
    const a=inicio+paso*Math.log(.13+62/largo)+arco*t;
    const r=69+70*t+4*Math.sin(7*a+fase)+2.2*Math.cos(11*a+inicio);
    const c=Math.cos(a),s=Math.sin(a);
    const env=Math.min(1,t*6,(1-t)*9);
    const grumo=.64+.2*Math.cos(17*a)+.16*Math.sin(38*a+fase);
    const luz=fuerza*env*grumo;
    const ancho=7+3*Math.sin(8*a+fase)+2*ruido();
    const d=r+ruido()*ancho*.6;
    if(j%2===0)nube(r*c,r*s,ancho*2.6,nevoa,luz*.48);
    nube((r-5)*c,(r-5)*s,ancho*.89,'#080c1c',luz*.85);
    nube(d*c,d*s,ancho*(.49+azar()*.7),azar()<.09?'#ff8caa':gas,luz*.57);
    if(j%3===0)nube((r+3)*c,(r+3)*s,1.6+azar()*2.7,gas,luz*.75);
   }
  }
 }
 switch(forma){
  case 'remolino':remolino();break;
  case 'sombrero':sombrero();break;
  case 'floculenta':floculenta();break;
  case 'barrada':barrada();break;
  case 'anular':anular();break;
  case 'irregular':marea(false);break;
  case 'pareja':marea(true);break;
  case 'lente':lente();break;
  default:espiral();
 }
 // Vetas de absorción en la cara interior de cada brazo. Se interrumpen
 // a distinta escala para evitar una línea continua alrededor del núcleo.
 for(const {x,y,ux,uy,ancho,luz} of puntos){
  const d=ancho*(.4+.49*ruido());
  nube(x-ux*d,y-uy*d,ancho*(.19+.56*azar()),'#0b0d20',luz*.86);
 }
 const estrellas=[centro,gas,'#cadcff','#fffbf4'];
 for(const {x,y,ux,uy,ancho,luz,color} of puntos){
  const d=ancho*(.14+.53*ruido());
  const cx=x+d*ux,cy=y+d*uy;
  nube(cx,cy,ancho*(.1+azar()*.48),color,luz*.74);
  for(let k=0;k<13;k++){
   const dispersion=ancho*(k<4 ? .32 : k<9 ? 1.18 : 3.8);
   const ex=cx+ruido()*dispersion,ey=cy+ruido()*dispersion;
   const r=.31+azar()**4*1.29;
   if(r>1.36&&k<7)nube(ex,ey,3+azar()*3,color,.9*luz);
   ctx.globalAlpha=luz*(.54+.46*azar());
   ctx.fillStyle=estrellas[k%4];
   ctx.fillRect(ex,ey,r,r);
  }
 }
 if(forma==='sombrero'){
  nube(0,0,63,centro,.84);
  nube(0,0,34,centro,.71);
  nube(0,0,13,'#fff9e9',.93);
  // El polvo de la cara próxima tapa la parte inferior del bulbo.
  for(let x=-131;x<=131;x+=1.5){
   const y=17*Math.sqrt(1-(x/132)**2)+ruido()*2.7+.8*Math.sin(.32*x);
   nube(x,y,6+4*azar(),'#080c1c',.47+.12*ruido());
   nube(x,y+7+2*ruido(),4+3*azar(),gas,.2);
  }
  return;
 }
 if(forma==='irregular'){
  nube(-29,-18,16,'#ffccc4',.75);
  nube(18,0,14,'#ddfff7',.83);
  nube(52,-23,9,gas,.75);
  return;
 }
 if(forma==='lente'){
  nube(0,0,47,centro,.74);
  nube(0,0,20,'#fff6e1',.86);
  for(let x=-123;x<123;x+=2){
   const y=6+.07*x+Math.sin(x*.043)*2+ruido()*3;
   nube(x,y,7+azar()*5,'#0d0b18',.42);
  }
  return;
 }
 if(forma==='pareja'){
  for(const [x,y] of [[36,11],[-40,-12]]){
   nube(x,y,39,centro,.8);
   nube(x,y,15,'#fff9e9',.88);
  }
  return;
 }
 nube(0,0,66,centro,.29);
 nube(0,0,34,centro,.46);
 ctx.globalCompositeOperation='lighter';
 nube(0,0,22,centro,.46);
 nube(0,0,8,'#fff9e9',.67);
}

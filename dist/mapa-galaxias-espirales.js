// Una misma escala de 300 unidades para las texturas del plano y del fondo.
// Se genera solo al montar cada galaxia. La vista mueve la textura ya pintada.
export function pintarDisco(ctx,{semente,bracos,volta,nevoa,gas,centro}){
 const azar=()=>((semente=(Math.imul(semente,1664525)+1013904223)>>>0)/4294967296);
 const ruido=()=>azar()+azar()+azar()-1.5;
 const fase=azar()*2*Math.PI;
 function nube(x,y,r,color,alfa){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(.32,color+'82');
  g.addColorStop(.7,color+'19');
  g.addColorStop(1,color+'00');
  ctx.globalAlpha=alfa;
  ctx.fillStyle=g;
  ctx.fillRect(x-r,y-r,2*r,2*r);
 }

 nube(0,0,148,nevoa,.36);
 nube(0,0,109,centro,.28);
 const pasos=240/bracos;
 const puntos=[],brazos=[];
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
 nube(0,0,66,centro,.29);
 nube(0,0,34,centro,.46);
 ctx.globalCompositeOperation='lighter';
 nube(0,0,22,centro,.46);
 nube(0,0,8,'#fff9e9',.67);
}

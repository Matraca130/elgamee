// El gas difuso y el frente de emisión tienen tonos distintos.
const tonos=[
 [92,55,186,252,103,153],
 [23,80,169,114,237,226],
 [66,59,182,172,186,255],
 [26,104,134,246,154,93],
 [119,45,204,237,166,255],
 [163,23,71,255,121,91],
 [19,82,146,83,251,197],
 [160,77,27,255,218,105]
];
const suave=t=>t*t*(3-2*t);
const velo=x=>1/(1+x*x);

// Ruido periódico suave. Se rota cada octava para ocultar la cuadrícula.
function ruido(campo,x,y){
 const i=Math.floor(x),j=Math.floor(y);
 const a=(j&63)*64,b=((j+1)&63)*64,l=i&63,r=(i+1)&63;
 const u=suave(x-i),v=suave(y-j);
 return (campo[a+l]*(1-u)+campo[a+r]*u)*(1-v)+(campo[b+l]*(1-u)+campo[b+r]*u)*v;
}

export function nebulosas(ctx,w,h,semilla,variante){
 const campo=new Float32Array(4096);
 for(let i=0;i<campo.length;i++){
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;
  campo[i]=semilla/2147483648-1;
 }
 const tono=tonos[variante];
 const imagen=ctx.createImageData(w,h),p=imagen.data;
 // Reservar la franja central para el tema, el cronómetro y las etiquetas.
 const ancho=Math.floor(w*.31);
 for(let j=0;j<h;j++){
  const v=(j+.5)/h;
  for(let i=0;i<2*ancho;i++){
   const derecha=i>=ancho;
   const columna=derecha?w-2*ancho+i:i;
   const x=(derecha?w-columna-.5:columna+.5)/w;
   const y=derecha?.84-v*.84:v;
   pintar(campo,x,y,derecha,variante,tono,p,4*(j*w+columna));
  }
 }
 ctx.putImageData(imagen,0,0);
}

function pintar(campo,x,y,derecha,variante,tono,p,k){
 const borde=suave(Math.min(1,(.31-x)*6.4));
 const u=x*9+(derecha?19:0),t=y*5.4;
 const a=ruido(campo,u,t);
 const c=ruido(campo,t+11,u+13);
 const f=ruido(campo,1.7*u+1.2*t+c,1.7*t-1.2*u+a);
 const m=ruido(campo,4*t-1.3*u+f,4*u+1.3*t+c);
 const n=ruido(campo,8*u-5*t+m,8*t+5*u+f);
 const s=ruido(campo,20*u+n,20*t+m);
 const pliegue=.48*f+.28*m+.16*n+.08*s;
 const X=x+.047*a+.041*pliegue+.019*c;
 const Y=y+.061*c+.054*pliegue+(derecha?.09:.07)*campo[derecha?731:1622];
 const gas=.75+.23*a+.25*c+.53*pliegue;
 let fondo,luz;
 if(variante===0){
  // Cinta de hidrógeno cruzada por un canal de polvo oscuro.
  const d=X-(derecha?.29:.43)*Y+(derecha?.018:.075)+.03*f;
  const polvo=velo((d+.013+.023*m)*43);
  fondo=velo(d*8)*(1-.93*polvo);
  luz=velo((d-.022)*52)+.36*velo((d+.05+.021*n)*76);
 }else if(variante===1){
  // La cavidad deja ver una doble pared, quebrada en la cara exterior.
  const dx=(X-(derecha?-.01:.04))*1.6,dy=Y-(derecha?.34:.52);
  const d=Math.sqrt(dx*dx+dy*dy)-.296;
  fondo=velo((d+.036)*9)*(d<0?.45+.55*velo(d*24):1);
  luz=velo(d*53)+.49*velo((d+.041+.017*f)*74);
 }else if(variante===2){
  // Filamentos finos de un velo curvado en perspectiva.
  const curva=Y-.51;
  const d=X-.068-(derecha?.47:1.28)*curva*curva;
  fondo=.72*velo((d-.046)*13);
  luz=velo(d*91)+.62*velo((d-.031-.018*m)*108)+.45*velo((d-.085+.03*f)*84);
 }else if(variante===3){
  // Pilares opacos con bordes ionizados a distintas alturas.
  const eje=X+(derecha?-.13:.16)*(Y-.5);
  const d=Math.min(
   Math.abs(eje-.065)+Math.max(0,.41-Y)*.67-.045,
   Math.abs(eje-.166)+Math.max(0,.23-Y)*.64-.036,
   Math.abs(eje-.241)+Math.max(0,.52-Y)*.68-.028
  );
  fondo=velo((Y-.48)*3.1)*(.11+.89*suave(Math.min(1,Math.max(0,38*d+.5))));
  luz=velo((d-.01)*64)*velo((Y-.42)*3.6);
 }else if(variante===4){
  // Cáscara de supernova. Las capas de gas roto se repliegan en filamentos.
  const dx=(X-(derecha?.105:.131))*1.6,dy=Y-(derecha?.49:.46);
  const d=Math.sqrt(dx*dx+dy*dy)-.21+.015*s;
  const red=Math.min(Math.abs(d+.077*f),Math.abs(d+.044*m+.057),Math.abs(d+.029*n-.051));
  fondo=.64*velo(d*11);
  luz=velo(red*129)*(.93+.51*f)+.59*velo((d+.046+.04*m)*93);
 }else if(variante===5){
  // El borde iluminado de los glóbulos rodea sus núcleos de polvo opacos.
  const z=Y-(derecha?.31:.59);
  const eje=X-.118+(derecha?.29:-.37)*z;
  const dx=eje+.017*s;
  const d=Math.min(
   (dx+.015)**2+(z*.57)**2-.0032,
   (dx-.028)**2+((z-.177)*.78)**2-.0017,
   (dx+.059)**2+((z+.147)*.86)**2-.0015
  );
  const nube=velo(eje*7)*velo(z*3.2);
  fondo=2.15*nube*suave(Math.max(0,Math.min(1,.5+d*340)));
  luz=velo((d-.0008)*590)*(.9-2*dx)+.72*nube*velo((eje+.11+.036*m)*54);
 }else if(variante===6){
  // Dos lóbulos de gas expulsado rodean una cintura de polvo inclinada.
  const z=y-(derecha?.47:.44)+.055*campo[derecha?23:29];
  const eje=(x-.138)*1.6+(derecha?.33:-.24)*z+.022*f+.012*m;
  const polo=Math.abs(z+.032*c+.017*pliegue+(derecha?-.28:.23)*eje);
  const r=Math.sqrt(eje*eje+(polo-.17)**2);
  const d=r-.145+.024*a+.01*n;
  const cintura=1-.81*velo(polo*92)*velo(eje*10);
  fondo=velo(d*8.7)*cintura;
  luz=(velo(d*68)+.43*velo((d+.06+.021*s)*58)+.9*velo(eje*41))*cintura*velo(polo*2.86);
 }else{
  // El arco de choque se abre hacia una estela doble en la dirección del flujo.
  const eje=(x-.124)*1.6+.034*pliegue+.022*c;
  const z=Y-(derecha?.16:.29);
  const d=z-6.4*eje*eje+.014*m;
  const cola=Math.abs(eje)-.076-.123*z+.037*f;
  fondo=velo((d-.089)*4.8)*velo(z*2.6);
  luz=1.22*velo(d*54)+.56*velo((d-.066-.027*n)*78)+.64*velo(cola*55)*velo((z-.36)*5);
 }
 const emision=luz*(.59+.32*m+.27*n+.21*s);
 const mezcla=Math.max(0,Math.min(1,emision*1.09+.08*fondo+.17*gas));
 p[k]=tono[0]+(tono[3]-tono[0])*mezcla;
 p[k+1]=tono[1]+(tono[4]-tono[1])*mezcla;
 p[k+2]=tono[2]+(tono[5]-tono[2])*mezcla;
 const densidad=Math.max(0,gas*(61*fondo+124*emision));
 p[k+3]=borde*densidad/(1+densidad/210);
}

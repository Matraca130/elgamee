// El observador mira hacia -Z. La posición de la estrella determina la fase,
// el reflejo en la atmósfera y las sombras del gigante sobre sus anillos.
const tau=2*Math.PI;
const sat=x=>Math.max(0,Math.min(1,x));
const gauss=x=>Math.exp(-x*x);
function generador(semilla){
 return ()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
}
let tabla;
function ruido(x,y){
 const i=Math.floor(x),j=Math.floor(y);
 let u=x-i,v=y-j;
 u*=u*(3-2*u);v*=v*(3-2*v);
 const a=(j&127)*128,b=((j+1)&127)*128,c=i&127,d=(i+1)&127;
 return (1-v)*(tabla[a+c]*(1-u)+tabla[a+d]*u)+v*(tabla[b+c]*(1-u)+tabla[b+d]*u);
}
const roca=[218,125,74], hielo=[84,164,229], oceano=[41,109,192];
const ambar=[237,192,138],glaciar=[138,155,215];

// Proyectar la esfera y el plano de partículas sobre un recorte de la textura.
// El anillo se oculta detrás del planeta y la cara nocturna sigue en sombra.
export function esfera(datos,w,h,radio,color,luz,anillos=false){
 tabla??=Float32Array.from({length:16384},generador(3179));
 const [lx,ly,lz]=luz,apertura=.295,coseno=Math.sqrt(1-apertura*apertura);
 const proyeccion=coseno*ly-apertura*lz;
 const bandas=anillos||color===hielo;
 const frio=color===glaciar;
 const escala=1/radio;
 for(let j=0,k=0;j<h;j++){
  const y=(j+.5-h/2)*escala;
  for(let i=0;i<w;i++,k+=4){
   const x=(i+.5-w/2)*escala,d=x*x+y*y;
   // Vectores del plano ecuatorial inclinado respecto de la cámara.
   const disco=x*x+(y/apertura)**2,zDisco=y*coseno/apertura;
   const z=Math.sqrt(Math.max(0,1-d));
   let r=0,g=0,b=0,a=0;
   if(d<1.24){
    const incidencia=x*lx+y*ly+z*lz;
    const borde=Math.sqrt(d)-1;
    const aire=gauss(borde*27)*sat(.52+.68*incidencia);
    a=sat(.5-borde*radio);
    if(a>0){
     const lat=y*coseno-z*apertura;
     const u=x*5+z*2.4,v=lat*7;
     const n=ruido(u*3,v*3)*.25+ruido(u,v)*.55+ruido(u*8,v*8)*.2;
     let albedo=.84+n*.26,nubes=0;
     if(bandas){
      const f=lat+.036*(n-.5)+.008*Math.sin(x*8+v*3);
      albedo+=.09*Math.cos(f*24)+.045*Math.sin(f*78)+.03*Math.cos(f*143)+.025*Math.sin(f*314);
      nubes=sat((ruido(f*23,2)-.52)*.72+(n-.46)*.3);
     }else if(color===oceano){
      nubes=sat((n-.48)*3.7+Math.abs(lat)**9);
     }else albedo+=(n-.5)*.8;
     let luzDia=Math.sqrt(Math.max(0,incidencia))*(.82+.24*z);
     if(anillos&&Math.abs(proyeccion)>.005){
      const t=(z*apertura-y*coseno)/proyeccion;
      const interseccion=(x+lx*t)**2+((y+ly*t)/apertura)**2;
      if(t>0&&interseccion>1.5&&interseccion<4.45)luzDia*=.64;
     }
     const difusa=albedo*(luzDia+.033);
     const brillo=204*nubes*luzDia;
     r=3+difusa*color[0]*(1-nubes)+brillo;
     g=5+difusa*color[1]*(1-nubes)+brillo;
     b=13+difusa*color[2]*(1-nubes)+brillo;
    }
    // Dispersión en el limbo, más intensa en la cara que mira al sol.
    if(aire>.006){
     const halo=aire*(1-a);
     a+=halo;
     const reflejo=aire*.57+halo/Math.max(a,.001);
     r+=reflejo*(color===ambar?237:94);
     g+=reflejo*171;b+=reflejo*(color===ambar?109:248);
    }
   }
   if(anillos&&disco>1.31&&disco<4.63&&(d>1||zDisco>z)){
    const distancia=Math.sqrt(disco);
    const franjas=.81+.1*Math.sin(distancia*124)+.07*Math.cos(distancia*271)+.035*Math.sin(distancia*419);
    const divisiones=1-.94*gauss((distancia-1.815)*39)-.56*gauss((distancia-2.04)*83);
    const densidad=sat((distancia-1.15)*5)*sat((2.15-distancia)*18)*franjas*divisiones;
    const opacidad=densidad*(distancia<1.8?.98:.71);
    const hacia=x*lx+y*ly+zDisco*lz;
    const sombra=hacia<0?sat((1-disco+hacia*hacia)*12):0;
    const intensidad=(1-.88*sombra)*(.82+.14*Math.sin(distancia*17)+.11*franjas);
    const alfa=a*(1-opacidad)+opacidad;
    const fondo=a*(1-opacidad)/alfa,aro=opacidad*intensidad/alfa;
    r=r*fondo+aro*(frio?175:248);
    g=g*fondo+aro*(frio?186:221);
    b=b*fondo+aro*(frio?235:180);
    a=alfa;
   }
   datos[k]=r;datos[k+1]=g;datos[k+2]=b;datos[k+3]=255*a;
  }
 }
}

function mundo(ctx,x,y,radio,color,angulo,luz,anillos=false){
 const c=Math.cos(angulo),s=Math.sin(angulo);
 const [dx,dy,dz]=luz,m=Math.hypot(dx,dy,dz);
 const direccion=[(dx*c+dy*s)/m,(dy*c-dx*s)/m,dz/m];
 const w=Math.ceil(radio*(anillos?4.32:2.24)),h=Math.ceil(radio*2.24);
 const recorte=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 if(recorte.width!==w)recorte.width=w;
 if(recorte.height!==h)recorte.height=h;
 const pincel=recorte.getContext('2d');
 if(!pincel)return;
 const imagen=pincel.createImageData(w,h);
 esfera(imagen.data,w,h,radio,color,direccion,anillos);
 pincel.putImageData(imagen,0,0);
 ctx.save();ctx.translate(x,y);ctx.rotate(angulo);
 ctx.drawImage(recorte,-w/2,-h/2);ctx.restore();
}
function velo(ctx,r,alto,tono){
 ctx.save();ctx.scale(1,alto);
 const luz=ctx.createRadialGradient(0,0,0,0,0,r);
 for(const [t,color] of tono)luz.addColorStop(t,color);
 ctx.fillStyle=luz;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
}
function estrella(ctx,azar){
 velo(ctx,84,1,[[0,'#fffce9'],[.085,'#ffca78'],[.19,'#ff8d427c'],[.46,'#f3733030'],[1,'#c5592300']]);
 velo(ctx,103,.047,[[0,'#fffbe2'],[.13,'#ffd59972'],[.44,'#ff976926'],[1,'#ff965200']]);
 // La corona tiene penachos de longitudes distintas y una aureola más fría.
 ctx.globalCompositeOperation='lighter';
 for(let j=0;j<620;j++){
  const a=azar()*tau,t=azar()**3;
  const l=6+13*t*(.63+.38*Math.sin(13*a)+.17*Math.cos(a*27));
  ctx.strokeStyle='#ffac5a';ctx.globalAlpha=.028+azar()*.072;ctx.lineWidth=.12+azar()*.43;
  ctx.beginPath();ctx.moveTo(4*Math.cos(a),4*Math.sin(a));
  ctx.lineTo(l*Math.cos(a+.046),l*Math.sin(a+.046));ctx.stroke();
 }
 ctx.globalAlpha=1;
 velo(ctx,17,1,[[0,'#fff8df'],[.35,'#ffd380'],[.46,'#fa8a3190'],[1,'#ff753000']]);
 ctx.globalCompositeOperation='source-over';
 velo(ctx,7.7,1,[[0,'#ffffff'],[.69,'#fffeec'],[.88,'#fff5c5'],[.96,'#ffdc8f'],[1,'#ffe2ad00']]);
}

export function sistemaSolar(ctx,x,y,r,angulo=0,semilla=32){
 if(!(r>0))return;
 const azar=generador(semilla),escala=r/128;
 ctx.save();ctx.translate(x,y);ctx.rotate(angulo);
 ctx.save();ctx.scale(escala,escala);
 velo(ctx,132,.24,[[0,'#ffc4847c'],[.21,'#d9926444'],[.63,'#82759436'],[1,'#45558500']]);
 // Un cinturón discontinuo en perspectiva reemplaza los trazados orbitales.
 const polvo=['#ffd6ab','#fff2db','#adbede','#a3cefc'];
 for(let i=0;i<4400;i++){
  const a=azar()*tau;
  const ancho=(azar()+azar()+azar()-1.5);
  const eje=i<2300?69+ancho*(9+5*Math.sin(3*a)):16+azar()*109;
  const px=eje*Math.cos(a),py=eje*Math.sin(a)*.315+ancho*3+azar()*2;
  const grano=.15+.85*azar()**8;
  ctx.fillStyle=polvo[i%4];
  ctx.globalAlpha=(.13+azar()*.57)*sat((127-eje)/24)*(.74+.26*Math.sin(a*9));
  ctx.fillRect(px,py,grano,grano);
 }
 ctx.globalAlpha=1;estrella(ctx,azar);ctx.restore();
 // Coordenadas proyectadas, profundidad, radio, superficie e inclinación.
 for(const [u,v,z,radio,color,giro] of [
  [-48,-18,-39,4.8,roca,.4],[22,-26,-22,6,hielo,.08],
  [-89,6,38,14.1,oceano,-.18],[-18,18,13,3.8,roca,0],
  [83,17,17,12.5,ambar,-.13],[106,-20,-45,4.8,hielo,.3]
 ])mundo(ctx,u*escala,v*escala,radio*escala,color,giro,[-u,-v,-z],color===ambar);
 ctx.restore();
}

export function sistemaExterior(ctx,r){
 mundo(ctx,r,r,r*.434,glaciar,-.41,[.84,-.49,-.35],true);
 mundo(ctx,r*.35,r*1.61,r*.087,hielo,-.25,[.84,-.49,-.35]);
}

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
const cobre=[238,136,70],jade=[61,185,168],mar=[14,88,182],piedra=[192,183,167];

// La cámara orbita una escena ortográfica. Los puntos, normales y vectores
// de luz se expresan en la misma base, con el eje Z hacia el observador.
export function camara(u,v,amplitud=1){
 const yaw=.43*u*amplitud,pitch=.265*v*amplitud;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return (x,y,z)=>{
  const fondo=z*cy-x*sy;
  return [x*cy+z*sy,y*cp-fondo*sp,y*sp+fondo*cp];
 };
}

// El perfil óptico es unidimensional. Se integra sobre la huella del píxel
// para que la división oscura de los anillos no parpadee al verlos de canto.
const muestras=1024;
const perfil=new Float32Array(2304),finos=new Float32Array(2304);
for(let i=0;i<perfil.length;i++){
 const d=i/muestras;
 const franjas=.82+.1*Math.sin(d*121)+.06*Math.cos(d*236)+.038*Math.sin(d*398);
 const juntas=1-.998*gauss((d-1.807)*39)-.7*gauss((d-2.035)*77);
 const opacidad=sat((d-1.16)*9)*sat((2.15-d)*24)*franjas*juntas*(d<1.43?.34:d<1.79?1:.7);
 perfil[i]=(perfil[i-1]||0)+opacidad;
 const arcos=.84*gauss((d-1.83)*24)+.46*gauss((d-2.016)*51)+.21*gauss((d-1.59)*10);
 finos[i]=(finos[i-1]||0)+arcos;
}
function densidad(r,huella,curva){
 const a=Math.max(0,Math.floor((r-huella)*muestras));
 const b=Math.min(curva.length-1,Math.ceil((r+huella)*muestras));
 return b<=a?0:(curva[b]-curva[a])/(b-a);
}

// Intersecciones del rayo con la esfera y el plano ecuatorial. El anillo
// recibe la sombra de la esfera y también la proyecta sobre las nubes.
export function esfera(datos,w,h,radio,color,luz,anillos=false,apertura=.295,mx=1,mz=0){
 tabla??=Float32Array.from({length:16384},generador(3179));
 const [lx,ly,lz]=luz,coseno=Math.sqrt(Math.max(0,1-apertura*apertura));
 const proyeccion=coseno*ly-apertura*lz;
 const bandas=anillos||color===hielo,frio=color===glaciar;
 const turquesa=color===jade,agua=color===mar,calido=color===ambar||color===cobre;
 const curva=turquesa?finos:perfil;
 const reflejoMar=agua?1/Math.sqrt(Math.max(.001,2+2*lz)):0;
 const escala=1/radio;
 const inverso=1/(Math.abs(apertura)<.006?.006:apertura);
 for(let j=0,k=0;j<h;j++){
  const y=(j+.5-h/2)*escala,plano=y*inverso,zDisco=plano*coseno;
  for(let i=0;i<w;i++,k+=4){
   const x=(i+.5-w/2)*escala,d=x*x+y*y;
   const disco=x*x+plano*plano;
   if(d>1.23&&(!anillos||disco>4.72||disco<1.29)){
    datos[k+3]=0;continue;
   }
   const z=Math.sqrt(Math.max(0,1-d));
   let r=0,g=0,b=0,a=0;
   if(d<1.23){
    const incidencia=x*lx+y*ly+z*lz;
    const borde=Math.sqrt(d)-1;
    a=sat(.5-borde*radio);
    if(a>0){
     // Coordenadas de la superficie, independientes del punto de vista.
     const lat=y*coseno-z*apertura,q=y*apertura+z*coseno;
     const meridiano=x*mx+q*mz,frente=q*mx-x*mz;
     const u=meridiano*5+frente*2.4,v=lat*7;
     const n=ruido(u*3,v*3)*.25+ruido(u,v)*.55+ruido(u*8,v*8)*.2;
     let albedo=.84+n*.26,nubes=0,continente=0,tormenta=0;
     if(bandas){
      let f=lat+.028*(n-.5)+.005*Math.sin(meridiano*8+v*3);
      if(turquesa&&frente>0){
       // El vórtice se ancla a un meridiano. Las bandas se desvían
       // alrededor de su ojo al pasar por el hemisferio visible.
       const px=(meridiano-.31)*4.1,py=(lat-.16)*8.6;
       const d=px*px+py*py;
       if(d<6){
        const borde=Math.sqrt(d)+(n-.5)*.34;
        f+=.105*(py-.65*px)*Math.exp(-d*.57);
        tormenta=.75*gauss((borde-.82)*3)+.40*gauss((borde-1.26)*6)-.8*gauss(borde*2.2);
       }
      }
      albedo+=.12*Math.cos(f*21)+.052*Math.sin(f*78)+.035*Math.cos(f*143)+.022*Math.sin(f*282);
      nubes=sat((ruido(f*24,2)-.47)*.82+(n-.5)*.46);
      if(frio){
       const remolino=gauss((meridiano+.32)*6)*gauss((f-.15)*18)*sat(frente*3);
       nubes+=remolino*(.53-nubes);
      }
      if(turquesa){
       albedo+=Math.min(0,tormenta);
       nubes=sat(nubes+Math.max(0,tormenta));
      }
     }else if(agua){
      // Dos escalas distintas de relieve y vapor dejan costas iluminadas
      // bajo un frente de nubes que gira con la superficie.
      const oeste=meridiano*4-frente*2,filamentos=ruido(oeste*8,v*7);
      const tierra=ruido(oeste*.8+.5*n,lat*3.7+8+filamentos*.23);
      continente=sat((tierra*.69+n*.16+filamentos*.15-.55)*13);
      const viento=ruido(oeste*2+17,v*1.7+1.4*Math.sin(meridiano*4+v));
      nubes=sat((viento*.48+n*.32+filamentos*.2-.52)*5+Math.abs(lat)**8);
     }else if(color===oceano){
      nubes=sat((n-.48)*3.7+Math.abs(lat)**9);
     }else albedo+=(n-.5)*.8;
     let dia=Math.sqrt(Math.max(0,incidencia))*(.74+.31*z);
     if(anillos&&dia&&Math.abs(proyeccion)>.005){
      const t=-lat/proyeccion;
      if(t>0){
       const d2=1+t*(t+2*incidencia);
       if(d2>1.3&&d2<4.7)dia*=1-.77*densidad(Math.sqrt(d2),escala,curva);
      }
     }
     const difusa=albedo*(dia+.033);
     const brillo=218*nubes*dia;
     r=3+difusa*color[0]*(1-nubes)+brillo;
     g=5+difusa*color[1]*(1-nubes)+brillo;
     b=13+difusa*color[2]*(1-nubes)+brillo;
     if(agua&&dia){
      const costa=difusa*continente*(1-nubes);
      const cosenoLuz=sat((incidencia+z)*reflejoMar);
      const sol=136*cosenoLuz**104*(1-continente)*(1-nubes)*dia;
      r+=costa*104+sol;g+=costa*52+sol;b+=sol-costa*97;
     }
    }
    // Dispersión en la atmósfera, más intensa hacia la estrella.
    if(borde>-.14){
     const aire=gauss(borde*31)*sat(.24+.93*incidencia);
     const halo=aire*(1-a);
     a+=halo;
     const reflejo=aire*.48+halo/Math.max(a,.001);
     r+=reflejo*(calido?237:105);
     g+=reflejo*180;b+=reflejo*(calido?109:250);
    }
   }
   if(anillos&&disco>1.29&&disco<4.72&&(d>1||zDisco>z)){
    const distancia=Math.sqrt(disco);
    const huella=escala*.49*Math.sqrt((x*x+(plano*inverso)**2)/disco);
    const opacidad=densidad(distancia,huella,curva);
    const hacia=x*lx+y*ly+zDisco*lz;
    const sombra=hacia<0?sat((1.1-disco+hacia*hacia)*4.8):0;
    const intensidad=(1-.81*sombra)*(.91+.11*Math.sin(distancia*17));
    const alfa=a*(1-opacidad)+opacidad;
    if(alfa>0){
     const fondo=a*(1-opacidad)/alfa,aro=opacidad*intensidad/alfa;
     r=r*fondo+aro*(frio?211:turquesa?168:248);
     g=g*fondo+aro*(frio?211:221);
     b=b*fondo+aro*(frio||turquesa?235:180);
     a=alfa;
    }
   }
   datos[k]=r;datos[k+1]=g;datos[k+2]=b;datos[k+3]=255*a;
  }
 }
}

function lienzo(w,h){
 const tela=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 if(tela.width!==w)tela.width=w;
 if(tela.height!==h)tela.height=h;
 return tela;
}

// Reutiliza el recorte por cuerpo. Nunca se calculan píxeles del tablero.
const recursos=new WeakMap();
function material(ctx){
 if(!recursos.has(ctx))recursos.set(ctx,{});
 return recursos.get(ctx);
}
function mundo(ctx,id,x,y,radio,color,angulo,luz,observar,anillos=false){
 const c=Math.cos(angulo),s=Math.sin(angulo),tilt=anillos&&color!==jade?.34:.17;
 const plano=Math.sqrt(1-tilt*tilt);
 const [nx,ny,nz]=observar(-s*plano,c*plano,-tilt);
 const giro=Math.atan2(-nx,ny),cos=Math.cos(giro),sen=Math.sin(giro);
 const [tx,ty,tz]=observar(c,s,0);
 const mx=tx*cos+ty*sen,mz=(-tx*sen+ty*cos)*(-nz)+tz*Math.hypot(nx,ny);
 const [dx,dy,dz]=luz,m=Math.hypot(dx,dy,dz);
 const direccion=[(dx*cos+dy*sen)/m,(dy*cos-dx*sen)/m,dz/m];
 const w=Math.ceil(radio*(anillos?4.36:2.24)),h=Math.ceil(radio*(anillos?3.22:2.24));
 const cache=material(ctx);
 let recorte=cache[id];
 if(!recorte||recorte.tela.width!==w||recorte.tela.height!==h){
  const tela=lienzo(w,h),pincel=tela.getContext('2d');
  if(!pincel)return;
  recorte=cache[id]={tela,pincel,imagen:pincel.createImageData(w,h)};
 }
 const {tela,pincel,imagen}=recorte;
 esfera(imagen.data,w,h,radio,color,direccion,anillos,-nz,mx,mz);
 pincel.putImageData(imagen,0,0);
 ctx.save();ctx.translate(x,y);ctx.rotate(giro);
 ctx.drawImage(tela,-w/2,-h/2);ctx.restore();
}

function velo(ctx,r,alto,tono){
 ctx.save();ctx.scale(1,alto);
 const luz=ctx.createRadialGradient(0,0,0,0,0,r);
 for(const [t,color] of tono)luz.addColorStop(t,color);
 ctx.fillStyle=luz;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
}
// Paletas de la fotosfera, la corona y el cinturón de polvo. La corona
// sólo se pinta al entrar en otro sistema y se conserva al mover la vista.
const estrellas=[
 ['#ffca78','#ff8d42','#f37330','#ffac5a','#ffe2ad','#ffc484','#d99264','#ffd599','#ff9769','#ffd380','#fa8a31'],
 ['#b1eaff','#449eff','#3575ed','#63d6ff','#eafaff','#a3dbff','#798aff'],
 ['#ff9d70','#fd572d','#b1321c','#ff7146','#ffb38c','#ff713e','#c95536'],
 ['#e5ddff','#9d87ff','#7850da','#c49fff','#ede8ff','#c6adff','#8484fb']
];
function estrella(ctx,azar,paleta){
 const [luz,halo,aura,rayo,borde,,,centella=luz,cola=halo,penacho=luz,corona=halo]=paleta;
 velo(ctx,84,1,[[0,'#fffce9'],[.085,luz],[.19,halo+'7c'],[.46,aura+'30'],[1,'#c5592300']]);
 velo(ctx,103,.047,[[0,'#fffbe2'],[.13,centella+'72'],[.44,cola+'26'],[1,'#ff965200']]);
 // La corona tiene penachos de longitudes distintas y una aureola más fría.
 ctx.globalCompositeOperation='lighter';
 for(let j=0;j<620;j++){
  const a=azar()*tau,t=azar()**3;
  const l=6+13*t*(.63+.38*Math.sin(13*a)+.17*Math.cos(a*27));
  ctx.strokeStyle=rayo;ctx.globalAlpha=.028+azar()*.072;ctx.lineWidth=.12+azar()*.43;
  ctx.beginPath();ctx.moveTo(4*Math.cos(a),4*Math.sin(a));
  ctx.lineTo(l*Math.cos(a+.046),l*Math.sin(a+.046));ctx.stroke();
 }
 ctx.globalAlpha=1;
 velo(ctx,17,1,[[0,'#fff8df'],[.35,penacho],[.46,corona+'90'],[1,'#ff753000']]);
 ctx.globalCompositeOperation='source-over';
 const solar=paleta===estrellas[0];
 velo(ctx,7.7,1,[[0,'#ffffff'],[.69,solar?'#fffeec':'#ffffff'],[.88,solar?'#fff5c5':borde],[.96,solar?'#ffdc8f':luz+'6a'],[1,borde+'00']]);
}

const mundos=[
 [-48,-18,-39,4.8,roca,.4],[22,-26,-22,6,hielo,.08],
 [-89,6,38,14.1,oceano,-.18],[-18,18,13,3.8,roca,0],
 [83,17,17,12.5,ambar,-.13],[-106,-31,-45,4.8,hielo,.3]
];
// Inclinación del plano orbital, apertura del cinturón y cuerpos
// con posición espacial, radio, material e inclinación de su ecuador.
const sistemas=[
 [0,.315,mundos],
 [.73,.39,[
  [-103,13,17,6,roca,-.13],[-64,-15,-35,14.4,jade,.58],
  [-5,26,69,5.2,piedra,.22],[43,-19,-44,10.2,mar,-.5],[96,9,19,13,hielo,.08]
 ]],
 [-.36,.47,[
  [-85,-18,-43,16,oceano,.32],[-31,17,42,7.5,roca,.5],
  [23,-17,-39,6,ambar,.13],[72,19,36,17.1,cobre,-.38]
 ]],
 [.18,.21,[
  [-96,11,58,12.4,mar,.13],[-56,-11,-46,6,roca,.32],
  [21,8,42,4.5,piedra,-.26],[70,-10,-56,15.4,glaciar,-.32],[109,3,21,6,hielo,.45]
 ]]
];
function polvoSolar(semilla,variante){
 const paleta=estrellas[variante],cinturon=[69,91,53,77][variante];
 const azar=generador(semilla),polvo=['#ffd6ab','#fff2db','#adbede','#a3cefc'];
 const tela=lienzo(800,300),p=tela.getContext('2d');
 p.translate(400,150);p.scale(3,3);
 velo(p,132,.24,[[0,paleta[5]+'7c'],[.21,paleta[6]+'44'],[.63,'#82759436'],[1,'#45558500']]);
 for(let i=0;i<4400;i++){
  const a=azar()*tau,ancho=azar()+azar()+azar()-1.5;
  const eje=i<2300?cinturon+ancho*(9+5*Math.sin(3*a)):16+azar()*109;
  const px=eje*Math.cos(a),py=eje*Math.sin(a)*.315+ancho*3+azar()*2;
  const grano=.15+.85*azar()**8;
  p.fillStyle=polvo[i%4];
  p.globalAlpha=(.13+azar()*.57)*sat((127-eje)/24)*(.74+.26*Math.sin(a*9));
  p.fillRect(px,py,grano,grano);
 }
 const sol=lienzo(624,522),e=sol.getContext('2d');
 e.translate(312,261);e.scale(3,3);estrella(e,azar,paleta);
 return {tela,sol,semilla,variante};
}

export function sistemaSolar(ctx,x,y,r,angulo=0,semilla=32,u=0,v=0,variante=0){
 if(!(r>0))return;
 const cache=material(ctx);
 if(!sistemas[variante])variante=0;
 const [giro,apertura,cuerpos]=sistemas[variante];
 angulo+=giro;
 if(cache.polvo?.semilla!==semilla||cache.polvo.variante!==variante)cache.polvo=polvoSolar(semilla,variante);
 const {tela,sol}=cache.polvo;
 const observar=camara(u,v,.5),escala=r/128;
 const c=Math.cos(angulo),s=Math.sin(angulo);
 const desdeOrbita=(x,y,z)=>observar(x*c-y*s,y*c+x*s,z);
 // La proyección del cinturón de polvo se obtiene de dos ejes en su plano.
 const [ax,ay]=desdeOrbita(1,0,0),[bx,by]=desdeOrbita(0,apertura/.315,Math.sqrt(1-apertura**2)/.315);
 ctx.save();ctx.translate(x,y);ctx.scale(escala/3,escala/3);
 ctx.save();ctx.transform(ax,ay,bx,by,0,0);ctx.drawImage(tela,-400,-150);ctx.restore();
 const diametro=[1,.92,.79,1.13][variante];
 ctx.scale(diametro,diametro);ctx.drawImage(sol,-312,-261);ctx.restore();
 const lista=cuerpos.map(([px,py,pz,radio,color,inclinacion],id)=>{
  const [a,b,z]=desdeOrbita(px,py,pz);
  return {a,b,z,radio,color,inclinacion,id};
 }).sort((a,b)=>a.z-b.z);
 for(const {a,b,z,radio,color,inclinacion,id} of lista){
  mundo(ctx,id,x+a*escala,y+b*escala,radio*escala,color,angulo+inclinacion,[-a,-b,-z],observar,color===ambar||color===cobre||color===jade||color===glaciar);
 }
}

// La escala se refiere al semiancho del cielo local. Las lunas pasan
// delante o detrás del gigante según la profundidad proyectada.
const exteriores=[
 [glaciar,.434,-.41,[.83,-.57,.24],[[-.58,.62,.58,.091,hielo]]],
 [cobre,.435,.47,[-.87,-.33,.32],[
  [-.68,.39,.42,.086,piedra],[.61,-.54,-.37,.064,hielo]
 ]],
 [mar,.563,.23,[.68,-.36,.59],[[.6,.45,.44,.137,piedra]]],
 [jade,.447,-.99,[.87,-.31,.42],[
  [-.64,-.52,.41,.093,roca],[.58,.39,-.44,.061,piedra],[.34,.68,.39,.048,hielo]
 ]]
];
export function sistemaExterior(ctx,r,u=0,v=0,variante=0){
 const observar=camara(u,v);
 const [color,radio,giro,estrella,lunas]=exteriores[variante]||exteriores[0];
 const luz=observar(...estrella);
 const lista=lunas.map(([a,b,c,tamano,material],id)=>{
  const [x,y,z]=observar(a,b,c);
  return {x,y,z,tamano,material,id};
 }).sort((a,b)=>a.z-b.z);
 const luna=({x,y,tamano,material,id})=>mundo(ctx,id,r*(1+x),r*(1+y),r*tamano,material,-.25,luz,observar);
 for(const satelite of lista)if(satelite.z<0)luna(satelite);
 mundo(ctx,'gigante',r,r,r*radio,color,giro,luz,observar,color!==mar);
 for(const satelite of lista)if(satelite.z>=0)luna(satelite);
}

// Em unidades do raio crítico, u = 1/r obedece u'' + u = u²/√3.
// A esfera é simétrica, então basta integrar uma vez para cada distância
// ao centro. Os dois cruzamentos do plano do disco ocorrem a π de distância.
const GIRO=.19, INCLINACAO=.206;
const PI=Math.PI, PASSOS=200, COL=2*PASSOS+2, ESCALA=512;
function trajetorias(){
 // Quatro raios críticos e espaço extra para a interpolação.
 const linhas=4*ESCALA+2;
 const mapa=new Float32Array(linhas*COL);
 const h=PI/PASSOS;
 for(let i=1;i<linhas;i++){
  let u=0,v=ESCALA/i;
  for(let j=1;j<COL;j++){
   v+=h*(u*u*.57735026919-u);
   u+=h*v;
   if(u<=0)break;
   if(u>2.598){mapa.fill(2.598,i*COL+j,(i+1)*COL);break}
   mapa[i*COL+j]=u;
  }
 }
 return mapa;
}
function raio(mapa,b,t){
 const d=b*ESCALA,x=d|0,f=d-x,y=t|0,g=t-y,i=x*COL+y;
 const a=mapa[i]*(1-g)+mapa[i+1]*g;
 const c=mapa[i+COL]*(1-g)+mapa[i+COL+1]*g;
 return 1/(a*(1-f)+c*f);
}
const gauss=x=>Math.exp(-x*x);
const limite=x=>x<0?0:x>1?1:x;
const rampa=x=>{const t=limite(x);return t*t*(3-2*t)};
const ruido=new Float32Array(65536);
for(let i=0,s=29181;i<ruido.length;i++){
 s^=s<<13;s^=s>>>17;s^=s<<5;ruido[i]=s/2147483648;
}
function gas(x,y){
 const l=Math.floor(x),m=Math.floor(y),f=rampa(x-l),g=rampa(y-m);
 const p=(l+(m<<8))&65535;
 return (ruido[p]*(1-f)+ruido[(p+1)&65535]*f)*(1-g)+
  (ruido[(p+256)&65535]*(1-f)+ruido[(p+257)&65535]*f)*g;
}
// A textura usa escalas diferentes para os filamentos em espiral e os grãos.
function fluxo(r,theta){
 if(r<.93||r>2.95)return 0;
 const l=Math.log(r),c=Math.cos(theta),s=Math.sin(theta);
 const e=gas(l*8+2*c,3*s);
 const a=l+e*.018+.017*Math.sin(theta*2+l*13);
 const b=theta+a*12;
 const fio=gas(a*29+Math.cos(b),Math.sin(b)*2)*.58+
  gas(a*65+Math.sin(b),4*Math.cos(b))*.34+
  gas(a*135+Math.sin(b)*2,8*Math.cos(b))*.31+
  gas(a*236+Math.sin(b)*2,16*Math.cos(b))*.23;
 const grumo=gas(a*89+31*c,29*s)*.27+gas(a*179+87*c,98*s)*.19;
 const turbulencia=Math.exp(1.47*fio+grumo+.4*e);
 const brilho=.36+.78*gauss((r-1.36)/.34)+.88*gauss((a-.23)/.024)+.41*gauss((a-.563)/.035);
 return turbulencia*brilho*rampa((r-.93)*4.8)*rampa((2.95-r)*.98);
}
// Duas passagens de média móvel por eixo, com custo linear no número de pixels.
function dispersao(campo,w,h,r){
 const a=new Float32Array(campo),b=new Float32Array(a.length);
 const k=1/(2*r+1);
 for(let n=0;n<2;n++){
  for(let j=0;j<h;j++){
   let soma=0,i=w*j;
   for(let x=-r;x<w;x++,i++){
    if(x+r<w)soma+=a[i];
    if(x>r)soma-=a[i-r*2-1];
    if(x>=0)b[i-r]=soma*k;
   }
  }
  for(let x=0;x<w;x++){
   let soma=0,i=x;
   for(let j=-r;j<h;j++,i+=w){
    if(j+r<h)soma+=b[i];
    if(j>r)soma-=b[i-(r*2+1)*w];
    if(j>=0)a[i-r*w]=soma*k;
   }
  }
 }
 return a;
}
// O brilho acompanha o gás no plano do disco. Para cada direção da tela,
// encontre o raio aparente da órbita usando a mesma lente da textura.
// As coordenadas estão em centésimos do raio crítico.
function orbita(tab,r){
 const pontos=[];
 for(let i=0;i<320;i++){
  const a=2*PI*(i/320+r),t=Math.atan2(INCLINACAO,Math.sin(a))*PASSOS/PI;
  let min=.12,max=3.2;
  for(let j=0;j<13;j++){
   const b=(min+max)/2;
   if(raio(tab,b,t)<r)min=b;
   else max=b;
  }
  const distancia=50*(min+max);
  pontos.push(+(distancia*Math.cos(a-GIRO)).toFixed(1),+(distancia*Math.sin(a-GIRO)).toFixed(1));
 }
 return {r,pontos};
}
export function desenharHorizonte(dados,w,h){
 const tab=trajetorias(),passo=6.4/w,luz=new Float32Array(w*h);
 const ct=Math.cos(GIRO),st=Math.sin(GIRO);
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
  const u=(i+.5-w/2)*passo,v=(j+.5-h/2)*passo,x=u*ct-v*st,y=u*st+v*ct;
  const b=Math.sqrt(x*x+y*y);
  if(b>3.2||b<.116)continue;
  const lado=x/b,t=Math.atan2(INCLINACAO,y/b),f=t*PASSOS/PI,ang=Math.atan2(lado*Math.sin(t),Math.cos(t));
  const r1=raio(tab,b,f),r2=raio(tab,b,f+PASSOS);
  const frente=fluxo(r1,ang),volta=fluxo(r2,ang+PI)*(.32+.68*gauss((b-1)/.23));
  const fotons=gauss((b-1)/.0105)*3.85+.47*gauss((b-1)/.029)+.11*gauss((b-1)/.073);
  luz[k]=(frente*1.09+volta*.72+fotons)*(1.06-.38*lado);
 }
 // A luz local preserva os fios finos. O halo distante se espalha pelas bordas.
 const perto=dispersao(luz,w,h,Math.max(1,Math.round(.027/passo)));
 const longe=dispersao(luz,w,h,Math.max(2,Math.round(.17/passo)));
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
  const u=(i+.5-w/2)*passo,v=(j+.5-h/2)*passo,x=u*ct-v*st;
  const b=Math.sqrt(u*u+v*v),margem=rampa((3.15-Math.abs(u))*2.8)*rampa((2.04-Math.abs(v))*4);
  const frio=rampa((x+.07)/1.52);
  const l=luz[k]*.69+perto[k]*.24,halo=longe[k]*.46*rampa((b+.06)*4);
  const sombra=rampa((1.5-b)*2.05);
  const a=limite(sombra+l*2+halo*5.7);
  if(a<.003||!margem)continue;
  const branco=.103*l*l;
  dados[4*k]=1+255*(1-Math.exp(-l*(1.44-1.06*frio)-branco-halo*(1.42-1.08*frio)))/a;
  dados[4*k+1]=1+255*(1-Math.exp(-l*(.59+.16*frio)-branco-halo*.60))/a;
  dados[4*k+2]=4+255*(1-Math.exp(-l*(.205+1.78*frio)-branco-halo*(.35+1.22*frio)))/a;
  dados[4*k+3]=255*a*margem;
 }
 return [1.21,1.39,1.65,1.9,2.18].map(r=>orbita(tab,r));
}
if(typeof self!=='undefined'&&typeof document==='undefined'){
 self.onmessage=({data:[largura,altura]})=>{
  const pixels=new Uint8ClampedArray(largura*altura*4);
  const orbitas=desenharHorizonte(pixels,largura,altura);
  self.postMessage({pixels,orbitas},[pixels.buffer]);
 };
}

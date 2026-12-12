// Projeção artística de um disco inclinado. O mesmo campo de luz é reutilizado
// enquanto o mapa muda. Apenas os filamentos transparentes giram na tela.
const gauss=x=>Math.exp(-x*x);
const limitar=x=>Math.min(1,Math.max(0,x));
const cor=(luz,base,alpha)=>base+255*(1-Math.exp(-luz))/alpha;
const cos=Math.cos(.19),sen=Math.sin(.19);

export function desenharHorizonte(dados,largura,altura){
 const escala=6.4/largura;
 for(let j=0,k=0;j<altura;j++){
  const v=(j+.5-altura/2)*escala;
  for(let i=0;i<largura;i++,k+=4){
   const u=(i+.5-largura/2)*escala;
   const x=u*cos-v*sen,y=u*sen+v*cos;
   const r=Math.sqrt(x*x+y*y);
   const margem=limitar((3.15-Math.abs(u))*2.6)*limitar((2.03-Math.abs(v))*3.2);
   if(!margem)continue;
   const lado=x/Math.max(r,.01),arco=Math.abs(y)/Math.max(r,.01);
   const d=r-1;
   const sombra=limitar(1-d*3.3);
   const quente=limitar(.51-.54*lado);
   const distancia=Math.abs(x),extremo=limitar((2.83-distancia)*1.21);
   const curso=Math.sqrt(Math.max(0,1-x*x*.12));
   const plano=y-.38*curso;
   const granulo=Math.sin(x*83+y*127)*Math.cos(y*211-x*47);
   let anel=0,disco=0;
   if(d>-.08&&d<1.02){
    // O lado mais distante do disco aparece como um arco acima da sombra.
    const a=arco*(y<0?1:.48);
    const h=(d-.047-.079*a)/(.044+.13*a);
    const veios=.88+.17*Math.sin(h*21+lado*6)+.09*Math.sin(h*47-lado*12)+.06*granulo;
    anel=(1.55*gauss(d/.014)+.61*gauss((d-.019)/.047)+
      gauss(h)*veios*(.59+.8*a)+.2*gauss((h-.6)/1.83))*limitar(1+d*20);
   }
   if(extremo&&Math.abs(plano)<.75){
    // Cintas estreitas e assimétricas na face que passa à frente do núcleo.
    const h=plano/(.055+.042*curso);
    const raias=.86+.19*Math.sin(h*14+x*.8)+.11*Math.sin(h*41+x*4)+.09*granulo;
    disco=extremo*(1.05-.53*gauss(x/.95))*(1.58*gauss(h)*raias+
     .42*gauss(h/2.15)+1.65*gauss((h+.42)/.19)+.28*gauss((h-1.7)/.24));
   }
   const corona=.21*gauss(d/.54)*limitar(d*11)+.22*gauss((distancia-1.16)/1.12)*gauss(plano/.39);
   const luz=(anel+disco)*(.82+.34*quente);
   const brilho=luz*luz*.35;
   const alpha=margem*limitar(sombra+2.5*luz+1.6*corona);
   if(alpha<.006)continue;
   const a=alpha/margem;
   dados[k]=cor(luz*(.48+quente*1.08)+brilho+corona*(.38+quente),1,a);
   dados[k+1]=cor(luz*(.66+.09*quente)+brilho+corona*.29,1,a);
   dados[k+2]=cor(luz*(1.76-quente*1.38)+brilho+corona*1.56,6,a);
   dados[k+3]=255*alpha;
  }
 }
}

// Render único e fora da interface. O navegador recebe somente os pixels.
if(typeof self!=='undefined'&&typeof document==='undefined'){
 self.onmessage=({data:[largura,altura]})=>{
  const pixels=new Uint8ClampedArray(largura*altura*4);
  desenharHorizonte(pixels,largura,altura);
  self.postMessage(pixels,[pixels.buffer]);
 };
}

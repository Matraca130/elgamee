// Coordenadas do disco antes da inclinação. A semente fixa o sentido,
// as nuvens e as estrelas quando o céu é redesenhado.
export function espiral(ctx,x,y,r,angulo,semilla){
 if(!(r>0))return;
 let estado=Math.imul(semilla|0,0x9e3779b1)^((semilla%1)*4294967296);
 function sorteio(){
  estado=(Math.imul(estado,1664525)+1013904223)>>>0;
  return estado/4294967296;
 }
 const ruido=()=>sorteio()+sorteio()+sorteio()-1.5;
 const fase=sorteio()*Math.PI*2;
 const abertura=(sorteio()<.5?1:-1)*(3.42+sorteio()*.92);
 const inclinacao=.58+sorteio()*.13;
 const opacidade=ctx.globalAlpha;
 ctx.save();
 ctx.translate(x,y);
 ctx.rotate(angulo);
 ctx.scale(r/150,r/150);
 ctx.globalCompositeOperation='lighter';

 function luz(px,py,raio,cor,a){
  const g=ctx.createRadialGradient(px,py,0,px,py,raio);
  g.addColorStop(0,cor);
  g.addColorStop(.38,cor+'79');
  g.addColorStop(1,cor+'00');
  ctx.fillStyle=g;
  ctx.globalAlpha=a*opacidade;
  ctx.fillRect(px-raio,py-raio,raio*2,raio*2);
 }
 ctx.save();
 ctx.scale(1,inclinacao);
 luz(0,0,150,'#454fba',.31);
 luz(0,0,93,'#7965d3',.15);
 ctx.restore();

 const estrelas=['#b1d2ff','#99aaff','#dacbff','#ffecde'];
 for(let braco=0;braco<4;braco++){
  const inicio=fase+braco*Math.PI/2;
  const comprimento=.82+.16*sorteio();
  const forca=braco%2 ? .72 : 1;
  // Espiral logarítmica com pequenas variações de densidade e largura.
  for(let i=0;i<80;i++){
   const t=(i+sorteio())/80;
   const d=.043+comprimento*t;
   const a=inicio+abertura*Math.log1p(3.7*d)+.05*Math.sin(16*d+inicio)+.02*Math.cos(32*d);
   const px=142*d*Math.cos(a);
   const py=142*d*Math.sin(a)*inclinacao;
   const largura=4+16*d;
   const intensidade=forca*(.5+.5*sorteio())*(1-t*t*t)*Math.min(1,d*4.5);
   luz(px,py,largura*(1.15+sorteio()*.72),braco%2?'#ad65ff':'#5279ff',.12*intensidade);
   // Uma faixa estreita de estrelas jovens acompanha o lado interno.
   const faixa=1-.085*(1+Math.sin(9*d+inicio));
   luz(px*faixa,py*faixa,largura*.56,'#c3d8ff',.21*intensidade);
   if(i%4===0){
    luz(px+ruido()*largura,py+ruido()*largura*inclinacao,largura*.78,
        sorteio()<.24?'#ff82d2':'#6ad4ff',.4*intensidade);
   }
   for(let j=0;j<9;j++){
    const espalhar=largura*(j<5 ? .53 : 2.15);
    const ex=px+ruido()*espalhar;
    const ey=py+ruido()*espalhar*inclinacao;
    const tamanho=.36+sorteio()**4*1.16;
    const cor=estrelas[Math.floor(sorteio()*estrelas.length)];
    if(tamanho>1.4)luz(ex,ey,3.5,cor,.38*intensidade);
    ctx.globalAlpha=opacidade*intensidade*(.35+.65*sorteio());
    ctx.fillStyle=cor;
    ctx.fillRect(ex,ey,tamanho,tamanho);
   }
  }
 }
 // Bojo mais arredondado que o disco, em tons quentes.
 ctx.scale(1,.82);
 luz(0,0,41,'#ff9543',.69);
 luz(0,0,21,'#ffab53',.68);
 luz(0,0,9,'#fff7c4',.92);
 ctx.restore();
}

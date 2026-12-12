// O disco é pintado de frente uma vez. Cada moldura inclina o plano enquanto
// só a textura interna gira, de modo que o eixo da galáxia permanece estável.
const discos=[
 {lado:328,semente:137,bracos:2,volta:3.38,nevoa:'#6874fe',gas:'#72caff',centro:'#ffd9ac'},
 {lado:264,semente:509,bracos:3,volta:-2.63,nevoa:'#8750e9',gas:'#c299ff',centro:'#aef5ff'}
];

function pintar(ctx,{semente,bracos,volta,nevoa,gas,centro}){
 const sortear=()=>((semente=Math.imul(semente,1664525)+1013904223>>>0)/4294967296);
 const desvio=()=>sortear()+sortear()+sortear()-1.5;
 const pi=Math.PI;
 const escala=ctx.canvas.width/300;
 ctx.setTransform(escala,0,0,escala,150*escala,150*escala);
 function brilho(x,y,r,cor,luz){
  const aura=ctx.createRadialGradient(x,y,0,x,y,r);
  aura.addColorStop(0,cor);
  aura.addColorStop(.37,cor+'6b');
  aura.addColorStop(1,cor+'00');
  ctx.globalAlpha=luz;ctx.fillStyle=aura;
  ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 brilho(0,0,146,nevoa,.31);
 // A espiral logarítmica orienta o gás e as estrelas. Faixas de poeira no
 // lado interno e concentrações irregulares separam os braços perto do núcleo.
 for(let i=0;i<bracos;i++){
  const inicio=i*2*pi/bracos;
  for(let j=0;j<200;j++){
   const t=(j+1)/200,r=7+118*t;
   const a=inicio+volta*Math.log(t+.122)+.074*Math.sin(13*t+2*i);
   const x=r*Math.cos(a),y=r*Math.sin(a);
   const forca=(1-t*t)*(.71+.29*Math.sin(33*t+2*i));
   const largura=6+14*t;
   brilho(x,y,largura*2.18,nevoa,.043*forca);
   brilho(x+desvio()*largura,y+desvio()*largura,3+sortear()*largura,gas,.24*forca);
   brilho(x*.91,y*.91,largura*.38,'#0a0d26',.16*forca);
   for(let k=0;k<11;k++){
    const dispersao=k<6?largura:largura*2.5;
    const px=x+desvio()*dispersao,py=y+desvio()*dispersao;
    const tamanho=.32+sortear()**5*1.32;
    if(tamanho>1.51&&k<6){
     brilho(px,py,6,k%3?gas:centro,.8*forca);
     if(k===2){
      ctx.fillStyle='#fffffe';ctx.globalAlpha=forca*.76;
      ctx.fillRect(px-3,py,7,.58);ctx.fillRect(px,py-5,.65,11);
     }
    }
    ctx.globalAlpha=forca*(.45+.55*sortear());
    ctx.fillStyle=k%4===0?centro:k%3===0?gas:'#f2f6ff';
    ctx.fillRect(px,py,tamanho,tamanho);
   }
  }
 }
 brilho(0,0,52,centro,.5);
 brilho(0,0,23,centro,.93);
 ctx.globalCompositeOperation='lighter';
 brilho(0,0,9,'#fff8ed',.86);
 // O gás se dissipa antes da borda quadrada da textura, inclusive ao girar.
 ctx.globalCompositeOperation='destination-in';
 ctx.globalAlpha=1;
 const borda=ctx.createRadialGradient(0,0,105,0,0,149);
 borda.addColorStop(0,'#fff');borda.addColorStop(1,'#fff0');
 ctx.fillStyle=borda;ctx.fillRect(-150,-150,300,300);
}

export function galaxiasMapa(capa){
 capa.setAttribute('aria-hidden','true');
 const doc=capa.ownerDocument;
 for(const disco of discos){
  const tela=doc.createElement('canvas');
  tela.width=tela.height=disco.lado*3;
  const ctx=tela.getContext('2d');
  if(!ctx)continue;
  pintar(ctx,disco);
  const moldura=doc.createElement('div');
  moldura.style.width=disco.lado+'px';
  moldura.append(tela);capa.append(moldura);
 }
 let x,y,curto;
 return (centro,compacto)=>{
  if(x!==centro.x||y!==centro.y){
   x=centro.x;y=centro.y;
   capa.style.transform='translate('+x+'px,'+y+'px)';
  }
  if(curto!==compacto){
   curto=compacto;
   capa.classList.toggle('galaxias-compactas',compacto);
  }
 };
}

export const BROTO_PADRAO='vivo';

// As variantes históricas só são escolhidas explicitamente no treino.
export function varianteBroto(valor){
 return valor==='b100'||valor==='b115'||valor==='atual' ? valor : BROTO_PADRAO;
}
export function varianteEstilete(crista='base', comparacao=null, hepatica=false){
 return !hepatica && crista==='base' ? varianteBroto(comparacao) : null;
}
export function enquadrarBroto(variante,loc,pose){
 const reduzido=loc?.reduzido;
 const inclinar=reduzido?0:(loc?.giro??0);
 const intensidade=loc?.intensidade??0;
 const aceleracao=reduzido?0:(loc?.impulsoVisual??0);
 const altura=reduzido?0:-1.9*intensidade+aceleracao*2.8;
 // O apoio não herda a oscilação vertical nem o deslocamento de recuo do sprite.
 const sombra=Math.max(0,Math.min(1,.65+((pose?.y??0)+altura)*.044));
 return {tamanho:variante==='b115'||variante==='vivo'?1.15:1,inclinar,atraso:reduzido?0:(loc?.lateral??0)*intensidade,
  altura,sombra,aceleracao};
}
export function desenharChaoBroto(ctx,x,y,s,loc,estado){
 const {sombra,aceleracao}=estado;
 const oval=(xx,yy,rx,ry,alpha)=>{
  ctx.beginPath();ctx.ellipse(xx,yy,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle='rgba(52,21,40,'+alpha+')';ctx.fill();
 };
 ctx.save();
 oval(x,y,s*(36-sombra*7),s*(8-sombra*3),.17+sombra*.20);
 oval(x,y+.7*s,s*15,s*3,.13+sombra*.16);
 const pulso=Math.abs(aceleracao);
 if(!loc?.reduzido&&pulso>.16){
  const dx=loc?.rastroX??0,dy=loc?.rastroY??0;
  ctx.translate(x-dx*s*23,y-dy*s*9);ctx.rotate(Math.atan2(dy*.40,dx));
  ctx.beginPath();ctx.moveTo(-22*s,-3*s);ctx.quadraticCurveTo(-10*s,-5*s,4*s,-3*s);
  ctx.moveTo(-27*s,3*s);ctx.quadraticCurveTo(-13*s,s,-2*s,2*s);
  ctx.strokeStyle='rgba(255,206,189,'+Math.min(.48,pulso*.52)+')';
  ctx.lineWidth=2*s;ctx.lineCap='round';ctx.stroke();
 }
 ctx.restore();
}

export async function carregarBrotoB(){
 const atlas=new Image();atlas.src=new URL('./influenza-broto-b.webp',import.meta.url);
 try{await atlas.decode();}catch{return null;}
 return atlas.naturalWidth===768&&atlas.naturalHeight===352?atlas:null;
}
export function vistaBroto(loc){
 const graus=Math.atan2(Math.abs(loc?.olharX??.6),loc?.olharY??.8)*180/Math.PI;
 const angulos=[0,23,45,90,135,180];
 const i=angulos.reduce((melhor,v,n)=>Math.abs(v-graus)<Math.abs(angulos[melhor]-graus)?n:melhor,0);
 return {i,desvio:graus-angulos[i]};
}
// Atlas deduplicado: uma única pintura por frame; olhos jamais atravessam a nuca.
export function desenharBrotoB(ctx,atlas,loc,pose,variante){
 if(!atlas||(variante!=='b100'&&variante!=='b115'))return false;
 const {i,desvio}=vistaBroto(loc);
 const e=enquadrarBroto(variante,loc,pose);
 const modulo=.64*e.tamanho*(1-.07*Math.min(1,Math.abs(desvio)/23));
 ctx.save();ctx.translate(0,40+e.altura);ctx.rotate(e.inclinar*.15);
 ctx.transform(1,0,.10*e.atraso+.10*Math.sin(desvio*Math.PI/180),1,0,0);
 ctx.drawImage(atlas,(i%4)*192,Math.floor(i/4)*176,192,176,-96*modulo,-155*modulo,192*modulo,176*modulo);
 ctx.restore();
 return true;
}

const vistasVivas=Object.freeze([0,15,30,45,60,90,135,180]);
export function vistaBrotoVivo(loc){
 const rumo=Math.atan2(Math.abs(loc?.olharX??.6),loc?.olharY??.8)*180/Math.PI;
 const i=vistasVivas.reduce((a,g,b)=>Math.abs(g-rumo)<Math.abs(vistasVivas[a]-rumo)?b:a,0);
 return {i,delta:(rumo-vistasVivas[i])*Math.PI/180};
}

export function gestoBrotoVivo(loc,pose){
 const suave=loc?.reduzido;
 const acao=loc?.acao??'idle';
 const impulso=suave?0:Math.min(1,Math.max(-1,(loc?.impulsoVisual??0)*2.2));
 const carga=suave?0:loc?.intensidade??0;
 const direita=(loc?.ladoVisual??loc?.lado??1);
 const curva=suave?0:Math.min(1,Math.max(-1,loc?.giro??0))*direita;
 const fase=(loc?.fase??0)*Math.PI*2;
 const onda=suave?0:Math.sin(fase-.65)*carga;
 const voo=acao==='idle'||acao==='move';
 const preparar=acao==='shoot'?(pose.pulso??0)*(1-(pose.boca??0)):0;
 const soltar=acao==='shoot'?pose.boca??0:0;
 const esquiva=suave||acao!=='dash'?0:Math.max(0,Math.min(1,((pose.sx??1)-.95)*2.7));
 const impacto=suave||acao!=='hurt'?0:pose.olhos??0;
 return {baixo:voo?3.3*Math.abs(impulso)-2.1*carga+onda*.7:0,
  giro:voo ? .15*curva+.10*impulso+.018*onda:0,
  lag:voo ? .052*onda+.13*curva+.10*impulso:0,
  sx:1+.085*esquiva-.043*preparar+.04*soltar+.045*impacto,
  sy:1-.105*esquiva+.08*preparar-.035*soltar-.057*impacto};
}
export function desenhoBrotoVivo(ctx,atlas,loc,pose){
 if(!atlas)return false;
 const {i,delta}=vistaBrotoVivo(loc);
 const g=gestoBrotoVivo(loc,pose);
 const e=enquadrarBroto('vivo',loc,pose);
 const escala=.64*e.tamanho;
 const seno=Math.sin(delta);
 ctx.save();
 ctx.translate(0,40+g.baixo);
 ctx.rotate(g.giro);
 ctx.transform(g.sx*(1-.10*Math.abs(seno)),0,g.lag+.17*seno,g.sy,0,0);
 ctx.drawImage(atlas,(i%4)*192,Math.floor(i/4)*176,192,176,-96*escala,-155*escala,192*escala,176*escala);
 ctx.restore();
 return true;
}
export async function carregarBrotoVivo(){
 const atlas=new Image();atlas.src=new URL('./influenza-broto-vivo.webp',import.meta.url);
 try{await atlas.decode();}catch{return null;}
 return atlas.naturalWidth===768&&atlas.naturalHeight===352?atlas:null;
}

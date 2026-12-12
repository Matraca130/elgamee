// Onda de conclusão em pixels CSS, independente do zoom do mapa.
const volta=2*Math.PI;
const unidade=x=>Math.max(0,Math.min(1,x));
const suavizar=x=>{const s=unidade(x);return s*s*(3-2*s)};
const ruido=i=>((Math.sin(i*19.733+1.18)*15342.37)%1+1)%1;
const granulos=Array.from({length:60},(_,i)=>({
 angulo:volta*(i+ruido(i)*.9)/60,atraso:ruido(i+63)*.14,
 impulso:.45+ruido(i+127)*.64,tamanho:.5+ruido(i+194)*1.55,
 curva:(ruido(i+257)-.5)*.16
}));

export function fasePlasma(t,inicio,fim){
 const u=unidade(t);
 const frente=1-(1-u)**2.75;
 return {raio:inicio+(fim-inicio)*frente,
  forca:suavizar(u/.045)*(1-suavizar((u-.24)/.76)),
  largura:(fim-inicio)*(.035+.052*Math.sin(Math.PI*u))};
}

// As três cristas partilham a ondulação maior. Os filamentos mais finos
// avançam em sentidos opostos, sem sortear posições novas a cada quadro.
function cristas(ctx,t,raio,largura,forca,escala){
 const n=256,tempo=t*volta;
 const paths=[new Path2D(),new Path2D(),new Path2D()];
 for(let i=0;i<n;i++){
  const a=i*volta/n;
  const onda=.43*Math.sin(5*a+tempo)+.26*Math.sin(9*a-1.6*tempo)+.19*Math.cos(14*a+tempo*2.2);
  const dobra=2.4*Math.sin(a*6+tempo)+1.3*Math.cos(11*a-tempo);
  const x=Math.cos(a),y=Math.sin(a);
  for(let j=0;j<3;j++){
   const fase=(j===1?-1:1)*tempo*(2+j)+j*2.7;
   const fio=.22*Math.sin(19*a+dobra+fase)+.13*Math.sin(33*a-dobra-fase)+.065*Math.cos(57*a+2*fase);
   const r=raio+largura*(onda+fio-j*.35+.32*j*Math.sin(7*a-fase*.45));
   if(i===0)paths[j].moveTo(x*r,y*r);else paths[j].lineTo(x*r,y*r);
  }
 }
 for(const path of paths)path.closePath();
 ctx.lineJoin='round';
 function linha(path,width,color,alpha){
  ctx.globalAlpha=forca*alpha;ctx.lineWidth=width*escala;
  ctx.strokeStyle=color;ctx.stroke(path);
 }
 const [principal,fio,rastro]=paths;
 linha(principal,25,'#896fff',.13);
 linha(principal,13,'#91dfff',.28);
 linha(principal,6,'#c8faff',.48);
 linha(principal,2.6,'#fff',1);
 linha(fio,5,'#8edfff',.34);
 linha(fio,1.45,'#f8ffff',.94);
 linha(rastro,1.1,'#e0dfff',.78);
}
function faiscas(ctx,t,inicio,fim,escala){
 ctx.lineCap='round';
 for(const [i,g] of granulos.entries()){
  const idade=unidade((t-g.atraso)/(.73+g.impulso*.12));
  const brilho=suavizar(idade*10)*(1-suavizar((idade-.18)/.82));
  if(!brilho)continue;
  const raio=inicio+(fim-inicio)*g.impulso*(1-(1-idade)**3.6);
  const a=g.angulo+g.curva*idade,x=Math.cos(a),y=Math.sin(a);
  const cauda=g.tamanho*escala*(1+14*(1-idade)**3);
  ctx.globalAlpha=brilho*.85;
  ctx.lineWidth=g.tamanho*escala;
  ctx.strokeStyle=i%4?'#f7ffff':'#a7edff';
  ctx.beginPath();ctx.moveTo(x*(raio-cauda),y*(raio-cauda));ctx.lineTo(x*raio,y*raio);ctx.stroke();
  if(i%6===0&&brilho>.001){
   const d=g.tamanho*escala*brilho;
   ctx.save();ctx.translate(x*raio,y*raio);ctx.rotate(a*.37);
   const luz=ctx.createRadialGradient(0,0,0,0,0,10*d);
   luz.addColorStop(0,'#fff');luz.addColorStop(.27,'#b9eeff88');luz.addColorStop(1,'#7bafff00');
   ctx.fillStyle=luz;ctx.fillRect(-10*d,-10*d,20*d,20*d);
   ctx.beginPath();ctx.moveTo(-5*d,0);ctx.lineTo(5*d,0);ctx.moveTo(0,-7*d);ctx.lineTo(0,7*d);
   ctx.lineWidth=escala;ctx.stroke();ctx.restore();
  }
 }
}

export function desenharPlasma(ctx,t,inicio,fim){
 const {raio,forca,largura}=fasePlasma(t,inicio,fim);
 if(!forca)return;
 const escala=Math.max(.56,Math.min(1.32,fim/288));
 ctx.save();ctx.globalCompositeOperation='lighter';
 // Centro transparente, borda branca e halo frio. O retrato permanece visível.
 const ext=raio+largura*3.1;
 const aura=ctx.createRadialGradient(0,0,Math.max(0,raio-largura*5),0,0,ext);
 for(const [k,cor] of [[0,'#a486ff00'],[.32,'#917bff25'],[.52,'#88dfff54'],[.61,'#efffff99'],[.7,'#a3deff40'],[1,'#6abaff00']]){
  aura.addColorStop(k,cor);
 }
 ctx.globalAlpha=forca;ctx.fillStyle=aura;ctx.fillRect(-ext,-ext,2*ext,2*ext);
 cristas(ctx,t,raio,largura,forca,escala);
 const eco=suavizar((t-.09)*8)*(1-suavizar((t-.19)/.53));
 if(eco>0)cristas(ctx,t+.14,inicio+(raio-inicio)*.7,largura*.65,eco*.48,escala*.62);
 faiscas(ctx,t,inicio,fim,escala);
 ctx.restore();
}

let parar;
export function ondaBranca(board,alvo,dialog=null){
 const ativo=()=>board.classList.contains('fx-active')&&!board.classList.contains('fx-hidden')&&!document.hidden;
 if(!alvo||!ativo())return;
 const area=dialog||board,rect=alvo.getBoundingClientRect();
 if(!rect.width||!area.clientWidth)return;
 parar?.();
 const inicio=Math.max(10,rect.width*(dialog ? .32 : .47));
 const alcance=dialog?Math.min(rect.width*1.14,110):Math.min(375,Math.max(128,Math.min(area.clientWidth,area.clientHeight)*.43));
 const fim=Math.max(inicio+70,alcance);
 const lado=Math.ceil(2*(fim+Math.max(28,(fim-inicio)*.31)));
 const pixels=Math.min(1800,Math.ceil(lado*Math.max(1.25,devicePixelRatio||1)));
 const tela=document.createElement('canvas');
 tela.width=tela.height=pixels;
 tela.className='fx-plasma';tela.setAttribute('aria-hidden','true');
 tela.style.width=tela.style.height=lado+'px';
 const ctx=tela.getContext('2d');if(!ctx)return;
 // Debaixo dos ramos no mapa. No catálogo, o diálogo tem sua própria camada.
 area.insertBefore(tela,dialog?null:board.querySelector('#plane'));
 let frame,start;
 function limpar(){
  cancelAnimationFrame(frame);tela.remove();
  document.removeEventListener('visibilitychange',limpar);
  if(parar===limpar)parar=null;
 }
 function animar(timestamp){
  start??=timestamp;
  const t=(timestamp-start)/(dialog?840:1150);
  if(t>=1||!ativo()||!alvo.isConnected||(dialog&&!dialog.open)){limpar();return}
  const orig=area.getBoundingClientRect(),r=alvo.getBoundingClientRect();
  const x=r.left+r.width/2-orig.left-area.clientLeft-lado/2;
  const y=r.top+r.height/2-orig.top-area.clientTop-lado/2;
  tela.style.transform='translate('+x+'px,'+y+'px)';
  ctx.setTransform(pixels/lado,0,0,pixels/lado,pixels/2,pixels/2);
  ctx.clearRect(-lado/2,-lado/2,lado,lado);
  desenharPlasma(ctx,t,inicio,fim);
  frame=requestAnimationFrame(animar);
 }
 parar=limpar;
 document.addEventListener('visibilitychange',limpar);
 frame=requestAnimationFrame(animar);
}

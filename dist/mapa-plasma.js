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

// Estrelas com núcleo branco e halo da cor da etapa, sem cobrir o retrato.
function estrela(ctx,x,y,r,cor){
 if(r<.1)return;
 ctx.save();ctx.translate(x,y);
 const luz=ctx.createRadialGradient(0,0,0,0,0,2*r);
 luz.addColorStop(0,cor+'ee');luz.addColorStop(.32,cor+'77');luz.addColorStop(1,cor+'00');
 ctx.fillStyle=luz;ctx.fillRect(-2*r,-2*r,4*r,4*r);
 ctx.beginPath();ctx.moveTo(0,-r);
 for(let i=0;i<4;i++){
  ctx.quadraticCurveTo(.08*r,-.08*r,r,0);
  ctx.rotate(volta/4);
 }
 ctx.fillStyle='#fffdf6';ctx.fill();ctx.restore();
}
function despertar(ctx,t,r){
 const progresso=1-(1-t)**3;
 const raio=r*(.46+.42*progresso);
 ctx.globalAlpha=suavizar(t*9)*(1-suavizar((t-.18)/.66));
 ctx.strokeStyle='#ffb23d';ctx.lineWidth=r*.075;
 ctx.beginPath();ctx.arc(0,0,raio,0,volta);ctx.stroke();
 ctx.strokeStyle='#fff2be';ctx.lineWidth=r*.022;ctx.stroke();
 for(let i=0;i<11;i++){
  const u=unidade((t-ruido(i)*.16)/.83);
  const a=-.83+i*volta/11,dist=r*(.54+(.32+.24*ruido(i+8))*(1-(1-u)**3));
  const brilho=suavizar(u*5)*(1-suavizar((u-.2)/.8));
  ctx.globalAlpha=brilho;
  const tamanho=i===0 ? .29 : i%3 ? .07 : .14;
  estrela(ctx,Math.cos(a)*dist,Math.sin(a)*dist-u*r*.14,r*tamanho*brilho,'#ffac39');
 }
}
function cometas(ctx,t,r){
 ctx.globalAlpha=suavizar(t*9)*(1-suavizar((t-.6)/.4));
 ctx.rotate(-.44);ctx.lineCap='round';
 const raio=r*(.75+.21*Math.sin(Math.PI*t));
 const fundo=raio*.63;
 ctx.strokeStyle='#c093ff55';ctx.lineWidth=r*.023;
 ctx.beginPath();ctx.ellipse(0,0,raio,fundo,0,0,volta);ctx.stroke();
 for(let i=0;i<2;i++){
  const a=i*Math.PI+volta*(1-(1-t)**1.45)*.87;
  const cauda=2.2*suavizar(t*5);
  const cor=i?'#a078ff':'#e69bff';
  for(let j=0;j<16;j++){
   const p=(j+1)/16,b=a-cauda*(1-p);
   ctx.beginPath();ctx.ellipse(0,0,raio,fundo,0,b-cauda/16,b);
   ctx.lineWidth=r*p*.092;ctx.strokeStyle=cor+'55';ctx.stroke();
   ctx.lineWidth=r*p*.035;ctx.strokeStyle=i?'#996bff':'#d697ff';ctx.stroke();
  }
  estrela(ctx,raio*Math.cos(a),fundo*Math.sin(a),r*.18,cor);
 }
}
export function desenharNivel(ctx,nivel,t,inicio,fim){
 if(t<=0||t>=1)return;
 if(nivel===3){desenharPlasma(ctx,t,inicio,fim);return}
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(nivel===1)despertar(ctx,t,fim);
 if(nivel===2)cometas(ctx,t,fim);
 ctx.restore();
}

export function celebrarNivel(board,nivel,boton,contador,dialog){
 const retrato=boton?.closest('.ce-nombre')?.querySelector('img');
 let alvo=boton||contador;
 if(retrato){
  const r=retrato.getBoundingClientRect(),vista=retrato.closest('.ce-scroll').getBoundingClientRect();
  if(r.width&&r.top>=vista.top-2&&r.bottom<=vista.bottom+2)alvo=retrato;
 }
 reproduzir(board,alvo,dialog,nivel,boton?.querySelector('svg')||contador);
}
export function ondaBranca(board,alvo,dialog=null){
 reproduzir(board,alvo,dialog,3);
}

let parar;
function reproduzir(board,alvo,dialog,nivel,marca){
 const ativo=()=>board.classList.contains('fx-active')&&!board.classList.contains('fx-hidden')&&!document.hidden;
 if(!alvo||!ativo())return;
 const area=dialog||board,rect=alvo.getBoundingClientRect();
 if(!rect.width||!area.clientWidth)return;
 parar?.();
 const tamanho=Math.min(rect.width,rect.height);
 const inicio=dialog?tamanho*.3:Math.max(10,rect.width*.47);
 const alcance=Math.min(375,Math.max(128,Math.min(area.clientWidth,area.clientHeight)*.43));
 // La órbita es elíptica. Los dos anillos circulares dejan libre la línea del nombre.
 const fim=dialog?Math.max(18,tamanho*[0,.59,.70,.54][nivel]):Math.max(inicio+70,alcance);
 const duracao=dialog?[0,760,940,1020][nivel]:1150;
 const lado=Math.ceil(2*(fim+Math.max(28,(fim-inicio)*.31)));
 const pixels=Math.min(1800,Math.ceil(lado*Math.max(dialog?2:1.25,devicePixelRatio||1)));
 const tela=document.createElement('canvas');
 tela.width=tela.height=pixels;
 tela.className='fx-plasma';tela.setAttribute('aria-hidden','true');
 tela.style.width=tela.style.height=lado+'px';
 const ctx=tela.getContext('2d');if(!ctx)return;
 // Debaixo dos ramos no mapa. No catálogo, o diálogo tem sua própria camada.
 area.insertBefore(tela,dialog?null:board.querySelector('#plane'));
 const pulso=marca?.animate?.([
  {transform:'scale(.64)'},{transform:'scale(1.24)',offset:.44},{transform:'scale(1)'}
 ],{duration:390,easing:'ease-out'});
 const lista=dialog&&alvo.closest('.ce-scroll'),desplazamiento=lista?.scrollTop;
 let frame,start;
 function limpar(){
  cancelAnimationFrame(frame);pulso?.cancel();tela.remove();
  document.removeEventListener('visibilitychange',limpar);
  if(parar===limpar)parar=null;
 }
 function animar(timestamp){
  start??=timestamp;
  const t=(timestamp-start)/duracao;
  if(t>=1||!ativo()||!alvo.isConnected||(dialog&&!dialog.open)||lista?.scrollTop!==desplazamiento){limpar();return}
  const orig=area.getBoundingClientRect(),r=alvo.getBoundingClientRect();
  if(!r.width||!r.height){limpar();return}
  const x=r.left+r.width/2-orig.left-area.clientLeft-lado/2;
  const y=r.top+r.height/2-orig.top-area.clientTop-lado/2;
  tela.style.transform='translate('+x+'px,'+y+'px)';
  ctx.setTransform(pixels/lado,0,0,pixels/lado,pixels/2,pixels/2);
  ctx.clearRect(-lado/2,-lado/2,lado,lado);
  desenharNivel(ctx,nivel,t,inicio,fim);
  frame=requestAnimationFrame(animar);
 }
 parar=limpar;
 document.addEventListener('visibilitychange',limpar);
 frame=requestAnimationFrame(animar);
}

import { pintarVolume } from './personagem-2d.js';

// A face fica ancorada enquanto a parte traseira da vela ganha ou perde altura.
const neutra = {x:0, y:0, sx:1, sy:1, giro:0, vela:0, recolher:0, pulso:0, baixarVela:0};
const q = (tempo, pose = {}) => ({...neutra, ...pose, tempo});

const clipes = {
  idle: {duracao:1.65, loop:true, quadros:[
    q(0), q(.55,{y:-1.8, vela:.08}), q(1.17,{y:1,vela:-.07}), q(1.65)
  ]},
  move: {duracao:.56, loop:true, quadros:[
    q(0,{giro:.025,vela:.12}), q(.18,{x:1.4,y:-2.5,giro:-.06,vela:-.13}),
    q(.39,{x:-.3,y:.7,sy:.96,vela:.2}), q(.56,{giro:.025,vela:.12})
  ]},
  dash: {duracao:.30, quadros:[
    // O corpo já entra baixo no deslize; a recuperação acontece depois.
    q(0), q(.040,{x:1.5,y:3,sx:1.10,sy:.79,vela:.16,baixarVela:.73}),
    q(.12,{x:5,y:4,sx:1.26,sy:.65,vela:.22,baixarVela:1}),
    q(.21,{x:3,y:2.6,sx:1.11,sy:.78,vela:.12,baixarVela:.59}), q(.30)
  ]},
  shoot: {duracao:.43, quadros:[
    // O tiro ergue a crista, segura o ar e recua. Não usa a pose baixa do dash.
    q(0), q(.085,{x:-3,y:-2,giro:-.065,sx:.93,sy:1.15,vela:-.24,recolher:.86,baixarVela:-.22}),
    q(.11,{x:-3,y:-2,giro:-.065,sx:.93,sy:1.15,vela:-.24,recolher:1,baixarVela:-.22}),
    q(.125,{x:-3,y:-2,giro:-.065,sx:.93,sy:1.15,vela:-.24,recolher:1,baixarVela:-.22}),
    q(.16,{x:4,sx:1.18,sy:1.06,vela:-.11,recolher:.12,pulso:1,baixarVela:-.18}),
    q(.235,{x:-2.5,y:-1,sx:.94,sy:1.10,vela:.12,pulso:.34,baixarVela:-.09}), q(.43)
  ],eventos:[{nome:'disparo',tempo:.16}]},
  hurt: {duracao:.30,quadros:[
    q(0), q(.07,{x:-4,y:-1,giro:-.17,sy:.82,vela:.17,recolher:.85}),
    q(.17,{x:1,sy:1.08,giro:.055,vela:-.09}), q(.30)
  ]}
};

function confluencia(ctx,pose,tempo,loc) {
  const eco=globalThis.AtlasElenco?.obter('04-5');
  if(!eco)return;
  const t=tempo*3.3, recolher=pose.recolher, livre=1-recolher;
  const perfil=(loc?.olharX??1)*(loc?.ladoVisual??loc?.lado??1), vertical=loc?.olharY??0;
  const axial=vertical*vertical;
  const afastar=9+26*livre;
  const x=afastar*perfil, y=4+Math.sin(t)*1.4+afastar*vertical*(.60-.14*axial);
  const base=(v,h)=>[v*perfil,h+v*vertical*.6];
  ctx.save();
  ctx.globalAlpha*=livre;
  ctx.strokeStyle='#c887e3';ctx.lineWidth=1.25;
  ctx.beginPath();
  ctx.moveTo(...base(2,-13));ctx.bezierCurveTo(...base(19,-20),...base(32,-14),x+3*perfil,y-3);
  ctx.moveTo(...base(-4,13));ctx.quadraticCurveTo(...base(17,25),x+3*perfil,y+8);
  ctx.stroke();
  ctx.restore();
  // Os ecos duplos são as próprias peças pintadas da prancha 04-5.
  const {imagem,x:sx,y:sy,w,h}=eco;
  const cx=x-2.5*recolher*perfil, abertura=livre*axial*4;
  ctx.drawImage(imagem,sx+w*.723,sy+h*.301,w*.198,h*.216,cx-5.4-abertura,y-4.5,10.8,5.8);
  ctx.drawImage(imagem,sx+w*.788,sy+h*.57,w*.204,h*.215,cx-4+3.2*livre+abertura,y+1.5+livre*(3.5-axial*2),10.8,5.8);
}

function apararFacetas(ctx) {
  ctx.beginPath();
  ctx.moveTo(-19,5);ctx.lineTo(-13,-.5);ctx.lineTo(-6,-.3);
  ctx.lineTo(-12,2.5);ctx.closePath();ctx.fillStyle='#e0efbb';ctx.fill();
  ctx.beginPath();ctx.moveTo(-12,14);ctx.lineTo(-7,13);ctx.lineTo(2,8.8);
  ctx.lineTo(9,10);ctx.strokeStyle='#365e70';ctx.lineWidth=1.1;ctx.stroke();
}

function dobra(ctx,t) {
  if(t<=.04)return;
  const r=globalThis.AtlasElenco?.obter('04-6');
  if(!r)return;
  ctx.save();
  ctx.globalAlpha*=t;
  ctx.translate(0,1.6*(1-t));
  ctx.beginPath();
  ctx.moveTo(-21,-7);ctx.bezierCurveTo(-14,-18,2,-21,6,-11);
  ctx.lineTo(9,-1);ctx.bezierCurveTo(2,-9,-9,-12,-19,-5);ctx.closePath();ctx.clip();
  ctx.drawImage(r.imagem,r.x+r.w*.062,r.y,r.w*.61,r.h*.47,-21,-18.5,30,18);
  ctx.restore();
}

function proporcaoFrontal(vertical) {
  const t=Math.max(0,Math.min(1,(vertical-.47)/.53));
  return t*t*(3-2*t);
}

function cristaDeFrente(ctx,perfil,vertical,vela,baixar) {
  const abertura=vertical*vertical;
  if(abertura<.025)return;
  ctx.save();ctx.translate(-5*perfil,0);ctx.scale(abertura,1-.60*baixar);
  const ponta=perfil*4+vela*3;
  const frente=proporcaoFrontal(vertical), alto=-17-frente*6;
  ctx.beginPath();ctx.moveTo(-11,1);ctx.quadraticCurveTo(-9,-6,ponta,alto);
  ctx.quadraticCurveTo(8,-11-frente*2,11,1);ctx.closePath();ctx.fillStyle='#75cbb0';ctx.fill();
  ctx.lineWidth=1.4;ctx.strokeStyle='#213443';ctx.stroke();
  ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(ponta,alto+1.5);ctx.lineTo(-2,-5);ctx.closePath();ctx.fillStyle='#d6ef9c';ctx.fill();
  ctx.beginPath();ctx.moveTo(-2,-5);ctx.lineTo(ponta,alto+1.5);ctx.lineTo(6,-3);ctx.closePath();ctx.fillStyle='#4b9e9b';ctx.fill();
  ctx.restore();
}

function cobrirOlhosPintados(ctx) {
  const tinta=ctx.createLinearGradient(11,-1,19,10);
  tinta.addColorStop(0,'#c9efa1');tinta.addColorStop(1,'#9cdb99');
  ctx.beginPath();ctx.moveTo(10.9,-.2);ctx.quadraticCurveTo(16,-.25,20.5,-.8);
  ctx.lineTo(22.9,1.8);ctx.quadraticCurveTo(24,7.1,19.7,8.3);
  ctx.quadraticCurveTo(14,9.2,11,6);ctx.closePath();ctx.fillStyle=tinta;ctx.fill();
}

function desenharOlhos(ctx,perfil,vertical,temper) {
  // Recolocamos a única dupla de olhos depois de projetar o corpo; fechar
  // o olho é ocluir, não deixar dois rostos semitransparentes na diagonal.
  const visivel=Math.max(0,1+vertical*1.36);
  if(visivel<=.025)return;
  const frente=proporcaoFrontal(vertical);
  const abertura=Math.min(1,Math.abs(vertical)), meio=(18.05-7.4*frente)*perfil;
  const y=4.45+vertical*4.85-9.1*frente, separacao=2.75+.38*abertura+2.45*frente;
  ctx.save();ctx.translate(meio,y);
  for (const lado of [-1,1]) {
    const x=lado*separacao, rx=2.38-lado*.35*perfil+frente*.88, ry=(2.3+frente*.58)*Math.min(1,visivel);
    ctx.beginPath();ctx.ellipse(x,0,rx,ry,0,0,Math.PI*2);
    ctx.fillStyle='#fbefbf';ctx.fill();ctx.lineWidth=.85;ctx.strokeStyle='#232c37';ctx.stroke();
    ctx.beginPath();ctx.ellipse(x+.53*perfil,.1,rx*.42,ry*(temper===0?.64:.73),0,0,Math.PI*2);
    ctx.fillStyle='#252a34';ctx.fill();
    ctx.beginPath();ctx.moveTo(x-lado*rx,-ry*.6);ctx.lineTo(x+lado*rx,-ry*.92-(temper??1)*.17);ctx.stroke();
  }
  if(frente>.28){
    ctx.globalAlpha*=Math.min(1,(frente-.28)/.38);
    ctx.beginPath();
    ctx.moveTo(-1.95,4.7);ctx.quadraticCurveTo(.2,5.2,2.05,4.5);
    ctx.strokeStyle='#324757';ctx.lineWidth=1.12;ctx.stroke();
  }
  ctx.restore();
}

// Cada vista é uma pintura completa. Nunca juntamos duas caras nem usamos
// tiras da pintura lateral para reconstruir o corpo de frente ou de costas.
const vistasVsr = typeof Image === 'function' ? new Image() : null;
if (vistasVsr) vistasVsr.src = new URL('./vsr-vistas.webp', import.meta.url).href;
export function vistaPintadaVsr(vertical) {
  const eixo=Math.min(1,Math.abs(vertical));
  const axial=eixo >= .935;
  const obliqua=eixo >= .40;
  const quadro=!obliqua?-1:vertical<0?(axial?3:2):(axial?1:0);
  const curva=eixo*eixo;
  // Mesma âncora da face na fronteira entre três quartos e axial.
  const centro=vertical>0?.5+.34*Math.sqrt(1-curva):.5+.12*Math.sqrt(1-curva);
  return {quadro,largura:50-11*curva,altura:33.5+1.8*curva,centro,
    giro:obliqua&&!axial?(eixo-.935)*-.15:0};
}

function pintarOutraVista(ctx,pose,vista) {
  const {quadro,largura,altura,giro,centro}=vista;
  if(quadro<0 || !vistasVsr?.complete || !vistasVsr.naturalWidth)return false;
  const x=quadro*128, esquerda=-largura/2, base=17;
  // A crista articula até a junção da testa. A face e a base não afundam
  // com a dobra; ambos os trechos vêm do mesmo desenho, sem transparência.
  const junta=[42,44,42,47][quadro];
  const baixa=pose.baixarVela??0;
  const topoAltura=altura*junta/96*(1-.28*Math.max(0,baixa)+.22*Math.max(0,-baixa));
  const baseAltura=altura*(96-junta)/96, corte=base-baseAltura;
  ctx.save();ctx.rotate(giro);
  // Remapeamento monótono: comprime a lateral sem espelhar faixas ou
  // mover um olho de maneira independente do resto da face.
  const ref=[.79,.5,.585,.5][quadro];
  const desvio=centro-ref;
  const mapa=u=>u+desvio*u*(1-u)/(ref*(1-ref));
  const faixas=10;
  for(let i=0;i<faixas;i++){
    const u=i/faixas,v=(i+1)/faixas, sx=x+128*u;
    const dx=esquerda+largura*mapa(u),dw=largura*(mapa(v)-mapa(u));
    const margem=i===faixas-1?0:.18;
    ctx.drawImage(vistasVsr,sx,0,128/faixas+(margem? .46:0),junta+.50,dx,corte-topoAltura,dw+margem,topoAltura+.19);
    ctx.drawImage(vistasVsr,sx,junta,128/faixas+(margem? .46:0),96-junta,dx,corte,dw+margem,baseAltura);
  }
  ctx.restore();
  return true;
}

function pintarVela(ctx,pose,aparencia) {
  const recorte=globalThis.AtlasElenco?.obter('04-4');
  if(!recorte)return false;
  const {imagem,x,y,w,h}=recorte;
  const largura=50, altura=largura*h/w, junta=.60, esquerda=-largura/2;
  const topo=-altura/2+1;
  // Cada lado usa o mesmo ponto de articulação. O olho mantém a mira ao flexionar a vela.
  const cx=esquerda+largura*junta;
  const loc=aparencia.locomocao;
  const perfil=(loc?.olharX??1)*(loc?.ladoVisual??loc?.lado??1),vertical=loc?.olharY??0;
  if (aparencia.confluence) confluencia(ctx,pose,aparencia.clock??0,loc);
  const vista=vistaPintadaVsr(vertical);
  const pintou=pintarOutraVista(ctx,pose,vista);
  const temper=aparencia.temper??viralMorphology.faces[aparencia.morph.face].intensity;
  const olhosArticulados=temper!==1 || Boolean(loc && (Math.abs(vertical)>.01 || perfil<.998));
  if(!pintou){
    cristaDeFrente(ctx,perfil,vertical,pose.vela,pose.baixarVela??0);
    pintarVolume(ctx,loc,54,42,.69,g => {
      g.save();g.translate(cx,0);
      g.transform(1,pose.vela,0,1,0,0);
      const baixar=pose.baixarVela??0;
      if (Math.abs(baixar)<.015) {
        g.drawImage(imagem,x,y,w*junta,h,-largura*junta,topo,largura*junta,altura);
      } else {
        // Aperta a borda traseira sem separar a pintura na junta com a cabeça.
        const faixas=14, larguraFaixa=largura*junta/faixas, fonteFaixa=w*junta/faixas;
        for(let i=0;i<faixas;i++){
          const t=1-(i+1)/faixas, compressao=1-.48*baixar*t*t;
          const margem=i===faixas-1?0:.22;
          g.drawImage(imagem,x+fonteFaixa*i,y,fonteFaixa+margem*w/largura,h,
            -largura*junta+larguraFaixa*i,topo*compressao,larguraFaixa+margem,altura*compressao);
        }
      }
      g.restore();
      g.drawImage(imagem,x+w*junta,y,w*(1-junta),h,cx,topo,largura*(1-junta),altura);
      if(aparencia.morph.body==='facets')apararFacetas(g);
      if(olhosArticulados)cobrirOlhosPintados(g);
      if(aparencia.confluence)dobra(g,pose.recolher);
    });
    if(olhosArticulados)desenharOlhos(ctx,perfil,vertical,temper);
  }
  if(pose.pulso>.25){
    const [px,py]=saidaVsr([25,1],loc);
    ctx.save();ctx.globalAlpha*=pose.pulso;ctx.fillStyle='#fff3be';
    ctx.beginPath();ctx.arc(px,py,1.6*pose.pulso,0,2*Math.PI);ctx.fill();ctx.restore();
  }
  return true;
}

function saidaVsr([x,y],loc) {
  const perfil=(loc?.olharX??1)*(loc?.ladoVisual??loc?.lado??1);
  return [x*perfil,y+x*(loc?.olharY??0)*.49];
}

export const modeloVsr = {
  neutra,clipes,pontos:{disparo:[25,1]},
  pontoOrientado:saidaVsr,
  inclinacao: loc => (loc?.olharY??0)*(loc?.olharX??1)*(loc?.ladoVisual??loc?.lado??1)*.30,
  desenharCamadas(ctx,pose,aparencia={}) {
    const voo=aparencia.locomocao;
    if(voo&&(voo.acao==='move'||voo.acao==='idle'||voo.acao==='shoot')){
      const carga=voo.intensidade*(voo.reduzido ? .3 : 1);
      const cauda=Math.sin(2*Math.PI*voo.fase-.75);
      const arrastoY=voo.rastroY ?? voo.direcaoY;
      pose={...pose,vela:pose.vela+carga*(arrastoY*.25+cauda*.14)};
    }
    const visual={...aparencia,morph:{...viralMorphology.defaults,...aparencia.morph},vsr:true};
    const vertical=voo?.olharY??0, frente=proporcaoFrontal(vertical);
    const lado=voo?.ladoVisual??voo?.lado??1;
    const perfil=(voo?.olharX??1)*lado;
    const oclusao=Math.min(1,Math.max(0,(-vertical-.42)/.58));
    arenaArt.drawVirus(ctx,0,0,24,visual,{
      clock:aparencia.clock??0,flash:aparencia.flash,antennaLit:aparencia.antennaLit,
      temper:aparencia.temper,corpoVsr:g=>pintarVela(g,pose,visual),
      // A janela do genoma continua visível, mas abaixo da expressão na vista frontal.
      origemNucleoVsr:[-7*perfil,3.2-7*vertical+11.4*frente+3.4*Math.max(0,vertical)*(1-frente)],
      escalaNucleoVsr:[(.61-.27*frente)*(1-oclusao),(.57-.26*frente)*(1-oclusao)]
    });
  }
};

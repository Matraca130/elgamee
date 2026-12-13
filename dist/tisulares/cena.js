import { fichas } from './catalogo.js';

function imagemNavegador(url) {
  return new Promise((resolve,reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao abrir ' + url.pathname));
    img.src = url.href;
  });
}

export async function carregarCena(forma, carregar = imagemNavegador) {
  const [fundo,defesas] = await Promise.all([
    carregar(new URL(fichas[forma.id].fundo,import.meta.url)),
    carregar(new URL('./arte/defesas.webp',import.meta.url)),
    forma.carregar?.()
  ]);
  return {fundo,defesas};
}

function desenharAlvo(ctx, m, a, defesa) {
  if (a.vida <= 0 && a.sumico <= 0) return;
  const morto = a.vida <= 0;
  const fade = morto ? Math.max(0,1 - ((m.modo === 'demonstracao' ? .7 : 1.25) - a.sumico) * 4) : 1;
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha *= fade;
  ctx.translate(a.x,a.y);
  ctx.fillStyle = '#30162269';
  ctx.beginPath(); ctx.ellipse(0,11,22,6.4,0,0,Math.PI*2); ctx.fill();
  if (a.aviso > 0) {
    ctx.save();ctx.rotate(Math.atan2(a.ataqueY,a.ataqueX));
    ctx.fillStyle = '#ffd99b55'; ctx.strokeStyle = '#ffdf9a';
    ctx.lineWidth = 1.5;ctx.beginPath();
    ctx.moveTo(5,-6);ctx.lineTo(43,-6);ctx.lineTo(52,0);ctx.lineTo(43,6);ctx.lineTo(5,6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
  }
  const fase = m.reduzido ? 0 : Math.sin(m.tempo * (a.salto ? 17 : 3.4) + a.id * 1.7);
  const recuo = m.reduzido ? 0 : a.acerto / .16;
  ctx.save();
  const lado = a.direcao > 0 ? -1 : 1;
  ctx.scale(lado,1);
  ctx.rotate(recuo * .18 - Math.min(1,a.aviso * 3) * .1);
  const largura = [53,61,57][a.variante];
  const h = largura * .75;
  ctx.drawImage(defesa,a.variante*256,0,256,192,-largura/2,12-h+fase*.55-recuo*3,largura,h);
  ctx.restore();
  if (a.vida > 0 && a.vida < a.maxVida && m.modo !== 'demonstracao') {
    ctx.fillStyle = '#241522bc';ctx.fillRect(-13,16,26,2.5);
    ctx.fillStyle = '#f4c68c';ctx.fillRect(-13,16,26*a.vida/a.maxVida,2.5);
  }
  ctx.restore();
}

export function pintarMundo(ctx,m,r,{mira = false, estilo = 'alvo'} = {}) {
  const w = m.largura, h = m.altura;
  const f = r.fundo;
  const ratio = w/h, proporcao = f.width/f.height;
  const sw = Math.min(f.width,f.height*ratio), sh = Math.min(f.height,f.width/ratio);
  // A arena hepática é quadrada: conservar as duas bordas laterais na janela de combate.
  ctx.drawImage(f,proporcao > ratio ? (f.width-sw)/2 : 0,(f.height-sh)/2,sw,sh,0,0,w,h);
  const j = m.jogador;
  const pintarHeroi = () => {
    ctx.save();
    if (j.ferido > .3 && !m.reduzido) ctx.globalAlpha = .76 + .24*Math.cos(j.ferido*27);
    m.forma.desenhar(ctx,m,m.estado);
    ctx.restore();
  };
  if (mira) {
    const alcance = m.forma.id === 'trichinella' ? (m.tracos.has('fibra-elastica') ? 108 : 65) : 132;
    globalThis.atlasControls?.drawAim(ctx,j,j.mira,{offset:32,reach:alcance,style:estilo});
  }
  let pintou = false;
  for (const alvo of [...m.alvos].sort((a,b) => a.y - b.y)) {
    if (!pintou && j.y < alvo.y) { pintarHeroi(); pintou = true; }
    desenharAlvo(ctx,m,alvo,r.defesas);
  }
  if (!pintou) pintarHeroi();
  ctx.save();m.forma.desenharEfeitos?.(ctx,m,m.estado);ctx.restore();
}

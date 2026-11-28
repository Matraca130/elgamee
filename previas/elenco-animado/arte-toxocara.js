const ink = '#352230';
const neutra = { x: 0, y: 0, giro: 0, sx: 1, sy: 1, curva: 0, olhos: 0 };
const q = (tempo, ajustes = {}) => ({ ...neutra, ...ajustes, tempo });
const idle = q(0);
const clipes = {
  idle: { duracao: 1.4, loop: true, quadros: [idle, q(.55, { y: -1, curva: .19 }), q(.88, { olhos: .94 }), q(1.02), q(1.4)] },
  move: { duracao: .5, loop: true, quadros: [
    q(0, { giro: .1, curva: -.7 }), q(.23, { y: -2, sx: 1.06, sy: .94, curva: .73 }), q(.5, { giro: .1, curva: -.7 })
  ] },
  dash: { duracao: .24, quadros: [idle, q(.08, { x: 5, giro: .14, sx: 1.3, sy: .73, curva: -.9 }), q(.24)] },
  hurt: { duracao: .28, quadros: [idle, q(.073, { x: -4, giro: -.21, sx: .83, sy: 1.13, olhos: .94 }), q(.28)] },
  shoot: { duracao: .36, quadros: [
    idle, q(.105, { x: -6, sx: .84, sy: 1.16, curva: -.8, olhos: .28 }),
    q(.15, { x: 6, sx: 1.24, sy: .79, giro: .12, curva: 1 }), q(.36)
  ], eventos: [{ nome: 'disparo', tempo: .15 }] }
};

const apoio = { y: 1, giro: .09, sx: 1.02, sy: .98 };
const clipesOvo = {
  ...clipes,
  move: { duracao: .52, loop: true, quadros: [
    q(0, apoio),
    q(.078, { x: -1.2, y: 2.3, giro: -.085, sx: 1.055, sy: .91 }),
    q(.144, { x: .8, y: -3.9, giro: .17, sx: .976, sy: 1.055 }),
    q(.234, { x: 2, y: -8.5, giro: .37 }),
    q(.329, { x: 1.8, y: -4.3, giro: .46 }),
    q(.385, { x: 1, y: 2.1, giro: .24, sx: 1.075, sy: .91 }),
    q(.447, { x: .4, y: .4, giro: .13, sx: 1.02, sy: .98 }),
    q(.52, apoio)
  ] },
  dash: { duracao: .24, quadros: [
    idle, q(.06, { x: -1, giro: .18, sx: 1.04, sy: .96 }),
    q(.12, { x: 5, y: -5, giro: .46 }), q(.24)
  ] },
  hurt: { duracao: .28, quadros: [
    idle, q(.073, { x: -5, y: -3, giro: -.24, olhos: .94 }), q(.28)
  ] },
  shoot: { ...clipes.shoot, quadros: [
    idle, q(.105, { x: -4, giro: -.19, olhos: .28 }),
    q(.15, { x: 5, giro: .26, sx: 1.04, sy: .96 }), q(.36)
  ] }
};

function preencher(ctx, cor, linha = ink, grossura = 2.5) {
  ctx.fillStyle = cor;
  ctx.fill();
  if (linha) {
    ctx.strokeStyle = linha;
    ctx.lineWidth = grossura;
    ctx.stroke();
  }
}

function oval(ctx, x, y, rx, ry, cor, linha, grossura, giro = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
  preencher(ctx, cor, linha, grossura);
}

function olhos(ctx, x, y, piscar) {
  for (const dx of [-4.5, 4.5]) {
    const h = 4.8 * (1 - piscar * .82);
    oval(ctx, x + dx, y, 3.7, h, '#fff5c7', ink, 1.3);
    if (h > 2) oval(ctx, x + dx + 1, y + .5, 1.3, h * .57, ink, null);
  }
}

function olhosOvo(ctx, piscar) {
  const altura = 2.75 * (1 - piscar * .8);
  for (const x of [-.4, 8.6]) {
    oval(ctx, x, -4.5, 2.55, altura, '#edc58f', ink, 1.25);
    if (altura > 1.4) oval(ctx, x + .6, -4.3, 1.15, altura * .64, ink, null);
  }
}

function cascaFosca(ctx, madura) {
  oval(ctx, 0, 0, 20, 25, madura ? '#d99c62' : '#dc984f', ink, 3, .16);
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(-22, 12);
  ctx.bezierCurveTo(-1, 15, 12, 1, 13, -24);
  ctx.lineTo(29, -17);
  ctx.lineTo(25, 29);
  ctx.lineTo(-19, 29);
  ctx.closePath();
  preencher(ctx, '#ac6446', null);
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.bezierCurveTo(-16, -14, -9, -22, 1, -23);
  ctx.lineTo(5, -19);
  ctx.lineTo(-3, -15);
  ctx.lineTo(-7, -10);
  ctx.lineTo(-12, -9);
  ctx.closePath();
  preencher(ctx, madura ? '#f1c982' : '#f4bf75', null);
  ctx.restore();
}

function desenharOvo(ctx, pose, madura, ovo) {
  if (ovo === 'a') {
    const cor = ctx.createLinearGradient(-16, -19, 11, 20);
    cor.addColorStop(0, madura ? '#f4d88e' : '#ffe1a0');
    cor.addColorStop(.52, '#d78f57');
    cor.addColorStop(1, '#844b43');
    oval(ctx, 0, 0, 20, 25, cor, ink, 3, .16);
    oval(ctx, -5, -5, 13.2, 15.3, '#ffe29d76', '#ffebad', 1.25, .18);
  } else cascaFosca(ctx, madura);
  for (const [x, y] of [[-12,-15],[12,-12],[16,2],[9,16],[-9,15],[-15,7]]) {
    oval(ctx, x, y, 1.6, 2.2, '#834b44a5', null);
  }
  if (madura) {
    ctx.beginPath();
    ctx.moveTo(8, 7);
    ctx.bezierCurveTo(11, 21, -14, 15, -10, 2);
    ctx.bezierCurveTo(-8, -9, 4, -7, 5, 1 + pose.curva);
    ctx.strokeStyle = '#7a4449';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#f8c288';
    ctx.stroke();
  }
  if (ovo === 'a') olhos(ctx, 3, -4, pose.olhos);
  if (ovo === 'b') olhosOvo(ctx, pose.olhos);
}

function desenharLarva(ctx, pose) {
  ctx.beginPath();
  ctx.moveTo(-34, 15 + pose.curva * 7);
  ctx.bezierCurveTo(-18, 21, -16, 2 + pose.curva * 4, -7, 0);
  ctx.bezierCurveTo(3, -2, 5, 9, 12, 4);
  ctx.bezierCurveTo(16, 1, 12, -8, 21, -13);
  ctx.bezierCurveTo(30, -17, 39, -8, 33, 1);
  ctx.bezierCurveTo(28, 9, 27, 15, 17, 18);
  ctx.bezierCurveTo(4, 23, 0, 12, -9, 14);
  ctx.bezierCurveTo(-17, 16, -27, 25, -34, 15 + pose.curva * 7);
  ctx.closePath();
  const cor = ctx.createLinearGradient(6, -16, 7, 23);
  cor.addColorStop(0, '#ffdea3');
  cor.addColorStop(.55, '#e8a87a');
  cor.addColorStop(1, '#a95a62');
  preencher(ctx, cor);
  ctx.beginPath();
  ctx.moveTo(-21, 15);
  ctx.bezierCurveTo(-12, 7, -5, 3, 7, 10);
  ctx.strokeStyle = '#ffdcaac8';
  ctx.lineWidth = 2;
  ctx.stroke();
  olhos(ctx, 23, -6, pose.olhos);
}

export function desenharAdaptacao(ctx, adaptacao, larva = false) {
  if (!adaptacao) return;
  ctx.save();
  ctx.translate(larva ? 3 : -3, larva ? 10 : 13);
  if (adaptacao === 'folha') {
    oval(ctx, -5, 1, 9, 4.6, '#94bd65', '#365a42', 2, .46);
    oval(ctx, 3, 1, 4.5, 9, '#b4cf76', '#365a42', 2, .79);
  } else {
    oval(ctx, 0, 0, larva ? 13 : 16, 3.5, '#f5b553', '#8b573c', 1.8, -.12);
  }
  ctx.restore();
}

// Coordenadas proporcionais dos olhos originais nas duas pinturas sem acessórios.
const olhosPintados = [
  [[.543,.488,.077,.078],[.854,.468,.054,.073]],
  [[.675,.476,.053,.054],[.762,.468,.034,.052]]
];
const cascasSemOlhos = new Map();

function cascaSemOlhos(recorte, fase) {
  if (cascasSemOlhos.has(fase)) return cascasSemOlhos.get(fase);
  const {imagem,x,y,w,h} = recorte;
  const casca = document.createElement('canvas');
  casca.width = w;
  casca.height = h;
  const g = casca.getContext('2d');
  g.drawImage(imagem,x,y,w,h,0,0,w,h);
  let pixels;
  try { pixels = g.getImageData(0,0,w,h); } catch {}
  if (!pixels?.data) {
    cascasSemOlhos.set(fase,null);
    return null;
  }
  const cor = pixels.data;
  for (const [cx,cy,rx,ry] of olhosPintados[fase]) {
    const esquerda = Math.floor((cx-rx)*w), direita = Math.ceil((cx+rx)*w);
    for (let j = Math.floor((cy-ry)*h); j <= (cy+ry)*h; j++) {
      for (let i = esquerda+1; i < direita; i++) {
        const d = Math.hypot((i/w-cx)/rx, (j/h-cy)/ry);
        if (d >= 1) continue;
        const a = Math.min(1,(1-d)*9), t = (i-esquerda)/(direita-esquerda);
        for (let c = 0; c < 3; c++) {
          const k = (j*w+i)*4+c;
          const fundo = cor[(j*w+esquerda)*4+c]*(1-t) + cor[(j*w+direita)*4+c]*t;
          cor[k] += (fundo-cor[k])*a;
        }
      }
    }
  }
  g.putImageData(pixels,0,0);
  cascasSemOlhos.set(fase,casca);
  return casca;
}

function ovoPintado(ctx,pose,fase,ovo) {
  const recorte = globalThis.AtlasElenco?.obter(fase ? '03-2' : '03-1');
  if (ovo === 'a' || !recorte) {
    desenharOvo(ctx,pose,Boolean(fase),ovo);
    return;
  }
  const {imagem,x,y,w,h} = recorte, altura = 50, largura = altura*w/h;
  const semOlhos = ovo === 'c' || pose.olhos >= .03 ? cascaSemOlhos(recorte,fase) : null;
  if ((ovo === 'c' || pose.olhos >= .03) && !semOlhos) {
    desenharOvo(ctx,pose,Boolean(fase),ovo);
    return;
  }
  ctx.drawImage(imagem,x,y,w,h,-largura/2,-altura/2,largura,altura);
  if (ovo === 'b' && pose.olhos < .03) return;
  ctx.save();
  const piscar = ovo === 'c' ? 1 : pose.olhos;
  ctx.globalAlpha *= piscar;
  ctx.drawImage(semOlhos,-largura/2,-altura/2,largura,altura);
  if (ovo === 'b') {
    for (const [cx,cy,rx] of olhosPintados[fase]) {
      const px = (cx-.5)*largura, py = (cy-.5)*altura, r = rx*largura*.66;
      ctx.beginPath();ctx.moveTo(px-r,py);ctx.quadraticCurveTo(px,py+.9,px+r,py-.3);
      ctx.strokeStyle = '#623519';ctx.lineWidth = .9;ctx.stroke();
    }
  }
  ctx.restore();
}

let recorteFolha;
function pinturaLarva(adaptacao) {
  if (adaptacao !== 'folha') return globalThis.AtlasElenco?.obter('03-3');
  if (recorteFolha) return recorteFolha;
  const r = globalThis.AtlasElenco?.obter('03-4');
  if (!r) return null;
  // Na pintura 03-4 há um traço de cenário solto abaixo da cauda.
  const tela = document.createElement('canvas'); tela.width = r.w; tela.height = r.h;
  const g = tela.getContext('2d');
  g.beginPath();g.moveTo(0,0);g.lineTo(r.w,0);g.lineTo(r.w,r.h*.858);
  g.lineTo(r.w*.74,r.h*.858);g.lineTo(r.w*.515,r.h);g.lineTo(0,r.h);g.closePath();g.clip();
  g.drawImage(r.imagem,r.x,r.y,r.w,r.h,0,0,r.w,r.h);
  recorteFolha = {imagem:tela,x:0,y:0,w:r.w,h:r.h};
  return recorteFolha;
}

function larvaPintada(ctx,pose,adaptacao,locomocao) {
  const recorte = pinturaLarva(adaptacao);
  if (!recorte) {
    desenharLarva(ctx,pose);
    desenharAdaptacao(ctx,adaptacao,true);
    return;
  }
  const {imagem,x,y,w,h} = recorte;
  const altura = 49, largura = altura*w/h, junta = Math.round(h*.42), escala = altura/h;
  const topo = -altura/2, esquerda = -largura/2;
  let caudaX = 0;
  if (locomocao) {
    // Cada faixa começa onde a anterior termina, da cabeça apoiada à cauda livre.
    const fase = locomocao.fase * Math.PI * 2, peso = locomocao.intensidade;
    const amplitude = (locomocao.reduzido ? 2.8 : 8.6) * peso;
    const contracao = locomocao.acao === 'shoot' && !locomocao.reduzido ? pose.curva*4.2 : 0;
    const onda = t => amplitude*t*Math.sin(fase-1.6*Math.PI*t) + contracao*t*t;
    const faixas = 8;
    let anterior = 0, desvio = 0;
    for (let i=1; i<=faixas; i++) {
      const t = i/faixas, fim = Math.round(h*t), proximo = onda(t);
      const inclinacao = (proximo-desvio)/((fim-anterior)*escala);
      // Uma margem subpixel evita frestas de antialiasing entre os quadriláteros.
      const borda = i === faixas ? 0 : Math.min(.65/escala,h-fim);
      ctx.save();
      ctx.translate(desvio,topo+anterior*escala);
      ctx.transform(1,0,inclinacao,1,0,0);
      ctx.drawImage(imagem,x,y+anterior,w,fim-anterior+borda,esquerda,0,largura,(fim-anterior+borda)*escala);
      ctx.restore();
      anterior=fim; desvio=proximo;
    }
    caudaX = onda(.76);
  } else {
    ctx.drawImage(imagem,x,y,w,junta,esquerda,topo,largura,junta*escala);
    ctx.save();ctx.translate(0,topo+junta*escala);
    ctx.transform(1,0,pose.curva*.29,1,0,0);
    ctx.drawImage(imagem,x,y+junta,w,h-junta,esquerda,0,largura,(h-junta)*escala);
    ctx.restore();
  }
  if (adaptacao === 'sulco') {
    ctx.save();ctx.translate(-6+caudaX,10);
    desenharAdaptacao(ctx,adaptacao,true);
    ctx.restore();
  }
}

// As metades conservam o mesmo contorno serrilhado durante a abertura.
function eclodir(ctx,pose,ovo,progresso) {
  const abre = 1-(1-progresso)**2;
  for (const lado of [-1,1]) {
    ctx.save();
    ctx.translate(lado*abre*21,abre*6);
    ctx.rotate(lado*abre*.64);
    ctx.globalAlpha *= 1-abre;
    ctx.beginPath();
    ctx.moveTo(-2,-29);ctx.lineTo(3,-12);ctx.lineTo(-4,-4);
    ctx.lineTo(2,4);ctx.lineTo(-3,11);ctx.lineTo(2,29);
    ctx.lineTo(lado*30,29);ctx.lineTo(lado*30,-29);ctx.closePath();ctx.clip();
    ovoPintado(ctx,pose,1,ovo);
    ctx.restore();
  }
}

export const modeloToxocara = {
  neutra, clipes, pontos: { disparo: [18, -2] },
  inclinacao: loc => (loc?.olharY ?? 0)*.14,
  desenharCamadas(ctx, pose, { fase = 0, adaptacao, ovo = 'a', transicaoFase = 1, locomocao } = {}) {
    const t = Math.max(0,Math.min(1,transicaoFase));
    const gesto = locomocao && (locomocao.acao === 'move' || locomocao.acao === 'idle' || locomocao.acao === 'shoot') ? locomocao : null;
    if (fase === 2) {
      ctx.save();
      if (t<1) {
        ctx.scale(.72+.28*t,.60+.40*t);
        ctx.globalAlpha *= Math.min(1,t*3);
      }
      larvaPintada(ctx,pose,adaptacao,gesto);
      ctx.restore();
      if (t<1) eclodir(ctx,pose,ovo,t);
    } else {
      if (fase === 1 && t<1) ovoPintado(ctx,pose,0,ovo);
      ctx.save();
      if (fase === 1) ctx.globalAlpha *= t;
      ovoPintado(ctx,pose,fase,ovo);
      ctx.restore();
      desenharAdaptacao(ctx,adaptacao,false);
    }
  }
};

export const modeloLarvaToxocara = {
  ...modeloToxocara,
  pontos: {disparo:[19,-15]},
  inclinacao(loc) {
    const y = loc?.olharY ?? 0;
    return y*(y>0 ? 1.12 : .76);
  }
};
export const modeloOvoToxocara = { ...modeloToxocara, clipes: clipesOvo };

export function desenharCompanheiro(ctx,nome,x,y,{escala=1,lado=1,tempo=0,movimento=0,guarda=0,locomocao}={}) {
  ctx.save();
  const fareja = nome === 'farejo';
  const peso = locomocao ? locomocao.intensidade*(locomocao.reduzido ? .3 : 1) : movimento;
  const ciclo = Math.sin(locomocao ? locomocao.fase*2*Math.PI : tempo*(fareja?6.1:3.4));
  ctx.translate(x,y-Math.abs(ciclo)*peso*1.25*escala);
  ctx.scale(escala*lado,escala);
  if (locomocao) ctx.rotate(locomocao.olharY*(fareja ? .27 : .12));
  const recorte = globalThis.AtlasElenco?.obter(fareja?'03-5':'03-6');
  if (recorte) {
    const {imagem,x:sx,y:sy,w,h} = recorte;
    const largura = fareja?31:22, altura = largura*h/w;
    if (fareja) {
      const junta = Math.round(w*.48), meio = largura*(junta/w-.5);
      if (locomocao && peso>.01) {
        // As duas patas visíveis alternam ao redor de suas raízes. A cabeça fica inteira.
        const apoio = Math.round(h*.74), entrePatas = Math.round(w*.215);
        const unidade = largura/w;
        ctx.drawImage(imagem,sx,sy,junta,apoio,-largura/2,-altura/2,junta*unidade,apoio*unidade);
        for (const [inicio,fim,sentido] of [[0,entrePatas,1],[entrePatas,junta,-1]]) {
          ctx.save();
          ctx.translate(-largura/2+inicio*unidade,-altura/2+apoio*unidade);
          ctx.transform(1,0,ciclo*peso*sentido*.49,1,0,0);
          ctx.drawImage(imagem,sx+inicio,sy+apoio,fim-inicio,h-apoio,0,0,(fim-inicio)*unidade,(h-apoio)*unidade);
          ctx.restore();
        }
      } else ctx.drawImage(imagem,sx,sy,junta,h,-largura/2,-altura/2,largura*junta/w,altura);
      ctx.translate(meio,0);ctx.transform(1,ciclo*(.12+peso*.12),0,1,0,0);
      ctx.drawImage(imagem,sx+junta,sy,w-junta,h,0,-altura/2,largura*(1-junta/w),altura);
    } else {
      ctx.translate(0,altura/2);ctx.rotate(ciclo*(.075+.09*peso)-guarda*.22);
      ctx.scale(1+guarda*.18,1-guarda*.28);
      if (locomocao && peso>.01) {
        const junta=Math.round(h*.37), yJunta=altura*(junta/h-1);
        ctx.drawImage(imagem,sx,sy+junta,w,h-junta,-largura/2,yJunta,largura,-yJunta);
        ctx.translate(0,yJunta);
        const folha=Math.sin(locomocao.fase*2*Math.PI-.9);
        ctx.transform(1,0,(folha*.32+locomocao.direcaoX*lado*.2)*peso,1,0,0);
        ctx.drawImage(imagem,sx,sy,w,junta,-largura/2,-altura*junta/h,largura,altura*junta/h);
      } else ctx.drawImage(imagem,sx,sy,w,h,-largura/2,-altura,largura,altura);
    }
  } else companheiroReserva(ctx,nome,0,0);
  ctx.restore();
}

function companheiroReserva(ctx,nome,x,y) {
  if (nome === 'farejo') {
    oval(ctx, x - 8, y, 4.6, 7.5, '#935847', ink, 1.6, .45);
    oval(ctx, x + 8, y, 4.6, 7.5, '#935847', ink, 1.6, -.45);
    oval(ctx, x, y, 8.8, 7.5, '#f3bc78', ink, 1.8);
    oval(ctx, x + 1, y + 3, 4.2, 2.4, '#ffead1', ink, 1.15);
    oval(ctx, x + 1.5, y + 2, 1.9, 1.3, ink, null);
  } else {
    oval(ctx, x - 4.6, y - 3, 3.9, 7.5, '#a6d17c', ink, 1.6, -.66);
    oval(ctx, x + 4.2, y - 5, 3.9, 8.2, '#bae592', ink, 1.6, .63);
    oval(ctx, x, y + 2.6, 5, 5.7, '#73a861', ink, 1.7);
  }
}

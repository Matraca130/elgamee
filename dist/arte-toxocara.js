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
    q(.105, { x: -1.4, y: 1.4, giro: .21, sx: 1.045, sy: .956 }),
    q(.20, { x: 1.8, y: -4.7, giro: .34 }),
    q(.29, { x: 2.4, y: -7.6, giro: .49 }),
    q(.39, { x: 1.6, y: 1.2, giro: .24, sx: 1.04, sy: .96 }),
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
  const pixels = g.getImageData(0,0,w,h);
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
  ctx.drawImage(imagem,x,y,w,h,-largura/2,-altura/2,largura,altura);
  if (ovo === 'b' && pose.olhos < .03) return;
  ctx.save();
  const piscar = ovo === 'c' ? 1 : pose.olhos;
  ctx.globalAlpha *= piscar;
  ctx.drawImage(cascaSemOlhos(recorte,fase),-largura/2,-altura/2,largura,altura);
  if (ovo === 'b') {
    for (const [cx,cy,rx] of olhosPintados[fase]) {
      const px = (cx-.5)*largura, py = (cy-.5)*altura, r = rx*largura*.66;
      ctx.beginPath();ctx.moveTo(px-r,py);ctx.quadraticCurveTo(px,py+.9,px+r,py-.3);
      ctx.strokeStyle = '#623519';ctx.lineWidth = .9;ctx.stroke();
    }
  }
  ctx.restore();
}

function larvaPintada(ctx,pose,adaptacao) {
  const recorte = globalThis.AtlasElenco?.obter(adaptacao === 'folha' ? '03-4' : '03-3');
  if (!recorte) {
    desenharLarva(ctx,pose);
    desenharAdaptacao(ctx,adaptacao,true);
    return;
  }
  const {imagem,x,y,w,h} = recorte;
  const altura = 49, largura = altura*w/h, junta = Math.round(h*.42), escala = altura/h;
  const topo = -altura/2, esquerda = -largura/2;
  ctx.drawImage(imagem,x,y,w,junta,esquerda,topo,largura,junta*escala);
  ctx.save();
  ctx.translate(0,topo+junta*escala);
  ctx.transform(1,0,pose.curva*.29,1,0,0);
  ctx.drawImage(imagem,x,y+junta,w,h-junta,esquerda,0,largura,(h-junta)*escala);
  ctx.restore();
  if (adaptacao === 'sulco') {
    ctx.save();ctx.translate(-6,10);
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
  desenharCamadas(ctx, pose, { fase = 0, adaptacao, ovo = 'a', transicaoFase = 1 } = {}) {
    const t = Math.max(0,Math.min(1,transicaoFase));
    if (fase === 2) {
      ctx.save();
      if (t<1) {
        ctx.scale(.72+.28*t,.60+.40*t);
        ctx.globalAlpha *= Math.min(1,t*3);
      }
      larvaPintada(ctx,pose,adaptacao);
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

export const modeloLarvaToxocara = { ...modeloToxocara, pontos:{disparo:[19,-15]} };
export const modeloOvoToxocara = { ...modeloToxocara, clipes: clipesOvo };

export function desenharCompanheiro(ctx,nome,x,y,{escala=1,lado=1,tempo=0,movimento=0,guarda=0}={}) {
  ctx.save();
  const fareja = nome === 'farejo';
  const ciclo = Math.sin(tempo*(fareja?6.1:3.4));
  ctx.translate(x,y-Math.abs(ciclo)*movimento*2*escala);
  ctx.scale(escala*lado,escala);
  const recorte = globalThis.AtlasElenco?.obter(fareja?'03-5':'03-6');
  if (recorte) {
    const {imagem,x:sx,y:sy,w,h} = recorte;
    const largura = fareja?31:22, altura = largura*h/w;
    if (fareja) {
      // Patas traseiras sustentam o corpo enquanto o focinho procura o chão.
      const junta = Math.round(w*.48), meio = largura*(junta/w-.5);
      ctx.drawImage(imagem,sx,sy,junta,h,-largura/2,-altura/2,largura*junta/w,altura);
      ctx.translate(meio,0);ctx.transform(1,ciclo*(.12+movimento*.12),0,1,0,0);
      ctx.drawImage(imagem,sx+junta,sy,w-junta,h,0,-altura/2,largura*(1-junta/w),altura);
    } else {
      ctx.translate(0,altura/2);ctx.rotate(ciclo*.075-guarda*.22);
      ctx.scale(1+guarda*.18,1-guarda*.28);
      ctx.drawImage(imagem,sx,sy,w,h,-largura/2,-altura,largura,altura);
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

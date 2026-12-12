import { Personagem2D, pintarVolume } from './personagem-2d.js';
import { carregarEstilete, desenharEstilete } from './arte-estilete.js';
import { varianteEstilete, carregarBrotoB, desenharBrotoB, carregarBrotoVivo, desenhoBrotoVivo } from './broto-piloto.js';

const tinta = '#18313b';
const pontoDisparo = [28, 11.5];
const neutra = {
  x: 0, y: 0, giro: 0, sx: 1, sy: 1,
  hastes: 0, nadadeiras: 0, olhos: 0, foco: .15, boca: 0, pulso: 0,
  recolhimento: 0, luzCrista: 0
};

const quadro = (tempo, mudancas = {}) => ({ ...neutra, ...mudancas, tempo });
const clipe = (duracao, loop, quadros, eventos) => ({ duracao, loop, quadros, eventos });

export const cristasInfluenza = {
  base: {
    name: 'Estilete I · Broto', color: '#356e67', icon: '●',
    desc: 'A forma inicial: compacta, com pontas curtas.'
  },
  jade: {
    name: 'Estilete II · Lâmina', color: '#286d55', icon: '◆',
    desc: 'A forma escolhida como referência, com aletas abertas e testa em V.'
  },
  expansao: {
    name: 'Estilete III · Talho', color: '#286d55', icon: '✦',
    desc: 'Placas mais profundas e uma silhueta alongada.'
  },
  coral: {
    name: 'Estilete IV · Serrilha', color: '#aa4b46', icon: '◒',
    desc: 'A forma final da opção A, larga e agressiva, com visor serrilhado.'
  }
};

const alternativasCrista = {
  base: ['jade'],
  jade: ['expansao'],
  expansao: ['coral'],
  coral: []
};

export function opcoesCrista(atual) {
  return (alternativasCrista[atual] ?? alternativasCrista.base)
    .map(id => ({ id, ...cristasInfluenza[id] }));
}

const clipeCrista = clipe(.62, false, [
  quadro(0),
  quadro(.11, { y: 2, giro: -.043, hastes: .14 }),
  quadro(.25, { y: 3, recolhimento: .96, nadadeiras: -.12 }),
  quadro(.29, { y: 2, recolhimento: .92, luzCrista: .82 }),
  quadro(.39, { y: -4, hastes: -.24, luzCrista: 1 }),
  quadro(.48, { y: 1.4, hastes: .13, luzCrista: .32 }),
  quadro(.62)
], [{ nome: 'encaixe-crista', tempo: .27 }]);

export function criarTrocaCrista(modelo, poseInicial = modelo.neutra) {
  const crista = { ...clipeCrista, quadros: [{ ...poseInicial, tempo: 0 }, ...clipeCrista.quadros.slice(1)] };
  const troca = new Personagem2D({ ...modelo, clipes: { ...modelo.clipes, crista } });
  troca.tocar('crista');
  return troca;
}

const clipes = {
  idle: clipe(1.9, true, [
    quadro(0), quadro(.61, { y: -4, giro: -.025, sy: 1.025, hastes: -.08, nadadeiras: -.11 }),
    quadro(1.11, { y: -1, hastes: .05 }), quadro(1.17, { y: 0, olhos: 1 }),
    quadro(1.24, { y: 1, olhos: 0 }), quadro(1.55, { y: 2.5, sx: 1.018, sy: .976, nadadeiras: .09 }),
    quadro(1.9)
  ]),
  move: clipe(.52, true, [
    quadro(0, { x: 1, y: -2, giro: .075, foco: .35, hastes: -.12, nadadeiras: -.14 }),
    quadro(.13, { x: 3, y: -6, giro: .12, sy: 1.06, foco: .35, hastes: -.24, nadadeiras: .20 }),
    quadro(.34, { x: 2, y: 2, giro: .048, sx: 1.03, sy: .94, foco: .35, hastes: .08, nadadeiras: -.34 }),
    quadro(.52, { x: 1, y: -2, giro: .075, foco: .35, hastes: -.12, nadadeiras: -.14 })
  ]),
  dash: clipe(.36, false, [
    quadro(0, { foco: .5 }),
    quadro(.08, { x: -6, y: 6, giro: -.13, sx: .82, sy: 1.04, foco: .82, hastes: .24, nadadeiras: -.35 }),
    quadro(.145, { x: 8, y: 5, giro: .12, sx: 1.37, sy: .65, foco: .9, olhos: .27, hastes: -.52, nadadeiras: .39 }),
    quadro(.23, { x: 6, y: 3, giro: .16, sx: 1.23, sy: .76, foco: .8, hastes: -.39, nadadeiras: .25 }),
    quadro(.305, { y: -3, giro: -.05, sx: .94, sy: 1.07, hastes: .14, nadadeiras: -.17 }),
    quadro(.36)
  ]),
  shoot: clipe(.49, false, [
    quadro(0),
    quadro(.122, { x: -10, y: -2, giro: -.16, sx: .85, sy: 1.105, foco: .97, hastes: .24, nadadeiras: -.22, pulso: .8 }),
    quadro(.173, { x: 8, y: -1, giro: .155, sx: 1.15, sy: .92, foco: 1, hastes: -.38, nadadeiras: .32, boca: 1, pulso: 1 }),
    quadro(.236, { x: -7, y: -2, giro: -.1, sx: .89, sy: 1.06, foco: .8, hastes: .26, nadadeiras: -.14, boca: .56 }),
    quadro(.36, { x: 2, giro: .04, sx: 1.03, sy: .97, foco: .38, hastes: -.11, nadadeiras: .13 }),
    quadro(.49)
  ], [{ nome: 'disparo', tempo: .173 }]),
  hurt: clipe(.34, false, [
    quadro(0),
    quadro(.069, { x: -9, y: -7, giro: -.23, sx: 1.13, sy: .82, olhos: .94, foco: .87, boca: .75, hastes: -.36, nadadeiras: .36, pulso: .55 }),
    quadro(.143, { x: -4, y: -1, giro: .14, sx: .91, sy: 1.12, olhos: .65, foco: .46, boca: .44, hastes: .24 }),
    quadro(.24, { x: 1, y: 1, giro: -.06, foco: .25, hastes: -.12, nadadeiras: .11 }),
    quadro(.34)
  ])
};

function pintar(ctx, preenchimento, contorno, largura = 2.5) {
  ctx.fillStyle = preenchimento;
  ctx.fill();
  if (contorno) {
    ctx.strokeStyle = contorno;
    ctx.lineWidth = largura;
    ctx.stroke();
  }
}

function elipse(ctx, x, y, rx, ry, preenchimento, contorno, largura, angulo = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angulo, 0, Math.PI * 2);
  pintar(ctx, preenchimento, contorno, largura);
}

function cauda(ctx, abertura) {
  // As três pontas se abrem com um pequeno atraso durante a arrancada.
  const pontas = [[-43,-6,-.43,1],[-48,2,.03,1.16],[-44,11,.52,.91]];
  for (const [x,y,angulo,escala] of pontas) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angulo+abertura*(1+angulo));
    ctx.scale(escala,escala);
    plano(ctx,[[3,-5],[-19,-1],[-5,10],[4,8]],'#169c92',tinta);
    plano(ctx,[[2,-4],[-16,-1],[-6,3]],'#b7e8b4');
    ctx.restore();
  }
}

function plano(ctx, pontos, cor, contorno) {
  ctx.beginPath();
  ctx.moveTo(...pontos[0]);
  for (const ponto of pontos.slice(1)) ctx.lineTo(...ponto);
  ctx.closePath();
  pintar(ctx, cor, contorno, 2.9);
}

function pontaCrista(ctx, tipo) {
  if (tipo === 'coral') {
    plano(ctx, [[-18, 4], [-9, -13], [11, -16], [25, -10], [7, -4], [-1, 7]], '#bc5146', tinta);
    plano(ctx, [[-15, 2], [-8, -12], [11, -14], [22, -10], [2, -7]], '#ffc076');
    plano(ctx, [[-15, 2], [2, -7], [22, -10], [6, -4], [-1, 4]], '#ed7a55');
    return;
  }
  plano(ctx, [[-15, -13], [14, -13], [10, -4], [-1, 6], [-10, -3]], '#286657', tinta);
  plano(ctx, [[-13, -12], [12, -12], [-1, -5]], '#aee989');
  plano(ctx, [[-13, -12], [-1, -5], [-1, 4], [-9, -4]], '#61b980');
  plano(ctx, [[-1, -5], [12, -12], [8, -5], [-1, 4]], '#3a8d70');
}

function haste(ctx, encaixe, curva, { tipo, escala, recolhimento, luz }) {
  const [x, y, angulo, comprimento] = encaixe;
  const altura = comprimento;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo + curva *.32);
  ctx.scale(1, 1 - recolhimento * .87);
  const ponta = curva * 9;
  const cor = ctx.createLinearGradient(-6, 0, 6, -altura);
  cor.addColorStop(0, '#197578');
  cor.addColorStop(.6, '#36a890');
  cor.addColorStop(1, '#a5e7b8');
  ctx.beginPath();
  ctx.moveTo(-3.8, 5);
  ctx.quadraticCurveTo(-5, -altura*.47, ponta - 2.6, -altura + 1);
  ctx.lineTo(ponta + 3.7, -altura + 1);
  ctx.quadraticCurveTo(2.8, -altura*.45, 4.5, 5);
  ctx.closePath();
  pintar(ctx, cor, tinta, 3.1);
  ctx.translate(ponta, -altura);
  ctx.rotate(curva*.56);
  // A ponta volta ao tamanho do encaixe antes da troca entre tipos de crista.
  ctx.scale(escala*(1-.82*recolhimento), escala);
  if (tipo === 'base') {
    ctx.beginPath();
    ctx.moveTo(-5, 3);
    ctx.quadraticCurveTo(-12, 1, -14, -5);
    ctx.quadraticCurveTo(-13, -12, -1, -13);
    ctx.quadraticCurveTo(11, -13, 14, -7);
    ctx.quadraticCurveTo(13, 0, 5, 3);
    ctx.closePath();
    pintar(ctx, '#35b89b', tinta, 3.1);
    elipse(ctx, -1.5, -6.4, 10.1, 3.7, '#c7f0b6', null, 0, -.08);
  } else pontaCrista(ctx, tipo);
  if (luz > 0) {
    ctx.globalAlpha *= luz;
    plano(ctx, [[2, -15], [4, -28], [8, -23], [5, -16]], '#ffdd8b');
  }
  ctx.restore();
}

function vistaDaMembrana(loc) {
  const lado = loc?.ladoVisual ?? loc?.lado ?? 1;
  // Cartas e ecos sem direção usam uma vista frontal em três quartos.
  return loc ? [Math.abs(loc.olharX ?? lado), loc.olharY ?? 0] : [.6, .8];
}

function pontoNaFace([x, y], perfil, vertical) {
  // A boca e o ponto do disparo viajam juntos. Depois da tangente,
  // o ponto de soltura continua a acompanhar a direção, mesmo atrás da casca.
  return [x * perfil, y + vertical * 5];
}

// Projetamos uma face sobre a parte visível de um volume arredondado.
// A tangente da membrana oculta a feição de trás; o olho não fica no meio do casco.
function suavizar(u) {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
}

export function projetarRostoInfluenza(perfil, vertical) {
  const rumo = Math.atan2(perfil, vertical);
  // Pose de frente desenhada com os dois olhos no mesmo eixo e a boca abaixo.
  // Interpolamos os encaixes, não duas imagens. Aos 48° começa a pose lateral intacta.
  const frontal = 1 - suavizar(rumo / (48 * Math.PI / 180));
  const misturar = (valor, alvo) => valor + (alvo - valor) * frontal;
  const olhos = [-.66, .34].flatMap((offset, i) => {
    const angulo = rumo + offset;
    const vista = Math.cos(angulo);
    if (vista <= .08) return [];
    const borda = Math.min(1, (vista - .08) / .23);
    return [{
      x: misturar(40 * Math.sin(angulo), i ? 13.5 : -13.5),
      y: misturar(-8 + vertical * 5 - 2 * (1-vista), -.5),
      // A pálpebra encurta perto do contorno, em vez de esticar um olho inteiro.
      largura: misturar((i ? 9.3 : 10.3) * (.58 + .42 * vista) * borda, 10.5),
      altura: misturar((i ? 9.2 : 10) * (.8 + .2 * borda), 10.6),
      borda, vista, inclinacao: misturar((i ? -1 : 1) * .7 + Math.sin(angulo) * .32, i ? -.66 : .66),
      pupila: misturar(.19, 0), focoBrilho: misturar(.11, i ? -.16 : .16),
    }];
  });
  const boca = Math.max(0, Math.min(1, (Math.cos(rumo - .33) - .12) / .20));
  return { olhos, boca };
}

function pesoDaFrente(perfil, vertical) {
  return vertical > 0 ? 1-suavizar((perfil-.08)/.64) : 0;
}

function rosto(ctx, { olhos, boca, foco, pulso }, temper = 1, perfil = 1, vertical = 0) {
  const face = projetarRostoInfluenza(perfil, vertical);
  const expressao = Math.max(0, Math.min(1, foco + (temper - 1) * .28));
  for (const olho of face.olhos) {
    const { x, y, largura: rx, altura: ry, borda, inclinacao, pupila, focoBrilho } = olho;
    const abertura = ry * (1 - olhos * .91);
    const inclina = (3.6 + expressao * 4) * inclinacao * borda;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-rx, -abertura * .52 - inclina);
    ctx.quadraticCurveTo(-rx * .1, -abertura * .72, rx, -abertura * .52 + inclina);
    ctx.quadraticCurveTo(rx * .64, abertura * 1.3, 0, abertura);
    ctx.quadraticCurveTo(-rx * .72, abertura * .88, -rx, -abertura * .52 - inclina);
    ctx.closePath();
    pintar(ctx, '#fff3d5', tinta, 2.2 * borda);
    if (olhos < .62 && borda > .38) {
      ctx.save();
      ctx.clip();
      elipse(ctx, rx * pupila, .5, rx * .43, abertura * .75, tinta);
      elipse(ctx, rx * focoBrilho, -abertura * .23, 1.5*borda, 1.5*borda, '#fffbee');
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-rx, -abertura * .52 - inclina - 1);
    ctx.quadraticCurveTo(-rx * .1, -abertura * .72 - 1, rx, -abertura * .52 + inclina - 1);
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 3.8 * borda;
    ctx.stroke();
    ctx.restore();
  }

  if (face.boca < .025) return;
  ctx.save();
  ctx.translate(...pontoNaFace(pontoDisparo, perfil, vertical));
  ctx.scale(face.boca, 1);
  if (boca > .13) {
    elipse(ctx, 0, 0, 3.4 + boca * 5.5, 1.4 + boca * 7, tinta, '#38615e', 1.6, -.17);
    elipse(ctx, .5, 2.5, 1.6 + boca * 2.5, 1.4, '#df9469');
    if (pulso > .72) elipse(ctx, 0, 0, 2.9 * pulso, 2 * pulso, '#ffe5a5');
  } else {
    ctx.beginPath();
    const frente = pesoDaFrente(perfil, vertical);
    ctx.moveTo(-9 + 2*frente, -.5);
    ctx.quadraticCurveTo(-3 + 3*frente, 5.5 - foco * 10.5, 4 + 3*frente, (-2 + foco * 3)*(1-frente)-.5*frente);
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 2.9;
    ctx.stroke();
  }
  ctx.restore();
}

function nucleo(ctx, pulso, aparencia) {
  const { segmented, genome, core } = aparencia ?? {};
  elipse(ctx, -12, 23, 22, 13.5, '#1b4c64', segmented?.accent ?? '#59979c', core ? 3.8 : 1.6, -.19);
  const cor = pulso > .5 ? '#fff5bc' : segmented?.color ?? genome?.color ?? '#ffacc9';
  ctx.lineWidth = 2.5 + pulso * .6;
  ctx.strokeStyle = cor;
  if (!segmented) {
    const tiras = genome?.strands ?? 1;
    for (let i = 0; i < tiras; i++) {
      const y = 22 + (i * 2 - tiras + 1) * 2.5;
      ctx.beginPath();
      ctx.moveTo(-27,y+4);
      ctx.bezierCurveTo(-19,y-10,-14,y+8,-6,y-3);
      ctx.stroke();
    }
    if (genome?.polarity) {
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = cor;
      ctx.fillText(genome.polarity, -6, 23);
    }
    return;
  }
  for (let i = 0; i < (segmented?.segments ?? 8); i++) {
    const x = -23 + (i % 4) * 7;
    const y = 20 + Math.floor(i / 4) * 6.8 - i%2*1.5;
    ctx.beginPath();
    ctx.moveTo(x - 1, y + 1.5);
    ctx.quadraticCurveTo(x - 1.7, y - 1.6, x + 1.2, y - 1.75);
    ctx.stroke();
  }
}

const hastes = [
  [-20, -24, -.49, 29], [4, -33, .015, 37], [26, -29, .52, 29],
  [-38, -13, -.94, 19], [39, -19, .92, 17]
];

function desenharCrista(ctx, crista, pose, loc) {
  const tipo = crista === 'expansao' ? 'jade' : crista;
  const indices = tipo === 'coral' ? [0, 2]
    : crista === 'expansao' ? [0, 1, 2, 3, 4]
    : [0, 1, 2];
  const lado = loc?.ladoVisual ?? loc?.lado ?? 1;
  const [perfil, vertical] = vistaDaMembrana(loc);
  for (const i of indices) {
    const [x,y,a,h] = hastes[i];
    const fundo=[-18,0,18,14,-14][i];
    const encaixe=[x*perfil+fundo*vertical*lado,y+x*vertical*.18, a*perfil+fundo*vertical*lado/48,h];
    const escala = tipo === 'coral' ? (i === 0 ? 1.18 : .8)
      : tipo === 'jade' && i !== 1 ? (i > 2 ? .61 : .83) : 1;
    haste(ctx, encaixe, pose.hastes * (1 + encaixe[0] / 120), {
      tipo, escala, recolhimento: pose.recolhimento ?? 0, luz: pose.luzCrista ?? 0
    });
  }
}

export function poseInfluenza(pose, corpo) {
  if (corpo === 'filament') return { ...pose, sx: pose.sx * .72, sy: pose.sy * 1.14 };
  return pose;
}

export function sobreporTiroAoVoo(voo, tiro, reduzido) {
  if (reduzido) {
    const aviso = { ...voo, pulso: tiro.pulso };
    if ('boca' in tiro) aviso.boca = tiro.boca;
    return aviso;
  }
  const pose = {
    ...tiro,
    x: voo.x + tiro.x, y: voo.y + tiro.y, giro: voo.giro + tiro.giro,
    sx: voo.sx * tiro.sx, sy: voo.sy * tiro.sy
  };
  for (const parte of ['hastes', 'nadadeiras', 'vela']) {
    if (parte in tiro) pose[parte] += voo[parte];
  }
  return pose;
}

function membranaFacetada(ctx) {
  ctx.beginPath();
  ctx.moveTo(-42, -9);
  ctx.lineTo(-20, -23);
  ctx.lineTo(4, -37);
  ctx.lineTo(28, -36);
  ctx.lineTo(45, -22);
  ctx.lineTo(51, 3);
  ctx.lineTo(39, 27);
  ctx.lineTo(12, 39);
  ctx.lineTo(-18, 36);
  ctx.lineTo(-44, 18);
  ctx.closePath();
}

// A projeção axial da pintura lateral perde o ombro e a luz da carapaça.
// Desenhamos aletas em profundidades distintas, com um único corpo opaco à frente.
export function volumeFrontalInfluenza(perfil, vertical) {
  return vertical > 0 ? 1-suavizar((perfil-.09)/.66) : 0;
}

function aletasFrontais(ctx, peso, perfil, pose, fused) {
  if (peso <= 0) return;
  for(const lado of [-1, 1]){
    const perto = lado === 1;
    const abertura = peso * (perto ? 1 + perfil * .36 : 1 - perfil * .42);
    // Recolhe dentro da membrana durante a virada; não some por transparência.
    ctx.save();
    ctx.translate(lado * (33 + 3 * peso), 8 + (perto ? 3 : -2) * perfil);
    ctx.scale(lado * abertura, .66 + .34 * peso);
    ctx.rotate(-.09 + pose.nadadeiras*.19);
    const cor=ctx.createLinearGradient(3,-12,16,19);
    cor.addColorStop(0, fused ? '#d29de7' : '#aee4ae');
    cor.addColorStop(.42, fused ? '#9f63bf' : '#4bb39f');
    cor.addColorStop(1, fused ? '#554172' : '#165c70');
    ctx.beginPath();
    ctx.moveTo(-4,-17);
    ctx.bezierCurveTo(10,-16,23,-7,27,-1);
    ctx.quadraticCurveTo(26,2,17,4);
    ctx.lineTo(23,13);
    ctx.quadraticCurveTo(10,16,0,23);
    ctx.quadraticCurveTo(-8,3,-4,-17);
    ctx.closePath();
    pintar(ctx,cor,tinta,3.4);
    ctx.beginPath();ctx.moveTo(4,-10);ctx.quadraticCurveTo(15,-8,22,-2);
    ctx.strokeStyle=fused?'#ead0ee':'#cfedb7';ctx.lineWidth=2.6;ctx.stroke();
    ctx.restore();
  }
}

function luzFrontal(ctx, peso, perfil, fused, facetada) {
  if(peso <= 0) return;
  ctx.save();
  // Brilhos no interior da pintura, não um segundo contorno de corpo.
  ctx.globalAlpha *= peso;
  if(facetada){membranaFacetada(ctx);ctx.clip();}
  const desvio=perfil*9;
  const luz=ctx.createLinearGradient(-22,-33,6,-7);
  luz.addColorStop(0,fused?'#f7dcf0':'#e2f6bd');
  luz.addColorStop(.6,fused?'#cf98e4':'#85d9a8');
  luz.addColorStop(1,fused?'#a76cbe':'#2ca58f');
  ctx.beginPath();
  ctx.moveTo(-35+desvio,-10);
  ctx.bezierCurveTo(-31+desvio,-27,-15+desvio,-35,1+desvio,-35);
  ctx.bezierCurveTo(16+desvio,-34,28+desvio,-24,31+desvio,-16);
  ctx.bezierCurveTo(13+desvio,-23,-7+desvio,-20,-18+desvio,-12);
  ctx.quadraticCurveTo(-29+desvio,-7,-35+desvio,-10);
  ctx.closePath();ctx.fillStyle=luz;ctx.fill();
  const sombra=ctx.createLinearGradient(0,17,4,35);
  sombra.addColorStop(0,fused?'#9462a9':'#138d89');
  sombra.addColorStop(1,fused?'#584072':'#195568');
  ctx.beginPath();ctx.moveTo(-33,17);
  ctx.bezierCurveTo(-17,26,17,26,34,15);
  ctx.bezierCurveTo(23,31,13,35,0,36);
  ctx.bezierCurveTo(-14,35,-25,31,-33,17);
  ctx.closePath();ctx.fillStyle=sombra;ctx.fill();
  ctx.restore();
}

function traco(ctx, cor, largura) {
  ctx.lineWidth = largura + 2.8;
  ctx.strokeStyle = tinta;
  ctx.stroke();
  ctx.lineWidth = largura;
  ctx.strokeStyle = cor;
  ctx.stroke();
}

function fibras(ctx, tipo, movimento) {
  const alcance = tipo === 'long' ? 13 : 6;
  const pontos = [[-43, 6],[-34, -13],[-25, -20],[-7, -30],[27, -37],[40, -24],[49, -8],[44, 23],[-29, 25]];
  for (const [i, [x, y]] of pontos.entries()) {
    const comprimento = Math.hypot(x, y);
    const dx = x / comprimento * alcance, dy = y / comprimento * alcance;
    ctx.beginPath();
    ctx.moveTo(x * .92, y * .92);
    ctx.quadraticCurveTo(x + dx * .58 + movimento * 5, y + dy * .55, x + dx, y + dy + i%2*2);
    traco(ctx, '#bfecdd', 2.2);
  }
}

function pinos(ctx,nivel,movimento) {
  const encaixes = [[-47,-8,-1.26],[42,-13,1.03],[-25,31,-2.5],[32,24,2.2],[0,39,3.07]];
  for (const [x,y,giro] of encaixes.slice(0,Math.min(nivel+1,encaixes.length))) {
    ctx.save();ctx.translate(x,y);ctx.rotate(giro+movimento*.21);
    ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(0,-10);traco(ctx,'#efb74f',3.1);
    elipse(ctx,0,-11,4.5,3.8,'#ffc967',tinta,2);
    ctx.restore();
  }
}

function ramos(ctx, na, movimento, fused) {
  const pontos = [[-36, 11, -1.77], [42, 9, 1.63], [20, 32, 2.71], [-24, 26, -2.49]];
  for (const [x, y, angulo] of pontos.slice(0, na + 1)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angulo + movimento * .4);
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.quadraticCurveTo(-3, -3, 0, -13);
    ctx.quadraticCurveTo(2, -18, 8, -21);
    ctx.moveTo(0, -13);
    ctx.quadraticCurveTo(-2, -20, -7, -21);
    traco(ctx, fused ? '#e4b4fa' : '#91f2dd', 3.9);
    ctx.restore();
  }
}

function espiral(ctx, movimento, acesa) {
  ctx.beginPath();
  ctx.moveTo(28, -31);
  ctx.bezierCurveTo(32, -47, 33 + movimento * 6, -66, 46, -65);
  ctx.bezierCurveTo(62, -64, 55, -47, 46, -51);
  ctx.quadraticCurveTo(40, -55, 48, -58);
  traco(ctx, acesa ? '#ffe4a3' : '#f1958c', 4.2);
}

export async function carregarInfluenza(fonte = new URL('./influenza-membrana.webp', import.meta.url)) {
  const membrana = new Image();
  membrana.src = fonte;
  const [estilete,brotoB,brotoVivo]=await Promise.all([carregarEstilete(),carregarBrotoB(),carregarBrotoVivo(),membrana.decode()]);
  const ressonante = document.createElement('canvas');
  ressonante.width = membrana.naturalWidth;
  ressonante.height = membrana.naturalHeight;
  const cor = ressonante.getContext('2d');
  cor.drawImage(membrana, 0, 0);
  cor.globalCompositeOperation = 'source-atop';
  cor.fillStyle = 'rgba(121,63,172,.66)';
  cor.fillRect(0, 0, ressonante.width, ressonante.height);

  return {
    neutra,
    clipes,
    arteSelecionadaDisponivel(variante) {
      return Boolean(estilete && (variante==='vivo'?brotoVivo:
        variante==='b100'||variante==='b115'?brotoB:true));
    },
    pontos: { disparo: pontoDisparo },
    pontoOrientado(ponto, loc) {
      return pontoNaFace(ponto, ...vistaDaMembrana(loc));
    },
    inclinacao(loc) {
      if (!loc) return 0;
      const arrastoY = loc.rastroY ?? loc.direcaoY;
      return (loc.olharY*.32 + arrastoY*loc.intensidade*(loc.reduzido ? .032 : .10))*loc.olharX*(loc.ladoVisual??loc.lado??1);
    },
    desenharCamadas(ctx, pose, aparencia) {
      const { morph, ha = 0, na, fused, antenna, antennaLit, defense, magnet, reserve, variation, flash,
        crista = 'base' } = aparencia ?? {};
      const voo = aparencia?.locomocao;
      if (voo && (voo.acao === 'move' || voo.acao === 'idle' || voo.acao === 'shoot')) {
        const carga = voo.intensidade*(voo.reduzido ? .32 : 1);
        const arrastoX = voo.rastroX ?? voo.direcaoX, arrastoY = voo.rastroY ?? voo.direcaoY;
        const frente = arrastoX*(voo.olharX ?? voo.lado) + arrastoY*(voo.olharY ?? 0);
        const onda = Math.sin(voo.fase*2*Math.PI-.62);
        // A raiz da crista acompanha a membrana. A ponta e a cauda cedem ao impulso.
        pose = {...pose, hastes:pose.hastes+carga*(-frente*.44+onda*.18),
          nadadeiras:pose.nadadeiras+carga*(arrastoY*.32-onda*.15)};
      }
      if (fused) elipse(ctx, 0, 0, 65, 52, '#9863af45', '#dbb2f8a0', 2.8);
      const [perfil, vertical] = vistaDaMembrana(voo);
      if(estilete && !aparencia?.hepatic){
        // Os efeitos equipados continuam nas mesmas vagas; o novo desenho é visual.
        if(ha)pinos(ctx,ha,pose.hastes);
        if(morph?.surface&&morph.surface!=='float')fibras(ctx,morph.surface,pose.hastes);
        if(na)ramos(ctx,na,pose.hastes,fused);
        if(antenna){
          ctx.save();ctx.translate(27*(perfil-1),5*vertical);espiral(ctx,pose.hastes,antennaLit);ctx.restore();
        }
        if(defense||flash)elipse(ctx,0,0,55,43,null,flash?'#ffe0ac':'#a5e1d9',2.6);
        const piloto=varianteEstilete(crista,aparencia?.brotoPiloto);
        const temVivo=piloto==='vivo'&&desenhoBrotoVivo(ctx,brotoVivo,voo,pose);
        const temBroto=temVivo || desenharBrotoB(ctx,brotoB,voo,pose,piloto);
        if(!temBroto) desenharEstilete(ctx,estilete,crista,voo,pose);
        const janela=1-pesoDaFrente(perfil,vertical);
        if(janela>.08 && vertical>-.70 && !temBroto){
          ctx.save();ctx.translate(-17*perfil,23);ctx.scale(.38*janela,.40);
          nucleo(ctx,pose.pulso,aparencia);ctx.restore();
        }
        if(pose.luzCrista>.1)elipse(ctx,0,39,42,7,null,'#deb5ff',2.8*pose.luzCrista);
        if(pose.boca>.20&&pose.pulso>.1){
          const [x,y]=pontoNaFace(pontoDisparo,perfil,vertical);
          elipse(ctx,x,y,3.7+pose.boca*4,3.7+pose.boca*4,'#fff5c5','#7dc7b9',1.8);
        }
        if(magnet)elipse(ctx,-35,17,5.2,5.2,'#ffda94',tinta);
        if(reserve)elipse(ctx,31,19,5.4,5.4,'#ffadc8',tinta);
        if(variation?.attackOffset)elipse(ctx,-19,-21,7.4,3.6,variation.color,tinta);
        if(variation?.cooldownFactor)elipse(ctx,0,39,21,3.6,variation.color,tinta);
        return;
      }
      ctx.save();ctx.translate(-46*perfil,3-vertical*25);
      ctx.rotate(Math.atan2(vertical*.67,perfil));ctx.translate(46,-3);
      cauda(ctx,pose.nadadeiras);ctx.restore();
      if (ha) pinos(ctx,ha,pose.hastes);
      if (morph?.surface && morph.surface !== 'float') fibras(ctx, morph.surface, pose.hastes);
      if (na) ramos(ctx, na, pose.hastes, fused);
      if (antenna) {
        ctx.save();ctx.translate(37*(perfil-1),6*vertical);espiral(ctx,pose.hastes,antennaLit);ctx.restore();
      }
      desenharCrista(ctx,crista,pose,voo);
      const volumeFrontal=volumeFrontalInfluenza(perfil, vertical);
      aletasFrontais(ctx,volumeFrontal,perfil,pose,fused);
      pintarVolume(ctx,voo,114,92,.92,g => {
        const facetada = morph?.body === 'facets';
        if (facetada) {
          g.save();
          membranaFacetada(g);
          g.clip();
        }
        g.drawImage(fused ? ressonante : membrana, -54, -44, 108, 88);
        if (facetada) {
          g.restore();
          membranaFacetada(g);
          g.strokeStyle = tinta;
          g.lineWidth = 4.2;
          g.stroke();
        }
        if (defense || flash) {
          if (facetada) membranaFacetada(g);
          else {
            g.beginPath();
            g.ellipse(0, 0, 54, 43, -.15, 0, Math.PI * 2);
          }
          g.strokeStyle = flash ? '#ffe0ac' : '#a5e1d9';
          g.lineWidth = flash ? 3.1 : 2.6;
          g.stroke();
        }
      });
      luzFrontal(ctx,volumeFrontal,perfil,fused,morph?.body==='facets');
      // O núcleo é interno e único. Cada marca acompanha a mesma cápsula em toda vista.
      // De frente, a janela do genoma fica atrás do volume e não parece uma segunda boca.
      const exposicaoNucleo = 1-pesoDaFrente(perfil, vertical);
      if (exposicaoNucleo > .04) {
        ctx.save();ctx.translate(12*(1-perfil),vertical*6);
        ctx.scale(exposicaoNucleo,1);
        nucleo(ctx,pose.pulso,aparencia);ctx.restore();
      }
      rosto(ctx,pose,aparencia?.temper,perfil,vertical);
      if (magnet) elipse(ctx, -35, 13, 5.2, 5.2, '#ffda94', tinta);
      if (reserve) elipse(ctx, 33, 19, 5.4, 4.2, '#ffadc8', tinta);
      if (variation?.attackOffset) elipse(ctx, -19, -21, 7.4, 3.6, variation.color, tinta);
      if (variation?.cooldownFactor) elipse(ctx, 0, 39, 21, 3.6, variation.color, tinta);
    }
  };
}

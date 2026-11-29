import { desenharOocistoAuli, pontoTiroNormalOocisto, vistaOocisto } from './oocisto-auli-vistas.js';
import { temposCorteMucosa } from './corte-mucosa.js';

const limitar = valor => Math.max(0, Math.min(1, valor));
const volta = 2 * Math.PI;

function suavizar(valor) {
  const t = limitar(valor);
  return t * t * (3 - 2 * t);
}

function poligono(ctx, cor, pontos) {
  ctx.beginPath();
  ctx.moveTo(pontos[0], pontos[1]);
  for (let i = 2; i < pontos.length; i += 2) ctx.lineTo(pontos[i], pontos[i + 1]);
  ctx.closePath();
  ctx.fillStyle = cor;
  ctx.fill();
}

function elipse(ctx, x, y, raioX, raioY, cor) {
  ctx.beginPath();
  ctx.ellipse(x, y, raioX, raioY, 0, 0, volta);
  ctx.fillStyle = cor;
  ctx.fill();
}

function gestoCorte(idade) {
  const { impacto, golpe } = temposCorteMucosa;
  if (idade === null || idade < 0 || idade >= golpe) return { preparo: 0, contato: 0, recuo: 0 };
  if (idade < impacto) {
    const etapa = idade / impacto;
    return {
      preparo: suavizar(etapa / .61) * (1 - suavizar((etapa - .61) / .39)),
      contato: suavizar((etapa - .68) / .32),
      recuo: 0
    };
  }
  const voltaAoApoio = (idade - impacto) / (golpe - impacto);
  return {
    preparo: 0,
    contato: 1 - suavizar(voltaAoApoio / .77),
    recuo: Math.sin(Math.PI * voltaAoApoio) * suavizar(voltaAoApoio / .39)
  };
}

function pintarCapsula(ctx, capsula, abrir, angulo) {
  // A fenda segue a borda inferior do corpo e encobre a base dos dentes e placas.
  ctx.rotate(angulo);
  ctx.scale(1, .35 + .65 * abrir);
  ctx.beginPath();
  ctx.moveTo(-8.6, .6);
  ctx.bezierCurveTo(-4.5, -2.7, 3.6, -3.6, 8.2, -2.35);
  ctx.bezierCurveTo(5.45, 2.95, -2.6, 4.25, -8.6, .6);
  ctx.fillStyle = '#101827';
  ctx.fill();

  ctx.save();
  ctx.clip();
  const marfim = ctx.createLinearGradient(0, -.9, 0, 3.35);
  marfim.addColorStop(0, '#fff0bb');
  marfim.addColorStop(.52, '#e7bd88');
  marfim.addColorStop(1, '#936b53');
  if (capsula === 'dentes') {
    for (const [x, h] of [[-5.5, 2.25], [-3.25, 3.55], [1.25, 3.05], [3.7, 2.3]]) {
      const ponta = x + (x < 0 ? .95 : .5);
      poligono(ctx, marfim, [x - .66, 2.94, ponta, 2.8 - h, x + 1.38, 1.33, x + .96, 3.35]);
    }
  } else {
    for (const x of [-3.35, 2.78]) {
      ctx.beginPath();
      ctx.moveTo(x - 2.51, .83);
      ctx.quadraticCurveTo(x + .1, 1.15, x + 2.57, -1.26);
      ctx.quadraticCurveTo(x + 1.13, 2.95, x - 2.51, .83);
      ctx.fillStyle = marfim;
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(-8.3, .5);
  ctx.quadraticCurveTo(-.93, -4.8, 8.1, -2.43);
  ctx.strokeStyle = '#557f77';
  ctx.lineWidth = .8 + .22 * abrir;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5.9, 1.94);
  ctx.quadraticCurveTo(.64, 4.13, 6.43, -.69);
  ctx.strokeStyle = '#253e46';
  ctx.lineWidth = .62;
  ctx.stroke();
}

function desenharEscudo(ctx, x, y, idade, reduzido) {
  const entrada = suavizar(idade / .28);
  const impacto = 1 - suavizar(idade / .42);
  const tamanho = reduzido ? 1 : .88 + .12 * entrada + .09 * Math.sin(entrada * Math.PI);
  ctx.save();
  ctx.translate(x, y - 1);
  ctx.scale(tamanho, tamanho * 1.09);
  const luz = ctx.createRadialGradient(-6, -10, 14, 0, 0, 32);
  luz.addColorStop(0, 'rgba(60,156,247,0)');
  luz.addColorStop(.61, 'rgba(66,182,237,.05)');
  luz.addColorStop(.86, 'rgba(80,199,252,.20)');
  luz.addColorStop(1, 'rgba(103,150,253,.50)');
  elipse(ctx, 0, 0, 28.5, 27.5, luz);
  ctx.strokeStyle = '#6f78ead0';
  ctx.lineWidth = reduzido ? 2.1 : 2.5 + 1.2 * impacto;
  ctx.stroke();
  ctx.strokeStyle = '#a5e9ff';
  ctx.lineWidth = 1.18;
  ctx.stroke();

  if (!reduzido) {
    for (let i = 0; i < 9; i++) {
      const a = i * volta / 9, b = a + .33, c = a - .29;
      poligono(ctx, i % 2 ? '#76cdfb27' : '#a294fc38', [
        19 * Math.cos(a), 18 * Math.sin(a),
        28 * Math.cos(b), 27.5 * Math.sin(b),
        28 * Math.cos(c), 27.5 * Math.sin(c)
      ]);
    }
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 27.15, 26.2, 0, Math.PI * 1.01, Math.PI * 1.81);
  ctx.lineWidth = reduzido ? 1.2 : 1.45 + .75 * impacto;
  ctx.strokeStyle = '#ddfaff';
  ctx.stroke();
  ctx.restore();
}

export function desenharCorpoCorteMucosa(ctx, {
  capsula, locomocao, tempo = 0, idadeGolpe = null, alvo = null, alimentando = false,
  escudo = 0, idadeEscudo = 0, reduzido = false, atlas
} = {}) {
  const vista = vistaOocisto(locomocao);
  const { angulo } = vista;
  const lado = locomocao?.ladoVisual ?? (locomocao?.olharX < 0 ? -1 : 1);
  const olharX = locomocao?.olharX ?? 0;
  const olharY = locomocao?.olharY ?? 1;
  const { preparo, contato, recuo } = gestoCorte(idadeGolpe);
  const passo = volta * (locomocao?.faseAssinada ?? 0);
  const intensidade = locomocao?.intensidade ?? 0;
  const movimento = reduzido ? 0 : intensidade;
  const oscilacao = Math.cos(passo) * movimento;
  const respiracao = reduzido ? 0 : Math.sin(tempo * 3.4) * (1 - intensidade) * .53;
  const gesto = reduzido ? .33 : 1;
  const peso = (.068 * contato - .072 * preparo - .031 * recuo) * gesto;
  const sx = lado * (1 + peso + .033 * oscilacao);
  const sy = 1 - peso - .039 * oscilacao;
  const giro = .041 * Math.sin(passo) * movimento + olharX * (.105 * contato - .1 * preparo) * gesto;
  const [tiroX, tiroY] = pontoTiroNormalOocisto(locomocao);
  const encaixeX = tiroX * .74;
  const encaixeY = 7.75 + tiroY * .61 + Math.sin(angulo) * 4.9;
  const baseBocaX = encaixeX * sx * Math.cos(giro) - encaixeY * sy * Math.sin(giro);
  const baseBocaY = encaixeX * sx * Math.sin(giro) + encaixeY * sy * Math.cos(giro);
  const impulso = (6.8 * contato - 4.75 * preparo - 1.9 * recuo) * gesto;
  let x = olharX * impulso;
  const salto = (Math.abs(Math.sin(passo)) * -2 * movimento + respiracao) * (1 - contato);
  let apoio = olharY * impulso + 1.9 * preparo * gesto;
  if (alvo && contato > 0) {
    // A preparação conserva o apoio. A âncora da boca chega ao chão na marca do golpe.
    x += (alvo.x - baseBocaX - x) * contato;
    apoio += (alvo.y - baseBocaY - apoio) * contato;
  }
  const y = apoio + salto;
  const boca = { x: x + baseBocaX, y: y + baseBocaY };

  elipse(ctx, x, apoio + 21, 21 + 1.5 * preparo, 5, '#180f1a68');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.scale(sx, sy);
  const pintado = desenharOocistoAuli(ctx, 0, locomocao, atlas);
  if (pintado && vista.indice !== 2 && (capsula === 'dentes' || capsula === 'placas')) {
    const sucao = alimentando ? (reduzido ? .41 : .42 + .15 * Math.sin(tempo * 22)) : 0;
    const abrir = limitar(.27 + .42 * preparo + .72 * contato + sucao);
    ctx.translate(encaixeX, encaixeY);
    ctx.scale(1 - .17 * Math.sin(angulo), 1);
    pintarCapsula(ctx, capsula, abrir, -.39 * Math.sin(angulo));
  }
  ctx.restore();
  if (escudo > 0) desenharEscudo(ctx, x, y, idadeEscudo, reduzido);
  return boca;
}

function impactoFerida(ctx, idade, reduzido) {
  const forca = 1 - suavizar(idade / (reduzido ? .14 : .25));
  if (forca <= 0) return;
  const largura = reduzido ? 11 : 13 + idade * 35;
  ctx.save();
  ctx.globalAlpha *= forca;
  poligono(ctx, '#b07cf4a6', [-largura, 1, -2, -2.5, 3, -largura * .84, 2, -1.25, largura, -3, 4, 1, -5, 5]);
  poligono(ctx, '#fff3ff', [-largura * .62, .7, -1.8, -.95, 2.2, -largura * .6, 1.44, -.7, largura * .63, -1.5, 2.5, .82, -3.5, 3]);
  if (!reduzido) {
    for (const [x, y, atraso] of [[1, -.5, 0], [-.76, -.7, .017], [.28, -1.13, .04], [-.95, .23, .016]]) {
      const d = 7 + Math.max(0, idade - atraso) * 92;
      poligono(ctx, '#f5d4ff', [x * d, y * d, x * d + 3, y * d - 2.3, x * d + 1.65, y * d + .93]);
    }
  }
  ctx.restore();
}

export function desenharFeridaMucosa(ctx, ferida, tempo, { reduzido = false, disponivel = 1 } = {}) {
  const idade = tempo - ferida.criadaEm;
  if (idade < 0 || tempo >= ferida.fechaEm) return;
  const fim = suavizar((ferida.fechaEm - tempo) / .48);
  const pulso = reduzido ? 1 : .84 + .16 * Math.cos(idade * 7.5);
  const energia = limitar(disponivel);
  ctx.save();
  ctx.translate(ferida.x, ferida.y);
  ctx.rotate(ferida.angulo + .85);
  const largura = .70 + .30 * suavizar(idade / .16);
  ctx.scale(largura, .45 + .55 * fim);
  ctx.globalAlpha *= fim * (.36 + .64 * energia);

  elipse(ctx, 0, .8, 19, 5.1, '#ae293c4d');
  ctx.beginPath();
  ctx.moveTo(-19, 3.2);
  ctx.bezierCurveTo(-6, -3.7, 9, -4.7, 20, -1.9);
  ctx.bezierCurveTo(9, 1.7, -3, 5.85, -19, 3.2);
  ctx.fillStyle = '#4f1c32';
  ctx.fill();
  const brasa = ctx.createLinearGradient(0, -4, 0, 5);
  brasa.addColorStop(0, '#ad3046');
  brasa.addColorStop(1, '#f56551');
  ctx.beginPath();
  ctx.moveTo(-17.2, 3.12);
  ctx.quadraticCurveTo(6.1, 6.2, 20.1, -2.02);
  ctx.quadraticCurveTo(4.4, 4.28, -17.2, 3.12);
  ctx.fillStyle = brasa;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, 3.5);
  ctx.quadraticCurveTo(6, 4.59, 17.2, -.5);
  ctx.strokeStyle = `rgba(255,173,113,${pulso})`;
  ctx.lineWidth = 1.01;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(ferida.x, ferida.y);
  impactoFerida(ctx, idade, reduzido);
  ctx.restore();
}

export function desenharAlimentacaoMucosa(ctx, ferida, boca, tempo, { reduzido = false, pulso = 0 } = {}) {
  const dx = boca.x - ferida.x, dy = boca.y - ferida.y;
  const distancia = Math.hypot(dx, dy);
  if (distancia < 5) return;
  const arco = Math.min(8, distancia * .31);
  const quantidade = reduzido ? 1 : 4;
  for (let i = 0; i < quantidade; i++) {
    const avance = (tempo * (reduzido ? 2.4 : 3.25) + i / quantidade) % 1;
    const curva = Math.sin(avance * Math.PI) * arco;
    const x = ferida.x + dx * avance + dy / distancia * curva * .52;
    const y = ferida.y + dy * avance - curva;
    const raio = (reduzido ? 2.25 : 1.75 + avance * .55) + .37 * limitar(pulso);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.globalAlpha *= suavizar(avance / .16) * (1 - suavizar((avance - .82) / .18));
    elipse(ctx, 0, 0, raio * 1.33, raio, '#671831');
    elipse(ctx, .26, -.24, raio * .96, raio * .73, '#eb4a60');
    elipse(ctx, .43, -.71, raio * .37, raio * .27, '#ffd1ac');
    ctx.restore();
  }
}

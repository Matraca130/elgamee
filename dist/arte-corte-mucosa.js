import { desenharOocistoAuli, pontoTiroNormalOocisto, vistaOocisto } from './oocisto-auli-vistas.js';
import { temposCorteMucosa } from './corte-mucosa.js';
import { atlasFormaRubra } from './arte-forma-rubra.js';

const limitar = valor => Math.max(0, Math.min(1, valor));
const volta = 2 * Math.PI;
const bordaSangue = '#61152e';
const sangue = '#bd294b';
const reflexoSangue = '#ff91a0';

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

function pintarCapsula(ctx, capsula, abrir, angulo, rubra, brilho) {
  // A fenda segue a borda inferior do corpo e encobre a base dos dentes e placas.
  ctx.rotate(angulo);
  ctx.scale(1, .35 + .65 * abrir);
  ctx.beginPath();
  ctx.moveTo(-8.6, .6);
  ctx.bezierCurveTo(-4.5, -2.7, 3.6, -3.6, 8.2, -2.35);
  ctx.bezierCurveTo(5.45, 2.95, -2.6, 4.25, -8.6, .6);
  ctx.fillStyle = `rgb(${16 + 25 * rubra},${24 - 8 * rubra},${39 - 6 * rubra})`;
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
  ctx.strokeStyle = `rgb(${85 + 106 * rubra + 28 * brilho},${127 - 56 * rubra + 12 * brilho},${119 - 24 * rubra + 9 * brilho})`;
  ctx.lineWidth = .8 + .22 * abrir;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5.9, 1.94);
  ctx.quadraticCurveTo(.64, 4.13, 6.43, -.69);
  ctx.strokeStyle = `rgb(${37 + 67 * rubra},${62 - 25 * rubra},${70 - 12 * rubra})`;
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

function calcularPoseCorteMucosa({
  locomocao, tempo = 0, idadeGolpe = null, alvo = null, reduzido = false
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
  return { vista, x, y, apoio, giro, sx, sy, encaixeX, encaixeY, preparo, contato, boca };
}

export function pontoBocaCorteMucosa(opcoes) {
  return calcularPoseCorteMucosa(opcoes).boca;
}

export function desenharCorpoCorteMucosa(ctx, {
  capsula, locomocao, tempo = 0, idadeGolpe = null, alvo = null, alimentando = false,
  escudo = 0, idadeEscudo = 0, reduzido = false, atlas, forma = null
} = {}) {
  const { vista, x, y, apoio, giro, sx, sy, encaixeX, encaixeY, preparo, contato, boca } =
    calcularPoseCorteMucosa({ locomocao, tempo, idadeGolpe, alvo, reduzido });

  elipse(ctx, x, apoio + 21, 21 + 1.5 * preparo, 5, '#180f1a68');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.scale(sx, sy);
  const pintura = atlasFormaRubra(ctx, atlas, vista.indice, forma, reduzido);
  const pintado = desenharOocistoAuli(ctx, 0, locomocao, pintura);
  if (pintado && vista.indice !== 2 && (capsula === 'dentes' || capsula === 'placas')) {
    const sucao = alimentando ? (reduzido ? .41 : .42 + .15 * Math.sin(tempo * 22)) : 0;
    const abrir = limitar(.27 + .42 * preparo + .72 * contato + sucao);
    const rubra = Math.max(.36 * limitar(forma?.carga ?? 0), limitar(forma?.intensidade ?? 0));
    const brilho = forma && !reduzido ? rubra * (1 - suavizar((forma.idade ?? 0) / .36)) : 0;
    ctx.translate(encaixeX, encaixeY);
    ctx.scale(1 - .17 * Math.sin(vista.angulo), 1);
    pintarCapsula(ctx, capsula, abrir, -.39 * Math.sin(vista.angulo), rubra, brilho);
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

function pintarCorteRecente(ctx, ferida, tempo, idade, reduzido, disponivel) {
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

export function desenharFeridaMucosa(ctx, ferida, tempo, { reduzido = false, disponivel = 1 } = {}) {
  const idade = tempo - ferida.criadaEm;
  if (idade < 0 || tempo >= ferida.fechaEm) return;
  const transicao = suavizar((idade - .18) / .16);
  if (transicao < 1) {
    ctx.save();
    ctx.globalAlpha *= 1 - transicao;
    pintarCorteRecente(ctx, ferida, tempo, idade, reduzido, disponivel);
    ctx.restore();
  }
  if (!transicao) return;
  const reserva = limitar(disponivel);
  const fecha = suavizar((ferida.fechaEm - tempo) / .48);
  const respira = reduzido ? 1 : 1 + .045 * Math.sin(idade * 9);
  ctx.save();
  ctx.translate(ferida.x, ferida.y);
  ctx.rotate(ferida.angulo + .85);
  ctx.scale(1, (.46 + .54 * fecha) * respira);
  ctx.globalAlpha *= transicao * fecha * (.45 + .55 * reserva);

  ctx.beginPath();
  ctx.moveTo(-19, 3.2);
  ctx.bezierCurveTo(-8, -4.1, 11, -4.7, 20, -1.9);
  ctx.bezierCurveTo(9, 1.8, -4, 5.6, -19, 3.2);
  ctx.fillStyle = '#3e1528';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-16.3, 3.04);
  ctx.bezierCurveTo(-4, -1.9, 11, -3.3, 18.95, -1.93);
  ctx.bezierCurveTo(8, 1.1, -4, 4.85, -16.3, 3.04);
  const cor = ctx.createLinearGradient(0, -3, 0, 3.3);
  cor.addColorStop(0, bordaSangue);
  cor.addColorStop(.63, sangue);
  cor.addColorStop(1, '#ea5362');
  ctx.fillStyle = cor;
  ctx.fill();

  if (reserva > .06) {
    ctx.globalAlpha *= .38 + reserva * .46;
    ctx.beginPath();
    ctx.moveTo(-7.5, 2.05);
    ctx.quadraticCurveTo(1.2, 2.9, 9.1, .19);
    ctx.lineCap = 'round';
    ctx.strokeStyle = reflexoSangue;
    ctx.lineWidth = .95;
    ctx.stroke();
  }
  ctx.restore();
}

function criarPercursoDoFluxo(origem, destino) {
  const dx = destino.x - origem.x, dy = destino.y - origem.y;
  const relevo = Math.min(2.5, Math.hypot(dx, dy) * .095);
  const meioChao = dy * .13 + relevo;
  const meioBoca = dy * .58 + relevo * .7;
  return t => {
    const restante = 1 - t;
    const pesoChao = 3 * restante * restante * t;
    const pesoBoca = 3 * restante * t * t;
    return {
      x: origem.x + dx * (.28 * pesoChao + .73 * pesoBoca + t ** 3),
      y: origem.y + meioChao * pesoChao + meioBoca * pesoBoca + dy * t ** 3
    };
  };
}

function trilhoDoFluxo(ctx, percurso, inicio, fim) {
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const p = percurso(inicio + (fim - inicio) * i / 12);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
}

function contornoDoFluxo(ctx, percurso, idade, reduzido) {
  const bordas = [[], []];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const p = percurso(t);
    const a = percurso(Math.max(0, t - .015));
    const b = percurso(Math.min(1, t + .015));
    const dx = b.x - a.x, dy = b.y - a.y;
    const comprimento = Math.max(.001, Math.hypot(dx, dy));
    const pulso = reduzido ? 1 : 1 + .1 * Math.sin(idade * 24 - t * 7.6);
    const largura = (.24 + 1.26 * (1 - t) ** .92) * pulso;
    bordas[0].push([p.x - dy / comprimento * largura, p.y + dx / comprimento * largura]);
    bordas[1].push([p.x + dy / comprimento * largura, p.y - dx / comprimento * largura]);
  }
  ctx.beginPath();
  [...bordas[0], ...bordas[1].reverse()].forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.closePath();
}

export function desenharAlimentacaoMucosa(ctx, ferida, boca, tempo, {
  reduzido = false, inicio = ferida.criadaEm, intensidade = 1
} = {}) {
  const idade = Math.max(0, tempo - inicio);
  const entrada = (.2 + .8 * suavizar(idade / .10)) * limitar(intensidade);
  if (entrada <= 0) return;
  const distancia = Math.hypot(boca.x - ferida.x, boca.y - ferida.y);
  ctx.save();
  ctx.globalAlpha *= entrada;
  if (distancia < 5) {
    const pulso = reduzido ? 1 : .84 + .16 * Math.cos(idade * 19);
    ctx.globalAlpha *= pulso;
    elipse(ctx, (ferida.x + boca.x) / 2, (ferida.y + boca.y) / 2, 2.8, 1.65, sangue);
    ctx.restore();
    return;
  }
  const percurso = criarPercursoDoFluxo(ferida, boca);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  contornoDoFluxo(ctx, percurso, idade, reduzido);
  const veio = ctx.createLinearGradient(ferida.x, ferida.y, boca.x, boca.y);
  veio.addColorStop(0, '#9d2440');
  veio.addColorStop(.50, '#af2b46e8');
  veio.addColorStop(1, '#bd3955c0');
  ctx.fillStyle = veio;
  ctx.fill();

  trilhoDoFluxo(ctx, percurso, .07, .97);
  ctx.strokeStyle = '#e4576a75';
  ctx.lineWidth = .50;
  ctx.stroke();
  if (!reduzido) {
    const brilho = (idade * 2.6) % 1;
    const comeco = Math.max(.045, brilho - .16);
    const fim = Math.min(.99, brilho + .027);
    trilhoDoFluxo(ctx, percurso, comeco, Math.max(comeco, fim));
    ctx.globalAlpha *= suavizar(brilho / .12) * suavizar((1 - brilho) / .13);
    ctx.strokeStyle = '#f58088d4';
    ctx.lineWidth = .82;
    ctx.stroke();
  }
  ctx.restore();
}

function caminhoCrescente(ctx, alcance, abertura, largura) {
  ctx.beginPath();
  ctx.arc(0, 0, alcance, -abertura, abertura);
  for (let i = 16; i >= 0; i--) {
    const t = i / 16;
    const angulo = (2 * t - 1) * abertura;
    const raio = alcance - largura * Math.sin(Math.PI * t);
    ctx.lineTo(Math.cos(angulo) * raio, Math.sin(angulo) * raio);
  }
  ctx.closePath();
}

export function desenharArcoRubra(ctx, arco, tempo, { reduzido = false } = {}) {
  const idade = tempo - arco.inicio;
  if (idade < 0 || idade >= arco.duracao) return;
  const fase = idade / arco.duracao;
  const alcance = arco.alcance;
  const abertura = arco.meiaAbertura;
  const largura = Math.min(alcance * .33, (reduzido ? 8 : 16) * (1 - .5 * suavizar(fase)));
  ctx.save();
  ctx.translate(arco.x, arco.y);
  ctx.rotate(arco.angulo);
  ctx.globalAlpha *= 1 - suavizar(fase);
  caminhoCrescente(ctx, alcance, abertura, largura);
  const cor = ctx.createLinearGradient(alcance * Math.cos(abertura) - largura, 0, alcance, 0);
  cor.addColorStop(0, '#82214538');
  cor.addColorStop(.6, '#c52149');
  cor.addColorStop(1, '#ffc0c3');
  ctx.fillStyle = cor;
  ctx.fill();
  if (!reduzido) {
    caminhoCrescente(ctx, alcance - 1.75, abertura * .93, largura * .24);
    ctx.fillStyle = '#ffe2dfb9';
    ctx.fill();
  }
  ctx.restore();
}

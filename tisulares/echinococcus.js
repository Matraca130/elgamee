import { Personagem2D } from '../personagem-2d.js';

const VOLTA = 2 * Math.PI;
const CARGA_CHEIA = 1.0;
const CONTATO = .09;
const CELULA = 192;
const limitar = (n, minimo, maximo) => Math.min(maximo, Math.max(minimo, n));
const suavizar = t => t * t * (3 - 2 * t);
const raioOrbe = carga => 6 + 18 * carga;
const pinturas = {};
let carregamento;

function carregar() {
  if (typeof Image === 'undefined') return Promise.resolve();
  if (!carregamento) {
    carregamento = Promise.all(['giro', 'orbes'].map(async nome => {
      const imagem = new Image();
      imagem.src = new URL('./arte/echinococcus-' + nome + '.webp', import.meta.url).href;
      await imagem.decode();
      pinturas[nome] = imagem;
    })).catch(erro => { carregamento = undefined; throw erro; });
  }
  return carregamento;
}

const neutra = { x: 0, y: 0, sx: 1, sy: 1, giro: 0, recuo: 0 };
const quadro = (tempo, pose) => ({ ...neutra, ...pose, tempo });
const clipe = (quadros, loop = false) => ({ quadros, duracao: quadros.at(-1).tempo, loop });

const modelo = {
  neutra,
  clipes: {
    idle: clipe([quadro(0), quadro(1)], true),
    tiro: clipe([quadro(0), quadro(.035, { sx: 1.12, sy: .91, recuo: -1.4 }),
      quadro(.085, { sx: .88, sy: 1.065, recuo: 4.4 }),
      quadro(.18, { sx: 1.025, sy: .978, recuo: -.6 }), quadro(.29)]),
    esquiva: clipe([quadro(0), quadro(.045, { sx: 1.16, sy: .79, y: 1, giro: -.10 }),
      quadro(.11, { sx: 1.08, sy: .90, y: -4, giro: .07 }),
      quadro(.19, { sx: .93, sy: 1.09, y: 1 }), quadro(.28)]),
    impacto: clipe([quadro(0), quadro(.028, { sx: .86, sy: 1.07, giro: -.10 }),
      quadro(.10, { sx: 1.06, sy: .94, giro: .045 }), quadro(.23)])
  },
  desenharCamadas(ctx, pose, { loc, vesiculas, parede }) {
    if (!pinturas.giro) return;
    const frente = limitar(loc?.olharY ?? 0, -1, 1);
    const lateral = loc?.olharX ?? 1;
    const rumo = Math.round(Math.atan2(lateral, frente) * 24 / Math.PI);
    const indice = Math.abs(rumo), celula = (rumo + 48) % 48;
    ctx.drawImage(pinturas.giro, (celula % 7) * CELULA, Math.floor(celula / 7) * CELULA,
      CELULA, CELULA, -32, -32, 64, 64);
    // A abertura azul se recolhe na vista de costas. Os encaixes seguem
    // a face visível e ficam completamente sob as placas no eixo posterior.
    if (vesiculas > .025 && indice < 22 && pinturas.orbes) {
      const visibilidade = limitar((22 - indice) / 5, 0, 1);
      const x = Math.sign(lateral) * 23 * Math.sin(Math.min(indice, 20) * Math.PI / 46);
      const y = 10 - indice * .18;
      ctx.save();
      ctx.globalAlpha *= visibilidade * vesiculas;
      for (let i = 0; i < 2; i++) {
        const r = 2.3 - i * .38;
        ctx.drawImage(pinturas.orbes, CELULA, 0, CELULA, CELULA,
          x + (i - .5) * 4.2 - r, y + i * 1.2 - r, 2 * r, 2 * r);
      }
      ctx.restore();
    }
    if (parede > .025) {
      ctx.save();
      ctx.globalAlpha *= parede * .86;
      ctx.strokeStyle = '#f4dab1';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(-.4 * lateral, 1.5, 25, 22, -.10 * lateral, .26 * Math.PI, .77 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
  }
};

function criar() {
  return {
    ator: new Personagem2D(modelo), carregando: false, carga: 0, apoio: 0,
    vesiculas: 0, parede: 0, feridoAnterior: 0, direcaoTiro: { x: 1, y: 0 },
    orbes: [], filhas: [], ondas: []
  };
}

function cancelar(m, e) {
  e.carregando = false;
  e.carga = 0;
}

function pontoDeCarga(m, carga) {
  const j = m.jogador, r = raioOrbe(carga);
  const distancia = 27 + r + 4 * carga;
  return {
    x: limitar(j.x + j.mira.x * distancia, r, m.largura - r),
    y: limitar(j.y + j.mira.y * distancia, r, m.altura - r)
  };
}

function tocar(ator, acao) {
  if (ator.acao === acao) ator.tocar('idle');
  ator.tocar(acao);
}

function lancar(m, e) {
  const carga = suavizar(e.carga);
  const ponto = pontoDeCarga(m, carga);
  const dir = m.jogador.mira;
  const velocidade = 330 + 60 * carga;
  e.orbes.push({
    ...ponto, carga, raio: raioOrbe(carga), vx: dir.x * velocidade, vy: dir.y * velocidade,
    parede: m.tracos.has('parede'), vesiculas: m.tracos.has('vesiculas'),
    vida: .92 + .46 * carga, idade: 0, quicou: false, contato: null, ignorar: null
  });
  e.direcaoTiro = { ...dir };
  e.carregando = false;
  e.carga = 0;
  tocar(e.ator, 'tiro');
  m.marcar('soltura', ponto.x, ponto.y);
}

// Primeiro contato ao longo do passo. A posição pintada e a física do
// impacto compartilham a mesma esfera, inclusive num avanço de quadro longo.
function procurarContato(m, t, dx, dy) {
  let fracao = 2, nx = 0, ny = 0, alvo = null;
  if (dx < 0 && t.x + dx <= t.raio) {
    fracao = Math.max(0, (t.raio - t.x) / dx); nx = 1;
  } else if (dx > 0 && t.x + dx >= m.largura - t.raio) {
    fracao = Math.max(0, (m.largura - t.raio - t.x) / dx); nx = -1;
  }
  if (dy !== 0) {
    const borda = dy < 0 ? t.raio : m.altura - t.raio;
    const fator = (borda - t.y) / dy;
    if (fator >= -1e-6 && fator <= 1 && fator < fracao) {
      fracao = Math.max(0, fator); nx = 0; ny = dy < 0 ? 1 : -1;
    }
  }
  const a = dx * dx + dy * dy;
  if (a === 0) return null;
  for (const alvoAtual of m.alvos) {
    if (alvoAtual.vida <= 0) continue;
    const ox = t.x - alvoAtual.x, oy = t.y - alvoAtual.y;
    const raio = t.raio + alvoAtual.raio;
    const c = ox * ox + oy * oy - raio * raio;
    if (t.ignorar === alvoAtual.id) {
      if (c < raio * 3) continue;
      t.ignorar = null;
    }
    const b = ox * dx + oy * dy, disc = b * b - a * c;
    if (c > 0 && (b >= 0 || disc < 0)) continue;
    const fator = c <= 0 ? 0 : (-b - Math.sqrt(disc)) / a;
    if (fator < 0 || fator > 1 || fator >= fracao) continue;
    fracao = fator;
    const x = ox + dx * fator, y = oy + dy * fator, comprimento = Math.hypot(x, y);
    nx = comprimento > .001 ? x / comprimento : -dx / Math.sqrt(a);
    ny = comprimento > .001 ? y / comprimento : -dy / Math.sqrt(a);
    alvo = alvoAtual;
  }
  return fracao <= 1 ? { fracao, nx, ny, alvo } : null;
}

function iniciarContato(m, t, colisao, rebater) {
  const v = Math.hypot(t.vx, t.vy);
  t.contato = {
    tempo: 0, nx: colisao?.nx ?? -t.vx / v, ny: colisao?.ny ?? -t.vy / v,
    alvo: colisao?.alvo?.id ?? null, rebater
  };
  if (rebater && colisao.alvo) {
    m.ferir(colisao.alvo, Math.round(6 + 7 * t.carga), t.vx / v * 42, t.vy / v * 42);
  }
  m.marcar('contato-cisto', t.x, t.y);
}

function abrirOnda(m, e, t, secundaria = false) {
  const angulo = Math.atan2(t.vy, t.vx);
  const alcance = secundaria ? 23 : 35 + 53 * t.carga;
  e.ondas.push({
    x: t.x, y: t.y, tempo: 0, alcance, raio: t.raio,
    duracao: secundaria ? .24 : .34 + .10 * t.carga, angulo, secundaria,
    dano: secundaria ? Math.round(6 + 5 * t.carga) : Math.round(12 + 24 * t.carga),
    atingidos: new Set()
  });
  m.marcar(secundaria ? 'impacto-vesicula' : 'ruptura', t.x, t.y);
  if (secundaria || !t.vesiculas) return;
  const n = t.carga >= .58 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const desvio = n === 2 ? (i - .5) * 1.28 : (i - 1) * .79;
    const direcao = angulo + desvio, velocidade = 206 + 56 * t.carga;
    const r = 4.2 + 2.1 * t.carga, dist = t.raio * .48;
    e.filhas.push({
      x: limitar(t.x + dist * Math.cos(direcao), r, m.largura - r),
      y: limitar(t.y + dist * Math.sin(direcao), r, m.altura - r),
      vx: Math.cos(direcao) * velocidade, vy: Math.sin(direcao) * velocidade,
      raio: r, carga: t.carga, idade: 0, vida: .43 + .17 * t.carga,
      ignorar: t.contato?.alvo ?? null
    });
    m.marcar('vesicula', t.x, t.y);
  }
}

function avancarOrbe(m, e, t, dt) {
  t.idade += dt;
  if (t.contato) {
    const c = t.contato;
    c.tempo += dt;
    if (c.tempo < CONTATO) return true;
    if (!c.rebater) { abrirOnda(m, e, t); return false; }
    const projecao = t.vx * c.nx + t.vy * c.ny;
    if (projecao < 0) {
      t.vx -= 2 * projecao * c.nx;
      t.vy -= 2 * projecao * c.ny;
    }
    t.x = limitar(t.x + c.nx * 1.1, t.raio, m.largura - t.raio);
    t.y = limitar(t.y + c.ny * 1.1, t.raio, m.altura - t.raio);
    t.ignorar = c.alvo; t.contato = null; t.quicou = true;
    t.vida = Math.max(.40, t.vida);
    m.marcar('ricochete', t.x, t.y);
    return true;
  }
  const passo = Math.min(dt, t.vida), dx = t.vx * passo, dy = t.vy * passo;
  const colisao = procurarContato(m, t, dx, dy);
  const fator = colisao?.fracao ?? 1;
  t.x += dx * fator;
  t.y += dy * fator;
  t.vida -= passo * fator;
  if (colisao) iniciarContato(m, t, colisao, t.parede && !t.quicou);
  else if (t.vida <= 1e-8) iniciarContato(m, t, null, false);
  return true;
}

function avancarFilha(m, e, t, dt) {
  const passo = Math.min(dt, t.vida);
  const dx = t.vx * passo, dy = t.vy * passo;
  const contato = procurarContato(m, t, dx, dy);
  t.x += dx * (contato?.fracao ?? 1);
  t.y += dy * (contato?.fracao ?? 1);
  t.vida -= passo; t.idade += passo;
  if (!contato && t.vida > 1e-8) return true;
  abrirOnda(m, e, t, true);
  return false;
}

function raioDaOnda(o) {
  const t = limitar(o.tempo / o.duracao, 0, 1);
  return o.raio + (o.alcance - o.raio) * (1 - (1 - t) ** 2);
}

function avancarOnda(m, o, dt) {
  o.tempo += dt;
  const raio = raioDaOnda(o);
  for (const alvo of m.alvos) {
    if (alvo.vida <= 0 || o.atingidos.has(alvo.id)) continue;
    const dx = alvo.x - o.x, dy = alvo.y - o.y, distancia = Math.hypot(dx, dy);
    if (distancia > raio + alvo.raio) continue;
    o.atingidos.add(alvo.id);
    const forca = o.secundaria ? 30 : 72;
    const ux = distancia ? dx / distancia : Math.cos(o.angulo);
    const uy = distancia ? dy / distancia : Math.sin(o.angulo);
    m.ferir(alvo, o.dano, ux * forca, uy * forca);
  }
  return o.tempo < o.duracao;
}

function atualizar(m, e, entrada, dt) {
  const j = m.jogador;
  if (entrada.iniciouAtaque || (entrada.atacando && !e.carregando)) e.carregando = true;
  if (e.carregando && entrada.atacando) e.carga = Math.min(1, e.carga + dt / CARGA_CHEIA);
  if (entrada.soltouAtaque) lancar(m, e);
  if (entrada.especial) {
    const orbe = e.orbes.findLast(t => !t.contato || t.contato.rebater);
    if (orbe) iniciarContato(m, orbe, null, false);
  }
  if (entrada.iniciouDash) tocar(e.ator, 'esquiva');
  if (j.ferido > e.feridoAnterior + .015) tocar(e.ator, 'impacto');
  e.feridoAnterior = j.ferido;
  if (e.ator.avancar(dt, () => {})) e.ator.tocar('idle');
  const aproximar = -Math.expm1(-dt * 15);
  e.apoio += ((e.carregando ? .25 + .75 * e.carga : 0) - e.apoio) * aproximar;
  e.parede += ((m.tracos.has('parede') ? 1 : 0) - e.parede) * aproximar;
  e.vesiculas += ((m.tracos.has('vesiculas') ? 1 : 0) - e.vesiculas) * aproximar;
  e.orbes = e.orbes.filter(t => avancarOrbe(m, e, t, dt));
  e.filhas = e.filhas.filter(t => avancarFilha(m, e, t, dt));
  e.ondas = e.ondas.filter(o => avancarOnda(m, o, dt));
}

function desenharSombra(ctx, x, y, rx, ry, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, VOLTA);
  ctx.fill();
}

function texturaOrbe(ctx, filha, x, y, raio) {
  if (!pinturas.orbes) return;
  ctx.drawImage(pinturas.orbes, filha ? CELULA : 0, 0, CELULA, CELULA,
    x - raio, y - raio, raio * 2, raio * 2);
}

function desenharMembrana(ctx, r, grossa) {
  ctx.save();
  ctx.lineCap = 'round';
  if (grossa) {
    ctx.lineWidth = Math.max(1.6, r * .13);
    ctx.strokeStyle = '#f7dcb3';
    for (const ang of [-2.64, -.93, .80]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * .89, r * .91, -.1, ang, ang + 1.28);
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(.7, r * .038);
    ctx.strokeStyle = '#926c63';
    ctx.beginPath();
    ctx.arc(0, 0, r * .80, .12, 2.97);
    ctx.stroke();
  }
  ctx.restore();
}

function desenharOrbe(ctx, raio, carga, vesiculas, parede, tempo) {
  texturaOrbe(ctx, false, 0, 0, raio);
  if (vesiculas) {
    // As cavidades acompanham o líquido dentro de uma única membrana.
    const posicoes = [[-.31,-.13,.28],[.16,.30,.29],[.31,-.32,.23]];
    for (let i = 0; i < (carga >= .58 ? 3 : 2); i++) {
      const [x,y,r] = posicoes[i], fase = tempo * 2 + i * 2.01;
      const px = raio * (x + .035 * Math.sin(fase));
      const py = raio * (y + .055 * Math.cos(fase));
      desenharSombra(ctx, px, py + .09 * raio, raio * r, raio * r, '#305e6980');
      texturaOrbe(ctx, true, px, py, raio * r);
    }
  }
  desenharMembrana(ctx, raio, parede);
}

function desenharGuarda(ctx, m, e, corpoY) {
  const j = m.jogador, carga = suavizar(e.carga), p = pontoDeCarga(m, carga);
  const raio = raioOrbe(carga), y = p.y - 7;
  const d = j.mira;
  ctx.save();
  const saidaX = j.x + d.x * 22, saidaY = corpoY + d.y * 18;
  const fimX = p.x - d.x * raio * .78, fimY = y - d.y * raio * .78;
  ctx.lineCap = 'round';
  for (const lado of [-1,1]) {
    const largura = 3.3 + 3.2 * carga;
    ctx.strokeStyle = lado === -1 ? '#fbdfa5bd' : '#75bcc6b4';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(saidaX - lado * d.y * largura, saidaY + lado * d.x * largura);
    ctx.quadraticCurveTo((saidaX + fimX) / 2, (saidaY + fimY) / 2,
      fimX - lado * d.y * largura * .4, fimY + lado * d.x * largura * .4);
    ctx.stroke();
  }
  ctx.translate(p.x, y);
  const pulso = m.reduzido ? 0 : Math.sin(m.tempo * (5.7 + carga * 3)) * .028 * carga;
  ctx.scale(1 + pulso, 1 - pulso);
  desenharOrbe(ctx, raio, carga, m.tracos.has('vesiculas'), m.tracos.has('parede'),
    m.reduzido ? 0 : m.tempo);
  if (e.carga === 1) {
    ctx.strokeStyle = '#fff0b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, raio + 2, -2.57, -1.94);
    ctx.stroke();
  }
  ctx.restore();
}

function desenhar(ctx, m, e) {
  const j = m.jogador, loc = j.loc, direcao = loc?.olharX ?? j.mira.x;
  const lado = Math.abs(direcao) > .02 ? Math.sign(direcao) : (loc?.ladoVisual ?? 1);
  const intensidade = loc?.intensidade ?? 0, fase = VOLTA * (loc?.faseAssinada ?? 0);
  const movimento = m.reduzido ? 0 : 1;
  const respiracao = Math.sin(m.tempo * 2.65) * movimento;
  const voo = (respiracao * 1.45 + Math.sin(fase) * intensidade * 1.75) * (1 - .73 * e.apoio);
  const pose = { ...e.ator.pose() };
  if (m.reduzido) {
    pose.sx = 1 + (pose.sx - 1) * .63;
    pose.sy = 1 + (pose.sy - 1) * .63;
    pose.y *= .4; pose.giro *= .25; pose.recuo *= .55;
  }
  const impulso = loc?.impulsoVisual ?? 0;
  pose.sx += .055 * e.apoio + respiracao * .011;
  pose.sy -= .095 * e.apoio + respiracao * .014;
  pose.giro = pose.giro * lado + movimento * ((loc?.direcaoX ?? 0) * intensidade * .045
    + impulso * .075 + .026 * (loc?.giro ?? 0));
  const corpoY = j.y - 8 + voo + e.apoio * 2.1 - pose.recuo * e.direcaoTiro.y;
  const corpoX = j.x - pose.recuo * e.direcaoTiro.x;
  ctx.save();
  desenharSombra(ctx, j.x, j.y + 14.5, 21.4 + e.apoio * 1.3, 5.1, '#29192556');
  desenharSombra(ctx, j.x, j.y + 14.5, 14.4 + e.apoio, 3.0, '#24172b66');
  const rastro = Math.min(1, Math.abs(impulso) * 2.4 + j.dash * 3.6) * movimento;
  if (rastro > .08) {
    ctx.save();
    ctx.translate(j.x, j.y + 14);
    ctx.scale(1, .42);
    ctx.rotate(Math.atan2(loc?.rastroY ?? 0, loc?.rastroX ?? 1));
    ctx.strokeStyle = `rgba(160,211,203,${.38 * rastro})`;
    ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(-6, 0, 23 + 8 * rastro, 14, 0, .68 * Math.PI, 1.31 * Math.PI); ctx.stroke();
    ctx.restore();
  }
  if (e.carregando && j.mira.y < -.25) desenharGuarda(ctx, m, e, corpoY);
  e.ator.desenhar(ctx, { x: corpoX, y: corpoY, escala: 1, lado: 1 }, pose,
    { loc, vesiculas: e.vesiculas, parede: e.parede });
  if (e.carregando && j.mira.y >= -.25) desenharGuarda(ctx, m, e, corpoY);
  ctx.restore();
}

function desenharEmVoo(ctx, m, t, filha) {
  const r = t.raio, y = t.y - 7;
  desenharSombra(ctx, t.x, t.y + 3, .7 * r, .21 * r, '#2931384b');
  ctx.save();
  ctx.translate(t.x, y);
  const angulo = Math.atan2(t.vy, t.vx);
  if (!m.reduzido && !t.contato) {
    ctx.save(); ctx.rotate(angulo);
    const trilha = Math.min(1, t.idade * 13);
    const n = filha ? 1 : 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const altura = n === 1 ? 0 : (i - .5) * r * .87;
      ctx.strokeStyle = filha ? '#f4cd77a8' : (i ? '#98e8e8ad' : '#ffebbd9c');
      ctx.lineWidth = filha ? 1.2 : 1.4;
      ctx.beginPath(); ctx.moveTo(-r * .64, altura);
      ctx.quadraticCurveTo(-r * 1.2, altura * 1.15, -r * (.8 + (i ? 1 : .70) * trilha), altura * .67);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (t.contato) {
    const c = t.contato, p = limitar(c.tempo / CONTATO, 0, 1);
    const compressao = c.rebater ? Math.sin(Math.PI * (.08 + .92 * p)) : 1 - (1 - p) ** 2;
    const alongar = (m.reduzido ? .22 : .47) * compressao;
    ctx.translate(-c.nx * r * alongar * .72, -c.ny * r * alongar * .72);
    const eixo = Math.atan2(c.ny, c.nx);
    ctx.rotate(eixo); ctx.scale(1 - alongar, 1 + alongar * .58); ctx.rotate(-eixo);
  }
  if (filha) texturaOrbe(ctx, true, 0, 0, r);
  else desenharOrbe(ctx, r, t.carga, t.vesiculas, t.parede, m.reduzido ? 0 : m.tempo);
  ctx.restore();
}

function desenharEstilhacos(ctx, o, p, reduzido) {
  const n = reduzido ? 4 : 7, r = o.raio;
  const deslocamento = (o.alcance - r) * (1 - (1 - p) ** 2) * (reduzido ? .31 : .75);
  for (let i = 0; i < n; i++) {
    const ang = o.angulo + i * VOLTA / n;
    const metade = Math.PI / n * .80;
    ctx.save();
    const d = deslocamento * (.81 + .15 * Math.sin(i * 8.54));
    ctx.translate(d * Math.cos(ang), d * Math.sin(ang) + p * p * r * .55);
    ctx.rotate((i % 2 ? 1 : -1) * p * .44);
    ctx.beginPath();
    ctx.arc(0, 0, r, ang - metade, ang + metade);
    ctx.lineTo(.69 * r * Math.cos(ang + metade * .5), .69 * r * Math.sin(ang + metade * .5));
    ctx.lineTo(.75 * r * Math.cos(ang - metade * .4), .75 * r * Math.sin(ang - metade * .4));
    ctx.closePath();
    ctx.clip();
    texturaOrbe(ctx, false, 0, 0, r * 1.01);
    ctx.strokeStyle = '#f6edc8';
    ctx.lineWidth = Math.max(.8, r * .09);
    ctx.stroke();
    ctx.restore();
  }
}

function desenharOnda(ctx, m, o) {
  const p = limitar(o.tempo / o.duracao, 0, 1), raio = raioDaOnda(o);
  const filha = o.secundaria, visivel = 1 - suavizar(p);
  ctx.save();
  ctx.translate(o.x, o.y - 7);
  ctx.globalAlpha *= visivel;
  const halo = ctx.createRadialGradient(0, 0, raio * .18, 0, 0, raio);
  halo.addColorStop(0, filha ? '#ffdc8038' : '#9fdedb13');
  halo.addColorStop(.71, filha ? '#e9b14c25' : '#80ceca34');
  halo.addColorStop(.96, filha ? '#f3ca6d69' : '#c2f0d989');
  halo.addColorStop(1, '#e6ebc900');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, raio, 0, VOLTA); ctx.fill();
  ctx.lineCap = 'round';
  const n = filha ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const inicio = o.angulo + i * VOLTA / n + .05;
    ctx.strokeStyle = filha ? '#ffdf90' : (i % 2 ? '#b3eee8' : '#ffe0a4');
    ctx.lineWidth = filha ? 1.25 : 1.25 + (1 - p) * 1.1;
    ctx.beginPath(); ctx.arc(0, 0, raio, inicio, inicio + VOLTA / n - .17); ctx.stroke();
  }
  if (!filha) {
    desenharEstilhacos(ctx, o, p, m.reduzido);
    if (!m.reduzido && p < .41) {
      ctx.save(); ctx.rotate(o.angulo); ctx.globalAlpha *= 1 - p / .41;
      const ponta = o.raio * (.52 + p * 2.7);
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(ponta, 0); ctx.quadraticCurveTo(2, 2, 0, ponta * .64);
      ctx.quadraticCurveTo(-2, 2, -ponta, 0); ctx.quadraticCurveTo(-2, -2, 0, -ponta * .64);
      ctx.quadraticCurveTo(2, -2, ponta, 0); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function desenharEfeitos(ctx, m, e) {
  for (const o of e.ondas) desenharOnda(ctx, m, o);
  for (const t of e.orbes) desenharEmVoo(ctx, m, t, false);
  for (const t of e.filhas) desenharEmVoo(ctx, m, t, true);
}

export default {
  id: 'echinococcus', nome: 'Echinococcus granulosus',
  tracos: [
    { id: 'vesiculas', nome: 'Vesículas-filhas', descricao: 'A ruptura solta duas vesículas douradas. Uma carga alta forma a terceira.' },
    { id: 'parede', nome: 'Parede espessa', descricao: 'O cisto ricocheteia uma vez ao tocar um inimigo ou a borda da arena.' }
  ],
  especial: 'Ruptura comandada',
  carregar, criar, atualizar, cancelar, desenhar, desenharEfeitos
};

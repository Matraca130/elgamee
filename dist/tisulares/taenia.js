import { Personagem2D } from '../personagem-2d.js';

const atlas = new URL('./arte/taenia-pecas.webp', import.meta.url);
let pintura, carregamento;

function carregar() {
  if (typeof Image === 'undefined') return Promise.resolve();
  if (!carregamento) carregamento = new Promise((resolver, rejeitar) => {
    const imagem = new Image();
    imagem.onload = () => { pintura = imagem; resolver(); };
    imagem.onerror = () => { carregamento = null; rejeitar(new Error('A pintura da tênia não carregou.')); };
    imagem.src = atlas.href;
  });
  return carregamento;
}

const tau = Math.PI * 2;
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const misturar = (a, b, t) => a + (b - a) * t;
const distancia = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const suave = (t) => { const u = limitar(t); return u * u * (3 - 2 * u); };
const anguloCurto = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const passoRastro = 3.5;
const totalAmostras = 100;
const comprimentoPlaca = 17;
const placasCurtas = 4, placasLongas = 17;
const neutra = { x: 0, y: 0, sx: 1, sy: 1, giro: 0 };
const q = (tempo, pose) => ({ ...neutra, ...pose, tempo });

function clipe(duracao, quadros, eventos = [], loop = false) {
  return { duracao, quadros, eventos, loop };
}

const modeloCabeca = {
  neutra,
  frenteNoPlano: 0,
  pontos: { gancho: [14, 0] },
  clipes: {
    idle: clipe(1.5, [q(0), q(.72, { y: -.6, sx: 1.018, sy: 1.025 }), q(1.5)], [], true),
    move: clipe(.62, [q(0), q(.27, { x: .75, y: -.35, sx: 1.025, sy: .975 }), q(.62)], [], true),
    shoot: clipe(.38, [
      q(0), q(.075, { x: -1.1, sx: .94, sy: 1.06 }), q(.11, { x: 1.3, sx: 1.045, sy: .97 }),
      q(.19, { x: -.5, sx: .975, sy: 1.03 }), q(.38)
    ], [{ tempo: .11, nome: 'lamina' }]),
    dash: clipe(.33, [
      q(0), q(.045, { x: 2.7, sx: 1.15, sy: .87 }), q(.19, { x: 1.7, sx: 1.1, sy: .92 }),
      q(.245, { x: -.7, sx: .93, sy: 1.08 }), q(.33)
    ]),
    hurt: clipe(.26, [q(0), q(.045, { x: -2.8, giro: -.12, sx: .87, sy: 1.1 }), q(.15, { x: .6, giro: .035 }), q(.26)]),
    gancho: clipe(.48, [
      q(0), q(.07, { x: -2, sx: .9, sy: 1.08 }), q(.17, { x: 3, sx: 1.13, sy: .92 }),
      q(.28, { x: 1, sx: 1.05 }), q(.39, { x: -1.2, sy: 1.03 }), q(.48)
    ]),
    fita: clipe(.78, [
      q(0), q(.12, { x: -.8, sy: 1.06 }), q(.31, { x: -2.2, sx: .91, sy: 1.13 }),
      q(.44, { x: 1, sx: 1.045, sy: .975 }), q(.78)
    ], [{ tempo: .31, nome: 'apertar' }])
  },
  desenharCamadas(ctx) {
    if (pintura) {
      ctx.drawImage(pintura, 0, 0, 96, 82, -16.5, -15.4, 33, 28.2);
      return;
    }
    ctx.fillStyle = '#f1c597'; ctx.strokeStyle = '#4f292a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, -1, 15, 11, .03, 0, tau); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#39272a'; ctx.beginPath(); ctx.ellipse(7.5, -1.5, 2.6, 2.0, -.16, 0, tau); ctx.fill();
  }
};

function semearRastro(m) {
  const h = m.jogador;
  const costas = Math.atan2(h.mira.y, h.mira.x) + Math.PI;
  let x = h.x, y = h.y, angulo = costas - .45;
  const pontos = [{ x, y }];
  for (let i = 1; i < totalAmostras; i++) {
    const borda = Math.min(x, m.largura - x, y, m.altura - y);
    // A fita nasce já apoiada em uma curva. O caminho andado substitui essa
    // pose de repouso à medida que a cabeça arrasta as placas pelo cenário.
    const desejado = borda < 38 ? Math.atan2(m.altura / 2 - y, m.largura / 2 - x)
      : costas - .53 * Math.cos(i * passoRastro / 39 - .55);
    angulo += limitar(anguloCurto(desejado - angulo), -.18, .18);
    x += Math.cos(angulo) * passoRastro;
    y += Math.sin(angulo) * passoRastro;
    pontos.push({ x, y });
  }
  return pontos;
}

function criar(m) {
  const comprida = m.tracos.has('proglotes');
  const e = {
    cabeca: new Personagem2D(modeloCabeca), rastro: semearRastro(m), juntas: [],
    placas: [], quantidade: comprida ? placasLongas : placasCurtas,
    projeteis: [], proximoTiro: 0, proximoGancho: 0, proximaFita: 0,
    ultimaSoltura: -10, feridoAnterior: 0, recolhimento: null, gancho: null
  };
  montarCorpo(m, e);
  return e;
}

function guardarPassos(m, e) {
  const h = m.jogador, anterior = e.rastro[0], d = distancia(anterior, h);
  if (d < passoRastro) return;
  if (d > 145) { e.rastro = semearRastro(m); return; }
  const n = Math.floor(d / passoRastro);
  const dx = (h.x - anterior.x) / d, dy = (h.y - anterior.y) / d;
  for (let i = 1; i <= n; i++) e.rastro.unshift({
    x: anterior.x + dx * passoRastro * i, y: anterior.y + dy * passoRastro * i
  });
  e.rastro.length = Math.min(totalAmostras, e.rastro.length);
}

// As amostras têm espaçamento físico constante. A cauda repete a curva mesmo
// quando o jogador freia ou olha para o alvo enquanto se desloca de costas.
function amostra(e, h, s) {
  const ponta = e.rastro[0], sobra = distancia(ponta, h);
  if (s <= sobra && sobra > .001) return { x: misturar(h.x, ponta.x, s / sobra), y: misturar(h.y, ponta.y, s / sobra) };
  const indice = Math.max(0, s - sobra) / passoRastro;
  const i = Math.min(e.rastro.length - 2, Math.floor(indice)), f = limitar(indice - i);
  return { x: misturar(e.rastro[i].x, e.rastro[i + 1].x, f), y: misturar(e.rastro[i].y, e.rastro[i + 1].y, f) };
}

function retracao(t) {
  if (t < .12) return -.035 * suave(t / .12);
  if (t < .32) return misturar(-.035, .76, suave((t - .12) / .2));
  return .76 * (1 - suave((t - .32) / .46));
}

function montarCorpo(m, e) {
  const h = m.jogador, local = h.loc;
  const comprimento = 9 + e.quantidade * comprimentoPlaca;
  const contar = Math.ceil(e.quantidade - .0001);
  const juntas = [{ x: h.x, y: h.y }];
  const fita = e.recolhimento;
  const contrair = fita ? retracao(m.tempo - fita.inicio) : 0;
  const golpe = e.cabeca.acao;
  const forca = golpe === 'hurt' ? -3.6 : golpe === 'dash' ? 2.8 : 0;
  for (let i = 0; i <= contar; i++) {
    const s = Math.min(comprimento, 9 + comprimentoPlaca * i);
    const recolher = fita && !fita.fechada ? 1 - contrair * .49 : 1;
    const d = s * recolher, p = amostra(e, h, d), antes = amostra(e, h, Math.max(0, d - 3.5));
    const depois = amostra(e, h, d + 3.5);
    const tx = antes.x - depois.x, ty = antes.y - depois.y, modulo = Math.hypot(tx, ty) || 1;
    const impulso = h.dash > 0 ? .55 : 1;
    const ganho = m.reduzido ? .25 : (.64 + 1.9 * local.intensidade) * impulso;
    const onda = Math.sin(local.faseAssinada * tau + m.tempo * 1.7 - s / 21) * ganho * limitar(s / 22);
    p.x -= onda * ty / modulo; p.y += onda * tx / modulo;
    if (forca) {
      const pulso = Math.sin(Math.PI * limitar((e.cabeca.tempo - s / 580) / .14));
      const recuo = forca * pulso * Math.exp(-s / 95) * (m.reduzido ? .5 : 1);
      p.x += recuo * tx / modulo; p.y += recuo * ty / modulo;
    }
    if (fita?.fechada && fita.juntas[i + 1]) {
      const base = fita.juntas[i + 1], peso = suave(s / 36);
      p.x += (fita.centro.x - base.x) * contrair * peso;
      p.y += (fita.centro.y - base.y) * contrair * peso;
    }
    juntas.push(p);
  }
  e.juntas = juntas;
  const placas = [];
  for (let i = 1; i + 1 < juntas.length; i++) {
    const a = juntas[i], b = juntas[i + 1];
    placas.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 1.4 });
  }
  e.placas = placas;
}

function emissores(m, e) {
  const segundo = Math.floor(e.placas.length * .63);
  return m.tracos.has('proglotes') && segundo > 1 ? [0, segundo] : [0];
}

function posicaoDaMarca(e, indice) {
  return e.placas[Math.min(indice, e.placas.length - 1)];
}

function disparar(m, e) {
  const mira = m.jogador.mira;
  for (const [ordem, indice] of emissores(m, e).entries()) {
    const p = posicaoDaMarca(e, indice);
    e.projeteis.push({
      x: p.x, y: p.y, angulo: Math.atan2(mira.y, mira.x), tempo: 0, distancia: 0,
      fase: 'ida', curva: 0, sentido: ordem ? -1 : 1, indice,
      retorna: m.tracos.has('retorno'), atingidos: new Set(), rastro: []
    });
    m.marcar('taenia-lamina', p.x, p.y);
  }
  e.ultimaSoltura = m.tempo;
}

function distanciaTrecho(x, y, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = limitar(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}

function avancarLamina(m, e, v, dt) {
  const p = posicaoDaMarca(e, v.indice);
  const antigo = { x: v.x, y: v.y };
  let velocidade = 455;
  if (v.fase === 'curva') {
    v.curva += dt;
    v.angulo = v.anguloIda + v.sentido * Math.PI * suave(v.curva / .17);
    velocidade = 335;
    if (v.curva >= .17) {
      v.fase = 'volta'; v.atingidos.clear();
      for (const alvo of m.alvos) if (distancia(alvo, v) <= alvo.raio + 4) v.atingidos.add(alvo.id);
      m.marcar('taenia-retorno', v.x, v.y);
    }
  }
  if (v.fase === 'volta') {
    velocidade = 535;
    if (distancia(p, v) < velocidade * dt + 8) return false;
    const destino = Math.atan2(p.y - v.y, p.x - v.x);
    v.angulo += limitar(anguloCurto(destino - v.angulo), -15 * dt, 15 * dt);
  }
  const ux = Math.cos(v.angulo), uy = Math.sin(v.angulo), passo = velocidade * dt;
  v.x += ux * passo; v.y += uy * passo; v.tempo += dt; v.distancia += passo;
  v.rastro.push(antigo);
  if (v.rastro.length > (m.reduzido ? 4 : 12)) v.rastro.shift();
  for (const alvo of m.alvos) {
    if (alvo.vida <= 0 || v.atingidos.has(alvo.id) || distanciaTrecho(alvo.x, alvo.y, antigo, v) > alvo.raio + 4.2) continue;
    v.atingidos.add(alvo.id);
    m.ferir(alvo, v.fase === 'volta' ? 10 : 13, ux * 33, uy * 33);
    if (!v.retorna) return false;
  }
  if (v.fase === 'ida') {
    const margem = v.retorna ? 30 : -14;
    const limite = v.x < margem || v.x > m.largura - margem || v.y < margem || v.y > m.altura - margem;
    if (v.distancia >= (v.retorna ? 252 : 345) || limite) {
      if (!v.retorna) return false;
      v.anguloIda = v.angulo; v.fase = 'curva';
    }
  }
  return v.tempo < 2.75;
}

function areaCentro(pontos) {
  let areaDupla = 0, cx = 0, cy = 0;
  for (let i = 0; i < pontos.length; i++) {
    const a = pontos[i], b = pontos[(i + 1) % pontos.length], cruz = a.x * b.y - b.x * a.y;
    areaDupla += cruz; cx += (a.x + b.x) * cruz; cy += (a.y + b.y) * cruz;
  }
  if (Math.abs(areaDupla) < 2) return { area: 0, centro: pontos[0] };
  return { area: Math.abs(areaDupla) / 2, centro: { x: cx / (3 * areaDupla), y: cy / (3 * areaDupla) } };
}

function dentro(x, y, pontos) {
  let cruzou = false;
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const a = pontos[j], b = pontos[i];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) cruzou = !cruzou;
  }
  return cruzou;
}

function prepararFita(m, e) {
  const juntas = e.juntas.map(p => ({ ...p }));
  const fita = { inicio: m.tempo, juntas, contorno: juntas, fechada: false, centro: juntas[0], area: 0 };
  for (let i = 5; i < juntas.length; i++) {
    if (distancia(juntas[0], juntas[i]) > 44) continue;
    const contorno = juntas.slice(0, i + 1), { area, centro } = areaCentro(contorno);
    if (area >= 350 && area > fita.area) Object.assign(fita, { contorno, area, centro, fechada: true });
  }
  return fita;
}

function apertarFita(m, e) {
  const f = e.recolhimento;
  if (!f) return;
  for (const alvo of m.alvos) {
    if (alvo.vida <= 0) continue;
    const perto = f.juntas.some((p, i) => i > 0 && distanciaTrecho(alvo.x, alvo.y, f.juntas[i - 1], p) <= alvo.raio + 12);
    if (!perto && !(f.fechada && dentro(alvo.x, alvo.y, f.contorno))) continue;
    const dx = f.centro.x - alvo.x, dy = f.centro.y - alvo.y, d = Math.hypot(dx, dy) || 1;
    const puxao = Math.min(f.fechada ? 265 : 160, d * 6);
    m.ferir(alvo, f.fechada ? 29 : 17, dx / d * puxao, dy / d * puxao);
  }
  m.marcar(f.fechada ? 'taenia-laco' : 'taenia-varredura', f.centro.x, f.centro.y);
}

function bico(m, e) {
  const h = m.jogador;
  return e.cabeca.ponto('gancho', { x: h.x, y: h.y - 1, escala: 1, lado: 1 }, e.cabeca.pose(), undefined, h.loc);
}

function atualizarGancho(m, e) {
  const g = e.gancho;
  if (!g) return;
  const t = m.tempo - g.inicio, base = bico(m, e);
  if (t < .065) { g.ponta = base; return; }
  if (g.alvo && g.alvo.vida > 0) {
    g.ponta = { x: g.alvo.x, y: g.alvo.y };
    if (t > .29) {
      const u = suave((t - .29) / .16);
      g.ponta.x = misturar(g.ponta.x, base.x, u); g.ponta.y = misturar(g.ponta.y, base.y, u);
    }
    return;
  }
  const fase = t <= .235 ? suave((t - .065) / .17) : 1 - suave((t - .235) / .215);
  const ponta = { x: base.x + g.dx * fase * 170, y: base.y + g.dy * fase * 170 };
  if (!g.alvo && t <= .235) {
    let alvoMaisProximo, menor = Infinity;
    for (const alvo of m.alvos) {
      if (alvo.vida <= 0 || distanciaTrecho(alvo.x, alvo.y, g.ponta, ponta) > alvo.raio + 4) continue;
      const d = distancia(g.ponta, alvo);
      if (d < menor) { menor = d; alvoMaisProximo = alvo; }
    }
    if (alvoMaisProximo) {
      const alvo = alvoMaisProximo, dx = base.x - alvo.x, dy = base.y - alvo.y, d = Math.hypot(dx, dy) || 1;
      m.ferir(alvo, 6, dx / d * Math.min(390, d * 4), dy / d * Math.min(390, d * 4));
      g.alvo = alvo; m.marcar('taenia-gancho', alvo.x, alvo.y);
    }
  }
  g.ponta = ponta;
}

function interromper(e, acao) {
  e.recolhimento = null; e.gancho = null;
  e.cabeca.tocar(acao);
}

function atualizar(m, e, entrada, dt) {
  const h = m.jogador;
  guardarPassos(m, e);
  const total = m.tracos.has('proglotes') ? placasLongas : placasCurtas;
  e.quantidade += limitar(total - e.quantidade, -dt * 13, dt * 13);
  montarCorpo(m, e);
  e.projeteis = e.projeteis.filter(v => avancarLamina(m, e, v, dt));
  const atingida = h.ferido > e.feridoAnterior + .009;
  e.feridoAnterior = h.ferido;
  const rig = e.cabeca;
  if (atingida) interromper(e, 'hurt');
  else if (entrada.iniciouDash) interromper(e, 'dash');
  else if (entrada.especial && m.tempo >= e.proximaFita && !['hurt', 'dash', 'fita'].includes(rig.acao)) {
    interromper(e, 'fita'); e.recolhimento = prepararFita(m, e); e.proximaFita = m.tempo + 2.1;
  } else if (entrada.acessorio && m.tempo >= e.proximoGancho && !['hurt', 'dash', 'fita', 'gancho'].includes(rig.acao)) {
    interromper(e, 'gancho');
    e.gancho = { inicio: m.tempo, dx: h.mira.x, dy: h.mira.y, ponta: bico(m, e), alvo: null };
    e.proximoGancho = m.tempo + 1.65;
  } else if (rig.acao === 'idle' || rig.acao === 'move') {
    if ((entrada.atacando || entrada.iniciouAtaque) && m.tempo >= e.proximoTiro) {
      rig.tocar('shoot'); e.proximoTiro = m.tempo + .445;
    } else rig.tocar(h.loc.andando ? 'move' : 'idle');
  }
  const terminou = rig.avancar(dt, nome => {
    if (nome === 'lamina') disparar(m, e);
    if (nome === 'apertar') apertarFita(m, e);
  });
  atualizarGancho(m, e);
  if (terminou) interromper(e, h.loc.andando ? 'move' : 'idle');
}

function poligonoSuave(ctx, vertices, corte = .16) {
  ctx.beginPath();
  const ultimo = vertices[vertices.length - 1], primeiro = vertices[0];
  ctx.moveTo(misturar(ultimo.x, primeiro.x, .5), misturar(ultimo.y, primeiro.y, .5));
  vertices.forEach((p, i) => {
    const anterior = vertices[(i + vertices.length - 1) % vertices.length], proximo = vertices[(i + 1) % vertices.length];
    ctx.lineTo(misturar(p.x, anterior.x, corte), misturar(p.y, anterior.y, corte));
    ctx.quadraticCurveTo(p.x, p.y, misturar(p.x, proximo.x, corte), misturar(p.y, proximo.y, corte));
  });
  ctx.closePath();
}

function secoes(e) {
  return e.juntas.map((p, i, pontos) => {
    const a = pontos[Math.max(0, i - 1)], b = pontos[Math.min(pontos.length - 1, i + 1)];
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const raio = 13 - 1.7 * (i / (pontos.length - 1)) ** 2 - (i === 1 ? 1.0 : 0);
    const nx = -(a.y - b.y) / d * raio, ny = (a.x - b.x) / d * raio * .86;
    return { x: p.x, y: p.y, nx, ny };
  });
}

function pintarPlaca(ctx, a, b, i, ultima) {
  const cantos = [
    { x: a.x - a.nx, y: a.y - a.ny }, { x: a.x + a.nx, y: a.y + a.ny },
    { x: b.x + b.nx, y: b.y + b.ny }, { x: b.x - b.nx, y: b.y - b.ny }
  ];
  const corte = ultima ? .26 : .14;
  ctx.save(); ctx.translate(0, 3.1); poligonoSuave(ctx, cantos, corte);
  ctx.fillStyle = '#985561'; ctx.strokeStyle = '#452b2c'; ctx.lineWidth = 1.65; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(0, -.45); poligonoSuave(ctx, cantos, corte);
  ctx.fillStyle = '#f1c697'; ctx.fill(); ctx.save(); ctx.clip();
  const dx = a.x - b.x, dy = a.y - b.y;
  const nx = (a.nx + b.nx) * 1.45, ny = (a.ny + b.ny) * 1.45;
  ctx.transform(dx * 1.52, dy * 1.52, nx, ny, (a.x + b.x) / 2, (a.y + b.y) / 2);
  if (pintura) ctx.drawImage(pintura, i % 3 ? 99 : 168, 0, 64, 64, -.5, -.5, 1, 1);
  ctx.restore();
  poligonoSuave(ctx, cantos, corte); ctx.strokeStyle = '#ac7356'; ctx.lineWidth = 1.05; ctx.stroke();
  ctx.restore();
}

function marca(ctx, p, mira, brilho) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(mira.y, mira.x));
  const tamanho = 1 + brilho * .34;
  ctx.scale(tamanho, tamanho); ctx.fillStyle = brilho > .3 ? '#dff9ff' : '#b8dff7'; ctx.strokeStyle = '#467da5'; ctx.lineWidth = 1.05;
  for (const a of [-.59, 0, .59]) {
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(2.6, 0); ctx.quadraticCurveTo(-1, -2.3, -4.9, 0); ctx.quadraticCurveTo(-1.2, 1.7, 2.6, 0);
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

function desenhar(ctx, m, e) {
  const h = m.jogador, pontos = e.juntas;
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(51,27,28,.25)'; ctx.lineWidth = 18;
  ctx.beginPath(); pontos.forEach((p, i) => i ? ctx.lineTo(p.x + 2, p.y + 5) : ctx.moveTo(p.x + 2, p.y + 5)); ctx.stroke();
  ctx.fillStyle = 'rgba(51,27,28,.24)'; ctx.beginPath(); ctx.ellipse(h.x + 2, h.y + 6, 15, 7, 0, 0, tau); ctx.fill();
  const secoesFita = secoes(e);
  for (let i = secoesFita.length - 2; i >= 1; i--) pintarPlaca(ctx, secoesFita[i], secoesFita[i + 1], i, i === secoesFita.length - 2);
  const prepara = e.cabeca.acao === 'shoot' && e.cabeca.tempo < .11 ? e.cabeca.tempo / .11 : 0;
  const soltura = limitar(1 - (m.tempo - e.ultimaSoltura) / .14);
  for (const indice of emissores(m, e)) marca(ctx, posicaoDaMarca(e, indice), h.mira, Math.max(prepara, soltura));
  const pose = e.cabeca.pose();
  e.cabeca.desenhar(ctx, { x: h.x, y: h.y - 1, lado: 1, escala: 1 }, pose, { locomocao: h.loc });
  ctx.restore();
}

function desenharGancho(ctx, m, e) {
  const g = e.gancho, base = bico(m, e), t = m.tempo - g.inicio;
  if (t < .065 || distancia(base, g.ponta) < 3) return;
  const meio = { x: (base.x + g.ponta.x) / 2, y: (base.y + g.ponta.y) / 2 + (g.alvo ? 2 : 8) };
  ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(meio.x, meio.y, g.ponta.x, g.ponta.y);
  ctx.strokeStyle = '#493046'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#eacfa9'; ctx.lineWidth = 1.15; ctx.stroke();
  ctx.save(); ctx.translate(g.ponta.x, g.ponta.y); ctx.rotate(Math.atan2(g.dy, g.dx));
  ctx.beginPath(); ctx.moveTo(-5.5, -1.5); ctx.quadraticCurveTo(2, -5.5, 6.2, 0);
  ctx.quadraticCurveTo(2.7, 3.5, -2.4, 2.4); ctx.lineTo(.7, .1); ctx.closePath();
  ctx.fillStyle = '#fce9c1'; ctx.fill(); ctx.strokeStyle = '#53404b'; ctx.stroke(); ctx.restore();
}

function desenharEfeitos(ctx, m, e) {
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  for (const v of e.projeteis) {
    if (v.rastro.length) {
      ctx.beginPath(); ctx.moveTo(v.rastro[0].x, v.rastro[0].y);
      for (let i = 1; i < v.rastro.length; i++) ctx.lineTo(v.rastro[i].x, v.rastro[i].y);
      ctx.lineTo(v.x, v.y); ctx.strokeStyle = v.fase === 'ida' ? 'rgba(159,218,251,.58)' : 'rgba(180,240,250,.8)';
      ctx.lineWidth = v.fase === 'ida' ? 1.1 : 1.7; ctx.stroke();
    }
    ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.angulo + .095);
    if (pintura) ctx.drawImage(pintura, 240, 0, 103, 37, -12.5, -4.6, 25, 9.2);
    else { ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, -3); ctx.lineTo(-12, 0); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fillStyle = '#e0f3ff'; ctx.fill(); }
    ctx.restore();
  }
  if (e.gancho) desenharGancho(ctx, m, e);
  const f = e.recolhimento;
  if (f) {
    const t = m.tempo - f.inicio;
    if (f.fechada && t < .32) {
      ctx.beginPath(); e.juntas.slice(0, f.contorno.length).forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath(); ctx.fillStyle = 'rgba(158,213,230,.13)'; ctx.fill();
    }
    if (t > .12 && t < .49) {
      const brilho = Math.sin(Math.PI * limitar((t - .12) / .37));
      ctx.beginPath(); e.juntas.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      if (f.fechada) ctx.closePath();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(222,248,251,' + (brilho * .82) + ')'; ctx.stroke();
    }
  }
  ctx.restore();
}

export default {
  id: 'taenia', nome: 'Taenia solium', especial: 'Recolher a fita', acessorio: 'Gancho do escólex',
  tracos: [
    { id: 'proglotes', nome: 'Proglotes adicionais', descricao: 'A fita cresce e passa a disparar de dois segmentos.' },
    { id: 'retorno', nome: 'Lâmina de retorno', descricao: 'Cada lâmina faz uma curva e volta ao segmento que disparou.' }
  ],
  criar, carregar, atualizar, desenhar, desenharEfeitos
};

const volta = 2 * Math.PI;
const tinta = '#2b1a31';
const desdeEntrada = 1.8;
const duracoes = { aviso: 1.05, impacto: .36, bile: 1.45, ciclo: 5.9 };
const caminhosPintados = new Map();

export function estadoLanceta(lanceta, tempo, indice = 0) {
  const espera = desdeEntrada + (lanceta.phase ?? indice * .56);
  if (tempo < espera) return { fase: 'oculta', progresso: 0 };
  const idade = (tempo - espera) % duracoes.ciclo;
  const { aviso, impacto, bile } = duracoes;
  if (idade < aviso) return { fase: 'aviso', progresso: idade / aviso };
  if (idade < aviso + impacto) return { fase: 'impacto', progresso: (idade - aviso) / impacto };
  if (idade < aviso + impacto + bile) {
    return { fase: 'bile', progresso: (idade - aviso - impacto) / bile };
  }
  return { fase: 'oculta', progresso: 0 };
}

export function atualizarLancetas(arena, tempo, jogador, causarDano) {
  let dano = 0;
  for (const [indice, lanceta] of (arena?.lancetas ?? []).entries()) {
    const { fase } = estadoLanceta(lanceta, tempo, indice);
    const distancia = Math.hypot(jogador.x - lanceta.x, jogador.y - lanceta.y);
    if (fase === 'impacto' && distancia <= (lanceta.r ?? 24)) {
      dano = Math.max(dano, lanceta.impactDamage ?? 10);
    }
    if (fase === 'bile' && distancia <= (lanceta.liquidR ?? 40)) {
      dano = Math.max(dano, lanceta.liquidDamage ?? 22);
    }
  }
  if (dano > 0) causarDano(dano);
}

function oval(g, x, y, rx, ry, fundo, borda, largura = 2) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, volta);
  g.fillStyle = fundo;
  g.fill();
  if (borda) {
    g.strokeStyle = borda;
    g.lineWidth = largura;
    g.stroke();
  }
}

function pintura(g, caminho, cor, borda = tinta, largura = 2) {
  if (!caminhosPintados.has(caminho)) caminhosPintados.set(caminho, new Path2D(caminho));
  const forma = caminhosPintados.get(caminho);
  g.fillStyle = cor;
  g.fill(forma);
  if (borda) {
    g.lineWidth = largura;
    g.strokeStyle = borda;
    g.stroke(forma);
  }
}

function alcanceDaBile(g, raio) {
  g.save();
  g.strokeStyle = '#e1e98c';
  g.setLineDash([4, 5]);
  g.lineWidth = 1.7;
  g.beginPath();
  g.arc(0, 0, raio, 0, volta);
  g.stroke();
  g.restore();
}

function desenharAviso(g, r, liquidR, progresso) {
  alcanceDaBile(g, liquidR);
  oval(g, 0, 0, r, r, '#c76a4445', '#ffc28a');
  g.beginPath();
  g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + volta * progresso);
  g.lineWidth = 3.5;
  g.strokeStyle = '#fff6c2';
  g.stroke();
  g.scale(r / 24, r / 24);
  pintura(g, 'M-15 2 L-9 -4 -4 1 -1 -8 5 -2 10 -6 14 0 10 4 5 1 0 8 -5 5 -10 8Z', '#ffce91', '#833f49', 1.1);
}

function desenharEspigoes(g, r, liquidR, progresso, reduzido) {
  alcanceDaBile(g, liquidR);
  oval(g, 0, 0, r, r, '#b768335e', '#ffd494');
  g.scale(r / 24, r / 24);
  const subida = reduzido ? 1 : Math.min(1, .35 + progresso * 8);
  g.scale(1, subida);
  pintura(g, 'M-17 12 Q-11 4 1 6 Q14 3 18 12 Q5 19-17 12Z', '#573047');
  pintura(g, 'M-15 9 L-9 -12 -5 9 -9 13Z M8 11 L12 -13 16 6 12 14Z', '#d78c57');
  pintura(g, 'M-8 10 L3 -23 8 9 2 14Z', '#f2c98a');
  pintura(g, 'M-5 8 L3 -23 3 6 0 11Z M9 9 L12 -13 12 7Z', '#fff3ba', null);
  oval(g, -8, 8, 2, 3, '#e3f182');
  oval(g, 10, 12, 2.6, 1.8, '#b6d465');
}

function desenharBile(g, raio, progresso, reduzido) {
  g.globalAlpha *= 1 - .24 * progresso;
  const brilho = g.createRadialGradient(-raio * .15, -raio * .2, 1, 0, 0, raio);
  brilho.addColorStop(0, '#c6e86bb3');
  brilho.addColorStop(.60, '#71823eda');
  brilho.addColorStop(1, '#4e6125d6');
  oval(g, 0, 0, raio, raio, brilho, '#d9ed90', 2.2);
  g.scale(raio / 40, raio / 40);
  pintura(g, 'M-31 2 Q-23 -15 -12 -11 Q-2 -20 7 -12 Q16 -9 19 -3 Q29 0 28 9 Q18 17 9 15 Q-2 22 -15 14 Q-25 17 -31 2Z', '#bbd96255', null);
  const subida = reduzido ? 0 : 1.2 * Math.sin(progresso * volta * 3);
  oval(g, -13, -15 - subida, 3.5, 2.5, '#e7f3a1', '#657b37', 1.4);
  oval(g, 19, 5 + subida, 4.4, 3, '#b8d36a', '#55672f', 1.2);
  oval(g, -5, 18 - subida, 2.1, 1.7, '#d4e891');
}

export function desenharLancetas(g, arena, tempo, reduzido = false) {
  for (const [indice, lanceta] of (arena?.lancetas ?? []).entries()) {
    const { x, y, r = 24, liquidR = 40 } = lanceta;
    const { fase, progresso } = estadoLanceta(lanceta, tempo, indice);
    g.save();
    g.translate(x, y);
    g.lineJoin = 'round';
    if (fase === 'aviso') desenharAviso(g, r, liquidR, progresso);
    if (fase === 'impacto') desenharEspigoes(g, r, liquidR, progresso, reduzido);
    if (fase === 'bile') desenharBile(g, liquidR, progresso, reduzido);
    if (fase === 'oculta') oval(g, 0, 0, 6, 3, '#522b40', '#ba785c', 1.1);
    g.restore();
  }
}

function olhos(g, piscar, revelado) {
  for (const x of [-6, 6]) {
    if (piscar) {
      pintura(g, `M${x - 4} -5 q4 2 8 0`, tinta, tinta, 1.5);
    } else {
      const altura = revelado ? 3.8 : 2.2;
      oval(g, x, -5, 3.7, altura, '#fff2c7', tinta, 1.3);
      oval(g, x + .55, -4.8, 1.35, altura * .58, tinta);
    }
  }
}

function viajante(g) {
  pintura(g, 'M-21 3 Q-19 -11 -10 -21 Q-1 -28 8 -20 Q18 -13 18 0 L25 18 14 16 7 21 -3 18 -15 22 -10 13 -23 15Z', '#766085');
  pintura(g, 'M-21 3 Q-19 -11 -10 -21 Q-2 -27 8 -20 Q0 -19 -5 -14 Q-14 -10 -13 -1 L-19 11Z', '#ab8eb3', null);
  pintura(g, 'M-13 -3 Q-13 -15 -1 -17 Q11 -14 13 -4 L10 1 -8 2Z', '#493350');
  pintura(g, 'M-15 2 Q-2 8 11 0 L17 6 Q10 13 3 12 L4 20 -2 19 -5 12 -13 10Z', '#b27c61');
  pintura(g, 'M-12 3 Q0 7 11 2 L13 4 Q6 8 -3 8Z', '#efc58f', null);
  pintura(g, 'M8 8 L16 12 14 17 7 13Z', '#f6dca7', '#56384b', 1.1);
  pintura(g, 'M11 8 l2 7 M8 10 l8 3', '#926a60', '#926a60', .9);
}

function partícula(g) {
  g.save();
  g.rotate(Math.PI / 12);
  for (let i = 0; i < 8; i++) {
    g.rotate(volta / 8);
    pintura(g, 'M-3 -15 L-3 -22 -6 -24 -3 -27 3 -27 6 -24 3 -22 3 -15Z', '#dab971');
  }
  g.restore();
  const envoltorio = g.createRadialGradient(-9, -10, 3, 1, 1, 23);
  envoltorio.addColorStop(0, '#c8eea4');
  envoltorio.addColorStop(.55, '#5ba994');
  envoltorio.addColorStop(1, '#446179');
  oval(g, 0, 0, 20, 19, envoltorio, tinta, 2.4);
  pintura(g, 'M0 -15 L13 -8 14 5 5 15 -9 12 -15 2 -12 -10Z', '#a68ab7', '#533666', 1.5);
  pintura(g, 'M-14 -5 Q-13 -13 -4 -15 Q-11 -11 -12 -5Z M8 9 L14 5 13 10 6 14Z', '#f7deab', null);
  pintura(g, 'M-5 5 Q-3 9 1 6 Q4 4 6 7 M-5 9 Q-1 7 4 10', '#55346a', '#55346a', 1.2);
}

export function desenharAliadoHepatico(g, { x, y, r = 25 }, tempo, { revelado = false, reduzido = false } = {}) {
  const balanco = reduzido ? 0 : Math.sin(tempo * 4) * (revelado ? 2 : .9);
  const piscar = !reduzido && tempo % 3.7 > 3.56;
  g.save();
  g.translate(x, y);
  g.scale(r / 25, r / 25);
  g.lineJoin = 'round';
  oval(g, 0, 12, 22, 7, '#291c34b3');
  oval(g, 0, 12, 25, 12, '#f6d79412', '#ffdfab', 1.5);
  g.translate(0, -7 + balanco);
  if (revelado) partícula(g);
  else viajante(g);
  olhos(g, piscar, revelado);
  g.restore();
}

export function desenharHepatocito(g, inimigo, tempo, reduzido = false) {
  const { x, y, r, hitAt, phase } = inimigo;
  const impacto = Math.max(0, 1 - (tempo - hitAt) / .18);
  const respiracao = reduzido ? 0 : Math.sin(tempo * 2.8 + phase) * .45;
  g.save();
  g.translate(x, y);
  g.scale(r / 15, r / 15);
  g.lineJoin = 'round';
  oval(g, 0, 11, 17, 5, '#2b1a318f');
  g.translate(0, -2 + respiracao);
  if (!reduzido) g.scale(1 + impacto * .10, 1 - impacto * .07);
  pintura(g, 'M-21 4 L-11 -15 9 -17 21 -1 12 15 -9 17Z', '#87484c', tinta, 2.8);
  pintura(g, 'M-20 1 L-11 -15 9 -17 20 -4 11 11 -9 13Z', '#dc9b59', impacto ? '#fff3c4' : '#6d3540', 1.45);
  pintura(g, 'M-15 -5 L-9 -12 8 -14 12 -10 1 -10 -6 -8 -12 -2Z', '#ffe2a4', null);
  pintura(g, 'M15 -7 L17 -4 10 10 5 10 11 4Z M-17 1 L-13 3 -9 10 -15 6Z', '#b26244', null);
  oval(g, 0, -2, 7, 6, '#773d68', '#572b50', 1.65);
  oval(g, -1.2, -3.2, 3.9, 2.7, '#b77f99');
  oval(g, -.4, -3.5, 1.6, 1.5, '#f0bfbc');
  oval(g, -10, 1, 1.5, 1.2, '#f7c478');
  oval(g, 10, -3, 1.7, 1.3, '#f7c478');
  g.restore();
}

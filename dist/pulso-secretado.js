// A carga ocupa o intervalo entre o segundo e o terceiro tiro. O relógio de
// soltura começa no mesmo tick em que o jogo aplica o dano.
export const duracaoPulsoSecretado = .4;

function suavizar(t) {
  const v = Math.max(0, Math.min(1, t));
  return v * v * (3 - 2 * v);
}

export function posePulsoSecretado(carga, idade, reduzido = false) {
  const soltando = idade >= 0 && idade < duracaoPulsoSecretado;
  const pressao = soltando ? 1 - suavizar(idade / .085) : suavizar(carga);
  if (reduzido) return {torcao:0, compressao:0, altura:0, bolsa:0, arrasto:0, pressao};
  // O corpo desarma antes das bolsas, que alcançam o giro durante a retomada.
  const gesto = (pico, fim) => suavizar(idade / pico) * (1 - suavizar((idade - pico) / (fim - pico)));
  const impulso = soltando ? gesto(.065, .21) : 0;
  const volta = soltando ? gesto(.19, duracaoPulsoSecretado) : 0;
  const arrasto = soltando ? gesto(.105, .31) : 0;
  return {
    torcao: -.22 * pressao + .24 * impulso - .046 * volta,
    compressao: .13 * pressao - .13 * impulso + .028 * volta,
    altura: 2.5 * pressao - 4.4 * impulso + .6 * volta,
    bolsa: .52 * pressao - .30 * arrasto + .07 * volta,
    arrasto: .33 * pressao - .69 * arrasto,
    pressao
  };
}

// Um filete engrossa perto da ponta e se afina até desaparecer na cauda.
// Os três filetes dão uma volta ao redor da mesma área que o golpe atinge.
function filete(g, raio, inicio, arco, largura, cor, crista = 0) {
  const fim = inicio + arco;
  const px = (a,r) => Math.cos(a)*r;
  const py = (a,r) => Math.sin(a)*r;
  g.beginPath();
  if (crista > 0) {
    const a = inicio + .62*arco, b = a+.16*arco;
    g.arc(0,0,raio,inicio,a);
    // A borda do líquido sobe e dobra para dentro da lâmina.
    g.bezierCurveTo(px(a+.11,raio),py(a+.11,raio),
      px(b-.06,raio+crista),py(b-.06,raio+crista),
      px(b+.10,raio+crista),py(b+.10,raio+crista));
    g.quadraticCurveTo(px(b+.01,raio+crista*.33),py(b+.01,raio+crista*.33),px(b,raio),py(b,raio));
    g.arc(0,0,raio,b,fim);
  } else g.arc(0, 0, raio, inicio, fim);
  g.quadraticCurveTo(px(fim+.025,raio+largura*.18), py(fim+.025,raio+largura*.18),
    px(fim+.035,raio-largura*.55), py(fim+.035,raio-largura*.55));
  for (let i=12; i>=0; i--) {
    const u = i/12, a = inicio + u*arco;
    const interno = raio - largura*u*(1.32-.55*u);
    g.lineTo(px(a,interno), py(a,interno));
  }
  g.closePath();
  g.fillStyle = cor;
  g.fill();
}

export function desenharPulsoSecretado(g, {x, y, r, angle}, progresso, reduzido = false) {
  const t = Math.min(1, Math.max(0, progresso));
  g.save();
  g.translate(x, y);
  g.globalAlpha *= 1 - suavizar((t-.44)/.56);
  if (reduzido) {
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI*2);
    g.strokeStyle = '#f5a6cc';
    g.lineWidth = 2.4;
    g.stroke();
    g.restore();
    return;
  }
  const expansao = 1 - (1 - t)**3;
  const raio = 20 + (r-20)*expansao;
  const largura = 3 + (1-t)*10;
  g.scale(1, .77 + .23*expansao);
  g.rotate(angle + expansao*.78);
  for (const [inicio,arco,peso] of [[-.85,2.05,1],[1.34,1.62,.82],[3.29,1.64,.65]]) {
    const crista = Math.sin(Math.PI*t)**2 * 10 * peso;
    filete(g, raio, inicio, arco, largura*peso, '#6b3557', crista);
    filete(g, raio-.9, inicio+.07, arco-.09, largura*peso*.74, '#ef83b2', crista*.87);
    filete(g, raio-1.35, inicio+arco*.48, arco*.42, largura*peso*.28, '#ffe1da');
  }
  // Gotas acompanham tangencialmente o trecho que as soltou.
  for (const [a, atraso] of [[1.31,.05],[2.98,.14],[4.98,.09]]) {
    const respingo = suavizar((t-atraso)/.48);
    const tamanho = 3.9*(1-t)*respingo;
    if (tamanho < .2) continue;
    g.save();
    g.rotate(a + respingo*.15);
    g.translate(raio + respingo*5, 0);
    g.rotate(.82);
    g.fillStyle = '#ffc4d5';
    g.beginPath();
    g.ellipse(0,0,tamanho*.58,tamanho*1.3,0,0,Math.PI*2);
    g.fill();
    g.restore();
  }
  g.restore();
}

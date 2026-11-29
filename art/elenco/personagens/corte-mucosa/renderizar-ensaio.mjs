import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import {
  criarLocomocao, atualizarLocomocao, comprimentosPassada
} from '../../../../dist/locomocao.js';
import {
  criarCorteMucosa, iniciarCorteMucosa, atualizarCorteMucosa,
  reservasCorteMucosa, temposCorteMucosa
} from '../../../../dist/corte-mucosa.js';
import {
  desenharCorpoCorteMucosa, desenharFeridaMucosa, desenharAlimentacaoMucosa
} from '../../../../dist/arte-corte-mucosa.js';

// Execute da raiz com Node e FFmpeg. O primeiro argumento é o arquivo MP4.
// O segundo argumento é opcional e substitui o fundo do treino.
const requireCanvas = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
  ? createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'package.json'))
  : createRequire(import.meta.url);
const { createCanvas, loadImage } = requireCanvas('@napi-rs/canvas');
const dist = arquivo => fileURLToPath(new URL('../../../../dist/' + arquivo, import.meta.url));
const saida = resolve(process.argv[2] ?? 'Corte-na-Mucosa-Auli-HD.mp4');
const [atlas, arena] = await Promise.all([
  loadImage(dist('oocisto-auli-vistas.webp')),
  loadImage(process.argv[3] ?? dist('arena-jejuno.webp'))
]);

const largura = 1920;
const altura = 1080;
const fps = 60;
const amostrasPorQuadro = 4;
const passo = 1 / (fps * amostrasPorQuadro);
const escalaArena = 2;
const painel = { y: 234, largura: 888, altura: 612 };
const variantes = [
  { x: 56, capsula: 'dentes', nome: 'Dentes', especie: 'Ancylostoma duodenale' },
  { x: 976, capsula: 'placas', nome: 'Placas', especie: 'Necator americanus' }
];
const quadrosDetalhe = 144;
const tomadaSimples = {
  quadros: 264,
  configuracao: { vida: 62 },
  cortes: [{ quadro: 69, alvo: { x: 248, y: 154, angulo: -.24 } }],
  caminho: [
    [0, 171, 183], [.35, 171, 183], [1.05, 196, 166], [1.40, 196, 166],
    [1.82, 226, 161], [2.87, 226, 161], [3.56, 182, 190], [4.40, 182, 190]
  ],
  mirar(quadro, ponto) {
    if (quadro < 21) return { x: .91, y: .42 };
    if (quadro < 47) return { x: 0, y: -1 };
    if (quadro >= 197) return { x: -.85, y: .52 };
    return vetor(ponto, this.cortes[0].alvo);
  }
};
const tomadaDupla = {
  quadros: 312,
  configuracao: { vida: 92, duplo: true, protege: true },
  cortes: [
    { quadro: 60, alvo: { x: 254, y: 155, angulo: -.17 } },
    { quadro: 152, alvo: { x: 173, y: 209, angulo: Math.PI - .17 } }
  ],
  caminho: [
    [0, 159, 180], [.25, 159, 180], [.89, 204, 165], [1.29, 204, 165],
    [1.64, 228, 159], [1.68, 228, 159], [1.96, 208, 190], [2.50, 220, 194],
    [2.89, 220, 194], [3.13, 200, 202], [3.28, 200, 202], [3.60, 219, 183],
    [4.18, 208, 165], [5.20, 208, 165]
  ],
  mirar(quadro, ponto) {
    return vetor(ponto, this.cortes[quadro < 128 ? 0 : 1].alvo);
  }
};

function vetor(origem, destino) {
  return { x: destino.x - origem.x, y: destino.y - origem.y };
}

function limitar01(valor) {
  return Math.max(0, Math.min(1, valor));
}

function pontoNoCaminho(caminho, tempo) {
  const depois = caminho.findIndex(([marca]) => marca >= tempo);
  if (depois <= 0) {
    const [, x, y] = caminho[depois === 0 ? 0 : caminho.length - 1];
    return { x, y };
  }
  const [a, ax, ay] = caminho[depois - 1];
  const [b, bx, by] = caminho[depois];
  const t = limitar01((tempo - a) / (b - a));
  const fase = t * t * (3 - 2 * t);
  return { x: ax + (bx - ax) * fase, y: ay + (by - ay) * fase };
}

// As subamostras do mesmo roteiro dão ao trecho a ¼× poses distintas a 60 fps.
function simular(tomada, capsula) {
  const estado = criarCorteMucosa({ capsula, ...tomada.configuracao });
  const locomocao = criarLocomocao();
  let ultimoPonto = pontoNoCaminho(tomada.caminho, 0);
  const instantesContato = [];
  return Array.from({ length: tomada.quadros * amostrasPorQuadro }, (_, amostra) => {
    const quadro = amostra / amostrasPorQuadro;
    const tempo = quadro / fps;
    const ponto = pontoNoCaminho(tomada.caminho, tempo);
    atualizarLocomocao(locomocao, ponto.x - ultimoPonto.x, ponto.y - ultimoPonto.y, passo, {
      comprimento: comprimentosPassada.oocisto,
      mira: tomada.mirar(quadro, ponto)
    });

    const comando = tomada.cortes.find(corte => corte.quadro === quadro);
    if (comando) {
      const { x, y } = vetor(ponto, comando.alvo);
      assert.ok(Math.hypot(x, y) <= temposCorteMucosa.alcance, 'Alvo fora do alcance no ensaio.');
      const alvo = { ...comando.alvo, angulo: Math.atan2(y, x) };
      assert.ok(iniciarCorteMucosa(estado, tempo, alvo), 'O comando de corte deve ser aceito.');
      instantesContato.push(tempo + temposCorteMucosa.impacto);
    }
    const vidaAnterior = estado.vida;
    const escudoAnterior = estado.escudo;
    atualizarCorteMucosa(estado, tempo, passo, ponto);
    const feridas = estado.feridas.map(ferida => ({
      ...ferida,
      disponivel: reservasCorteMucosa(estado, ferida)
    }));
    for (const ferida of feridas) {
      assert.ok(instantesContato.some(t => Math.abs(t - ferida.criadaEm) <= passo + 1e-6),
        'A ferida deve abrir no quadro da marca de impacto.');
    }
    ultimoPonto = ponto;
    return {
      ...ponto,
      tempo,
      locomocao: { ...locomocao },
      golpe: estado.golpe && { ...estado.golpe },
      feridas,
      alimentando: estado.alimentando && { ...estado.alimentando },
      pulso: Number(estado.vida > vidaAnterior || estado.escudo > escudoAnterior),
      vida: estado.vida,
      vidaMax: estado.vidaMax,
      escudo: estado.escudo,
      escudoDesde: estado.escudoDesde
    };
  });
}

const tomadas = [tomadaSimples, tomadaDupla].map(tomada => {
  const amostras = variantes.map(({ capsula }) => simular(tomada, capsula));
  assert.deepEqual(amostras[0], amostras[1], 'As variantes devem ter a mesma trajetória e efeitos.');
  return amostras[0];
});
assert.ok(tomadas[0].some(q => q.vida > 62), 'O corte simples deve alimentar.');
assert.ok(tomadas[1].some(q => q.feridas.length === 2), 'O duplo deve abrir dois pontos.');
assert.ok(tomadas[1].some(q => q.feridas.length === 2 && q.escudo > 0 &&
  q.feridas.every(f => f.disponivel > 0)), 'O combo deve mostrar o escudo junto das duas feridas.');

const moldura = createCanvas(largura, altura);
const palco = createCanvas(largura, altura);
const ctx = palco.getContext('2d');
const fundo = createCanvas(painel.largura, painel.altura);
const fundoCtx = fundo.getContext('2d');
const areaFonte = Math.min(arena.width / painel.largura, arena.height / painel.altura);
const recorteLargura = painel.largura * areaFonte;
const recorteAltura = painel.altura * areaFonte;

fundoCtx.drawImage(arena, (arena.width - recorteLargura) / 2, (arena.height - recorteAltura) / 2,
  recorteLargura, recorteAltura, 0, 0, painel.largura, painel.altura);
// A vinheta inferior dá peso à arena e mantém o alvo separável da pintura.
const vinheta = fundoCtx.createRadialGradient(444, 288, 190, 444, 288, 550);
vinheta.addColorStop(0, 'transparent');
vinheta.addColorStop(1, 'rgba(23,6,24,.65)');
fundoCtx.fillStyle = vinheta;
fundoCtx.fillRect(0, 0, painel.largura, painel.altura);

function texto(ctx, conteudo, x, y, fonte, cor, alinhar = 'left') {
  ctx.font = fonte;
  ctx.fillStyle = cor;
  ctx.textAlign = alinhar;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(conteudo, x, y);
}

function caixa(ctx, x, y, w, h, raio, cor) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, raio);
  ctx.fillStyle = cor;
  ctx.fill();
}

function prepararMoldura() {
  const c = moldura.getContext('2d');
  const gradiente = c.createLinearGradient(0, 0, largura, altura);
  gradiente.addColorStop(0, '#26131f');
  gradiente.addColorStop(.6, '#17121e');
  gradiente.addColorStop(1, '#171c29');
  c.fillStyle = gradiente;
  c.fillRect(0, 0, largura, altura);
  texto(c, 'ATLAS VIRAL', 57, 62, 'bold 22px sans-serif', '#e9b7ac');
  texto(c, 'Corte na Mucosa', 53, 130, 'bold 63px sans-serif', '#fff2df');
  texto(c, 'Duas cápsulas, os mesmos comandos', 57, 169, '25px sans-serif', '#d7c4c7');
  for (const variante of variantes) {
    texto(c, variante.nome, variante.x + 3, 218, 'bold 32px sans-serif', '#fff0df');
    texto(c, variante.especie, variante.x + painel.largura - 3, 217,
      'italic 22px sans-serif', '#e5c9ba', 'right');
    caixa(c, variante.x - 1, painel.y - 1, painel.largura + 2, painel.altura + 2, 23, '#725258');
  }
  c.fillStyle = '#584052';
  c.fillRect(57, 872, largura - 114, 1);
}
prepararMoldura();

function desenharMarcador(alvo, tempo, emPreparo) {
  const luz = .6 + Math.sin(tempo * 5) * .24;
  ctx.save();
  ctx.translate(alvo.x, alvo.y);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = emPreparo ? '#ffebaf' : 'rgba(255,224,198,.55)';
  ctx.fillStyle = emPreparo ? 'rgba(255,206,136,.23)' : 'rgba(76,10,25,.28)';
  ctx.globalAlpha = luz;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function desenharVida(variante, q) {
  const x = variante.x + 25, y = painel.y + 24;
  caixa(ctx, x, y, 195, 52, 13, '#261522e8');
  caixa(ctx, x + 13, y + 30, 169, 8, 4, '#704452');
  caixa(ctx, x + 13, y + 30, 169 * q.vida / q.vidaMax, 8, 4, '#f47777');
  texto(ctx, Math.round(q.vida) + ' PV', x + 13, y + 21, 'bold 16px sans-serif', '#fff0e5');
  if (q.escudo > 0) {
    texto(ctx, '+' + Math.round(q.escudo) + ' escudo', x + 181, y + 21,
      'bold 15px sans-serif', '#b6f6ff', 'right');
  }
}

function desenharPainel(variante, q, tomada, detalhe) {
  const { x, capsula } = variante, { y, largura: w, altura: h } = painel;
  const escala = detalhe ? 4.65 : escalaArena;
  const focoX = detalhe ? 226 : w / (2 * escalaArena);
  const focoY = detalhe ? 158 : h / (2 * escalaArena);
  const cx = x + w / 2 - escala * focoX, cy = y + h / 2 - escala * focoY;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(escala, escala);
  ctx.drawImage(fundo, 0, 0, w / escalaArena, h / escalaArena);
  for (const { alvo } of tomada.cortes) {
    if (q.feridas.some(f => f.x === alvo.x && f.y === alvo.y)) continue;
    const emPreparo = q.golpe?.alvo.x === alvo.x && q.tempo - q.golpe.inicio < temposCorteMucosa.impacto;
    desenharMarcador(alvo, q.tempo, emPreparo);
  }
  for (const ferida of q.feridas) {
    desenharFeridaMucosa(ctx, ferida, q.tempo, { disponivel: ferida.disponivel });
  }

  ctx.save();
  ctx.translate(q.x, q.y);
  const boca = desenharCorpoCorteMucosa(ctx, {
    capsula,
    locomocao: q.locomocao,
    tempo: q.tempo,
    idadeGolpe: q.golpe ? q.tempo - q.golpe.inicio : null,
    alvo: q.golpe && vetor(q, q.golpe.alvo),
    alimentando: Boolean(q.alimentando),
    escudo: q.escudo,
    idadeEscudo: Math.max(0, q.tempo - (q.escudoDesde ?? q.tempo)),
    atlas
  });
  ctx.restore();
  if (q.alimentando && boca) {
    desenharAlimentacaoMucosa(ctx, q.alimentando,
      { x: q.x + boca.x, y: q.y + boca.y }, q.tempo, { pulso: q.pulso });
  }
  ctx.restore();
  if (!detalhe) desenharVida(variante, q);
}

const totalQuadros = tomadaSimples.quadros + tomadaDupla.quadros + quadrosDetalhe;
const inicioDetalhe = tomadaSimples.quadros + tomadaDupla.quadros;

function cena(quadro) {
  if (quadro < tomadaSimples.quadros) {
    return { etapa: 0, tomada: tomadaSimples, q: tomadas[0][quadro * amostrasPorQuadro], rotulo: 'Corte simples' };
  }
  if (quadro < inicioDetalhe) {
    return {
      etapa: 1, tomada: tomadaDupla, q: tomadas[1][(quadro - tomadaSimples.quadros) * amostrasPorQuadro],
      rotulo: 'Corte duplo + escudo'
    };
  }
  const detalhe = (tomadaSimples.cortes[0].quadro - 12) * amostrasPorQuadro + quadro - inicioDetalhe;
  return { etapa: 2, tomada: tomadaSimples, q: tomadas[0][detalhe], rotulo: 'Contato em detalhe' };
}

function gesto(q) {
  if (q.golpe) {
    const idade = q.tempo - q.golpe.inicio;
    if (idade < temposCorteMucosa.impacto) return 'Preparação';
    if (idade < temposCorteMucosa.impacto + .085) return 'Contato';
    return 'Recuperação';
  }
  if (q.alimentando) return q.escudo > 0 ? 'Alimentação e escudo' : 'Alimentação';
  if (q.escudo > 0) return 'Reposicionamento com escudo';
  if (q.feridas.length > 0) return 'Ferida aberta no chão';
  return q.locomocao.andando ? 'Locomoção e virada' : 'Repouso';
}

function desenharQuadro(quadro) {
  const { etapa, tomada, q, rotulo } = cena(quadro);
  ctx.drawImage(moldura, 0, 0);
  texto(ctx, etapa === 2 ? 'Repetição a ¼ da velocidade' : 'Escala da arena',
    largura - 57, 165, '21px sans-serif', '#d5c3ca', 'right');
  for (const variante of variantes) desenharPainel(variante, q, tomada, etapa === 2);
  texto(ctx, rotulo, 57, 928, 'bold 39px sans-serif', '#fff0df');
  texto(ctx, gesto(q), 57, 969, '25px sans-serif', '#e4bdca');
  caixa(ctx, 57, 1003, largura - 114, 4, 2, '#563a51');
  caixa(ctx, 57, 1003, (largura - 114) * ((quadro + 1) / totalQuadros), 4, 2, '#e7a4bd');
  return Buffer.from(palco.data());
}

function* gerarQuadros() {
  for (let quadro = 0; quadro < totalQuadros; quadro++) yield desenharQuadro(quadro);
}

await mkdir(dirname(saida), { recursive: true });
const encoder = spawn('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgba',
  '-video_size', largura + 'x' + altura, '-framerate', String(fps), '-i', 'pipe:0',
  '-an', '-threads', '4', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida
], { stdio: ['pipe', 'inherit', 'inherit'] });
await Promise.all([
  pipeline(Readable.from(gerarQuadros(), { highWaterMark: 1 }), encoder.stdin),
  once(encoder, 'close').then(([codigo]) => assert.equal(codigo, 0, 'O FFmpeg deve concluir o clipe.'))
]);
console.log(largura + ' × ' + altura + ', ' + fps + ' fps, ' + totalQuadros / fps + ' s · ' + saida);

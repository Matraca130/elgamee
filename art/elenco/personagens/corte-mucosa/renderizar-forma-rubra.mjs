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
  criarCorteMucosa, iniciarCorteMucosa, atualizarCorteMucosa, reservasCorteMucosa,
  estadoVisualFormaRubra, soltarArcoRubra, temposCorteMucosa, limitesFormaRubra
} from '../../../../dist/corte-mucosa.js';
import {
  desenharCorpoCorteMucosa, desenharFeridaMucosa, desenharAlimentacaoMucosa,
  desenharArcoRubra, pontoBocaCorteMucosa
} from '../../../../dist/arte-corte-mucosa.js';

// Execute da raiz com Node, @napi-rs/canvas e FFmpeg, passando o destino do MP4.
const requireCanvas = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
  ? createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'package.json'))
  : createRequire(import.meta.url);
const { createCanvas, loadImage } = requireCanvas('@napi-rs/canvas');
const dist = arquivo => fileURLToPath(new URL('../../../../dist/' + arquivo, import.meta.url));
const saida = resolve(process.argv[2] ?? 'Forma-Rubra-Auli-HD.mp4');
const [atlas, arena] = await Promise.all([
  loadImage(dist('oocisto-auli-vistas.webp')),
  loadImage(dist('arena-jejuno.webp'))
]);

const largura = 1920;
const altura = 1080;
const fps = 60;
const subpassos = 2;
const passo = 1 / (fps * subpassos);
const quadrosArena = 343;
const quadrosDetalhe = 168;
const totalQuadros = quadrosArena + quadrosDetalhe;
const painel = { x: 56, y: 198, w: 1808, h: 690, raio: 25 };
const pontoFerida = { x: 447, y: 186, angulo: Math.atan2(18, 53) };
const tempoPreparo = 32 / fps;
const tempoAtaque = 248 / fps;
const direcaoAtaque = { x: Math.cos(.08), y: Math.sin(.08) };
const caminho = [
  [0, 394, 168], [.98, 394, 168], [1.29, 415, 166], [2.47, 415, 166],
  [3.15, 457, 152], [3.84, 484, 156], [4.32, 484, 156], [5.14, 510, 177],
  [5.72, 483, 169]
];

const limitar = n => Math.max(0, Math.min(1, n));

function posicao(tempo) {
  const proximo = caminho.findIndex(([t]) => t > tempo);
  if (proximo < 1) {
    const [, x, y] = caminho.at(-1);
    return { x, y };
  }
  const [a, ax, ay] = caminho[proximo - 1];
  const [b, bx, by] = caminho[proximo];
  const t = limitar((tempo - a) / (b - a));
  const s = t * t * (3 - 2 * t);
  return { x: ax + (bx - ax) * s, y: ay + (by - ay) * s };
}

function simular() {
  const estado = criarCorteMucosa({ capsula: 'placas', formaRubra: true, vida: 60 });
  const loc = criarLocomocao();
  let anterior = posicao(0);
  return Array.from({ length: quadrosArena * subpassos }, (_, n) => {
    const tempo = n * passo;
    const p = posicao(tempo);
    const mirarFerida = { x: pontoFerida.x - p.x, y: pontoFerida.y - p.y };
    const mira = tempo < 2.47 ? mirarFerida : tempo < 5.14 ? direcaoAtaque : { x: -1, y: .2 };
    atualizarLocomocao(loc, p.x - anterior.x, p.y - anterior.y, passo, {
      comprimento: comprimentosPassada.oocisto, mira
    });
    anterior = p;

    if (n === Math.round(tempoPreparo / passo)) {
      assert.ok(Math.hypot(mirarFerida.x, mirarFerida.y) <= temposCorteMucosa.alcance);
      assert.ok(iniciarCorteMucosa(estado, tempo, pontoFerida), 'O corte deve ser aceito.');
    }
    const vidaAnterior = estado.vida;
    atualizarCorteMucosa(estado, tempo, passo, p);
    if (n === Math.round(tempoAtaque / passo)) {
      const boca = pontoBocaCorteMucosa({ locomocao: loc, tempo });
      const origem = { x: p.x + boca.x, y: p.y + boca.y };
      assert.ok(soltarArcoRubra(estado, tempo, origem, direcaoAtaque), 'O ataque deve soltar o arco Rubra.');
    }
    const ferida = estado.feridas[0];
    const rubra = estado.formaRubra;
    return {
      ...p, tempo, locomocao: { ...loc }, vida: estado.vida, vidaMax: estado.vidaMax,
      golpe: estado.golpe && { ...estado.golpe },
      ferida: ferida && { ...ferida },
      disponivel: ferida ? reservasCorteMucosa(estado, ferida) : 0,
      alimentando: Boolean(estado.alimentando),
      alimentandoDesde: estado.alimentandoDesde,
      pulso: Number(estado.vida > vidaAnterior),
      forma: estadoVisualFormaRubra(estado, tempo),
      rubra: { carga: rubra.carga, inicio: rubra.inicio, ate: rubra.ate },
      arco: rubra.arco && { ...rubra.arco }
    };
  });
}

const poses = simular();
const abertura = poses.find(q => q.ferida);
const primeiraCura = poses.find(q => q.alimentando);
const ativacao = poses.find(q => q.rubra.ate > q.tempo);
const carmim = poses.find(q => q.forma.intensidade >= .99);
const primeiroArco = poses.find(q => q.arco);
const inicioRetorno = poses.find(q => q.tempo > primeiroArco?.tempo && q.forma.intensidade < .999);
const verde = poses.find(q => q.tempo > primeiroArco?.tempo && q.forma.intensidade === 0);
assert.ok(abertura && primeiraCura && ativacao && carmim && primeiroArco && inicioRetorno && verde);
assert.ok(Math.abs(abertura.ferida.criadaEm - (tempoPreparo + temposCorteMucosa.impacto)) <= passo);
assert.ok(primeiraCura.tempo < ativacao.tempo && carmim.tempo < primeiroArco.tempo &&
  primeiroArco.tempo < inicioRetorno.tempo && inicioRetorno.tempo < verde.tempo);
assert.ok(Math.abs(ativacao.vida - 60 - limitesFormaRubra.meta) < 1,
  'A Forma deve começar quando a alimentação chegar à meta.');
assert.ok(poses.at(-1).tempo >= verde.tempo + .35, 'O retorno ao verde deve permanecer visível.');
const inicioDetalhe = Math.floor((ativacao.tempo - .55) / passo);
const quadroDoReplay = Math.ceil((carmim.tempo + .48) * fps);
assert.ok(poses[inicioDetalhe + quadrosDetalhe - 1].tempo > carmim.tempo);

const palco = createCanvas(largura, altura);
const ctx = palco.getContext('2d');
const moldura = createCanvas(largura, altura);
const fundo = createCanvas(painel.w, painel.h);
const fundoCtx = fundo.getContext('2d');
const ajuste = Math.min(arena.width / fundo.width, arena.height / fundo.height);
const recorte = { w: fundo.width * ajuste, h: fundo.height * ajuste };
fundoCtx.drawImage(arena, (arena.width - recorte.w) / 2, (arena.height - recorte.h) / 2,
  recorte.w, recorte.h, 0, 0, fundo.width, fundo.height);

function caixa(c, x, y, w, h, raio, cor) {
  if (w <= 0 || h <= 0) return;
  c.beginPath();
  c.roundRect(x, y, w, h, raio);
  c.fillStyle = cor;
  c.fill();
}

function texto(c, conteudo, x, y, fonte, cor, alinhar = 'left') {
  c.font = fonte;
  c.fillStyle = cor;
  c.textAlign = alinhar;
  c.textBaseline = 'alphabetic';
  c.fillText(conteudo, x, y);
}

function prepararMoldura() {
  const c = moldura.getContext('2d');
  const gradiente = c.createLinearGradient(0, 0, largura, altura);
  gradiente.addColorStop(0, '#2c121f');
  gradiente.addColorStop(.68, '#1b1622');
  gradiente.addColorStop(1, '#17232c');
  c.fillStyle = gradiente;
  c.fillRect(0, 0, largura, altura);
  texto(c, 'ATLAS VIRAL', 56, 57, 'bold 21px sans-serif', '#e9b8b6');
  texto(c, 'Forma Rubra', 51, 124, 'bold 68px sans-serif', '#fff0df');
  texto(c, 'Cápsula de placas · Necator americanus', 58, 164, 'italic 25px serif', '#dfc3c4');
  caixa(c, painel.x - 1, painel.y - 1, painel.w + 2, painel.h + 2, painel.raio + 1, '#80575f');
  c.fillStyle = '#5a4256';
  c.fillRect(56, 909, largura - 112, 1);
}
prepararMoldura();

function indicadores(q) {
  const x = painel.x + 28, y = painel.y + 26;
  const ativa = q.rubra.ate > q.tempo && q.rubra.ate > 0;
  const cheia = ativa && q.tempo <= ativacao.tempo + .58;
  const carga = ativa ? limitesFormaRubra.meta : Math.floor(q.rubra.carga + 1e-6);
  const restante = Math.max(0, q.rubra.ate - q.tempo);
  const cor = ativa || q.forma.intensidade > 0 ? '#f86f8d' : '#d89a9e';
  caixa(ctx, x, y, 331, 116, 16, '#281422ed');

  const etiqueta = ativa && !cheia ? 'Forma Rubra' : 'Carga rubra';
  const valor = ativa && !cheia ? restante.toFixed(1).replace('.', ',') + ' s' :
    carga + ' / ' + limitesFormaRubra.meta;
  const barra = ativa && !cheia ? restante / limitesFormaRubra.duracao : carga / limitesFormaRubra.meta;
  texto(ctx, etiqueta, x + 16, y + 31, 'bold 21px sans-serif', '#ffe9df');
  texto(ctx, valor, x + 313, y + 31, 'bold 20px sans-serif', cor, 'right');
  caixa(ctx, x + 16, y + 42, 297, 8, 4, '#684353');
  caixa(ctx, x + 16, y + 42, 297 * limitar(barra), 8, 4, cor);

  texto(ctx, Math.round(q.vida) + ' PV', x + 16, y + 78, 'bold 18px sans-serif', '#ffebdf');
  caixa(ctx, x + 16, y + 91, 297, 7, 4, '#614352');
  caixa(ctx, x + 16, y + 91, 297 * limitar(q.vida / q.vidaMax), 7, 4, '#c7a887');
}

function desenharArena(q, detalhe) {
  const escala = detalhe ? 6.65 : 2;
  const focoX = detalhe ? 430 : painel.w / 4;
  const focoY = detalhe ? 167 : painel.h / 4;
  const { x, y, w, h, raio } = painel;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, raio);
  ctx.clip();
  ctx.translate(x + w / 2 - escala * focoX, y + h / 2 - escala * focoY);
  ctx.scale(escala, escala);
  ctx.drawImage(fundo, 0, 0, w / 2, h / 2);
  if (q.ferida) {
    desenharFeridaMucosa(ctx, q.ferida, q.tempo, { disponivel: q.disponivel });
  }

  ctx.save();
  ctx.translate(q.x, q.y);
  const boca = desenharCorpoCorteMucosa(ctx, {
    capsula: 'placas',
    locomocao: q.locomocao,
    tempo: q.tempo,
    idadeGolpe: q.golpe ? q.tempo - q.golpe.inicio : null,
    alvo: q.golpe && { x: q.golpe.alvo.x - q.x, y: q.golpe.alvo.y - q.y },
    alimentando: q.alimentando,
    forma: q.forma,
    atlas
  });
  ctx.restore();
  if (q.alimentando && q.ferida) {
    desenharAlimentacaoMucosa(ctx, q.ferida, { x: q.x + boca.x, y: q.y + boca.y }, q.tempo, {
      pulso: q.pulso,
      inicio: q.alimentandoDesde,
      intensidade: limitar(q.disponivel / .12)
    });
  }
  if (q.arco) desenharArcoRubra(ctx, q.arco, q.tempo, {});
  ctx.restore();
  indicadores(q);
}

function fase(q) {
  if (q.tempo >= verde.tempo) return 'De volta ao verde';
  if (q.arco) return 'Ataque em arco';
  if (q.tempo >= inicioRetorno.tempo) return 'O revestimento se dissipa';
  if (q.tempo >= ativacao.tempo) {
    return q.tempo < carmim.tempo ? 'O revestimento carmim toma forma' : 'Forma Rubra ativa';
  }
  if (q.alimentando) return 'O sangue alimenta a carga';
  if (q.tempo >= abertura.tempo) return 'A ferida se abre';
  return 'Corte de placas';
}

function* gerarQuadros() {
  for (let n = 0; n < totalQuadros; n++) {
    const detalhe = n >= quadroDoReplay && n < quadroDoReplay + quadrosDetalhe;
    const quadroArena = n < quadroDoReplay ? n : n - quadrosDetalhe;
    const q = poses[detalhe ? inicioDetalhe + n - quadroDoReplay : quadroArena * subpassos];
    ctx.drawImage(moldura, 0, 0);
    texto(ctx, detalhe ? 'Revestimento em detalhe · ½×' : 'Escala da arena',
      largura - 56, 161, '22px sans-serif', '#e6c5cc', 'right');
    desenharArena(q, detalhe);
    texto(ctx, fase(q), 57, 973, 'bold 40px sans-serif', '#fff1e1');
    caixa(ctx, 57, 1018, largura - 114, 4, 2, '#5b4257');
    caixa(ctx, 57, 1018, (largura - 114) * (n + 1) / totalQuadros, 4, 2, '#eaa6b7');
    yield Buffer.from(palco.data());
  }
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
console.log(JSON.stringify({
  largura, altura, fps, quadros: totalQuadros, segundos: totalQuadros / fps, saida,
  corte: abertura.ferida.criadaEm, inicioCura: primeiraCura.tempo, ativacao: ativacao.tempo,
  carmim: carmim.tempo, ataque: primeiroArco.tempo + quadrosDetalhe / fps,
  retorno: inicioRetorno.tempo + quadrosDetalhe / fps, verde: verde.tempo + quadrosDetalhe / fps,
  detalhe: quadroDoReplay / fps + (carmim.tempo - inicioDetalhe * passo) * subpassos
}));

import { desenharOocistoAuli, permiteOocistoAuli, pontoTiroNormalOocisto } from './oocisto-auli-vistas.js';
import { desenharBocaTiroNormalOocisto, desenharPeloteOocisto, instanteTiroNormalOocisto } from './oocisto-gesto-tiro.js';
import { desenharPassadaGato, olharGato, pontoDirecionalGato, usarPassadaGato } from './gato-passada.js';
import { desenharAdaptacao } from './arte-toxocara.js';
import { desenharPinturaComOlhos, pontoOlhoNoRecorte } from './olhos-do-elenco.js';

export const oocistoAtlas = new Image();
oocistoAtlas.src = new URL('./toxoplasmose-formas.webp', import.meta.url).href;

const neutra = { x: 0, y: 0, giro: 0, sx: 1, sy: 1, guarda: 0, luz: 0, piscar: 0 };
const quadroPose = (tempo, pose = {}) => ({ ...neutra, ...pose, tempo });
const repouso = quadroPose(0);
const detalhesFormas = [
  { arte: '02-1', casca: '#45685a' },
  { arte: '01-1', casca: '#6a7449' },
  { arte: '01-4', casca: '#6d7146' }
].map(forma => ({ ...forma, olho: pontoOlhoNoRecorte(forma.arte, 47, 52) }));
const soltura = instanteTiroNormalOocisto;
export const poseSolturaOocisto = quadroPose(soltura, { x: 4.6, y: -1.35, giro: .125, sx: 1.14, sy: .87, guarda: 1, luz: .68 });
export const duracaoMutacao = .64;

function quadro(ctx, index, x, y, size) {
  if (!oocistoAtlas.complete || !oocistoAtlas.naturalWidth) return false;
  const tile = oocistoAtlas.naturalWidth / 3;
  ctx.drawImage(oocistoAtlas, index % 3 * tile, Math.floor(index / 3) * tile,
    tile, tile, x - size / 2, y - size / 2, size, size);
  return true;
}

function elipse(ctx, x, y, rx, ry, cor, giro = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
  ctx.fillStyle = cor;
  ctx.fill();
}

function corpo(ctx, pose, nivel, aparencia = {}) {
  if (permiteOocistoAuli(aparencia) && desenharOocistoAuli(ctx, nivel, aparencia.locomocao, undefined, aparencia.dash)) return;
  const { arte, olho: [x, y], casca } = detalhesFormas[nivel];
  if (!desenharPintura(ctx, arte, 47, 52, null, pose, aparencia) &&
      ((aparencia.laser || aparencia.dash) || !quadro(ctx, nivel, 0, 0, 59))) {
    elipse(ctx, 0, 0, 24, 27, '#352d30', .55);
    elipse(ctx, 0, 0, 20.5, 24, nivel ? '#b78b42' : casca, .55);
    if (aparencia.laser || aparencia.dash) olhoEquipado(ctx, pose, aparencia, [x, y]);
    else elipse(ctx, x, y, 4.8, 2.8, '#ffe586', .25);
  }
  if (pose.piscar > .15) {
    elipse(ctx, x, y + 1, 4.7, pose.piscar * 2.8, casca, .24);
  }
}

// O centro da lâmina é também a origem do projétil no evento disparo.
export function pontoCrescente(pose, loc, direcional = false) {
  const avanco = pose.guarda * (pose.guarda < 0 ? 8 : 4);
  const altura = 3 * Math.max(0, pose.guarda);
  if (!direcional) return [24 + avanco, -1 - altura];
  const [x,y] = pontoDirecionalGato('disparo', loc);
  const [fx,fy] = olharGato(loc);
  return [x + fx * (loc.lado ?? 1) * avanco, y + fy * avanco - altura];
}

function crescente(ctx, pose, ponto = pontoCrescente(pose), angulo = 0) {
  ctx.save();
  const { guarda } = pose;
  ctx.translate(...ponto);
  ctx.rotate(angulo - .22 + guarda * .46);
  if (pose.luz > 0) {
    elipse(ctx, 0, 0, 14, 12, 'rgba(255,214,118,' + pose.luz * .35 + ')');
  }
  lamina(ctx, 23);
  ctx.restore();
}

function lamina(ctx, tamanho) {
  if (quadro(ctx, 3, 0, 0, tamanho)) return;
  const r = tamanho * .44;
  ctx.beginPath();
  ctx.moveTo(-r * .7, -r);
  ctx.quadraticCurveTo(r * 2.6, -r * .25, -r * .7, r);
  ctx.quadraticCurveTo(r * .9, 0, -r * .7, -r);
  ctx.fillStyle = '#f5ba50';
  ctx.fill();
}

export function desenharPreviaToxo(canvas, forma) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  if (forma === 6 || forma === 7) {
    const escala = Math.min(width / 78, height / 58);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(escala, escala);
    modeloGato.desenharCamadas(ctx, modeloGato.neutra, { gato: forma === 7 ? 'final' : 'base' });
    ctx.restore();
  } else if (forma <= 3) {
    const escala = Math.min(width * .78, height) / 59;
    ctx.save();
    ctx.translate(width * (forma === 3 ? .44 : .5), height * .5);
    ctx.scale(escala, escala);
    corpo(ctx, neutra, forma === 3 ? 2 : forma);
    if (forma === 3) crescente(ctx, neutra);
    ctx.restore();
  } else {
    if (!globalThis.AtlasElenco?.desenhar(ctx, forma === 4 ? '02-4' : '02-3', width / 2, height / 2, width * .84, height * .86)) {
      quadro(ctx, forma, width / 2, height / 2, Math.min(width, height));
    }
  }
}

function poligono(ctx, vertices, cor, borda) {
  ctx.beginPath();
  ctx.moveTo(...vertices[0]);
  for (const ponto of vertices.slice(1)) ctx.lineTo(...ponto);
  ctx.closePath();
  ctx.fillStyle = cor;
  ctx.fill();
  if (borda) {
    ctx.lineWidth = 1.55;
    ctx.strokeStyle = borda;
    ctx.stroke();
  }
}

function asas(ctx, pose, montagem = 1) {
  ctx.save();
  ctx.translate(-14, -2);
  ctx.scale(montagem, montagem);
  // A raiz fica presa à casca. Só a borda externa abre no impulso.
  ctx.rotate(-.08 + pose.guarda * .27);
  poligono(ctx, [[2,3],[-9,-9],[-28,-17],[-23,-5],[-10,6]], '#56bba5', '#142e38');
  poligono(ctx, [[-28,-17],[-12,-11],[1,3],[-16,-6]], '#afe5ad');
  poligono(ctx, [[2,4],[-13,4],[-28,12],[-12,16],[2,10]], '#298a85', '#142e38');
  poligono(ctx, [[-27,12],[-12,5],[0,4],[-10,10]], '#80d8ba');
  ctx.restore();
}

function manto(ctx, pose, flash, montagem = 1) {
  const raio = (32 - 5 * flash + pose.y * .16) * montagem;
  for (const angulo of [-1.62,.64,2.58]) {
    ctx.save();
    ctx.translate(Math.cos(angulo) * raio, Math.sin(angulo) * raio);
    ctx.rotate(angulo + Math.PI / 2);
    ctx.scale(montagem, montagem);
    poligono(ctx, [[-7,2],[0,-5],[7,2],[0,7]], '#3db4a4', '#173942');
    poligono(ctx, [[-6.4,2],[0,-4.8],[1.5,1]], '#c6efbe');
    poligono(ctx, [[1.5,1],[6.1,2],[0,6.2]], '#248879');
    ctx.restore();
  }
  ctx.lineWidth = 1.45;
  ctx.strokeStyle = flash ? '#ffedaf' : '#c79748';
  for (const angulo of [-1.3,.96,2.9]) {
    ctx.beginPath();
    ctx.arc(0, 0, raio, angulo, angulo + .48);
    ctx.stroke();
  }
}

function olhoEquipado(ctx, pose, aparencia, ponto) {
  if (!aparencia.laser && !aparencia.dash) return;
  const [x,y] = ponto;
  ctx.save();
  ctx.translate(x,y);
  if (aparencia.novoTraco === (aparencia.laser ? 'laser' : 'dash')) {
    const progresso = aparencia.montagem ?? 1;
    ctx.scale(progresso, progresso);
  }
  if (aparencia.laser) {
    const foco = pose.luz;
    const soltura = pose.emissaoOcular ?? Math.max(0,pose.guarda)*foco;
    const abertura = 1 - pose.piscar*.72;
    elipse(ctx, 0, 0, 2.9 + foco, 4 * abertura, '#4d2b31');
    elipse(ctx, .35, -.15, 1.05 + foco, 2.8 * abertura, '#ff9070');
    if (foco > .02) {
      // A luz se concentra dentro da lente e abre uma única vez na soltura.
      ctx.globalAlpha *= Math.min(1,foco*1.45);
      elipse(ctx, .35, -.15, 1.15 + soltura*3.2, .8 + foco*.65, '#fff4c6');
    }
  } else {
    poligono(ctx, [[-2.5,0],[0,-3.6],[2.4,0],[0,3.5]], '#66dec3', '#173239');
  }
  ctx.restore();
}

function desenharTracos(ctx, { defesa, magnet, core, reserve, pulso, flash = 0, novoTraco, montagem = 1 }, pose) {
  if (defesa === 'shell') manto(ctx, pose, flash, novoTraco === 'shell' ? montagem : 1);
  if (defesa === 'veil') {
    elipse(ctx, -18, -4, 4.4, 2.5, '#b89bd5', -.55);
    elipse(ctx, -14, -9, 3.2, 1.9, '#e6ceee', -.55);
  }
  if (magnet) {
    ctx.beginPath();
    ctx.ellipse(-13, 12, 6.5, 3.4, -.55, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#f2b45c';
    ctx.stroke();
  }
  if (core) {
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.lineTo(10, 14);
    ctx.lineTo(4, 19);
    ctx.lineTo(-2, 14);
    ctx.closePath();
    ctx.fillStyle = '#cdb4f7';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#4c3a6b';
    ctx.stroke();
  }
  if (reserve) {
    for (const [x, y] of [[-4, -12], [-7, -9], [-9, -5]]) {
      elipse(ctx, x, y, 1.7, 1.7, '#d2f995');
    }
  }
  if (pulso) {
    ctx.beginPath();
    ctx.moveTo(-10, -19);
    ctx.lineTo(-9, -28);
    ctx.lineTo(-4, -24);
    ctx.lineTo(2, -31);
    ctx.lineTo(7, -22);
    ctx.closePath();
    ctx.fillStyle = '#ffd373';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#55331e';
    ctx.stroke();
  }
}

export const modeloOocisto = {
  neutra,
  inclinacao: loc => (loc?.olharY ?? 0)*.17,
  pontos: { disparo: [28, -4], olho0: detalhesFormas[0].olho, olho1: detalhesFormas[1].olho, olho2: detalhesFormas[2].olho },
  poseLaser(pose, loc, passo = neutra) {
    const carga = Math.max(0,-pose.guarda), emissao = Math.max(0,pose.guarda);
    if (loc?.reduzido) return {...neutra, luz:pose.luz*.72, emissaoOcular:emissao*.5};
    const frente = Math.abs(loc?.olharX ?? 1), vertical = loc?.olharY ?? 0;
    // A lente se firma na preparação e o corpo recua no instante do feixe.
    // A passada continua por baixo do gesto, inclusive na aterrissagem.
    const recuo = 2.15*carga - 4.2*emissao;
    const esticar = (.095*emissao - .045*carga)*(frente*frente - vertical*vertical);
    return {...pose, x:passo.x + recuo*frente, y:passo.y + recuo*vertical + carga*.65,
      giro:passo.giro + (.09*carga - .11*emissao)*frente,
      sx:passo.sx*(1+esticar), sy:passo.sy*(1-esticar*.82),
      guarda:passo.guarda + pose.guarda*.64, emissaoOcular:emissao};
  },
  clipes: {
    idle: { duracao: 1.85, loop: true, quadros: [
      repouso, quadroPose(.59, { y: -.9, sx: .99, sy: 1.025, guarda: -.16 }),
      quadroPose(1.26, { y: .5, sx: 1.018, sy: .986 }),
      quadroPose(1.37, { piscar: 1 }), quadroPose(1.46), quadroPose(1.85)
    ] },
    move: { duracao: .46, loop: true, quadros: [
      quadroPose(0, { y: .5, giro: .035, sx: 1.025, sy: .975, guarda: -.13 }),
      quadroPose(.08, { x: -.6, y: 2.2, giro: -.14, sx: 1.075, sy: .91, guarda: -.45 }),
      quadroPose(.16, { x: 1, y: -4.4, giro: .07, sx: .965, sy: 1.045, guarda: -.3 }),
      quadroPose(.225, { x: 1.5, y: -6.7, giro: .205, sx: .985, sy: 1.02, guarda: .18 }),
      quadroPose(.30, { x: 1.2, y: -3.2, giro: .265, guarda: .45 }),
      quadroPose(.352, { x: .6, y: 2.3, giro: .17, sx: 1.079, sy: .908, guarda: .18 }),
      quadroPose(.46, { y: .5, giro: .035, sx: 1.025, sy: .975, guarda: -.13 })
    ] },
    dash: { duracao: .24, quadros: [
      quadroPose(0, { x: -2.7, y: 2.7, giro: -.12, sx: .94, sy: .91, guarda: -.42 }),
      quadroPose(.055, { x: 3.7, y: -1, giro: .31, sx: 1.27, sy: .77, guarda: -.67 }),
      quadroPose(.145, { x: 3.1, y: 1, giro: .24, sx: 1.19, sy: .82, guarda: .25 }),
      quadroPose(.24)
    ] },
    shoot: { duracao: .37, quadros: [
      repouso,
      quadroPose(.098, { x: -4, y: 1.9, giro: -.2, sx: .9, sy: 1.085, guarda: -.87, luz: .36 }),
      quadroPose(.148, { x: -5, y: .5, giro: -.21, sx: .89, sy: 1.105, guarda: -.96, luz: 1 }),
      poseSolturaOocisto,
      quadroPose(.224, { x: -2.8, y: 1, giro: -.076, sx: .95, sy: 1.045, guarda: -.24 }),
      quadroPose(.37)
    ], eventos: [{ nome: 'disparo', tempo: soltura }] },
    hurt: { duracao: .26, quadros: [
      quadroPose(0, { x: -2, y: 1.4, giro: -.12, guarda: -.22, piscar: .86 }),
      quadroPose(.051, { x: -5.1, y: 2, giro: -.28, sx: .89, sy: 1.1, guarda: -.82, piscar: 1 }),
      quadroPose(.16, { x: 1.5, giro: .075, sx: 1.04, sy: .96, guarda: .24, piscar: .27 }),
      quadroPose(.26)
    ] }
  },
  desenharCamadas(ctx, pose, aparencia) {
    const { nivelMorfologia = 0, adaptacao, mudanca, flash = 0, crescente: equipado, encaixe = 0 } = aparencia;
    if (aparencia.dash) asas(ctx, pose, aparencia.novoTraco === 'dash' ? aparencia.montagem : 1);
    // Na metade da troca o brilho da muda cobre a passagem para a próxima
    // casca. Até lá há um único rosto, sem uma segunda íris semitransparente.
    const aro = mudanca && mudanca.t < .5 ? mudanca.de : nivelMorfologia;
    corpo(ctx, pose, aro, aparencia);
    desenharAdaptacao(ctx, adaptacao);
    desenharTracos(ctx, aparencia, pose);
    if (pose.tiroNormal && !equipado && !aparencia.laser) {
      const loc=aparencia.locomocao;
      const angulo=Math.atan2(loc?.olharY??0,Math.abs(loc?.olharX??1))-pose.giro-(loc?.olharY??0)*.17;
      desenharBocaTiroNormalOocisto(ctx,pose.tiroNormal,pontoTiroNormalOocisto(loc),loc?.reduzido,angulo);
    } else if (pose.luz > 0 && !equipado && !aparencia.laser) {
      elipse(ctx, 22, -4, 5 + pose.luz * 2, 3 + pose.luz * 1.5, 'rgba(218,255,217,' + pose.luz * .6 + ')');
    }
    if (equipado) crescente(ctx, { ...pose, luz: Math.max(encaixe, pose.luz) });
    if (flash > 0) {
      elipse(ctx, -6, -13, 13, 2.4, 'rgba(255,218,185,' + flash * .6 + ')', -.68);
    }
  }
};

export function desenharMudaOocisto(ctx, x, y, t) {
  const tamanho = 16 + t * 20;
  ctx.save();
  ctx.globalAlpha *= Math.sin(t * Math.PI) * .84;
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#ffdc8b';
  ctx.beginPath();
  ctx.ellipse(x, y, tamanho * .81, tamanho, .48, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.37 + .4 + t * .6;
    elipse(ctx, x + Math.cos(a) * tamanho, y + Math.sin(a) * tamanho, 2.5, 1.7, '#fff2b5', a);
  }
  ctx.restore();
}

export function desenharTrilhaOocisto(ctx, x, y, fx, fy) {
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.rotate(Math.atan2(fy, fx));
  elipse(ctx, -24, -6, 24, 2.6, 'rgba(205,245,228,.36)');
  elipse(ctx, -31, 6, 20, 1.4, 'rgba(242,208,137,.64)');
  ctx.restore();
}

export function desenharDisparoOocisto(ctx, tiro, reduzir, auli = false) {
  if (auli && !tiro.dourado) return desenharPeloteOocisto(ctx, tiro, reduzir);
  const { x, y, dx, dy, dourado } = tiro;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  if (!reduzir) {
    const comprimento = Math.min(dourado ? 21 : 14, tiro.percorrido);
    elipse(ctx, -comprimento / 2, 0, 4 + comprimento / 2, 2.9, dourado ? '#f9bf5770' : '#b8f4ca70');
  }
  if (dourado) {
    lamina(ctx, 23);
  } else {
    elipse(ctx, 0, 0, 7, 4.2, '#294755');
    elipse(ctx, .8, -.4, 5.4, 2.8, '#9fe7b6');
    elipse(ctx, 1.5, -1.2, 2.5, .9, '#efffd5');
  }
  ctx.restore();
}

export function desenharImpactoOocisto(ctx, { x, y, dx, dy, dourado }, t, reduzir) {
  const raio = (dourado ? 9 : 7) + (reduzir ? 0 : t * 14);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.lineWidth = 2;
  ctx.strokeStyle = dourado ? '#ffcf71' : '#c4f7ca';
  ctx.beginPath();
  ctx.ellipse(0, 0, raio * .48, raio, 0, 0, Math.PI * 2);
  ctx.stroke();
  elipse(ctx, 0, 0, 5.3 * (1 - t), 3.4 * (1 - t), '#fff4cb');
  if (!reduzir) {
    for (const lado of [-1, 1]) {
      elipse(ctx, -raio * .5, lado * raio * .73, 3, 1.4, ctx.strokeStyle, lado * .54);
      elipse(ctx, raio * .63, lado * raio * .44, 1.8, 1.2, '#fff1b7');
    }
  }
  ctx.restore();
}

export function desenharLaserOcular(ctx, {x,y,x2,y2}, t, reduzir = false) {
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(x2,y2);
  ctx.lineCap = 'round';
  ctx.lineWidth = reduzir ? 3 : 6 * (1 - t) + 1;
  ctx.strokeStyle = '#f88268';
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#fff2c7';
  ctx.stroke();
  ctx.restore();
}

export function desenharPatada(ctx, {x,y,angle}, t, reduzir = false) {
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#ffd07d';
  ctx.lineWidth = 3.4;
  const fim = reduzir ? .71 : -.27 + .98 * Math.min(1, t * 3.8);
  for (const raio of [35,42]) {
    ctx.beginPath();
    ctx.arc(0,0,raio,-.77,fim);
    ctx.stroke();
  }
  ctx.restore();
}

// Os quatro desenhos partilham o mesmo chão no rig. O recorte mantém a proporção de cada pose.
const gatoNeutro = { ...neutra, quadro: 0 };
const poseGato = (tempo, valores = {}) => ({ ...gatoNeutro, tempo, ...valores });
// Um golpe para o fundo da arena alonga o corpo na vertical da câmera.
export function poseDirecionalGato(pose, loc) {
  if (!loc || (loc.acao !== 'shoot' && loc.acao !== 'dash')) return pose;
  const [x,y] = olharGato(loc), axial = Math.abs(y);
  return {...pose, x:pose.x*x*(loc.lado??1), y:pose.y+pose.x*y*.72,
    sx:pose.sx + (1+(pose.sy-1)*.7-pose.sx)*axial,
    sy:pose.sy + (1+(pose.sx-1)*.9-pose.sy)*axial, giro:pose.giro*(1-axial)};
}

export const duracaoMetamorfose = 1.04;
export const poseSolturaGato = poseGato(.19, { quadro: 2, guarda: 1, x: 4, y: -3, sx: 1.06, sy: .97, luz: .55 });

export function poseMetamorfoseGato(segundos) {
  const t = Math.max(0, Math.min(1, segundos / duracaoMetamorfose));
  const impulso = Math.sin(Math.PI * t);
  return poseGato(segundos, { y: 2 * impulso, sx: 1 + .055 * impulso, sy: 1 - .08 * impulso });
}

function gatoReserva(ctx, final, pose, aparencia) {
  const escuro = '#173c38';
  ctx.strokeStyle = escuro;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.quadraticCurveTo(-34, 4, -30, -15);
  ctx.stroke();
  elipse(ctx,-5,6,16,9,'#568065',-.18);
  poligono(ctx, [[4,-8],[4,-20],[13,-12],[22,-21],[23,-6],[28,-2],[16,5],[5,3]], escuro);
  if (final) poligono(ctx,[[-19,4],[-24,-7],[-15,-4],[-19,-12],[-4,-5],[6,2]],'#43765e');
  if (aparencia.laser || aparencia.dash) olhoEquipado(ctx, pose, aparencia, [17, -6]);
  else elipse(ctx,17,-6,3.5,1.6,'#ffd17c');
  elipse(ctx,-8,13,7,2.8,'#c4a060');
  elipse(ctx,13,12,6,2.4,'#d7b476');
}

function desenharPintura(ctx, id, largura, altura, chao, pose, aparencia) {
  const recorte = globalThis.AtlasElenco?.obter?.(id);
  if (!recorte) return false;
  const { imagem, x, y, w, h } = recorte;
  const escala = Math.min(largura / w, altura / h);
  const destinoW = w * escala, destinoH = h * escala;
  const esquerda = -destinoW / 2, topo = chao == null ? -destinoH / 2 : chao - destinoH;
  desenharPinturaComOlhos(ctx,[imagem,x,y,w,h],id,esquerda,topo,destinoW,destinoH,pose,aparencia);
  return true;
}

const gatoBase = ['02-6','09-3','09-4','09-3'];
const gatoFinal = ['10-1','10-2','10-3','10-4'];
const alturasGato = [43,38,33,40];
const largurasGato = [60,59,70,61];

export function pontoOlhoGato(pose, loc, final) {
  if (usarPassadaGato(loc, {laser:true})) return pontoDirecionalGato('olho',loc,final);
  const quadro = Math.round(pose.quadro);
  const id = (final ? gatoFinal : gatoBase)[quadro];
  return pontoOlhoNoRecorte(id,largurasGato[quadro],alturasGato[quadro],19);
}

function mostrarGato(ctx, quadro, final, pose, aparencia) {
  const id = (final ? gatoFinal : gatoBase)[quadro];
  if (!desenharPintura(ctx, id, largurasGato[quadro], alturasGato[quadro], 19, pose, aparencia)) {
    gatoReserva(ctx, final, pose, aparencia);
  }
}

// Encaixes medidos nas pinturas intermediárias com o chão em y=19.
const posturasDaMuda = {
  '09-2': { largura:55, altura:40, arma:[23, 0] },
  '09-3': { largura:59, altura:38, arma:[24, 3] },
  '09-4': { largura:70, altura:33, arma:[26, 6] },
  '10-2': { largura:61, altura:38, arma:[28, 6] }
};

function mudarParaGato(ctx, pose, aparencia) {
  const {metamorfose:t, ...equipamento} = aparencia;
  const final = equipamento.gato === 'final';
  const trechos = [null,'09-2','09-3',final ? '10-2' : '09-4',null];
  const posicao = Math.min(4, Math.max(0,t) * 4.25);
  const atual = Math.floor(posicao);
  const mistura = Math.max(0, (posicao - atual - .64) / .36);
  function pintar(i) {
    if (i === 0) {
      modeloOocisto.desenharCamadas(ctx,pose,equipamento);
    } else if (i === 4) {
      modeloGato.desenharCamadas(ctx,pose,equipamento);
    } else {
      const id = trechos[i], quadro = posturasDaMuda[id];
      if (equipamento.dash) asas(ctx,pose);
      if (!desenharPintura(ctx,id,quadro.largura,quadro.altura,19,pose,equipamento)) {
        gatoReserva(ctx,final,pose,equipamento);
      }
      desenharAdaptacao(ctx,equipamento.adaptacao);
      desenharTracos(ctx,equipamento,pose);
      if (equipamento.crescente) crescente(ctx,pose,quadro.arma);
    }
  }
  pintar(atual);
  if (mistura > 0 && atual < 4) {
    ctx.save();
    ctx.globalAlpha *= mistura;
    pintar(atual + 1);
    ctx.restore();
  }
}

export const modeloGato = {
  neutra: gatoNeutro,
  pontos: { disparo: [26, -3], olho: [16, -4], pata: [29, 1] },
  clipes: {
    idle: { duracao: 1.5, loop: true, quadros: [poseGato(0), poseGato(.66,{ y:-.65, sy:1.022 }), poseGato(1.5)] },
    move: { duracao: .4, loop: true, quadros: [
      poseGato(0,{ y:.18 }), poseGato(.1,{ y:-.28, guarda:.15 }),
      poseGato(.2,{ y:.18 }), poseGato(.3,{ y:-.28, guarda:-.15 }),
      poseGato(.4,{ y:.18 })
    ] },
    dash: { duracao: .26, quadros: [
      poseGato(0,{ quadro:1, x:-3, y:2.5, sy:.9, guarda:-.8 }),
      poseGato(.067,{ quadro:2, x:3, y:-4.6, sx:1.12, guarda:1 }),
      poseGato(.165,{ quadro:2, x:5, y:-2, sx:1.055, guarda:.6 }),
      poseGato(.206,{ quadro:3, y:2.2, sy:.91 }), poseGato(.26,{ quadro:3 })
    ], eventos: [{nome:'patada',tempo:.067}] },
    shoot: { duracao: .43, quadros: [
      poseGato(0), poseGato(.095,{ quadro:1, x:-2.6, y:2.7, sx:.94,sy:.92,guarda:-.85,luz:.28 }),
      poseGato(.15,{ quadro:1, x:-3.7,y:3.1,guarda:-1,luz:.8 }),
      poseSolturaGato, poseGato(.26,{ quadro:2,x:2.2,y:-1.5,guarda:.75 }),
      poseGato(.334,{ quadro:3, y:1.45, sy:.94 }), poseGato(.43,{quadro:3})
    ], eventos: [{nome:'disparo',tempo:poseSolturaGato.tempo}] },
    hurt: { duracao: .28, quadros: [
      poseGato(0,{quadro:3}),poseGato(.062,{ quadro:1, x:-4, giro:-.095, sx:.92, sy:1.04 }),
      poseGato(.17,{ quadro:3, x:.7, sy:.98 }),poseGato(.28,{quadro:3})
    ] }
  },
  desenharCamadas(ctx, pose, aparencia) {
    const final = aparencia.gato === 'final';
    const loc = aparencia.locomocao;
    if (typeof aparencia.metamorfose === 'number') return mudarParaGato(ctx,pose,aparencia);
    const comPassada = usarPassadaGato(loc, aparencia);
    const [olharX] = olharGato(loc);
    if (aparencia.dash && comPassada) {
      // Cada raiz fica no mesmo ombro do mundo. A asa distante emerge aos
      // poucos de trás das costas, inclusive quando a cabeça cruza a vertical.
      for (const lado of [-1,1]) {
        const projecao = -lado*olharX;
        const abertura = projecao > 0 ? .66+.34*projecao : .66*(1+projecao);
        if (abertura < .025) continue;
        ctx.save();
        ctx.scale(loc.lado??1,1);
        const raiz = lado*(4+10*Math.max(0,projecao));
        ctx.translate(raiz,-1-Math.abs(olharX));
        ctx.scale(-lado*abertura,.76+.24*Math.max(0,projecao));
        ctx.translate(14,2);
        asas(ctx,pose);
        ctx.restore();
      }
    } else if (aparencia.dash) asas(ctx, pose);
    if (comPassada) {
      desenharPassadaGato(ctx, final, loc, pose, aparencia);
    } else {
      mostrarGato(ctx, Math.round(pose.quadro), final, pose, aparencia);
    }
    desenharAdaptacao(ctx, aparencia.adaptacao);
    desenharTracos(ctx, aparencia, pose);
    if (aparencia.crescente) {
      const angulo = comPassada ? Math.atan2(olharY, olharX * (loc.lado ?? 1)) : 0;
      crescente(ctx,pose,pontoCrescente(pose,loc,comPassada),angulo);
    }
  }
};

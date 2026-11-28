import { Personagem2D } from './personagem-2d.js';
import { CLIPS } from './rancho-quadros.js';

const tau = Math.PI * 2;
const duracao = nome => CLIPS[nome].count / CLIPS[nome].fps;
const marca = nome => CLIPS[nome].event / CLIPS[nome].fps;
const pulso = t => Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
const misturar = (a, b, t) => a + (b - a) * t;

export const formasRancho = [
  { id: '05-1', nome: 'Chagasico' },
  { id: '05-2', nome: 'Amastigota' },
  { id: '05-3', nome: 'Tripomastigota' },
  { id: '05-4', nome: 'Epimastigota' },
  { id: '05-5', nome: 'Barbeiro' }
];

const neutra = { x: 0, y: 0, giro: 0, sx: 1, sy: 1, curva: 0 };
const q = (tempo, pose = {}) => ({ ...neutra, ...pose, tempo });
const eventoAtaque = marca('playerAttack');
const clipes = {
  idle: { duracao: 1.3, loop: true, quadros: [q(0), q(.65, { y: -1.3, sy: 1.03, curva: 1.2 }), q(1.3)] },
  move: { duracao: .46, loop: true, quadros: [
    q(0, { curva: -1.7 }), q(.12, { giro: -.04, y: -1.4, sx: 1.04, curva: .4 }),
    q(.23, { curva: 2.2 }), q(.35, { giro: .035, curva: .2 }), q(.46, { curva: -1.7 })
  ] },
  shoot: { duracao: duracao('playerAttack'), quadros: [
    q(0), q(eventoAtaque - .045, { x: -3, sx: .85, sy: 1.1, giro: -.07, curva: -2.9 }),
    q(eventoAtaque, { x: 2.8, sx: 1.10, sy: .94, curva: 2.6 }),
    q(.24, { x: -1, giro: .03, curva: 1.1 }), q(duracao('playerAttack'))
  ], eventos: [{ nome: 'disparo', tempo: eventoAtaque }] },
  dash: { duracao: duracao('playerDash'), quadros: [
    q(0, { sx: .84, sy: 1.12, curva: -2 }), q(.055, { x: 3, y: -3, sx: 1.2, sy: .85, curva: 3.8 }),
    q(.135, { x: 1, y: -1, sx: 1.09, sy: .96, curva: 2.0 }), q(duracao('playerDash'))
  ] },
  hurt: { duracao: duracao('playerHit'), quadros: [
    q(0), q(.05, { x: -3.3, y: -1, sx: .86, sy: 1.12, giro: -.19, curva: -3.4 }), q(duracao('playerHit'))
  ] }
};
const rig = new Personagem2D({ neutra, clipes });

export function duracaoAcaoRancho(id, acao = 'idle') {
  if ((acao === 'shoot' || acao === 'anticipate') && id === '05-7') return duracao('ladyAttack');
  if ((acao === 'shoot' || acao === 'anticipate') && id === '05-9') return duracao('trapHit');
  return clipes[acao]?.duracao ?? clipes.idle.duracao;
}

function copiar(frame, destino, x = 0, y = 0, largura = 1, altura = 1) {
  const [dx, dy, dw, dh] = destino;
  const { imagem, rect, ctx } = frame;
  ctx.drawImage(imagem, rect.x + x * rect.w, rect.y + y * rect.h, largura * rect.w, altura * rect.h,
    dx, dy, dw, dh);
}

function fonte(ctx, id) {
  const rect = globalThis.AtlasElenco?.obter(id);
  return rect && { imagem: rect.imagem, rect, ctx };
}

// Uma malha de faixas mantém o olho firme enquanto o ápice e o flagelo
// seguem o corpo com atraso. O mesmo recorte fornece todas as fases do ciclo.
function ondular(frame, largura, altura, curva, invertido) {
  const {ctx} = frame;
  const grupos = 12;
  const atraso = u => {
    const cauda = invertido ? u : 1 - u;
    return Math.sin(cauda * Math.PI * 1.45) * cauda * curva * 1.6;
  };
  for (let i = 0; i < grupos; i++) {
    const inicio = i / grupos;
    const fim = (i + 1) / grupos;
    // Meia unidade de sobreposição elimina frestas de antialias entre as faixas.
    const borda = Math.min(1, fim + .36 / largura);
    ctx.save();
    ctx.translate((inicio - .5) * largura, atraso(inicio));
    ctx.transform(1, (atraso(fim) - atraso(inicio)) * grupos / largura, 0, 1, 0, 0);
    copiar(frame, [0, -altura * .68, (borda - inicio) * largura, altura], inicio, 0, borda - inicio, 1);
    ctx.restore();
  }
}

function patasBarbeiro(frame, w, h, acao, tempo, forca) {
  const { ctx } = frame;
  const joelho = .76;
  const topo = -h*.68;
  copiar(frame, [-w/2,topo,w,h*joelho+.08], 0,0,1,joelho);
  // Os três grupos de pés recebem fases alternadas. A deformação começa
  // no joelho para manter o abdome e o rosto estáveis na escala da arena.
  const passos = acao === 'move' ? Math.sin(tempo * tau/.46) * .40
    : acao === 'dash' ? -.28 : acao === 'shoot' ? .20 * pulso(tempo/clipes.shoot.duracao)
    : .04 * Math.sin(tempo * tau/1.3);
  const cortes = [0,.343,.673,1];
  for (let i = 0; i < cortes.length-1; i++) {
    const u = cortes[i];
    const largura = cortes[i+1]-u;
    ctx.save();
    ctx.translate((u-.5)*w, topo+joelho*h);
    ctx.transform(1,0,passos*forca*(i===1 ? -1 : 1),1,0,0);
    copiar(frame, [0,0,w*largura,h*(1-joelho)], u,joelho,largura,1-joelho);
    ctx.restore();
  }
}

function desenharForma(ctx, id, acao, tempo, reduzido) {
  let pintura = id;
  if (id === '05-1' && acao === 'dash' && tempo > .025 && tempo < .155 && !reduzido) pintura = '05-6';
  const frame = fonte(ctx, pintura);
  if (!frame) return false;
  const pose = rig.pose(tempo, acao);
  const w = ({ '05-1': 65, '05-2': 42, '05-3': 72, '05-4': 70, '05-5': 56 })[id] ?? 65;
  const h = w * frame.rect.h / frame.rect.w;
  const invertido = id === '05-3';
  const forca = reduzido ? .18 : 1;
  ctx.translate(pose.x * forca, -7 + pose.y * forca);
  ctx.rotate(pose.giro * forca);
  ctx.scale(misturar(1, pose.sx, forca) * (invertido ? -1 : 1), misturar(1, pose.sy, forca));
  if (id === '05-5') patasBarbeiro(frame, w, h, acao, tempo, forca);
  else ondular(frame, w, h, pose.curva * forca, invertido);
  return true;
}

// Máscara em coordenadas do recorte original. O punho e a cabeça ocupam
// alturas diferentes e a manga fixa sobrepõe o corte no pivô do cotovelo.
const braco = [[0,0],[.38,0],[.38,.128],[.24,.245],[.21,.31],[.258,.35],
  [.29,.356],[.272,.398],[.24,.443],[.212,.47],[0,.48]];
const tabua = [[0,0],[1,0],[1,.86],[.78,.824],[.62,.800],[.35,.75],[.10,.71],[0,.71]];

function parte(frame, destino, contorno, fora = false) {
  const { ctx } = frame;
  const [x,y,w,h] = destino;
  ctx.save();
  ctx.beginPath();
  if (fora) ctx.rect(x - 1, y - 1, w + 2, h + 2);
  for (let i = 0; i < contorno.length; i++) {
    const [u,v] = contorno[i];
    if (i === 0) ctx.moveTo(x + u*w, y + v*h);
    else ctx.lineTo(x + u*w, y + v*h);
  }
  ctx.closePath();
  ctx.clip('evenodd');
  copiar(frame, destino);
  ctx.restore();
}

function senhora(ctx, acao, tempo, reduzido) {
  const armada = fonte(ctx, '05-7');
  const solta = fonte(ctx, '05-8');
  if (!armada || !solta) return false;
  const ataca = acao === 'shoot' || acao === 'anticipate';
  const soltar = marca('ladyAttack');
  const trocaDeApoio = .88;
  const noArremesso = ataca && tempo >= soltar && tempo < trocaDeApoio;
  if (!noArremesso) {
    ctx.save();
    const h = 80;
    const w = h * armada.rect.w / armada.rect.h;
    const destino = [-w*.52, -h, w, h];
    const preparo = ataca ? pulso(Math.min(1, tempo / soltar) * .5) : 0;
    const retorno = ataca && tempo >= trocaDeApoio
      ? 1 - Math.min(1,(tempo-trocaDeApoio)/(duracao('ladyAttack')-trocaDeApoio)) : 0;
    const balanco = reduzido ? 0 : ataca && tempo < soltar ? -preparo*.078
      : Math.sin(tempo * tau / 1.5)*.012 + retorno*.09;
    ctx.rotate(balanco);
    parte(armada, destino, braco, true);
    const px = destino[0] + w*.248, py = -h*.59;
    ctx.translate(px, py);
    ctx.rotate(reduzido ? 0 : ataca && tempo < soltar ? -.10 - .48 * preparo : -.10 + .22 * retorno);
    ctx.translate(-px, -py);
    parte(armada, destino, braco);
    ctx.restore();
  }
  if (noArremesso) {
    ctx.save();
    // No quadro pintado de soltura, o chinelo já saiu da mão. O motor
    // desenha o projétil em separado, na trajetória e altura reais do golpe.
    const temChinelo = solta.rect.w / solta.rect.h > 1.55;
    const fracao = temChinelo ? .64 : 1;
    const h = 60;
    const w = h * (solta.rect.w * fracao) / solta.rect.h;
    const duracaoRecuo = trocaDeApoio - soltar;
    const t = (tempo - soltar) / duracaoRecuo;
    const recuo = reduzido ? 0 : pulso(t);
    ctx.rotate(.042 * recuo);
    // A perna volta de trás e o tronco sobe antes de o peso trocar de pé.
    ctx.scale(1 - recuo * .07, 1 + recuo * .07);
    copiar(solta, [-w*.57,-h,w,h], 0,0,fracao,1);
    ctx.restore();
  }
  return true;
}

function armadilha(ctx, acao, tempo, reduzido) {
  const frame = fonte(ctx, '05-9');
  if (!frame) return false;
  const h = 53, w = h * frame.rect.w / frame.rect.h;
  const destino = [-w*.51,-h,w,h];
  const golpe = marca('trapHit');
  let dobro = 0;
  if (acao === 'spent') dobro = .88;
  if (acao === 'shoot' || acao === 'anticipate') {
    if (tempo < golpe - .065) dobro = -.09 * pulso(tempo / (golpe - .065));
    else dobro = Math.min(.88, .88 * (tempo - golpe + .065) / .065);
    if (tempo >= golpe) dobro -= .13 * pulso((tempo - golpe) / .19);
  }
  parte(frame, destino, tabua, true);
  const px = destino[0] + w*.52, py = -h*.216;
  ctx.translate(px,py);
  ctx.transform(1,0,-dobro * (reduzido ? .10 : .27),1 - dobro,0,0);
  ctx.translate(-px,-py);
  parte(frame, destino, tabua);
  return true;
}

export function desenharChinelo(ctx, x, y, giro) {
  const frame = fonte(ctx, '05-8');
  if (!frame || frame.rect.w / frame.rect.h < 1.55) return false;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(giro);
  copiar(frame, [-12,-8,24,16], .793, .017, .207, .25);
  ctx.restore();
  return true;
}

/** A origem x/y é o ponto no chão e a frente do ator local mira para a direita. */
export function desenharAtorRancho(ctx, { id, acao = 'idle', tempo = 0, x, y, escala = 1, lado = 1, reduzido = false }) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(lado * escala, escala);
  let pintado;
  if (id === '05-7' || id === '05-8') pintado = senhora(ctx,acao,tempo,reduzido);
  else if (id === '05-9') pintado = armadilha(ctx,acao,tempo,reduzido);
  else pintado = desenharForma(ctx,id,clipes[acao] ? acao : 'idle',tempo,reduzido);
  ctx.restore();
  return pintado;
}

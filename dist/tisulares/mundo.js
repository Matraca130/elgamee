import { criarLocomocao, atualizarLocomocao } from '../locomocao.js';

const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
export const passoFixo = 1 / 60;

export function normalizar(x, y) {
  const d = Math.hypot(x, y);
  return d > .001 ? {x:x / d, y:y / d} : null;
}

export function criarAlvo(x, y, indice = 0, vida = 50) {
  return {id:indice, x, y, origemX:x, origemY:y, raio:19, vida, maxVida:vida,
    vx:0, vy:0, acerto:0, sumico:0, recarga:1.8 + indice * .32, aviso:0, salto:0,
    ataqueX:0, ataqueY:0, direcao:-1, variante:indice % 3};
}

export function criarMundo(forma, {tracos = [], modo = 'treino', reduzido = false, x = 340, y = 288,
  alvos, rodada = 1} = {}) {
  const ids = forma.tracos.map(t => t.id);
  const m = {
    forma, modo, reduzido, rodada, largura:960, altura:540, tempo:0, baixas:0, acertos:0,
    tracos:new Set(tracos.filter(t => ids.includes(t))), marcas:[], segurava:false, fim:'',
    jogador:{x, y, dx:0, dy:0, raio:18, mira:{x:1, y:0}, loc:criarLocomocao(),
      dash:0, dashX:1, dashY:0, recargaDash:0, ferido:0, vida:5},
    alvos:alvos || [[512,283],[616,206],[605,363]].slice(0,modo === 'desafio' ? rodada + 1 : 3)
      .map(([ax,ay],i) => criarAlvo(ax,ay,i,modo === 'desafio' ? 20 + rodada * 4 : 75))
  };
  m.marcar = (tipo, px, py) => {
    m.marcas.push({tipo,x:px,y:py,tempo:m.tempo});
    if (m.marcas.length > 128) m.marcas.shift();
  };
  m.ferir = (alvo, dano, ix = 0, iy = 0) => {
    if (!alvo || alvo.vida <= 0 || !(dano > 0)) return false;
    alvo.vida = Math.max(0, alvo.vida - dano);
    alvo.vx = limitar(alvo.vx + ix, -360, 360);
    alvo.vy = limitar(alvo.vy + iy, -360, 360);
    alvo.acerto = .16;
    m.acertos++;
    if (alvo.vida === 0) {
      alvo.sumico = modo === 'demonstracao' ? .7 : 1.25;
      alvo.salto = 0;
      alvo.aviso = 0;
      m.baixas++;
    }
    return true;
  };
  m.estado = forma.criar(m);
  return m;
}

function moverAlvos(m, dt) {
  const j = m.jogador;
  for (const a of m.alvos) {
    a.acerto = Math.max(0, a.acerto - dt);
    if (a.vida <= 0) {
      a.sumico = Math.max(0, a.sumico - dt);
      if (a.sumico === 0 && m.modo === 'treino') Object.assign(a, criarAlvo(a.origemX,a.origemY,a.id,a.maxVida));
      continue;
    }
    const x = j.x - a.x, y = j.y - a.y;
    const dist = Math.hypot(x,y);
    if (Math.abs(x) > 5) a.direcao = Math.sign(x);
    if (m.modo === 'desafio') {
      const dir = normalizar(x, y) || {x:1,y:0};
      if (a.aviso > 0) {
        a.aviso = Math.max(0, a.aviso - dt);
        if (!a.aviso) a.salto = .18;
      } else if (a.salto > 0) {
        a.salto = Math.max(0,a.salto - dt);
        a.x += a.ataqueX * 245 * dt;
        a.y += a.ataqueY * 245 * dt;
        if (dist < j.raio + a.raio && !j.ferido && !j.dash) {
          j.vida--;
          j.ferido = 1.05;
          m.marcar('jogador-ferido',j.x,j.y);
        }
      } else if (a.acerto <= 0) {
        a.recarga = Math.max(0,a.recarga - dt);
        if (dist < 89 && a.recarga === 0) {
          a.aviso = .58; a.recarga = 2.3;
          a.ataqueX = dir.x; a.ataqueY = dir.y;
        } else if (dist > 34) {
          const vel = 27 + m.rodada * 4;
          a.x += dir.x * vel * dt; a.y += dir.y * vel * dt;
        }
      }
    }
    a.x = limitar(a.x + a.vx * dt,42,m.largura - 42);
    a.y = limitar(a.y + a.vy * dt,52,m.altura - 39);
    const atrito = Math.exp(-8.5 * dt);
    a.vx *= atrito; a.vy *= atrito;
  }
}

export function passoMundo(m, comando = {}, dt = passoFixo) {
  if (m.fim || !(dt > 0)) return;
  const j = m.jogador;
  m.tempo += dt;
  j.dash = Math.max(0,j.dash - dt);
  j.recargaDash = Math.max(0,j.recargaDash - dt);
  j.ferido = Math.max(0,j.ferido - dt);
  const mov = comando.mov || {x:0,y:0};
  const dir = normalizar(mov.x,mov.y);
  if (comando.mira) j.mira = normalizar(comando.mira.x,comando.mira.y) || j.mira;
  else if (dir) j.mira = dir;
  const esquivar = !!comando.dash && j.recargaDash <= 0;
  if (esquivar) {
    const d = dir || j.mira;
    j.dash = .20; j.recargaDash = .72; j.dashX = d.x; j.dashY = d.y;
  }
  const vel = 148 * (m.forma.velocidade?.(m) ?? 1);
  const forca = Math.min(1,Math.hypot(mov.x,mov.y));
  const novoX = limitar(j.x + (j.dash ? j.dashX * 345 : (dir?.x || 0) * vel * forca) * dt,34,m.largura - 34);
  const novoY = limitar(j.y + (j.dash ? j.dashY * 345 : (dir?.y || 0) * vel * forca) * dt,47,m.altura - 30);
  j.dx = novoX - j.x; j.dy = novoY - j.y; j.x = novoX; j.y = novoY;
  atualizarLocomocao(j.loc,j.dx,j.dy,dt,{comprimento:m.forma.id === 'trichinella' ? 49 : 64,
    mira:j.mira, velocidade:vel, reduzido:m.reduzido});
  moverAlvos(m,dt);
  const atacando = !!comando.atacando;
  const entrada = {atacando, iniciouAtaque:!!comando.iniciouAtaque || atacando && !m.segurava,
    soltouAtaque:!!comando.soltouAtaque || !atacando && m.segurava,
    especial:!!comando.especial, acessorio:!!comando.acessorio, iniciouDash:esquivar};
  m.forma.atualizar(m,m.estado,entrada,dt);
  m.segurava = atacando;
  if (m.modo === 'desafio') {
    if (j.vida <= 0) m.fim = 'derrota';
    else if (m.alvos.every(a => a.vida <= 0)) m.fim = 'vitoria';
  }
}

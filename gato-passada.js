import { desenharPinturaComOlhos, pontoOlhoPintado } from './olhos-do-elenco.js';

// Pinturas e vistas intermediárias têm o mesmo pivô de chão. A malha já foi
// resolvida no preparo da arte; o runtime desenha um único recorte por gato.
const largura = 160, altura = 116, chao = 105, escala = .45;
const vistas = ['perfil','frente','costas'];
function carregar(nome) {
  const imagem = new Image();
  const atlas = {imagem, pronto:false};
  atlas.espera = new Promise(resolve => {
    imagem.onload = () => { atlas.pronto = true; resolve(true); };
    imagem.onerror = () => resolve(false);
  });
  imagem.src = new URL(nome, import.meta.url).href;
  return atlas;
}
const passada = carregar('./gato-passada.webp');
const virada = carregar('./gato-virada.webp?v=4');
export const passadaGatoPronta = Promise.all([passada.espera,virada.espera]).then(([ok])=>ok);

export function olharGato(loc) {
  if (Number.isFinite(loc?.olharX) && Number.isFinite(loc?.olharY)) return [loc.olharX,loc.olharY];
  if (loc?.vista === 'frente') return [0,1];
  if (loc?.vista === 'costas') return [0,-1];
  return [loc?.lado ?? 1,0];
}

function perspectiva(loc) {
  if (!loc || loc.reduzido) return [1,1,0];
  const [x,y] = olharGato(loc);
  const lateral = Math.abs(loc.lateral ?? 0) * (loc.intensidade ?? 0);
  // O peso gira sobre os apoios. A inclinação desaparece ao alinhar o olhar.
  const giro = loc.giro ?? 0;
  const cisalhar = (loc.lado ?? 1) * (y*giro*.088 - (loc.direcaoX ?? 0)*lateral*Math.abs(y)*.055);
  return [1-.018*Math.abs(giro), 1-.032*lateral-.015*Math.abs(giro*x), cisalhar];
}

// Local da órbita, do focinho e da garra nas cinco pinturas de cada forma
// (perfil, três quartos dianteiro, frente, três quartos traseiro, costas).
const pontos = {
  olho: [[[21.6,.1],[12.2,.1],[4.3,4.5],[13.9,-12.0],[3,-9]],
         [[18.9,-2.1],[14.0,.5],[4.5,2.0],[14.8,-12.9],[3,-9]]],
  disparo: [[27,-1],[18,.5],[0,10],[16,-12],[0,-10]],
  pata: [[29,1],[17,13],[3.5,17],[14,-4],[3,-12]]
};

export function pontoDirecionalGato(nome, loc, final = true) {
  if (nome === 'olho' && passada.pronto && loc) {
    const [, , espelho, pintura] = amostra(loc, final);
    const ponto = pontoOlhoPintado(pintura + quadroPassada(loc), esquerda, topo, largura*escala, altura*escala);
    if (ponto) {
      const [sx, sy, obliquo] = perspectiva(loc);
      return [ponto[0]*espelho*(loc.lado??1)*sx + (ponto[1]-19)*obliquo, 19+(ponto[1]-19)*sy];
    }
  }
  const [olharX,olharY] = olharGato(loc);
  const angulo = Math.abs(Math.atan2(olharY,olharX)) / (Math.PI/4);
  const pos = Math.min(2,Math.min(angulo,4-angulo));
  const perto = Math.min(1,Math.floor(pos)), t = pos-perto;
  const eixo = olharY < 0 ? [0,3,4] : [0,1,2];
  const tabela = nome === 'olho' ? pontos.olho[final?0:1] : pontos[nome] ?? pontos.disparo;
  const a = tabela[eixo[perto]], b = tabela[eixo[perto+1]];
  // A vista axial mantém sua assimetria ao passar do lado direito ao esquerdo.
  const sinal = olharX < 0 ? -1 : 1;
  const mundoX = a[0]*sinal*(1-t) + b[0]*(perto===1?1:sinal)*t;
  const y = a[1]*(1-t)+b[1]*t;
  const [sx,sy,obliquo] = perspectiva(loc);
  return [mundoX*(loc?.lado??1)*sx+(y-19)*obliquo,19+(y-19)*sy];
}

export function usarPassadaGato(loc, aparencia) {
  if (!passada.pronto || !loc || !vistas.includes(loc.vista)) return false;
  const [,y] = olharGato(loc);
  // Fora do perfil, a mesma pintura direcional executa as fases do bote.
  if (Math.abs(y) > .12 || Math.abs(loc.giro??0) > .16) return true;
  if (loc.acao === 'shoot') return Boolean(aparencia.laser || aparencia.crescente);
  return loc.acao === 'move' || loc.acao === 'idle';
}

function amostra(loc, final) {
  const [x,y] = olharGato(loc);
  const setor = loc.setorVisual;
  const a = Number.isInteger(setor) ? Math.min(setor,24-setor) : Math.round(Math.abs(Math.atan2(y,x))*12/Math.PI);
  const costas = Number.isInteger(setor) ? setor>12 : y<0;
  // Os desenhos axiais são assimétricos. A cauda cruza de lado nas duas
  // passagens após 90°, mantendo o centro da pintura até alcançar o perfil.
  if (a===0 || a===12 || a===6 || !virada.pronto) {
    const axial = virada.pronto ? a===6 : Math.abs(y)>Math.abs(x);
    const linha = (final?0:3)+(axial?(costas?2:1):0);
    return [passada.imagem,linha,axial?1:(x<0?-1:1),`p${linha}-`];
  }
  const vista = a <= 5 ? a-1 : a===7 ? 5 : a===8 ? 6 : 11-a;
  const linha = (final?0:14)+(costas?7:0)+vista;
  return [virada.imagem,linha,a>=9?-1:1,`v${linha}-`];
}

function quadroPassada(loc) {
  const fase = loc.faseAssinada ?? loc.fase ?? 0;
  let quadro = Math.floor((fase - Math.floor(fase)) * 8);
  if (loc.reduzido) quadro = quadro < 4 ? 0 : 4;
  if (loc.acao === 'idle' && loc.intensidade < .04) quadro = 0;
  return quadro;
}

const esquerda = -largura*escala/2, topo = 19-chao*escala;

export function desenharPassadaGato(ctx, final, loc, pose, aparencia = {}) {
  let quadro = quadroPassada(loc);
  const patada = loc.acao === 'shoot' && !aparencia.laser && !aparencia.crescente;
  if ((patada || loc.acao === 'dash') && pose.quadro >= 1) {
    quadro = pose.quadro > 2.6 ? 0 : pose.quadro >= 1.5 ? 2 : 6;
  }
  const [imagem,linha,espelho,pintura] = amostra(loc,final);
  const [sx,sy,obliquo] = perspectiva(loc);
  ctx.save();
  ctx.translate(0,19);
  ctx.transform(sx,0,obliquo,sy,0,0);
  ctx.translate(0,-19);
  ctx.scale(espelho*(loc.lado??1),1);
  desenharPinturaComOlhos(ctx,[imagem,quadro*largura,linha*altura,largura,altura],pintura+quadro,
    esquerda,topo,largura*escala,altura*escala,pose,aparencia);
  ctx.restore();
}

// O mesmo apoio de chão e a mesma escala valem para todos os quadros do ciclo.
const largura = 160, altura = 116, chao = 105;
const escala = .45;
const vistas = ['perfil','frente','costas'];
const folha = new Image();
let carregada = false;
export const passadaGatoPronta = new Promise(resolve => {
  folha.onload = () => { carregada = true; resolve(true); };
  folha.onerror = () => resolve(false);
});
folha.src = new URL('./gato-passada.webp', import.meta.url).href;

function pontoNaPintura(nome, loc, final) {
  if (loc?.vista === 'frente') {
    if (nome === 'olho') return final ? [4.3,4.5] : [4.5,2.0];
    return nome === 'pata' ? [3.5,17] : [0,10];
  }
  if (loc?.vista === 'costas') {
    if (nome === 'olho') return [3,-9];
    return nome === 'pata' ? [3,-12] : [0,-10];
  }
  if (nome === 'olho') return final ? [20.5,.5] : [18,-1.5];
  return nome === 'pata' ? [29,1] : [26,-3];
}

// Pequeno escorço entre o eixo da pose e a diagonal. A transformação tem
// pivô no solo e é compartilhada pela pintura, olho equipado e origem do tiro.
function perspectiva(loc) {
  if (!loc || loc.reduzido) return {sx:1, sy:1, obliquo:0};
  const lateral = Math.abs(loc.lateral ?? 0) * loc.intensidade;
  if (loc.vista === 'perfil') {
    return {sx:1-.09*Math.abs(loc.olharY ?? 0), sy:1-.065*lateral, obliquo:0};
  }
  const olhar = (loc.olharX ?? 0) * (loc.lado ?? 1);
  const passo = (loc.direcaoX ?? 0) * (loc.lado ?? 1) * lateral;
  return {sx:1+.05*lateral, sy:1-.03*lateral, obliquo:-.12*olhar-.10*passo};
}

export function pontoDirecionalGato(nome, loc, final = true) {
  const [x,y] = pontoNaPintura(nome, loc, final);
  const {sx,sy,obliquo} = perspectiva(loc);
  return [x*sx+(y-19)*obliquo, 19+(y-19)*sy];
}

export function usarPassadaGato(loc, aparencia) {
  if (!carregada || !loc || !vistas.includes(loc.vista)) return false;
  if (loc.vista !== 'perfil') return true;
  if (loc.acao === 'shoot') return Boolean(aparencia.laser || aparencia.crescente);
  return loc.acao === 'move' || loc.acao === 'idle';
}

export function desenharPassadaGato(ctx, final, loc, pose, aparencia = {}) {
  const fase = loc.faseAssinada ?? loc.fase ?? 0;
  // Na pose de descanso a cauda e o tórax respiram com o clipe idle do rig.
  // Movimento reduzido conserva a orientação e dois apoios legíveis.
  let quadro = (Math.floor((fase - Math.floor(fase)) * 8) + 8) % 8;
  if (loc.reduzido) quadro = quadro < 4 ? 0 : 4;
  if (loc.acao === 'idle' && loc.intensidade < .04) quadro = 0;
  const patada = loc.acao === 'shoot' && !aparencia.laser && !aparencia.crescente;
  if ((patada || loc.acao === 'dash') && loc.vista !== 'perfil' && pose.quadro >= 1) {
    // Duas passadas pintadas exibem a pata levantada em cada vista axial.
    // A extensão de ataque mantém a frente ou as costas da própria mira.
    quadro = pose.quadro > 2.6 ? 0 : pose.quadro >= 1.5 ? 2 : 6;
  }
  const linha = (final ? 0 : 3) + vistas.indexOf(loc.vista);
  const {sx,sy,obliquo} = perspectiva(loc);
  ctx.save();
  ctx.translate(0,19);
  ctx.transform(sx,0,obliquo,sy,0,0);
  ctx.translate(0,-19);
  ctx.drawImage(folha, quadro*largura, linha*altura, largura, altura,
    -largura*escala/2, 19-chao*escala, largura*escala, altura*escala);
  ctx.restore();
}

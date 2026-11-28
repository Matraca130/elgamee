const superficies = new Map();

// Projeta a pintura sobre um volume arredondado. Quando se olha pelo eixo, as
// duas faces convergem para a mesma textura; a silhueta conserva espessura.
// O atlas e as peças articuladas são pintados uma vez por quadro no mesmo suporte.
export function pintarVolume(ctx,loc,largura,altura,profundidade,pintar) {
  const lado = loc?.ladoVisual ?? loc?.lado ?? 1;
  const horizontal = (loc?.olharX ?? lado)*lado, vertical = loc?.olharY ?? 0;
  if (horizontal > .998 || !loc || typeof document === 'undefined') { pintar(ctx); return; }
  const chave = largura+'x'+altura;
  let tela = superficies.get(chave);
  if (!tela) {
    tela=document.createElement('canvas'); tela.width=largura*2; tela.height=altura*2;
    superficies.set(chave,tela);
  }
  const g=tela.getContext('2d');
  g.save(); g.clearRect(0,0,tela.width,tela.height); g.translate(largura,altura); g.scale(2,2);
  g.lineJoin=g.lineCap='round'; pintar(g); g.restore();
  const curva=vertical*vertical, larguraVista=largura*(1-curva*(1-profundidade));
  const faixas=Math.ceil(larguraVista/2);
  const origem=u => (1+horizontal*u+vertical*.39*Math.sqrt(Math.max(0,1-u*u)))*largura;
  let inicio=origem(-1);
  for(let i=0;i<faixas;i++) {
    const u=(i+.5)*2/faixas-1, fim=origem((i+1)*2/faixas-1);
    const amostra=origem(u)/largura-1;
    const h=altura*Math.pow(Math.max(.02,1-u*u)/Math.max(.08,1-amostra*amostra),curva*.69);
    const w=larguraVista/faixas+.16, x=(u*.5)*larguraVista;
    ctx.save(); ctx.translate(x,0); if(fim<inicio)ctx.scale(-1,1);
    ctx.drawImage(tela,Math.min(inicio,fim),0,Math.max(.01,Math.abs(fim-inicio)),tela.height,-w/2,-h/2,w,h);
    ctx.restore(); inicio=fim;
  }
}

export class Personagem2D {
  constructor(modelo) {
    this.modelo = modelo;
    this.tocar('idle');
  }

  tocar(acao) {
    if (this.acao === acao) return;
    this.acao = acao;
    this.clipe = this.modelo.clipes[acao];
    this.tempo = 0;
  }

  pose(tempo = this.tempo, acao = this.acao) {
    const { quadros, duracao, loop } = this.modelo.clipes[acao];
    if (loop) tempo %= duracao;
    const proximo = quadros.findIndex(quadro => quadro.tempo > tempo);
    if (proximo === -1) return quadros.at(-1);
    if (proximo === 0) return quadros[0];
    const a = quadros[proximo - 1];
    const b = quadros[proximo];
    const u = (tempo - a.tempo) / (b.tempo - a.tempo);
    const progresso = u * u * (3 - 2 * u);
    const pose = {};
    for (const chave of Object.keys(this.modelo.neutra)) {
      pose[chave] = a[chave] + (b[chave] - a[chave]) * progresso;
    }
    return pose;
  }

  avancar(delta, emitir) {
    const { duracao, loop, eventos = [] } = this.clipe;
    const anterior = this.tempo;
    const proximo = anterior + delta;
    this.tempo = loop ? proximo % duracao : Math.min(proximo, duracao);
    for (const evento of eventos) {
      if (anterior < evento.tempo && evento.tempo <= this.tempo) {
        emitir(evento.nome, this.pose(evento.tempo));
      }
    }
    return !loop && proximo >= duracao;
  }

  ponto(nome, posicao, pose = this.pose(), pontoLocal = this.modelo.pontos[nome], locomocao) {
    const [px, py] = this.modelo.pontoOrientado?.(pontoLocal,locomocao) ?? pontoLocal;
    const {x,y,lado,giro} = this.transformacao(posicao,pose,locomocao);
    const {escala} = posicao;
    const c = Math.cos(giro);
    const s = Math.sin(giro);
    return {
      x: x + (px * pose.sx * c - py * pose.sy * s) * escala * lado,
      y: y + (px * pose.sx * s + py * pose.sy * c) * escala
    };
  }

  giro(pose, locomocao) {
    return pose.giro + (this.modelo.inclinacao?.(locomocao) ?? 0);
  }

  transformacao({x,y,escala,lado}, pose, loc) {
    if (this.modelo.frenteNoPlano != null && Number.isFinite(loc?.olharX) && Number.isFinite(loc?.olharY)) {
      // O corpo rasteiro pode descrever um círculo mantendo a mesma face da pintura à vista.
      const giro = Math.atan2(loc.olharY,loc.olharX) - this.modelo.frenteNoPlano;
      return {x:x+pose.x*escala*loc.olharX, y:y+(pose.y+pose.x*loc.olharY)*escala, lado:1, giro:giro+pose.giro};
    }
    return {x:x+pose.x*escala*lado, y:y+pose.y*escala, lado, giro:this.giro(pose,loc)};
  }

  desenhar(ctx, posicao, pose = this.pose(), aparencia) {
    const {x,y,lado,giro} = this.transformacao(posicao,pose,aparencia?.locomocao);
    const {escala} = posicao;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(lado * escala, escala);
    ctx.rotate(giro);
    ctx.scale(pose.sx, pose.sy);
    ctx.lineCap = ctx.lineJoin = 'round';
    this.modelo.desenharCamadas(ctx, pose, aparencia);
    ctx.restore();
  }
}

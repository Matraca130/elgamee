import { vistaEstudoAuli } from './estudos-toxo-vistas.js';

const volta = 2 * Math.PI;
// Pontas da lâmina medidas nas 24 vistas em um referencial de 80 pixels.
const pontas = {
  '02-4': [[63,1],[63,1],[63,1],[64,1],[53,2],[45,2],[40,1],[35,2],[26,2],[15,1],[16,1],[16,1],
    [16,1],[22,3],[28,3],[33,3],[37,2],[38,1],[40,1],[41,1],[42,2],[47,3],[51,3],[56,3]],
  '02-5': [[72,2],[73,2],[73,2],[74,2],[55,6],[45,5],[39,3],[34,5],[24,6],[5,2],[6,2],[6,2],
    [7,2],[19,5],[25,6],[29,6],[35,5],[38,3],[39,2],[41,3],[44,5],[50,6],[54,6],[60,5]]
};

export const tamanhoEstudoTreino = 48;
export const alturaEstudoTreino = -2;

const golpeSimples = Object.freeze({preparo:.16, segunda:null, duracao:.42, recarga:.57});
const golpeDuplo = Object.freeze({preparo:.16, segunda:.34, duracao:.52, recarga:.78});
export function tempoGolpeEstudo(id) {
  return id === 'taquizoito-ii' ? golpeDuplo : golpeSimples;
}

const progressao = n => Math.max(0, Math.min(1,n));
const suave = n => {
  const t = progressao(n);
  return t*t*(3-2*t);
};

function gestoEstudo(marcas, idade, desdeSoltura, acionouSegundo) {
  const segunda = marcas.segunda ?? Infinity;
  const seguinte = idade === null ? Infinity :
    idade < marcas.preparo ? marcas.preparo : idade < segunda ? segunda : Infinity;
  const falta = seguinte - (idade ?? 0);
  const preparaSegundo = seguinte < Infinity && seguinte === segunda;
  const janela = preparaSegundo ? .083 : marcas.preparo;
  const preparo = suave(1-falta/janela) * suave(falta/.032);
  const extensao = Math.max(suave(1-falta/.032), 1-suave(desdeSoltura/.125));
  const soltura = progressao(1-desdeSoltura/.108)**2;
  const recuperacao = suave(desdeSoltura/.054) * suave((.18-desdeSoltura)/.126);
  return {preparo, extensao, soltura, recuperacao,
    segundo:acionouSegundo || preparaSegundo && falta <= janela};
}

export function opcoesClipeEstudo(id, idade, {tempo=idade, locomocao, reduzido=false, auli=false}={}) {
  const marcas = tempoGolpeEstudo(id);
  const segundo = marcas.segunda !== null && idade >= marcas.segunda;
  const marca = segundo ? marcas.segunda : marcas.preparo;
  const desdeSoltura = idade >= marca ? idade-marca : Infinity;
  const gesto = auli ? gestoEstudo(marcas,idade,desdeSoltura,segundo) : {
    preparo:idade<marcas.preparo ? progressao(idade/marcas.preparo) : 0,
    soltura:progressao(1-desdeSoltura/.32)
  };
  return {tempo, locomocao, reduzido, auli, ...gesto};
}

export function opcoesPoseEstudo(s, modoAuli, reduzido) {
  const desdeSoltura = s.tempo-s.soltura;
  const comum = {tempo:reduzido?0:s.tempo, locomocao:s.jogador.locomocao, reduzido, auli:modoAuli};
  if (!modoAuli) return {...comum,
    preparo:s.passo&&!s.passo.liberado ? s.passo.idade/s.passo.preparo : 0,
    soltura:progressao(1-desdeSoltura/.32)};
  const gesto = gestoEstudo(tempoGolpeEstudo(s.estudo),s.passo?.idade??null,desdeSoltura,s.segundaSoltura);
  return {...comum, ...gesto, esquiva:progressao(s.dash/.16)};
}

function poseAuli(id, x, y, tamanho, {
  tempo=0, preparo=0, soltura=0, extensao=soltura, recuperacao=0,
  locomocao, reduzido=false, segundo=false, esquiva=0
}) {
  const esferico = id === '02-3';
  const lado = locomocao?.ladoVisual ?? 1;
  const vistaAuli = vistaEstudoAuli(id,locomocao);
  const base = {x,y,lado,setor:locomocao?.setorVisual??0,vistaAuli,preparo,soltura,segundo,esquiva,reduzido};
  if (reduzido) return {...base,giro:0,sx:1,sy:1,salto:0};
  const intensidade = locomocao?.intensidade ?? 0;
  const fase = (locomocao?.faseAssinada ?? locomocao?.fase ?? 0)*volta;
  const passada = Math.sin(fase);
  const apoio = esferico ? Math.max(0,-passada) : Math.cos(fase)*.42;
  const profundidade = locomocao?.olharY ?? 0;
  const frente = locomocao?.olharX ?? 1;
  const salto = (esferico ? .068*Math.max(0,passada) : .025*(1+passada))*intensidade;
  const repouso = Math.sin(tempo*3)*.012*(1-intensidade);
  const arrancada = (locomocao?.impulsoVisual ?? 0)*.034;
  const estocada = esferico ? 0 : ((segundo ? .15 : .12)*extensao-.065*preparo-.024*recuperacao);
  const sx = esferico
    ? 1+apoio*.075*intensidade-preparo*.06+extensao*.10+esquiva*.13
    : 1+apoio*.063*intensidade+(segundo ? .13 : .11)*extensao-.073*preparo+arrancada+esquiva*.12;
  const sy = esferico
    ? 1-apoio*.092*intensidade-preparo*.094+extensao*.085+repouso-esquiva*.08
    : 1-apoio*.061*intensidade-extensao*.08+preparo*.065+repouso-esquiva*.10;
  const giro = esferico ? 0 : profundidade*.052+passada*.064*intensidade-preparo*.095+extensao*.044;
  // Contração e giro partem do apoio pintado. A sombra continua no plano da arena.
  const ancoraApoio = ((vistaAuli?.apoio ?? .91)-.5)*tamanho;
  return {...base, x:x+estocada*tamanho*frente+lado*Math.sin(giro)*sy*ancoraApoio,
    y:y+estocada*tamanho*profundidade-salto*tamanho+ancoraApoio*(1-sy*Math.cos(giro)),
    giro,sx,sy,salto};
}

export function poseEstudo(id, x, y, tamanho, opcoes={}) {
  const {tempo=0, preparo=0, soltura=0, locomocao, reduzido=false, auli=false}=opcoes;
  if (auli) return poseAuli(id,x,y,tamanho,opcoes);
  const esferico=id==='02-3';
  const lado=locomocao?.ladoVisual ?? 1, profundidade=locomocao?.olharY ?? 0;
  const carga=reduzido ? 0 : locomocao?.intensidade ?? 0;
  const ciclo=Math.sin((locomocao?.faseAssinada ?? locomocao?.fase ?? 0)*volta);
  const repouso=reduzido ? 0 : Math.sin(tempo*3)*.016*(1-carga);
  const salto=(esferico?Math.max(0,ciclo)*.085:(.5+.5*ciclo)*.044)*carga;
  const estocada=esferico||reduzido ? 0 : (soltura*.12-preparo*.065)*tamanho;
  const impulso=(esferico?Math.max(0,-ciclo)*.09:ciclo*.08)*carga;
  const acao=reduzido ? 0 : soltura*.15-preparo*.1;
  return {
    x:x+estocada*(locomocao?.olharX ?? 1), y:y+estocada*profundidade-salto*tamanho,
    lado, setor:locomocao?.setorVisual ?? 0,
    giro:reduzido ? 0 : profundidade*.06+ciclo*.07*carga-preparo*.12,
    sx:1+acao+impulso, sy:1-acao*.65-impulso+repouso
  };
}

export function pontoEstudo(id, tamanho, pose) {
  const [a,b]=pontas[id]?.[pose.setor] ?? [40,40];
  const [u,v]=pose.vistaAuli?.ponta ?? [a/80,b/80];
  const localX=(u-.5)*tamanho*pose.sx*pose.lado;
  const localY=(v-.5)*tamanho*pose.sy;
  const cos=Math.cos(pose.giro), sen=Math.sin(pose.giro);
  return {x:pose.x+pose.lado*(localX*cos-localY*sen), y:pose.y+localX*sen+localY*cos};
}

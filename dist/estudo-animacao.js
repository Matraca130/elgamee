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

export function poseEstudo(id, x, y, tamanho, {tempo=0, preparo=0, soltura=0, locomocao, reduzido=false}={}) {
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
  const [u,v]=pontas[id]?.[pose.setor] ?? [40,40];
  const localX=(u/80-.5)*tamanho*pose.sx*pose.lado;
  const localY=(v/80-.5)*tamanho*pose.sy;
  const cos=Math.cos(pose.giro), sen=Math.sin(pose.giro);
  return {x:pose.x+pose.lado*(localX*cos-localY*sen), y:pose.y+localX*sen+localY*cos};
}

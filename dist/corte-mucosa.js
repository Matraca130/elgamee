export const temposCorteMucosa = Object.freeze({
 impacto:.18, golpe:.37, alcance:58, alimentacao:39,
 ferida:4.4, feridaPersistente:6.6, recarga:3.2, escudo:3.6
});

export const pontosMucosaTreino = Object.freeze([
 Object.freeze({x:30,y:400}), Object.freeze({x:-44,y:363}),
 Object.freeze({x:91,y:332}), Object.freeze({x:-109,y:434})
]);

export const evolucoesCorteMucosa = Object.freeze([
 ['duplo','Corte duplo'],
 ['persistente','Ferida persistente'],
 ['rapido','Alimentação rápida'],
 ['protege','Escudo por cura excedente']
]);

const reservaDoSuper=32;
const escudoMaximo=24;
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function criarCorteMucosa({
 capsula='dentes',vida=60,vidaMax=100,duplo=false,persistente=false,rapido=false,protege=false
}={}) {
 const cortesMax=duplo?2:1;
 return {
  capsula,vida,vidaMax,protege,cortesMax,cortesRestantes:cortesMax,
  reservaPorCorte:reservaDoSuper/cortesMax,
  duracaoFerida:persistente?temposCorteMucosa.feridaPersistente:temposCorteMucosa.ferida,
  taxaCura:rapido?54:32,recargaEm:0,golpe:null,feridas:[],alimentando:null,
  escudo:0,escudoDesde:0,escudoAte:0
 };
}

export function pontoMucosaAberto(estado,ponto,agora) {
 return estado.feridas.some(ferida=>ferida.fechaEm>agora&&distancia(ferida,ponto)<8);
}

export function mirarCorteMucosa(estado,pontos,posicao,mira,agora) {
 let escolhido=null,pesoMelhor=Infinity;
 for(const ponto of pontos) {
  const dx=ponto.x-posicao.x,dy=ponto.y-posicao.y;
  const d=Math.hypot(dx,dy);
  if(d>temposCorteMucosa.alcance||pontoMucosaAberto(estado,ponto,agora))continue;
  const alinhamento=mira&&d>.01?(dx*mira.x+dy*mira.y)/d:1;
  if(alinhamento<.4)continue;
  const peso=d+(1-alinhamento)*temposCorteMucosa.alcance;
  if(peso>=pesoMelhor)continue;
  pesoMelhor=peso;
  escolhido={x:ponto.x,y:ponto.y,angulo:Math.atan2(dy,dx)};
 }
 return escolhido;
}

export function iniciarCorteMucosa(estado,agora,alvo) {
 if(!estado.capsula||!alvo||estado.golpe||!estado.cortesRestantes||pontoMucosaAberto(estado,alvo,agora))return false;
 estado.golpe={inicio:agora,alvo:{...alvo},atingiu:false};
 estado.cortesRestantes--;
 if(!estado.cortesRestantes)estado.recargaEm=agora+temposCorteMucosa.recarga;
 return true;
}

export function reservasCorteMucosa(estado,ferida) {
 return Math.max(0,ferida.reserva/estado.reservaPorCorte);
}

function criarFerida(estado,golpe,posicao) {
 if(distancia(golpe.alvo,posicao)>temposCorteMucosa.alcance+14){
  estado.cortesRestantes++;
  estado.recargaEm=0;
  estado.golpe=null;
  return 'fora';
 }
 const criadaEm=golpe.inicio+temposCorteMucosa.impacto;
 estado.feridas.push({...golpe.alvo,criadaEm,fechaEm:criadaEm+estado.duracaoFerida,reserva:estado.reservaPorCorte});
 golpe.atingiu=true;
 return 'corte';
}

function alimentar(estado,agora,dt,posicao) {
 estado.alimentando=null;
 if(dt<=0)return;
 const vagaVida=Math.max(0,estado.vidaMax-estado.vida);
 const vagaEscudo=estado.protege?escudoMaximo-estado.escudo:0;
 if(vagaVida+vagaEscudo<=0)return;
 let maisPerto=temposCorteMucosa.alimentacao,alimento=null;
 for(const ferida of estado.feridas) {
  if(ferida.reserva<=0)continue;
  const d=distancia(ferida,posicao);
  if(d>maisPerto)continue;
  maisPerto=d;alimento=ferida;
 }
 if(!alimento)return;
 const contato=Math.max(0,Math.min(dt,agora-alimento.criadaEm));
 const consumido=Math.min(alimento.reserva,estado.taxaCura*contato,vagaVida+vagaEscudo);
 if(consumido<=0)return;
 const cura=Math.min(vagaVida,consumido),protecao=consumido-cura;
 estado.vida+=cura;
 if(protecao>0) {
  if(estado.escudo<=0)estado.escudoDesde=agora;
  estado.escudo+=protecao;
  estado.escudoAte=agora+temposCorteMucosa.escudo;
 }
 alimento.reserva=Math.max(0,alimento.reserva-consumido);
 estado.alimentando=alimento;
}

export function atualizarCorteMucosa(estado,agora,dt,posicao) {
 if(estado.escudo>0&&agora>=estado.escudoAte)estado.escudo=0;
 estado.feridas=estado.feridas.filter(ferida=>ferida.fechaEm>agora);
 const golpe=estado.golpe;
 let evento=null;
 if(golpe) {
  const idade=agora-golpe.inicio;
  if(!golpe.atingiu&&agora>=golpe.inicio+temposCorteMucosa.impacto)evento=criarFerida(estado,golpe,posicao);
  if(idade>=temposCorteMucosa.golpe)estado.golpe=null;
 }
 if(!estado.cortesRestantes&&agora>=estado.recargaEm)estado.cortesRestantes=estado.cortesMax;
 alimentar(estado,agora,dt,posicao);
 return evento;
}

export function absorverComEscudo(estado,dano) {
 const absorvido=Math.min(Math.max(0,dano),estado.escudo);
 estado.escudo-=absorvido;
 return dano-absorvido;
}

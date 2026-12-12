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
 ['protege','Escudo por cura excedente'],
 ['formaRubra','Forma Rubra']
]);

export const limitesFormaRubra = Object.freeze({
 meta:24,duracao:5,entrada:.32,retorno:.35,duracaoArco:.34,
 alcance:114,meiaAbertura:.62,multiplicador:1.65
});

const reservaDoSuper=32;
const escudoMaximo=24;
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const limitar01=x=>Math.max(0,Math.min(1,x));

export function criarCorteMucosa({
 capsula='dentes',vida=60,vidaMax=100,duplo=false,persistente=false,rapido=false,protege=false,formaRubra=false
}={}) {
 const cortesMax=duplo?2:1;
 return {
  capsula,vida,vidaMax,protege,cortesMax,cortesRestantes:cortesMax,
  reservaPorCorte:reservaDoSuper/cortesMax,
  duracaoFerida:persistente?temposCorteMucosa.feridaPersistente:temposCorteMucosa.ferida,
  taxaCura:rapido?54:32,recargaEm:0,golpe:null,feridas:[],alimentando:null,alimentandoDesde:null,
  escudo:0,escudoDesde:0,escudoAte:0,
  formaRubra:formaRubra&&capsula?{carga:0,inicio:null,ate:0,arco:null}:null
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
 const feridaAnterior=estado.alimentando,inicioAnterior=estado.alimentandoDesde;
 estado.alimentando=null;
 estado.alimentandoDesde=null;
 if(dt<=0)return;
 const vagaVida=Math.max(0,estado.vidaMax-estado.vida);
 const vagaEscudo=estado.protege?escudoMaximo-estado.escudo:0;
 const forma=estado.formaRubra;
 const vagaForma=forma&&forma.inicio===null?limitesFormaRubra.meta-forma.carga:0;
 const capacidade=Math.max(vagaVida+vagaEscudo,vagaForma);
 if(capacidade<=0)return;
 let maisPerto=temposCorteMucosa.alimentacao,alimento=null;
 for(const ferida of estado.feridas) {
  if(ferida.reserva<=0)continue;
  const d=distancia(ferida,posicao);
  if(d>maisPerto)continue;
  maisPerto=d;alimento=ferida;
 }
 if(!alimento)return;
 const contato=Math.max(0,Math.min(dt,agora-alimento.criadaEm));
 const consumido=Math.min(alimento.reserva,estado.taxaCura*contato,capacidade);
 if(consumido<=0)return;
 const cura=Math.min(vagaVida,consumido),protecao=Math.min(vagaEscudo,consumido-cura);
 estado.vida+=cura;
 if(protecao>0) {
  if(estado.escudo<=0)estado.escudoDesde=agora;
  estado.escudo+=protecao;
  estado.escudoAte=agora+temposCorteMucosa.escudo;
 }
 if(vagaForma>0){
  forma.carga=Math.min(limitesFormaRubra.meta,forma.carga+consumido);
  if(forma.carga>=limitesFormaRubra.meta){
   forma.inicio=agora;
   forma.ate=agora+limitesFormaRubra.duracao;
  }
 }
 alimento.reserva=Math.max(0,alimento.reserva-consumido);
 estado.alimentando=alimento;
 estado.alimentandoDesde=alimento===feridaAnterior?inicioAnterior:agora-contato;
}

export function atualizarCorteMucosa(estado,agora,dt,posicao) {
 const forma=estado.formaRubra;
 if(forma?.arco&&agora>=forma.arco.inicio+forma.arco.duracao)forma.arco=null;
 if(forma&&forma.inicio!==null&&agora>=forma.ate){
  forma.carga=0;
  if(agora>=forma.ate+limitesFormaRubra.retorno)forma.inicio=null;
 }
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

export function estadoVisualFormaRubra(estado,agora) {
 const forma=estado?.formaRubra;
 if(!forma)return null;
 if(forma.inicio===null)return {carga:limitar01(forma.carga/limitesFormaRubra.meta),intensidade:0,idade:0};
 const idade=Math.max(0,agora-forma.inicio);
 const entrada=limitar01(idade/limitesFormaRubra.entrada);
 const retorno=limitar01(1-(agora-forma.ate)/limitesFormaRubra.retorno);
 const progresso=Math.min(entrada,retorno);
 const intensidade=progresso*progresso*(3-2*progresso);
 return {carga:agora<forma.ate?limitar01(forma.carga/limitesFormaRubra.meta):0,intensidade,idade};
}

export function formaRubraPronta(estado,agora) {
 const forma=estado?.formaRubra;
 return Boolean(forma&&forma.inicio!==null&&agora>=forma.inicio+limitesFormaRubra.entrada&&agora<forma.ate);
}

export function soltarArcoRubra(estado,agora,origem,direcao) {
 if(!formaRubraPronta(estado,agora))return null;
 const forma=estado.formaRubra;
 const comprimento=Math.hypot(direcao.x,direcao.y);
 if(!Number.isFinite(comprimento)||comprimento<=0)return null;
 const {alcance,meiaAbertura,duracaoArco}=limitesFormaRubra;
 forma.carga=0;
 forma.ate=agora;
 forma.arco={x:origem.x,y:origem.y,angulo:Math.atan2(direcao.y,direcao.x),inicio:agora,alcance,meiaAbertura,duracao:duracaoArco};
 return forma.arco;
}

export function arcoRubraAtinge(arco,alvo) {
 if(!arco)return false;
 const dx=alvo.x-arco.x,dy=alvo.y-arco.y;
 const raio=alvo.r??0,d=Math.hypot(dx,dy);
 if(d>arco.alcance+raio)return false;
 const diferenca=Math.atan2(dy,dx)-arco.angulo;
 const abertura=Math.abs(Math.atan2(Math.sin(diferenca),Math.cos(diferenca)));
 if(abertura<=arco.meiaAbertura)return true;
 const desvio=abertura-arco.meiaAbertura;
 const projecao=Math.max(0,Math.min(arco.alcance,d*Math.cos(desvio)));
 return Math.hypot(d*Math.cos(desvio)-projecao,d*Math.sin(desvio))<=raio;
}

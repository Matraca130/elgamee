import { Personagem2D } from '../personagem-2d.js';

const TAU = 2 * Math.PI;
const neutra = {x:0, y:0, giro:0, sx:1, sy:1, extensao:0, volume:0};
const q = (tempo, alteracoes = {}) => ({tempo,...neutra,...alteracoes});
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const misturar = (a, b, t) => a + (b - a) * t;
const aproximar = (a, b, dt, taxa) => misturar(a, b, -Math.expm1(-dt * taxa));
const suave = t => t * t * (3 - 2 * t);
const entrePontos = (a, b, t) => ({x:misturar(a.x,b.x,t),y:misturar(a.y,b.y,t)});

const modelo = {
  neutra,
  clipes:{
    idle:{duracao:1.62,loop:true,quadros:[q(0),q(.43,{sx:1.018,sy:.983,y:.35}),q(.94,{sx:.983,sy:1.022,y:-.50}),q(1.62)]},
    soco:{duracao:.40,quadros:[q(0),q(.073,{x:-2.8,giro:-.085,sx:.90,sy:1.075,extensao:-.13,volume:.15}),
      q(.150,{x:3.8,y:-.8,giro:.045,sx:1.08,sy:.947,extensao:1,volume:1}),
      q(.180,{x:3.6,y:-.7,giro:.041,sx:1.068,sy:.958,extensao:.986,volume:.96}),
      q(.255,{x:1.4,giro:.018,sx:1.028,sy:.975,extensao:.46,volume:.39}),
      q(.333,{x:-.35,sx:.982,sy:1.016,extensao:.03}),q(.40)],eventos:[{tempo:.150,nome:'contato'}]},
    contracao:{duracao:.62,quadros:[q(0),q(.106,{x:-3,y:1.1,giro:-.105,sx:.84,sy:1.06,extensao:-.17,volume:.4}),
      q(.195,{x:-3.5,y:1.8,giro:-.15,sx:.80,sy:1.065,extensao:-.20,volume:.56}),
      q(.265,{x:5.2,y:-1.2,giro:.06,sx:1.13,sy:.915,extensao:1,volume:1.27}),
      q(.307,{x:4.5,y:-1,giro:.05,sx:1.09,sy:.947,extensao:.982,volume:1.15}),
      q(.419,{x:1.1,y:.4,giro:.022,sx:1.018,sy:.975,extensao:.34,volume:.42}),
      q(.525,{x:-.60,y:.40,giro:-.02,sx:.969,sy:1.029,extensao:.035}),q(.62)],eventos:[{tempo:.265,nome:'contato'}]}
  },
  desenharCamadas(ctx, pose, {olharX,olharY,tamanho}) {
    if (!pinturas.corpos) return;
    const a = Math.atan2(olharY,olharX);
    const indice = (Math.round(a * 32 / TAU) + 32) % 32;
    const resto = Math.atan2(Math.sin(a-indice*TAU/32),Math.cos(a-indice*TAU/32));
    // O pequeno cisalhamento preenche o meio de cada setor sem misturar duas faces.
    ctx.transform(1,Math.cos(a)*resto*.17,-Math.sin(a)*resto*.15,1,0,0);
    ctx.drawImage(pinturas.corpos,indice%8*192,Math.floor(indice/8)*192,192,192,
      -tamanho/2,-tamanho/2,tamanho,tamanho);
  }
};

const pinturas = {};
let carga;
function carregarImagem(nome) {
  return new Promise((resolve,reject) => {
    const imagem = new Image();
    imagem.onload = () => resolve(imagem);
    imagem.onerror = () => reject(new Error('Falha ao abrir a pintura de Trichinella ' + nome));
    imagem.src = new URL('./arte/trichinella-' + nome + '.webp',import.meta.url).href;
  });
}
function carregar() {
  if (typeof Image === 'undefined') return Promise.resolve();
  if (!carga) carga = Promise.all([carregarImagem('virada'),carregarImagem('fibras')])
    .then(([corpos,fibras]) => { Object.assign(pinturas,{corpos,fibras}); })
    .catch(erro => {carga=null;throw erro;});
  return carga;
}

const tracos = [
  {id:'pernas',nome:'Pernas de fibra',descricao:'Corre mais rápido. A esquiva armazena impulso no próximo soco.'},
  {id:'braco-extra',nome:'Braço extra',descricao:'Um segundo punho atinge outra direção no mesmo golpe.'},
  {id:'fibra-elastica',nome:'Fibra elástica',descricao:'Alonga os braços e leva os punhos até alvos distantes.'}
];

function criar(m) {
  const j = m.jogador;
  return {animador:new Personagem2D(modelo),golpe:null,recarga:0,reserva:0,especialReservado:false,impulso:0,
    pernas:m.tracos.has('pernas')?1:0,bracoExtra:m.tracos.has('braco-extra')?1:0,
    feridoAnterior:0,recuo:0,angulo:Math.atan2(j.loc.olharY,j.loc.olharX),pe:[-1,1].map(lado => ({lado,x:j.x+lado*8.7,y:j.y+18,balanco:false,soltou:null})),
    particulas:[]};
}

function pontoCorpo(m,e,pose) {
  const j = m.jogador, loc = j.loc, d = e.golpe?.direcao || j.mira;
  const mov = loc.intensidade, ciclo = loc.fase * TAU, pernas = e.pernas;
  const s = m.reduzido ? .38 : 1;
  const apoio = (1 - Math.cos(ciclo*2))*.5 * 2.25 * mov * pernas;
  const rastejo = Math.sin(ciclo) * 1.25 * mov * (1-pernas);
  const dash = limitar(j.dash/.20,0,1);
  return {x:j.x+pose.x*d.x+rastejo*loc.direcaoX*s-e.recuo*2.1*d.x,
    y:j.y-5-pernas*13.3+pose.y+pose.x*d.y+rastejo*loc.direcaoY*s-apoio*s-e.recuo*.75,
    giro:pose.giro*d.x+(Math.sin(ciclo)*mov*.039+dash*.12*(j.dashX||0)-e.recuo*.14*d.x)*s,
    sx:pose.sx*(1+.038*mov*Math.sin(ciclo)*(1-pernas)*s+dash*.085*s),
    sy:pose.sy*(1-.027*mov*Math.sin(ciclo)*(1-pernas)*s-dash*.10*s)};
}

function pontoOmbro(corpo,angulo,ramo) {
  const x = Math.cos(angulo), y = Math.sin(angulo);
  return {x:corpo.x + x*7*corpo.sx - y*ramo*4.1,
    y:corpo.y+4.5 + y*5*corpo.sy + x*ramo*4.1};
}

function criarGolpe(m,e,forte) {
  const j = m.jogador, duplo = m.tracos.has('braco-extra'), elastico = m.tracos.has('fibra-elastica');
  const angulo = Math.atan2(j.mira.y,j.mira.x), impulso = e.impulso > 0;
  const abertura = elastico ? .320 : .288;
  const planos = (duplo ? [-1,1] : [0]).map(ramo => ({ramo,angulo:angulo+ramo*abertura,preso:null}));
  e.golpe = {forte,impulso,direcao:{...j.mira},planos,contato:false,
    alcance:(elastico ? 109 : 57)+(forte ? 9 : 0)+(impulso ? 15 : 0),
    dano:(forte?26:15)+(impulso?10:0)};
  e.animador.tocar(forte?'contracao':'soco');
  e.impulso=0;e.reserva=0;e.especialReservado=false;
  if (forte) e.recarga=1.18;
}

// A distância é até o centro do punho. O seu bordo, contado aqui, toca o alvo.
function sondar(m,origem,angulo,limite,raioPunho) {
  const dx=Math.cos(angulo), dy=Math.sin(angulo);
  let distancia=limite, alvo=null;
  for (const a of m.alvos) {
    if (a.vida<=0) continue;
    const ax=a.x-origem.x, ay=a.y-origem.y;
    const aoLongo=ax*dx+ay*dy, lateral=ax*dy-ay*dx, raio=a.raio+raioPunho;
    if (aoLongo<0 || Math.abs(lateral)>raio) continue;
    const borda=Math.max(0,aoLongo-Math.sqrt(Math.max(0,raio*raio-lateral*lateral)));
    if (borda<=distancia) {distancia=borda;alvo=a;}
  }
  return {distancia,alvo};
}
function raioDoPunho(golpe) {return golpe?.forte ? 12.0 : 10.3;}
function emitirContato(m,e,pose) {
  const golpe=e.golpe;
  if (!golpe || golpe.contato) return;
  const corpo=pontoCorpo(m,e,pose), atingidos=new Set();
  golpe.contato=true;
  for (const plano of golpe.planos) {
    const origem=pontoOmbro(corpo,plano.angulo,plano.ramo);
    const alcance=sondar(m,origem,plano.angulo,golpe.alcance,raioDoPunho(golpe));
    plano.preso=alcance.distancia;
    const alvo=alcance.alvo;
    if (!alvo || atingidos.has(alvo.id)) continue;
    atingidos.add(alvo.id);
    const vx=Math.cos(plano.angulo), vy=Math.sin(plano.angulo);
    const empurrao=golpe.forte||golpe.impulso ? 184 : 116;
    const x=origem.x+vx*alcance.distancia, y=origem.y+vy*alcance.distancia;
    // Os dois centros definem o ponto de contato também nas beiradas do leque.
    const d=Math.hypot(alvo.x-x,alvo.y-y)||1;
    const contato={x:alvo.x-(alvo.x-x)/d*alvo.raio,y:alvo.y-(alvo.y-y)/d*alvo.raio};
    m.ferir(alvo,golpe.dano,vx*empurrao,vy*empurrao);
    m.marcar(golpe.forte?'contracao':golpe.impulso?'soco-impulsionado':'soco',contato.x,contato.y);
    e.particulas.push({...contato,angulo:plano.angulo,idade:0,forte:golpe.forte||golpe.impulso});
  }
}

function atualizarPes(m,e,dt) {
  const j=m.jogador, loc=j.loc, movimento=loc.andando;
  for (const pe of e.pe) {
    const fase=(loc.fase+(pe.lado>0?.5:0))%1;
    const largura=8.7+1.8*Math.abs(loc.olharY);
    const baseX=j.x+pe.lado*largura;
    const baseY=j.y+18+pe.lado*(1.9+loc.olharY*1.2);
    if (!movimento || e.pernas<.025 || Math.hypot(pe.x-baseX,pe.y-baseY)>39) {
      pe.x=aproximar(pe.x,baseX,dt,27);
      pe.y=aproximar(pe.y,baseY,dt,27);
      pe.balanco=false;
      continue;
    }
    const balanco=fase>=.50;
    if (!balanco) {pe.balanco=false;continue;}
    if (!pe.balanco) {pe.soltou={x:pe.x,y:pe.y};pe.balanco=true;}
    const u=(fase-.50)*2, passo=loc.intensidade*(j.dash?13:11.5);
    const destino={x:baseX+loc.direcaoX*passo,y:baseY+loc.direcaoY*passo};
    const p=entrePontos(pe.soltou,destino,suave(u));
    pe.x=p.x;pe.y=p.y-Math.sin(u*Math.PI)*6.2*loc.intensidade;
  }
}

function atualizar(m,e,entrada,dt) {
  if (!(dt>0)) return;
  const j=m.jogador;
  e.pernas=aproximar(e.pernas,m.tracos.has('pernas')?1:0,dt,16);
  e.bracoExtra=aproximar(e.bracoExtra,m.tracos.has('braco-extra')?1:0,dt,16);
  e.recuo = j.ferido>e.feridoAnterior+.04 ? 1 : Math.max(0,e.recuo-dt*5);
  e.feridoAnterior=j.ferido;
  e.recarga=Math.max(0,e.recarga-dt);
  e.impulso=Math.max(0,e.impulso-dt);
  if (entrada.iniciouDash && m.tracos.has('pernas')) e.impulso=.99;
  e.reserva=Math.max(0,e.reserva-dt);
  if (!e.reserva) e.especialReservado=false;
  if (entrada.iniciouAtaque) e.reserva=.27;
  if (entrada.especial && e.recarga<=0) {e.reserva=.32;e.especialReservado=true;}
  if (!e.golpe && !j.dash && (e.reserva>0 || entrada.atacando)) criarGolpe(m,e,e.especialReservado);
  const direcao=e.golpe?.direcao;
  const destino=direcao?Math.atan2(direcao.y,direcao.x):Math.atan2(j.loc.olharY,j.loc.olharX);
  const diferenca=Math.atan2(Math.sin(destino-e.angulo),Math.cos(destino-e.angulo));
  e.angulo+=m.reduzido?diferenca:limitar(diferenca,-16*dt,16*dt);
  for (const f of e.particulas) f.idade+=dt;
  e.particulas=e.particulas.filter(f=>f.idade<.165);
  if (e.animador.avancar(dt,(nome,pose)=>{if(nome==='contato') emitirContato(m,e,pose);})) {
    e.golpe=null;e.animador.tocar('idle');
  }
  atualizarPes(m,e,dt);
}

function peca(ctx,indice,x,y,w,h) {
  if (!pinturas.fibras || !(w>.05 && h>.05)) return;
  ctx.drawImage(pinturas.fibras,indice%3*256+2,Math.floor(indice/3)*190+2,252,186,x,y,w,h);
}
function segmento(ctx,indice,inicio,fim,espessura,sobreposicao=2) {
  const dx=fim.x-inicio.x,dy=fim.y-inicio.y,comprimento=Math.hypot(dx,dy);
  if (comprimento<.15) return;
  ctx.save();ctx.translate(inicio.x,inicio.y);ctx.rotate(Math.atan2(dy,dx));
  peca(ctx,indice,-sobreposicao,-espessura/2,comprimento+2*sobreposicao,espessura);
  ctx.restore();
}
function desenharPerna(ctx,m,e,corpo,pe) {
  const j=m.jogador,loc=j.loc,t=e.pernas;
  if (t<.009) return;
  const quadril={x:corpo.x+pe.lado*(6.8+2.4*Math.abs(loc.olharY)),y:corpo.y+13.8};
  const apoio=entrePontos(quadril,pe,t);
  const dx=apoio.x-quadril.x,dy=apoio.y-quadril.y,d=Math.max(.1,Math.hypot(dx,dy));
  const flexao=limitar(13.3-d*.17,3.4,9.2)*t;
  const dobra=loc.olharX*.97-pe.lado*.44;
  const joelho={x:quadril.x+dx*.47+dy/d*flexao*dobra,y:quadril.y+dy*.47-dx/d*flexao*dobra};
  segmento(ctx,3,quadril,joelho,12.5*t,2.2*t);
  segmento(ctx,4,joelho,apoio,7.8*t,1.8*t);
  ctx.save();ctx.translate(apoio.x,apoio.y);
  const lateral=loc.olharX, comprimento=(5.7+8.1*Math.abs(lateral))*t;
  ctx.scale(lateral<-.03?-1:1,1);ctx.rotate(loc.olharY*.15);
  peca(ctx,5,-comprimento*.36,-2.7*t,comprimento,6.3*t);
  ctx.restore();
}
function desenharBraco(ctx,m,e,corpo,pose,plano,segundo) {
  const golpe=e.golpe, d=e.golpe?.direcao||{x:m.jogador.loc.olharX,y:m.jogador.loc.olharY};
  const atividade=limitar(Math.max(pose.volume,pose.extensao),0,1);
  const recolhida=e.pernas*(.38+.54*m.jogador.loc.intensidade)*(1-atividade);
  const fator=(segundo?e.bracoExtra:1)*(1-recolhida);
  if (fator<.012) return;
  const angulo=plano.angulo, normal={x:Math.cos(angulo),y:Math.sin(angulo)};
  const origem=pontoOmbro(corpo,angulo,plano.ramo);
  const ext=pose.extensao, contra=Math.min(0,ext);
  const loc=m.jogador.loc;
  const pendulo=m.reduzido?0:Math.sin(loc.fase*TAU+(segundo?Math.PI:0))*loc.intensidade*2.6*e.pernas;
  const guarda={x:origem.x+d.x*(9.3+contra*18)+normal.x*(1.6+(segundo?-1:1)*pendulo),
    y:origem.y+d.y*(7+contra*14)+3.2+(segundo?-2.4:1.4)+pendulo*.43};
  const alvo=golpe?(plano.preso??sondar(m,origem,angulo,golpe.alcance,raioDoPunho(golpe)).distancia):0;
  const pontaEstendida={x:origem.x+normal.x*alvo,y:origem.y+normal.y*alvo};
  const ponta=entrePontos(origem,entrePontos(guarda,pontaEstendida,Math.max(0,ext)),fator);
  const dx=ponta.x-origem.x,dy=ponta.y-origem.y,dist=Math.max(1,Math.hypot(dx,dy));
  const dobra=(1-Math.max(0,ext)*.87)*(6.2+Math.max(0,-ext)*11)*fator;
  const flexor=(plano.ramo||1)*d.x;
  const cotovelo={x:origem.x+.45*dx-dy/dist*dobra*flexor,y:origem.y+.45*dy+dx/dist*dobra*flexor};
  const massa=(golpe?.forte?1.16:1)*(.88+Math.max(0,pose.volume)*.20)*fator;
  segmento(ctx,3,origem,cotovelo,(9.8+Math.max(0,pose.volume)*4.6)*massa,3.1*massa);
  const munheca={x:ponta.x-normal.x*5.7*massa,y:ponta.y-normal.y*5.7*massa};
  segmento(ctx,1,cotovelo,munheca,(7.7+Math.max(0,pose.volume)*3.4)*massa,2.7*massa);
  if (pose.volume>.01) {
    const bico=entrePontos(cotovelo,munheca,.45);
    segmento(ctx,0,bico,munheca,(8.5+pose.volume*7.8)*massa,1.8*massa);
  }
  ctx.save();ctx.translate(ponta.x,ponta.y);
  ctx.rotate(angulo);
  const w=(14.3+Math.max(0,pose.volume)*6.8)*massa;
  peca(ctx,2,-.48*w,-w*.38,w,w*.75);
  ctx.restore();
}

function desenhar(ctx,m,e) {
  const j=m.jogador, pose=e.animador.pose(), corpo=pontoCorpo(m,e,pose);
  const a=e.angulo, segundo=e.bracoExtra>.012;
  const planos=e.golpe?.planos|| (segundo?[{angulo:a-.245,ramo:-1},{angulo:a+.245,ramo:1}]:[{angulo:a,ramo:0}]);
  ctx.save();
  ctx.fillStyle='rgba(43,12,22,.22)';ctx.beginPath();ctx.ellipse(j.x,j.y+16,15+e.pernas*3,3.3+e.pernas,0,0,TAU);ctx.fill();
  desenharPerna(ctx,m,e,corpo,e.pe[0]);
  if (planos.length>1) desenharBraco(ctx,m,e,corpo,pose,planos[0],true);
  const deCostas=Math.sin(a)<-.35;
  if (deCostas) desenharBraco(ctx,m,e,corpo,pose,planos.at(-1),false);
  desenharPerna(ctx,m,e,corpo,e.pe[1]);
  e.animador.desenhar(ctx,{x:corpo.x,y:corpo.y,escala:1,lado:1},
    {...pose,x:0,y:0,giro:corpo.giro,sx:corpo.sx,sy:corpo.sy},
    {olharX:Math.cos(a),olharY:Math.sin(a),tamanho:60});
  if (!deCostas) desenharBraco(ctx,m,e,corpo,pose,planos.at(-1),false);
  ctx.restore();
}

function desenharEfeitos(ctx,m,e) {
  ctx.save();
  for (const f of e.particulas) {
    const p=limitar(f.idade/.165,0,1), escala=m.reduzido?.45:1;
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angulo);
    ctx.globalAlpha*=1-p;ctx.strokeStyle='#ffe2ae';ctx.lineWidth=(1.7-p*.95)*(f.forte?1.2:1);ctx.lineCap='round';
    for (const [i,angulo] of [-1.32,-.63,.12,.83,1.47].entries()) {
      const r=(2.7+p*(f.forte?12:8))*escala, l=(1.35+((i+1)%3)*1.1)*(1.3-p)*escala;
      const x=Math.cos(angulo),y=Math.sin(angulo);
      ctx.beginPath();ctx.moveTo(x*r,y*r);ctx.lineTo(x*(r+l),y*(r+l));ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export default {id:'trichinella',nome:'Trichinella spiralis',tracos,especial:'Contração muscular',
  velocidade:m=>m.tracos.has('pernas')?1.22:1,carregar,criar,atualizar,desenhar,desenharEfeitos};

import { desenharPeloteOocisto, poseTiroNormalOocisto } from './oocisto-gesto-tiro.js';
import { permiteOocistoAuli, oocistoAuliCarregado, oocistoAuliPronto, pontoTiroNormalOocisto } from './oocisto-auli-vistas.js';
import { registros } from './elenco-personagens.js';
import { fitArenaCanvas, observeArenaSize } from './resolucao-arena.js';
import { tempoGolpeEstudo } from './treino-npc-modelo.js';
import { opcoesClipeEstudo, poseEstudo } from './estudo-animacao.js';
import { estudosAuliProntos, pintarEstudoAuli } from './estudos-toxo-vistas.js';
import { Personagem2D } from './personagem-2d.js';
import { criarLocomocao, atualizarLocomocao, comprimentosPassada } from './locomocao.js';
import { passadaGatoPronta, usarPassadaGato } from './gato-passada.js';
import {
  modeloGato, modeloOocisto, duracaoMetamorfose, duracaoMutacao, poseMetamorfoseGato, poseDirecionalGato,
  desenharMudaOocisto, desenharLaserOcular, desenharPatada, pontoOlhoGato
} from './arte-oocisto.js';
import { modeloToxocara, modeloOvoToxocara, modeloLarvaToxocara, desenharCompanheiro, duracaoTransicaoToxocara } from './arte-toxocara.js';
import { modeloOvoTrichuris } from './arte-trichuris.js';
import { carregarInfluenza, criarTrocaCrista } from './influenza-2d.js';
import { modeloVsr } from './arte-vsr.js';
import { desenharAtorRancho, duracaoAcaoRancho, viradasRanchoProntas } from './rancho-animacao.js';
import { CLIPS } from './rancho-quadros.js';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id, el]));
const oocistoAuli = new URLSearchParams(location.search).get('oocistoVisual') !== 'atual';
const estudoAuliSolicitado = new URLSearchParams(location.search).get('estudoVisual') !== 'anterior';
let estudoAuli = false;
const rig = {
  oocisto: new Personagem2D(modeloOocisto), gato: new Personagem2D(modeloGato),
  ovo: new Personagem2D(modeloOvoToxocara), ovoOriginal: new Personagem2D(modeloToxocara),
  trichuris: new Personagem2D(modeloOvoTrichuris),
  larva: new Personagem2D(modeloLarvaToxocara),
  vsr: new Personagem2D(modeloVsr)
};
const acoes = {
  transformar: ['Assumir o Gato', ['Casca','Orelhas e cauda','Patas','Forma felina']],
  encaixar: ['Encaixar os traços', ['Corpo','Montagem','Encaixe','Equipado']],
  maturar: ['Maturação do ovo', ['Casca','Início','Larva visível','Ovo larvado']],
  eclodir: ['Eclosão da larva', ['Ovo larvado','Abertura','Saída','Larva']],
  evoluir: ['Evoluir a casca', ['Casca I','Preparação','Encaixe','Casca II']],
  crista: ['Trocar as antenas', ['Base','Recolher','Encaixar','Acomodar']],
  idle: ['Repouso', ['Apoio','Elevação','Suspensão','Repouso']],
  move: ['Deslocamento', ['Apoio','Impulso','Avanço','Retorno']],
  shoot: ['Ataque', ['Guarda','Preparação','Soltura','Recuperação']],
  dash: ['Esquiva', ['Apoio','Preparação','Impulso','Retorno']],
  hurt: ['Reação ao impacto', ['Contato','Recuo','Retorno','Apoio']],
  patrulhar: ['Acompanhar', ['Apoio','Passada','Avanço','Retorno']],
  coletar: ['Apoiar na coleta', ['Repouso','Aproximação','Coleta','Retorno']],
  guardar: ['Fechar a guarda', ['Repouso','Fechar','Proteger','Abrir']],
  antecipar: ['Preparar o golpe', ['Repouso','Aviso','Impacto','Retorno']],
  postura: ['Estudo da postura', ['Apoio','Inclinação','Extensão','Repouso']]
};
const listaPadrao = ['idle','move','shoot','dash','hurt'];
function acoesDo(ator) {
  switch (ator.tipo) {
    case 'gato': return ['transformar',...listaPadrao];
    case 'oocisto': return ator.id === 'oocisto-base' ? ['idle','encaixar','move','shoot','dash','hurt'] : ['evoluir','encaixar',...listaPadrao];
    case 'influenza': return ator.aparencia.crista === 'base' ? listaPadrao : ['crista',...listaPadrao];
    case 'estudo': return ['postura','move','shoot'];
    case 'ovo': return ator.id === 'ovo-larvado' ? [...listaPadrao,'maturar'] : listaPadrao;
    case 'larva': return [...listaPadrao,'eclodir'];
    case 'companheiro': return ator.id === 'broto' ? ['guardar','patrulhar','idle'] : ['patrulhar','idle'];
    case 'auxiliar': return ['patrulhar','idle','coletar'];
    case 'defesa': return ['antecipar','idle','move','hurt'];
    case 'rancho': return ator.id === 'armadilha' ? ['shoot','idle'] : ator.id === 'senhora' ? ['shoot','idle','move'] : listaPadrao;
    default: return listaPadrao;
  }
}

const primitivas = new Map();
const marcaTempo = [0,.28,.56,1];
const tracosPorTipo = { oocisto:{dash:true,laser:false,shell:false,pulso:false}, gato:{dash:false,laser:false,shell:false,pulso:false} };
const armasImportadas = new Map();
let tracos = tracosPorTipo.oocisto;
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
let ator, acao, total = 1, duracao = 1, frame = 0, inicio = null, raf = 0;
let marcas = [], botoesP = [], pronto = false, primeiraReproducao = true, trocaCrista;
let patente = 0, formaDoTreino = null;

function usaCrescente() {
  return armasImportadas.has(ator.id) ? armasImportadas.get(ator.id) === 'crescente' : Boolean(ator.aparencia.crescente);
}
function aparenciaEquipada() {
  const crescente = usaCrescente();
  return {
    ...ator.aparencia, crescente, dash:tracos.dash, laser:!crescente && tracos.laser,
    defesa:tracos.shell ? 'shell' : null, pulso:tracos.pulso
  };
}
function tracosAtivos() {
  return ['dash','shell','laser','pulso'].filter(id => tracos[id] && !(id === 'laser' && usaCrescente()));
}
function montarTracos(look,t) {
  const escolhidos = tracosAtivos();
  const passo = t*escolhidos.length;
  escolhidos.forEach((id,i) => {
    const frac = Math.max(0,Math.min(1,passo-i));
    if (id === 'shell') look.defesa = frac > 0 ? 'shell' : null;
    else look[id] = frac > 0;
    if (frac > 0 && frac < 1) {
      look.novoTraco = id;
      look.montagem = .12 + .88*Math.sin(frac*Math.PI/2);
    }
  });
}
function ajustarEncaixe() {
  const opcao = ui.sequencia.querySelector('[value="encaixar"]');
  if (!opcao) return;
  opcao.disabled = !tracosAtivos().length;
  if (opcao.disabled && ui.sequencia.value === 'encaixar') {
    ui.sequencia.value = ui.sequencia.querySelector('[value="evoluir"]') ? 'evoluir' : 'idle';
    configurarSequencia();
  }
}
function preencherSelect(el, itens) {
  el.replaceChildren(...itens.map(([valor,nome]) => new Option(nome,valor)));
}
function caixa(canvas) {
  const ctx = canvas.getContext('2d');
  const tamanho = ctx && fitArenaCanvas(canvas,ctx);
  if (!tamanho) return null;
  const {width,height} = tamanho;
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.clearRect(0,0,width,height);
  return { ctx, width, height };
}
const unidades = { oocisto:55, gato:61, ovo:51, trichuris:67, larva:67, vsr:57, influenza:105 };
function rigDo(ator) {
  if (ator.tipo === 'ovo' && ator.aparencia.ovo === 'a' && acao !== 'move') return rig.ovoOriginal;
  return rig[ator.tipo];
}
const rumos = { leste:[1,0],oeste:[-1,0],sul:[0,1],norte:[0,-1],sudeste:[1,1],sudoeste:[-1,1],nordeste:[1,-1],noroeste:[-1,-1] };
let prePassada, passadaEmReproducao = null;
function emDeslocamento() { return acao === 'move' || acao === 'patrulhar'; }
function tiroOocisto() { return ator.tipo === 'oocisto' && acao === 'shoot'; }
function ataqueEmMovimento() { return tiroOocisto() || (estudoAuli && ator.tipo === 'estudo' && acao === 'shoot'); }
function mostraPassada() { return emDeslocamento() || ataqueEmMovimento(); }
function comprimentoDoPasso() {
  if (ator.tipo === 'trichuris') return comprimentosPassada.ovo;
  if (ator.tipo === 'auxiliar') return arenaArt.auxiliares[ator.aparencia.especie].passada;
  if (ator.tipo === 'estudo' && estudoAuli) return 37;
  return comprimentosPassada[ator.tipo] ?? (['vsr','influenza'].includes(ator.tipo) ? comprimentosPassada.flutuante : 56);
}
function velocidadeBaseDoPasso() { return ator.tipo === 'estudo' && estudoAuli ? 132 : 160; }
function velocidadeDoPasso() { return velocidadeBaseDoPasso()*Number(ui['velocidade-passo'].value); }
function avancarPassada(estado, dt) {
  const [x,y] = rumos[ui.rumo.value];
  const distancia = velocidadeDoPasso()*dt/Math.hypot(x,y);
  atualizarLocomocao(estado,x*distancia,y*distancia,dt,{
    comprimento:comprimentoDoPasso(),velocidade:velocidadeBaseDoPasso(),reduzido:movimentoReduzido.matches,
    mira:ator.tipo === 'gato' && ui['mira-passo'].checked ? {x:1,y:0} : null
  });
}
function passadaNoQuadro(t) {
  if (!mostraPassada()) return null;
  const chave=[ator.id,ui.rumo.value,velocidadeDoPasso(),ui['mira-passo'].checked,movimentoReduzido.matches].join('/');
  if (prePassada?.chave !== chave) {
    // As miniaturas e os quadros escolhidos manualmente mostram a pose no rumo final.
    const estado=criarLocomocao();
    avancarPassada(estado,.6);
    prePassada={chave,estado:{...estado,fase:0,faseAssinada:0}};
  }
  const estado={...prePassada.estado};
  if (t>0) avancarPassada(estado,t*duracao);
  return estado;
}
function desenharRig(ctx, t, tamanho, anterior, locomocao) {
  let qual = acao;
  const modelo = rigDo(ator);
  const look = {...ator.aparencia, clock:t*duracao};
  if (tracosPorTipo[ator.tipo]) Object.assign(look,aparenciaEquipada());
  if (ator.tipo === 'oocisto') {
    const primeiraForma = anterior || (formaDoTreino === 'oocisto-i' && qual !== 'evoluir');
    look.oocistoAuli=oocistoAuli&&oocistoAuliCarregado(look.dash);
    look.nivelMorfologia = ator.aparencia.nivelMorfologia ?? (primeiraForma ? 1 : 2);
    if (qual === 'encaixar') montarTracos(look,t);
    if (!anterior && qual === 'evoluir' && t < 1) look.mudanca = { de:1, t };
  }
  if (qual === 'maturar' || qual === 'eclodir') {
    look.transicaoFase=t;
    qual='idle';
  }
  if (qual === 'transformar') {
    look.metamorfose = t;
    if (anterior) look.gato = 'base';
  } else if (ator.tipo === 'gato' && anterior) {
    look.gato = 'base';
  }
  if (ator.tipo === 'influenza' && anterior) look.crista = ator.id === 'expansao' ? 'jade' : 'base';
  if (qual === 'crista') {
    const encaixe = trocaCrista.clipe.eventos[0].tempo;
    if (anterior || t*duracao < encaixe) look.crista = ator.id === 'expansao' ? 'jade' : 'base';
  }
  if (ator.tipo === 'vsr' || ator.tipo === 'influenza') {
    look.morph = {body:'round',face:'bold',surface:'float',genome:'rnaNegative'};
  }
  let animador = modelo;
  if (qual === 'crista') animador = trocaCrista;
  else if (qual === 'evoluir' || qual === 'transformar' || qual === 'encaixar') qual = 'idle';
  if (locomocao) { look.locomocao=locomocao; look.passo=locomocao.intensidade; }
  const segundos = locomocao && emDeslocamento() ? locomocao.fase*modelo.modelo.clipes.move.duracao : t*duracao;
  let pose = acao === 'transformar' ? poseMetamorfoseGato(t*duracao) : animador.pose(segundos,qual);
  if (ator.tipo === 'oocisto' && look.laser && acao === 'shoot') pose=modeloOocisto.poseLaser(pose,locomocao);
  const auli = tiroOocisto() && permiteOocistoAuli(look);
  if(auli){
    pose = poseAuliDoEstudio(modelo,pose,look.locomocao,segundos);
  }else if (locomocao?.reduzido) pose=modelo.modelo.neutra;
  if (ator.tipo === 'gato' && usarPassadaGato(locomocao,look)) pose=poseDirecionalGato(pose,locomocao);
  const escala = tamanho/unidades[ator.tipo];
  animador.desenhar(ctx,{ x:0, y:0, lado:locomocao?.lado ?? 1, escala }, pose,look);
  if (acao === 'evoluir' && t > 0 && t < 1 && !anterior) {
    ctx.save();
    ctx.scale(escala,escala);
    desenharMudaOocisto(ctx,0,0,t);
    ctx.restore();
  }
  if ((ator.tipo === 'gato' || ator.tipo === 'oocisto') && (acao === 'shoot' || acao === 'dash')) {
    const evento = modelo.modelo.clipes[acao].eventos?.[0];
    if (!evento || t*duracao < evento.tempo) return;
    const delta = t*duracao-evento.tempo;
    ctx.save();
    ctx.scale(escala,escala);
    if (auli && delta < .12) {
      const passoNaSoltura = passadaNoQuadro(evento.tempo/duracao);
      const saida = {...look.locomocao,fase:passoNaSoltura.fase,tempoTiro:evento.tempo};
      const poseSoltura = poseAuliDoEstudio(modelo,modelo.pose(evento.tempo,'shoot'),saida,evento.tempo);
      const origem = modelo.ponto('disparo',{x:0,y:0,escala:1,lado:saida.lado},poseSoltura,pontoTiroNormalOocisto(saida),saida);
      const dx=saida.olharX, dy=saida.olharY, percorrido=delta*665;
      desenharPeloteOocisto(ctx,{x:origem.x+dx*percorrido,y:origem.y+dy*percorrido,dx,dy,percorrido},saida.reduzido);
    } else if (acao === 'shoot' && look.laser && delta < .16) {
      const ocular = ator.tipo === 'gato' ? 'olho' : 'olho'+look.nivelMorfologia;
      const lado = locomocao?.lado ?? 1;
      const ponto = ator.tipo === 'gato' ? pontoOlhoGato(pose,locomocao,look.gato === 'final') : undefined;
      const origem = modelo.ponto(ocular,{x:0,y:0,escala:1,lado},pose,ponto,locomocao);
      desenharLaserOcular(ctx,{...origem,x2:origem.x+54*lado,y2:origem.y},delta/.16,movimentoReduzido.matches);
    } else if (ator.tipo === 'gato' && !look.laser && !look.crescente && delta < .21) {
      desenharPatada(ctx,{x:0,y:0,angle:0},delta/.21,movimentoReduzido.matches);
    }
    ctx.restore();
  }
}
function poseAuliDoEstudio(modelo,pose,loc,tempoTiro) {
  const passo = loc.reduzido ? modelo.modelo.neutra : modelo.pose(loc.fase*modelo.modelo.clipes.move.duracao,'move');
  return poseTiroNormalOocisto(pose,{...loc,tempoTiro},passo);
}
function figuraEmCache(chave,criar) {
  if (!primitivas.has(chave)) primitivas.set(chave,criar());
  return primitivas.get(chave);
}
function desenharOutros(ctx,t,tamanho,locomocao) {
  const tempo = t*duracao;
  const { tipo, aparencia } = ator;
  const lado=locomocao?.lado ?? 1;
  const seno = Math.sin(Math.PI*t);
  if (tipo === 'rancho') {
    const corpo = ['senhora','armadilha'].includes(ator.id) ? 82 : 66;
    desenharAtorRancho(ctx,{id:aparencia.celula,acao,tempo,x:0,y:tamanho*.32,escala:tamanho/corpo,lado,reduzido:movimentoReduzido.matches,locomocao});
    return;
  }
  if (tipo === 'companheiro') {
    desenharCompanheiro(ctx,aparencia.nome,0,0,{
      tempo, lado, escala:tamanho/29, movimento:locomocao?.intensidade ?? 0, guarda:acao === 'guardar' ? seno : 0, locomocao
    });
    return;
  }
  if (tipo === 'estudo') {
    if (estudoAuli) {
      const opcoes = opcoesClipeEstudo(ator.id, acao === 'shoot' ? tempo : -1,{
        tempo,locomocao,reduzido:movimentoReduzido.matches,auli:true
      });
      const pose=poseEstudo(aparencia.celula,0,0,tamanho,opcoes);
      arenaArt.desenharEstudo(ctx,aparencia.celula,tamanho,pose,opcoes.preparo,opcoes.soltura,pintarEstudoAuli);
      return;
    }
    const golpe=tempoGolpeEstudo(ator.id);
    const atacando=acao === 'shoot';
    const preparo=atacando && tempo<golpe.preparo ? tempo/golpe.preparo : 0;
    let soltura=0;
    if (atacando && tempo>=golpe.preparo) {
      const marco=golpe.segunda != null && tempo>=golpe.segunda ? golpe.segunda : golpe.preparo;
      soltura=Math.max(0,1-(tempo-marco)/.32);
    }
    const pose=poseEstudo(aparencia.celula,0,0,tamanho,{tempo,locomocao,preparo,soltura,reduzido:movimentoReduzido.matches});
    arenaArt.desenharEstudo(ctx,aparencia.celula,tamanho,pose,preparo,soltura);
    return;
  }
  if (tipo === 'auxiliar') {
    const sprite = figuraEmCache(ator.id+patente,() => arenaArt.creature({id:aparencia.especie},patente));
    const coleta = acao==='coletar' && t>=.5 ? arenaArt.intensidadeColeta(tempo,duracao*.5) : 0;
    const pose = arenaArt.poseAuxiliar(aparencia.especie,tempo,locomocao?.intensidade ?? 0,lado,movimentoReduzido.matches,locomocao,{coleta});
    arenaArt.drawActor(ctx,sprite,0,tamanho*.1,tamanho/2.4,pose);
    return;
  }
  const defesa = aparencia.modelo;
  const sprite = figuraEmCache(ator.id,() => defenseIllustration.render(defesa));
  const preparo = acao === 'antecipar' && t < .6 ? t/.6 : 0;
  const soltura = acao === 'antecipar' && t >= .6 ? Math.max(0,1-(t-.6)/.4) : 0;
  const impacto = acao === 'hurt' ? Math.max(0,1-t/.35)**2 : 0;
  const golpe = acao === 'antecipar' ? 'pulso' : null;
  const pose = defenseIllustration.pose(defesa,{tempo,preparo,soltura,golpe,impacto,lado,reduzir:movimentoReduzido.matches,locomocao});
  arenaArt.drawActor(ctx,sprite,0,tamanho*.1,tamanho/2.4,pose);
}

function piso(ctx,width,height,area,t) {
  const escalaArena = ator.tipo === 'influenza' ? 24/54 : ['gato','ovo','larva','trichuris'].includes(ator.tipo) ? 24/27 : 1;
  const escala=area/(unidades[ator.tipo] ?? 60)/escalaArena;
  const passo=comprimentoDoPasso()*escala;
  const [x,y]=rumos[ui.rumo.value], norma=Math.hypot(x,y);
  const percurso = ataqueEmMovimento() ? velocidadeDoPasso()*duracao*escala : passo;
  const dx=percurso*x/norma*t, dy=percurso*y/norma*t;
  ctx.save();
  ctx.strokeStyle='#edc7a533'; ctx.lineWidth=1.25;
  // Marcas discretas dão uma referência de solo para observar o apoio na própria escala.
  const espaco=passo*(x && y ? Math.SQRT1_2 : 1)/2;
  const inicioX=Math.ceil((-width/2+dx)/espaco)*espaco-dx;
  const inicioY=Math.ceil((-height/2+dy)/espaco)*espaco-dy;
  ctx.beginPath();
  for(let sx=inicioX;sx<width/2;sx+=espaco)
    for(let sy=inicioY;sy<height/2;sy+=espaco) {
      ctx.moveTo(sx-4,sy);ctx.lineTo(sx+4,sy);
      ctx.moveTo(sx,sy-2);ctx.lineTo(sx,sy+2);
    }
  ctx.stroke();ctx.restore();
}
function pintar(canvas,progresso,uso,anterior=false) {
  const quadro = caixa(canvas);
  if (!quadro) return;
  const {ctx,width,height} = quadro;
  const area = uso === 'palco' ? Math.min(width*.54,height*.76) : uso === 'mini' ? Math.min(50,width*.8) : Math.min(38,width*.65);
  ctx.save();
  ctx.translate(width/2,height*(uso === 'palco' ? .49 : .50));
  const passo=(uso !== 'pose' && passadaEmReproducao) || passadaNoQuadro(progresso);
  const locomocao=passo && {...passo,lado:passo.ladoVisual,acao:ataqueEmMovimento()?'shoot':'move',reduzido:movimentoReduzido.matches};
  if (uso === 'palco' && locomocao) piso(ctx,width,height,area,progresso);
  if (uso === 'palco' && !['auxiliar','defesa'].includes(ator.tipo)) {
    const chao = ator.tipo === 'gato' || ator.tipo === 'rancho' ? .32 : .47;
    ctx.fillStyle = '#190f1d70';
    ctx.beginPath();
    const rigSombra = rigDo(ator);
    const alturaSalto = locomocao && !locomocao.reduzido && ['ovo','oocisto','trichuris'].includes(ator.tipo) ?
      Math.max(0,-rigSombra.pose(locomocao.fase*rigSombra.modelo.clipes.move.duracao,'move').y) : 0;
    const sombra = Math.max(.68,1-alturaSalto*.025);
    ctx.ellipse(0,area*chao,area*.42*sombra,area*.042*sombra,0,0,Math.PI*2);
    ctx.fill();
  }
  if (uso === 'mini' && ['transformar','evoluir','crista','encaixar'].includes(acao)) progresso = 1;
  if (rig[ator.tipo]) desenharRig(ctx,progresso,area,anterior,locomocao);
  else desenharOutros(ctx,progresso,area,locomocao);
  ctx.restore();
}
function pintarQuadro() {
  if (!pronto) return;
  pintar(ui.lupa,frame/total,'palco');
  pintar(ui.miniatura,frame/total,'mini');
  if (!ui.anterior.hidden) pintar(ui.comparacao,frame/total,'mini',true);
  ui.cursor.value = frame;
  ui.leitura.value = 'Quadro '+(frame+1)+' / '+(total+1);
  const num = marcas.findLastIndex(m => m <= frame);
  botoesP.forEach((b,i) => b.setAttribute('aria-pressed', String(i === num)));
  ui.voltar.disabled = frame === 0; ui.avancar.disabled = frame === total;
}
function pintarTudo() {
  if (!pronto) return;
  pintarQuadro();
  botoesP.forEach((b,i) => pintar(b.querySelector('canvas'),marcas[i]/total,'pose'));
}
function parar() {
  cancelAnimationFrame(raf);
  inicio = null;
  ui.tocar.textContent = 'Reproduzir';
}
function ir(n) {
  parar();
  passadaEmReproducao=null;
  primeiraReproducao = false;
  frame = Math.min(total,Math.max(0,Math.round(n)));
  pintarQuadro();
}
function reproduzir() {
  if (inicio !== null) { parar(); return; }
  if (frame === total || primeiraReproducao) {
    frame = 0;
    if (ataqueEmMovimento()) passadaEmReproducao=null;
  }
  primeiraReproducao = false;
  const duracaoReal = 1000*duracao/Number(ui.ritmo.value);
  let ultimoQuadro = performance.now();
  inicio = ultimoQuadro - frame/total*duracaoReal;
  if (mostraPassada() && !passadaEmReproducao) passadaEmReproducao=passadaNoQuadro(frame/total);
  ui.tocar.textContent = 'Pausar';
  function rodar(agora) {
    const posicao = Math.max(0,(agora-inicio)/duracaoReal);
    const f = emDeslocamento() ? Math.floor((posicao%1)*total) : Math.min(total,Math.round(posicao*total));
    if (passadaEmReproducao) {
      avancarPassada(passadaEmReproducao,(agora-ultimoQuadro)*Number(ui.ritmo.value)/1000);
      ultimoQuadro=agora;
    }
    if (f !== frame || passadaEmReproducao) { frame = f; pintarQuadro(); }
    if (f >= total) parar();
    else raf = requestAnimationFrame(rodar);
  }
  raf = requestAnimationFrame(rodar);
}

function configurarSequencia() {
  parar();
  passadaEmReproducao=null;
  acao = ui.sequencia.value;
  if (formaDoTreino === 'oocisto-i') {
    const evoluindo = acao === 'evoluir';
    ui.anterior.hidden = !evoluindo;
    ui.nome.textContent = evoluindo ? ator.nome : 'Oocisto I';
    ui['legenda-miniatura'].textContent = evoluindo ? 'Oocisto II' : 'Oocisto I';
  }
  const clip = rigDo(ator)?.modelo.clipes[acao];
  duracao = clip?.duracao ?? 1.3;
  if (acao === 'evoluir') duracao = duracaoMutacao;
  if (acao === 'maturar' || acao === 'eclodir') duracao = duracaoTransicaoToxocara;
  if (acao === 'shoot' && ator.tipo === 'estudo') duracao = tempoGolpeEstudo(ator.id).duracao;
  if (acao === 'encaixar') duracao = .42*Math.max(1,tracosAtivos().length);
  if (acao === 'transformar') duracao = duracaoMetamorfose;
  if (acao === 'crista') duracao = trocaCrista.clipe.duracao;
  if (ator.tipo === 'rancho') duracao = duracaoAcaoRancho(ator.aparencia.celula,acao);
  ui['opcoes-passada'].hidden = !mostraPassada();
  ui['campo-mira'].hidden = ator.tipo !== 'gato';
  if (emDeslocamento()) duracao = comprimentoDoPasso()/velocidadeDoPasso();
  const evento = clip?.eventos?.find(e => e.nome === 'disparo' || e.nome === 'patada');
  let soltura = evento?.tempo;
  if (acao === 'coletar') soltura = duracao*.5;
  if (acao === 'shoot' && ator.tipo === 'estudo') soltura=tempoGolpeEstudo(ator.id).preparo;
  if (acao === 'crista') soltura = trocaCrista.clipe.eventos[0].tempo;
  if (ator.tipo === 'rancho' && acao === 'shoot') {
    const quadro = ator.id === 'senhora' ? CLIPS.ladyAttack : ator.id === 'armadilha' ? CLIPS.trapHit : CLIPS.playerAttack;
    soltura = quadro.event/quadro.fps;
  }
  const duasEstocadas = estudoAuli && acao === 'shoot' && ator.id === 'taquizoito-ii';
  const fases = emDeslocamento() ? [0,.25,.5,.75] : [...marcaTempo];
  if (soltura !== undefined) {
    fases[2] = soltura/duracao;
    fases[1] = fases[2]*.70;
  }
  if (duasEstocadas) fases[3] = tempoGolpeEstudo(ator.id).segunda/duracao;
  if (acao === 'antecipar') fases[2]=.61;
  if (acao === 'transformar') { fases[1]=.35; fases[2]=.68; }
  total = emDeslocamento() ? 32 : Math.max(6,Math.ceil(duracao*30));
  marcas = fases.map((t,i) => (i === 2 && soltura !== undefined) || (i === 3 && duasEstocadas) ? Math.ceil(t*total) : Math.round(t*total));
  frame = ator.tipo === 'gato' && acao === 'transformar' ? total : 0;
  ui.cursor.max = total;
  ui['titulo-sequencia'].textContent=nomeDaAcao(acao);
  const nomes = duasEstocadas ? ['Início','Preparo','Primeira estocada','Segunda estocada'] :
    acao==='move'&&ator.tipo==='gato' ? ['Primeiro apoio','Passagem','Apoio oposto','Passagem oposta'] : acoes[acao][1];
  botoesP=nomes.map((nome,i) => {
    const botao=document.createElement('button');
    botao.type='button';
    const tela=document.createElement('canvas'), rotulo=document.createElement('span');
    tela.setAttribute('aria-hidden','true');
    rotulo.textContent=nome;
    botao.append(tela,rotulo);
    botao.addEventListener('click',() => ir(marcas[i]));
    return botao;
  });
  ui.poses.replaceChildren(...botoesP);
  primeiraReproducao=true;
  pintarTudo();
}

function nomeDaAcao(id) {
  if (id === 'shoot') {
    if (tracosPorTipo[ator.tipo]) {
      if (usaCrescente()) return 'Crescente dourado';
      if (tracos.laser) return 'Laser ocular';
      if (ator.tipo === 'gato') return 'Patada';
    }
    if (ator.id === 'senhora') return 'Arremesso do chinelo';
    if (ator.tipo === 'estudo') return {taquizoito:'Estocada','taquizoito-ii':'Dupla estocada',cisto:'Pulso da casca'}[ator.id];
  }
  return acoes[id][0];
}

function atualizarLinkDoTreino(gravar=false) {
  const opcoes = new URLSearchParams();
  if (ator.tipo === 'oocisto' || ator.tipo === 'gato') {
    if (usaCrescente()) opcoes.set('arma', 'crescente');
    else if (tracos.laser) opcoes.set('arma', 'laser');
    else if (ator.aparencia.crescente || formaDoTreino==='laser') opcoes.set('arma','disparo');
    if (tracos.dash) opcoes.set('asas', '1');
    if (tracos.shell) opcoes.set('manto', '1');
    if (tracos.pulso) opcoes.set('pulso','1');
  }
  if (ator.tipo === 'auxiliar') opcoes.set('patente', String(patente));
  if (ator.tipo === 'oocisto' && !oocistoAuli) opcoes.set('oocistoVisual','atual');
  if (ator.tipo === 'estudo' && !estudoAuliSolicitado) opcoes.set('estudoVisual','anterior');
  const busca = opcoes.toString();
  if (gravar) {
    const estudo=new URLSearchParams(location.search);
    for (const chave of ['arma','asas','manto','pulso','forma']) estudo.delete(chave);
    if (tracosPorTipo[ator.tipo]) {
      estudo.set('arma',opcoes.get('arma') ?? (ator.tipo === 'gato' ? 'patada' : 'disparo'));
      estudo.set('asas',tracos.dash ? '1' : '0');
      estudo.set('manto',tracos.shell ? '1' : '0');
      estudo.set('pulso',tracos.pulso ? '1' : '0');
      if (formaDoTreino) estudo.set('forma',formaDoTreino);
    }
    history.replaceState(null,'',(estudo.size ? '?' + estudo : location.pathname) + '#' + ator.id);
  }
  ui['testar-na-arena'].href = './testar-personagem.html' + (busca ? '?' + busca : '') + '#' + (formaDoTreino ?? ator.id);
}

function selecionar(id,atualizarUrl=true) {
  ator=registros.get(id) ?? registros.get('gato');
  if (ator.id !== 'oocisto') formaDoTreino=null;
  tracos=tracosPorTipo[ator.tipo] ?? tracosPorTipo.oocisto;
  ui.familia.value=ator.familia;
  preencherSelect(ui.personagem,[...registros.values()].filter(p => p.familia === ator.familia).map(p => [p.id,p.nome]));
  ui.personagem.value=ator.id;
  preencherSelect(ui.sequencia,acoesDo(ator).map(id => [id,nomeDaAcao(id)]));
  ui.nome.textContent=ator.nome;
  ui['comparar-dane'].hidden=ator.id !== 'dane';
  ui.tracos.hidden=!tracosPorTipo[ator.tipo];
  const laser=ui.tracos.querySelector('[value="laser"]');
  laser.disabled=Boolean(ator.aparencia.crescente) && !armasImportadas.has(ator.id);
  for (const input of ui.tracos.querySelectorAll('input')) input.checked=!input.disabled && tracos[input.value];
  ui['campo-patente'].hidden=ator.tipo !== 'auxiliar';
  const compara=['gato','oocisto','influenza'].includes(ator.tipo) && !['gato-base','oocisto-base','influenza'].includes(ator.id);
  ui.anterior.hidden=!compara;
  const rotulos={ gato:['Gato','Gato final'],oocisto:['Oocisto I','Oocisto II'],influenza:['Crista anterior','Atual'] };
  ui['legenda-anterior'].textContent=rotulos[ator.tipo]?.[0] ?? '';
  ui['legenda-miniatura'].textContent=compara ? rotulos[ator.tipo][1] : ator.nome;
  atualizarLinkDoTreino(atualizarUrl);
  ajustarEncaixe();
  configurarSequencia();
}

async function iniciar() {
  const [sprites, influenza, estudos] = await Promise.all([globalThis.AtlasElenco.pronto,carregarInfluenza(),estudosAuliProntos,
    passadaGatoPronta,viradasRanchoProntas,arenaArt.viradasProntas,oocistoAuliPronto]);
  estudoAuli = estudoAuliSolicitado && estudos;
  if (!sprites) throw Error('As ilustrações do elenco estão indisponíveis.');
  rig.influenza=new Personagem2D(influenza);
  trocaCrista=criarTrocaCrista(influenza);
  const familias=[...new Set([...registros.values()].map(p => p.familia))];
  preencherSelect(ui.familia,familias.map(f => [f,f]));
  ui.aviso.hidden=true;
  pronto=true;
  const id = location.hash.slice(1);
  const tracosIniciais = tracosPorTipo[(registros.get(id) ?? registros.get('gato')).tipo];
  const parametros = new URLSearchParams(location.search);
  if (id==='oocisto' && ['laser','oocisto-i'].includes(parametros.get('forma'))) formaDoTreino=parametros.get('forma');
  if (tracosIniciais) {
    if (['laser','crescente','patada','disparo'].includes(parametros.get('arma'))) {
      armasImportadas.set(id || 'gato',parametros.get('arma'));
      tracosIniciais.laser=parametros.get('arma')==='laser';
    }
    if (parametros.has('asas')) tracosIniciais.dash=parametros.get('asas')==='1';
    if (parametros.has('manto')) tracosIniciais.shell=parametros.get('manto')==='1';
    if (parametros.has('pulso')) tracosIniciais.pulso=parametros.get('pulso')==='1';
  }
  selecionar(id,false);
  if (formaDoTreino) { ui.sequencia.value='idle'; configurarSequencia(); }
  const acaoPedida = parametros.get('acao');
  const disponiveis = acoesDo(ator);
  const modo = acaoPedida === 'move'
    ? disponiveis.find(id => id === 'move' || id === 'patrulhar')
    : disponiveis.find(id => id === acaoPedida);
  if (modo) {
    ui.sequencia.value = modo;
    configurarSequencia();
    if (!movimentoReduzido.matches && !document.hidden) reproduzir();
  }
  ui.familia.addEventListener('change',() => selecionar([...registros.values()].find(p => p.familia === ui.familia.value).id));
  ui.personagem.addEventListener('change',() => selecionar(ui.personagem.value));
  ui.sequencia.addEventListener('change',configurarSequencia);
  function mudarRumo() {
    if (inicio === null) passadaEmReproducao=null;
    pintarTudo();
  }
  ui.rumo.addEventListener('change',mudarRumo);
  ui['mira-passo'].addEventListener('change',mudarRumo);
  ui['velocidade-passo'].addEventListener('change',() => {
    const estavaTocando=inicio!==null;
    if (estavaTocando) parar();
    if (emDeslocamento()) duracao=comprimentoDoPasso()/velocidadeDoPasso();
    passadaEmReproducao=null;
    pintarTudo();
    if (estavaTocando) reproduzir();
  });
  for (const input of ui.tracos.querySelectorAll('input')) input.addEventListener('change',() => {
    tracos[input.value] = input.checked;
    if (input.value === 'laser' && armasImportadas.has(ator.id)) armasImportadas.set(ator.id,input.checked ? 'laser' : 'base');
    const ataque=ui.sequencia.querySelector('[value="shoot"]');
    if (ataque) ataque.textContent=nomeDaAcao('shoot');
    ui['titulo-sequencia'].textContent=nomeDaAcao(acao);
    atualizarLinkDoTreino(true);
    ajustarEncaixe();
    if (acao === 'encaixar') configurarSequencia();
    else pintarTudo();
  });
  ui.patente.addEventListener('change',() => { patente=Number(ui.patente.value); atualizarLinkDoTreino(); pintarTudo(); });
  ui.ritmo.addEventListener('change',() => {
    if (inicio !== null) { parar(); reproduzir(); }
  });
  ui.tocar.addEventListener('click',reproduzir);
  ui.voltar.addEventListener('click',() => ir(frame-1));
  ui.avancar.addEventListener('click',() => ir(frame+1));
  ui.cursor.addEventListener('input',() => ir(Number(ui.cursor.value)));
  ui.lupa.addEventListener('keydown',e => {
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) reproduzir(); }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault(); ir(frame+(e.code === 'ArrowLeft' ? -1 : 1));
    }
  });
  movimentoReduzido.addEventListener('change',() => { if (movimentoReduzido.matches) parar(); passadaEmReproducao=null; pintarTudo(); });
  document.addEventListener('visibilitychange',() => { if (document.hidden) parar(); });
  window.addEventListener('pagehide',parar);
  window.addEventListener('hashchange',() => selecionar(location.hash.slice(1),false));
  observeArenaSize(ui.lupa,pintarTudo);
}
iniciar().catch(erro => {
  ui.aviso.textContent='Não foi possível abrir as poses. Recarregue a página para tentar novamente.';
  console.error(erro);
});

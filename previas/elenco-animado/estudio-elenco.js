import { Personagem2D } from './personagem-2d.js';
import {
  modeloGato, modeloOocisto, duracaoMetamorfose, duracaoMutacao, poseMetamorfoseGato,
  desenharMudaOocisto, desenharLaserOcular, desenharPatada
} from './arte-oocisto.js';
import { modeloOvoToxocara, modeloToxocara, desenharCompanheiro } from './arte-toxocara.js';
import { carregarInfluenza, criarTrocaCrista } from './influenza-2d.js';
import { modeloVsr } from './arte-vsr.js';
import { desenharAtorRancho, duracaoAcaoRancho } from './rancho-animacao.js';
import { CLIPS } from './rancho-quadros.js';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id, el]));
const rig = {
  oocisto: new Personagem2D(modeloOocisto), gato: new Personagem2D(modeloGato),
  ovo: new Personagem2D(modeloOvoToxocara), larva: new Personagem2D(modeloToxocara),
  vsr: new Personagem2D(modeloVsr)
};
const registros = new Map();
function registrar(familia, tipo, linhas) {
  for (const [id, nome, aparencia = {}] of linhas) {
    registros.set(id, { id, nome, familia, tipo, aparencia });
  }
}
registrar('Toxoplasmose', 'gato', [
  ['gato', 'Gato final', { gato: 'final' }], ['gato-base', 'Gato', { gato: 'base' }]
]);
registrar('Toxoplasmose', 'oocisto', [
  ['oocisto', 'Oocisto I → II'], ['oocisto-base','Corpo-base',{ nivelMorfologia:0 }],
  ['crescente', 'Oocisto com Crescente', { crescente: true }]
]);
registrar('Toxoplasmose', 'estudo', [
  ['taquizoito', 'Taquizoíto I', { celula: '02-4' }],
  ['taquizoito-ii', 'Taquizoíto II', { celula: '02-5' }],
  ['cisto', 'Cisto tecidual', { celula: '02-3' }]
]);
registrar('Toxocaríase', 'ovo', [
  ['toxocara', 'Ovo no solo · olhos pequenos', { fase: 0, ovo: 'b' }],
  ['ovo-original','Ovo · olhar original',{ fase:0, ovo:'a' }],
  ['ovo-fosco','Ovo · sem olhos',{ fase:0, ovo:'c' }],
  ['ovo-larvado', 'Ovo com larva', { fase: 1, ovo: 'b' }]
]);
registrar('Toxocaríase', 'larva', [
  ['larva', 'Larva', { fase: 2 }], ['larva-folha', 'Larva com Casca de folha', { fase: 2, adaptacao: 'folha' }],
  ['larva-sulco','Larva com Trilha do sulco',{ fase:2, adaptacao:'sulco' }]
]);
registrar('Toxocaríase', 'companheiro', [
  ['farejador', 'Farejador', { nome: 'farejo' }], ['broto', 'Broto do jardim', { nome: 'broto' }]
]);
registrar('Influenza', 'influenza', [
  ['influenza', 'Influenza', { crista: 'base' }], ['jade', 'Crista jade', { crista: 'jade', ha: 1, na: 1 }],
  ['expansao', 'Cinco hastes', { crista: 'expansao', ha: 1, na: 1 }],
  ['coral', 'Lâminas coral', { crista: 'coral', ha: 1, na: 1 }]
]);
registrar('VSR', 'vsr', [
  ['vsr', 'VSR'], ['confluencia', 'VSR com Confluência', { confluence: true }]
]);
registrar('Rancho de Chagasico', 'rancho', [
  ['chagasico', 'Chagasico', { celula: '05-1' }], ['amastigota', 'Amastigota', { celula: '05-2' }],
  ['tripomastigota', 'Tripomastigota', { celula: '05-3' }], ['epimastigota', 'Epimastigota', { celula: '05-4' }],
  ['barbeiro', 'Barbeiro', { celula: '05-5' }], ['senhora', 'Senhora do chinelo', { celula: '05-7' }],
  ['armadilha', 'Armadilha', { celula: '05-9' }]
]);
registrar('Defesas e chefes', 'defesa', [
  ['celula','Célula',{ modelo:'cell' }], ['patrulha','Patrulha',{ modelo:'patrol' }],
  ['vigia','Vigia da mucosa',{ modelo:'watch' }], ['traqueia','Defesa da traqueia',{ modelo:'airway' }],
  ['macrofago','Macrófago alveolar',{ modelo:'lungs' }], ['correntes','Vigia das correntes',{ modelo:'vsrWatch' }],
  ['bronquiolar','Defesa bronquiolar',{ modelo:'vsrBronchi' }]
]);
registrar('Auxiliares da base', 'auxiliar', [
  ['dane','Dane',{ especie:'hbv' }], ['eco','Eco',{ especie:'hmpv' }],
  ['iris','Íris',{ especie:'hiv' }], ['zizi','Zizi',{ especie:'denv' }],
  ['pingo','Pingo',{ especie:'hav' }], ['cora','Cora',{ especie:'hcv' }],
  ['delta','Delta',{ especie:'hdv' }], ['nilo','Nilo',{ especie:'hev' }],
  ['brisa','Brisa',{ especie:'flu' }], ['nimbo','Nimbo',{ especie:'rsv' }],
  ['prisma','Prisma',{ especie:'adeno' }], ['halo','Halo',{ especie:'cov' }]
]);

const acoes = {
  transformar: ['Assumir o Gato', ['Casca','Orelhas e cauda','Patas','Forma felina']],
  encaixar: ['Encaixar os traços', ['Corpo','Montagem','Encaixe','Equipado']],
  evoluir: ['Evoluir a casca', ['Casca I','Preparação','Encaixe','Casca II']],
  crista: ['Trocar as antenas', ['Base','Recolher','Encaixar','Acomodar']],
  idle: ['Repouso', ['Apoio','Elevação','Suspensão','Repouso']],
  move: ['Deslocamento', ['Apoio','Impulso','Avanço','Retorno']],
  shoot: ['Ataque', ['Guarda','Preparação','Soltura','Recuperação']],
  dash: ['Esquiva', ['Apoio','Preparação','Impulso','Retorno']],
  hurt: ['Reação ao impacto', ['Contato','Recuo','Retorno','Apoio']],
  patrulhar: ['Acompanhar', ['Apoio','Passada','Avanço','Retorno']],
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
    case 'estudo': return ['postura'];
    case 'companheiro': return ator.id === 'broto' ? ['guardar','patrulhar','idle'] : ['patrulhar','idle'];
    case 'auxiliar': return ['patrulhar','idle'];
    case 'defesa': return ['antecipar','idle','hurt'];
    case 'rancho': return ['senhora','armadilha'].includes(ator.id) ? ['shoot','idle'] : listaPadrao;
    default: return listaPadrao;
  }
}

const primitivas = new Map();
const marcaTempo = [0,.28,.56,1];
const tracos = { dash: true, laser:false, shell:false };
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
let ator, acao, total = 1, duracao = 1, frame = 0, inicio = null, raf = 0;
let marcas = [], botoesP = [], pronto = false, primeiraReproducao = true, trocaCrista;
let patente = 0;

function aparenciaOocisto() {
  return {
    ...ator.aparencia, dash:tracos.dash, laser:!ator.aparencia.crescente && tracos.laser,
    defesa:tracos.shell ? 'shell' : null
  };
}
function tracosAtivos() {
  return ['dash','shell','laser'].filter(id => tracos[id] && !(id === 'laser' && ator.aparencia.crescente));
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
    ui.sequencia.value = 'evoluir';
    configurarSequencia();
  }
}
function preencherSelect(el, itens) {
  el.replaceChildren(...itens.map(([valor,nome]) => new Option(nome,valor)));
}
function caixa(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!(width && height)) return null;
  const dpr = Math.min(2,window.devicePixelRatio || 1);
  const largura = Math.round(width*dpr), altura = Math.round(height*dpr);
  if (canvas.width !== largura || canvas.height !== altura) {
    canvas.width = largura;
    canvas.height = altura;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  return { ctx, width, height };
}
const unidades = { oocisto:55, gato:61, ovo:51, larva:67, vsr:57, influenza:105 };
function rigDo(ator) {
  return ator.aparencia.ovo === 'a' ? rig.larva : rig[ator.tipo];
}
function desenharRig(ctx, t, tamanho, anterior) {
  let qual = acao;
  const modelo = rigDo(ator);
  const look = {...ator.aparencia, clock:t*duracao};
  if (ator.tipo === 'oocisto') {
    Object.assign(look,aparenciaOocisto());
    look.nivelMorfologia = ator.aparencia.nivelMorfologia ?? (anterior ? 1 : 2);
    if (qual === 'encaixar') montarTracos(look,t);
    if (!anterior && qual === 'evoluir' && t < 1) look.mudanca = { de:1, t };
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
  const pose = acao === 'transformar' ? poseMetamorfoseGato(t*duracao) : animador.pose(t*duracao,qual);
  const escala = tamanho/unidades[ator.tipo];
  animador.desenhar(ctx,{ x:0, y:0, lado:1, escala }, pose,look);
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
    if (acao === 'shoot' && look.laser && delta < .16) {
      const origem = modelo.ponto('olho'+look.nivelMorfologia,{x:0,y:0,escala:1,lado:1},modelo.pose(evento.tempo,acao));
      desenharLaserOcular(ctx,{...origem,x2:origem.x+54,y2:origem.y},delta/.16,movimentoReduzido.matches);
    } else if (ator.tipo === 'gato' && delta < .21) {
      desenharPatada(ctx,{x:0,y:0,angle:0},delta/.21,movimentoReduzido.matches);
    }
    ctx.restore();
  }
}
function figuraEmCache(chave,criar) {
  if (!primitivas.has(chave)) primitivas.set(chave,criar());
  return primitivas.get(chave);
}
function desenharOutros(ctx,t,tamanho) {
  const tempo = t*duracao;
  const { tipo, aparencia } = ator;
  const seno = Math.sin(Math.PI*t);
  if (tipo === 'rancho') {
    const corpo = ['senhora','armadilha'].includes(ator.id) ? 82 : 66;
    desenharAtorRancho(ctx,{id:aparencia.celula,acao,tempo,x:0,y:tamanho*.32,escala:tamanho/corpo,lado:1,reduzido:false});
    return;
  }
  if (tipo === 'companheiro') {
    desenharCompanheiro(ctx,aparencia.nome,0,0,{
      tempo, lado:1, escala:tamanho/29, movimento:acao === 'patrulhar' ? 1 : 0, guarda:acao === 'guardar' ? seno : 0
    });
    return;
  }
  if (tipo === 'estudo') {
    const direcao = Math.sin(t*Math.PI*2);
    ctx.rotate(direcao*(ator.id === 'cisto' ? .035 : .13));
    ctx.scale(1+seno*.075,1-seno*.07);
    globalThis.AtlasElenco.desenhar(ctx,aparencia.celula,0,-seno*tamanho*.045,tamanho);
    return;
  }
  if (tipo === 'auxiliar') {
    const sprite = figuraEmCache(ator.id+patente,() => arenaArt.creature({id:aparencia.especie},patente));
    const pose = arenaArt.poseAuxiliar(aparencia.especie,tempo,acao === 'patrulhar' ? 1 : 0,1,false);
    arenaArt.drawActor(ctx,sprite,0,tamanho*.1,tamanho/2.4,pose);
    return;
  }
  const defesa = aparencia.modelo;
  const sprite = figuraEmCache(ator.id,() => defenseIllustration.render(defesa));
  const preparo = acao === 'antecipar' && t < .6 ? t/.6 : 0;
  const soltura = acao === 'antecipar' && t >= .6 ? Math.max(0,1-(t-.6)/.4) : 0;
  const impacto = acao === 'hurt' ? Math.max(0,1-t/.35)**2 : 0;
  const pose = defenseIllustration.pose(defesa,{tempo,preparo,soltura,impacto,lado:1,reduzir:false});
  arenaArt.drawActor(ctx,sprite,0,tamanho*.1,tamanho/2.4,pose);
}

function pintar(canvas,progresso,uso,anterior=false) {
  const quadro = caixa(canvas);
  if (!quadro) return;
  const {ctx,width,height} = quadro;
  const area = uso === 'palco' ? Math.min(width*.54,height*.76) : uso === 'mini' ? Math.min(50,width*.8) : Math.min(38,width*.65);
  ctx.save();
  ctx.translate(width/2,height*(uso === 'palco' ? .49 : .50));
  if (uso === 'palco' && !['auxiliar','defesa'].includes(ator.tipo)) {
    const chao = ator.tipo === 'gato' || ator.tipo === 'rancho' ? .32 : .47;
    ctx.fillStyle = '#190f1d70';
    ctx.beginPath();
    ctx.ellipse(0,area*chao,area*.42,area*.042,0,0,Math.PI*2);
    ctx.fill();
  }
  if (uso === 'mini' && ['transformar','evoluir','crista','encaixar'].includes(acao)) progresso = 1;
  if (rig[ator.tipo]) desenharRig(ctx,progresso,area,anterior);
  else desenharOutros(ctx,progresso,area);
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
  primeiraReproducao = false;
  frame = Math.min(total,Math.max(0,Math.round(n)));
  pintarQuadro();
}
function reproduzir() {
  if (inicio !== null) { parar(); return; }
  if (frame === total || primeiraReproducao) frame = 0;
  primeiraReproducao = false;
  const duracaoReal = 1000*duracao/Number(ui.ritmo.value);
  inicio = performance.now() - frame/total*duracaoReal;
  ui.tocar.textContent = 'Pausar';
  function rodar(agora) {
    const f = Math.min(total,Math.round((agora-inicio)*total/duracaoReal));
    if (f !== frame) { frame = f; pintarQuadro(); }
    if (f >= total) parar();
    else raf = requestAnimationFrame(rodar);
  }
  raf = requestAnimationFrame(rodar);
}

function configurarSequencia() {
  parar();
  acao = ui.sequencia.value;
  const clip = rigDo(ator)?.modelo.clipes[acao];
  duracao = clip?.duracao ?? 1.3;
  if (acao === 'evoluir') duracao = duracaoMutacao;
  if (acao === 'encaixar') duracao = .42*Math.max(1,tracosAtivos().length);
  if (acao === 'transformar') duracao = duracaoMetamorfose;
  if (acao === 'crista') duracao = trocaCrista.clipe.duracao;
  if (ator.tipo === 'rancho') duracao = duracaoAcaoRancho(ator.aparencia.celula,acao);
  const evento = clip?.eventos?.find(e => e.nome === 'disparo' || e.nome === 'patada');
  let soltura = evento?.tempo;
  if (acao === 'crista') soltura = trocaCrista.clipe.eventos[0].tempo;
  if (ator.tipo === 'rancho' && acao === 'shoot') {
    const quadro = ator.id === 'senhora' ? CLIPS.ladyAttack : ator.id === 'armadilha' ? CLIPS.trapHit : CLIPS.playerAttack;
    soltura = quadro.event/quadro.fps;
  }
  const fases = [...marcaTempo];
  if (soltura !== undefined) {
    fases[2] = soltura/duracao;
    fases[1] = fases[2]*.70;
  }
  if (acao === 'antecipar') fases[2]=.61;
  if (acao === 'transformar') { fases[1]=.35; fases[2]=.68; }
  total = Math.max(6,Math.ceil(duracao*30));
  marcas = fases.map((t,i) => i === 2 && soltura !== undefined ? Math.ceil(t*total) : Math.round(t*total));
  frame = ator.tipo === 'gato' && acao === 'transformar' ? total : 0;
  ui.cursor.max = total;
  ui['titulo-sequencia'].textContent=nomeDaAcao(acao);
  botoesP=acoes[acao][1].map((nome,i) => {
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
  if (id === 'shoot' && ator.tipo === 'gato') return 'Patada';
  if (id === 'shoot' && ator.id === 'senhora') return 'Arremesso do chinelo';
  return acoes[id][0];
}

function selecionar(id,atualizarUrl=true) {
  ator=registros.get(id) ?? registros.get('gato');
  ui.familia.value=ator.familia;
  preencherSelect(ui.personagem,[...registros.values()].filter(p => p.familia === ator.familia).map(p => [p.id,p.nome]));
  ui.personagem.value=ator.id;
  preencherSelect(ui.sequencia,acoesDo(ator).map(id => [id,nomeDaAcao(id)]));
  ui.nome.textContent=ator.nome;
  ui.tracos.hidden=ator.tipo !== 'oocisto';
  const laser=ui.tracos.querySelector('[value="laser"]');
  laser.disabled=Boolean(ator.aparencia.crescente);
  laser.checked=!laser.disabled && tracos.laser;
  ui['campo-patente'].hidden=ator.tipo !== 'auxiliar';
  const compara=['gato','oocisto','influenza'].includes(ator.tipo) && !['gato-base','oocisto-base','influenza'].includes(ator.id);
  ui.anterior.hidden=!compara;
  const rotulos={ gato:['Gato','Gato final'],oocisto:['Oocisto I','Oocisto II'],influenza:['Crista anterior','Atual'] };
  ui['legenda-anterior'].textContent=rotulos[ator.tipo]?.[0] ?? '';
  ui['legenda-miniatura'].textContent=compara ? rotulos[ator.tipo][1] : ator.nome;
  if (atualizarUrl && location.hash !== '#'+ator.id) history.replaceState(null,'','#'+ator.id);
  ajustarEncaixe();
  configurarSequencia();
}

async function iniciar() {
  const [sprites, influenza] = await Promise.all([globalThis.AtlasElenco.pronto,carregarInfluenza()]);
  if (!sprites) throw Error('As ilustrações do elenco estão indisponíveis.');
  rig.influenza=new Personagem2D(influenza);
  trocaCrista=criarTrocaCrista(influenza);
  const familias=[...new Set([...registros.values()].map(p => p.familia))];
  preencherSelect(ui.familia,familias.map(f => [f,f]));
  ui.aviso.hidden=true;
  pronto=true;
  selecionar(location.hash.slice(1),false);
  ui.familia.addEventListener('change',() => selecionar([...registros.values()].find(p => p.familia === ui.familia.value).id));
  ui.personagem.addEventListener('change',() => selecionar(ui.personagem.value));
  ui.sequencia.addEventListener('change',configurarSequencia);
  for (const input of ui.tracos.querySelectorAll('input')) input.addEventListener('change',() => {
    tracos[input.value] = input.checked;
    ajustarEncaixe();
    if (acao === 'encaixar') configurarSequencia();
    else pintarTudo();
  });
  ui.patente.addEventListener('change',() => { patente=Number(ui.patente.value); pintarTudo(); });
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
  movimentoReduzido.addEventListener('change',() => { if (movimentoReduzido.matches) parar(); });
  document.addEventListener('visibilitychange',() => { if (document.hidden) parar(); });
  window.addEventListener('hashchange',() => selecionar(location.hash.slice(1),false));
  new ResizeObserver(pintarTudo).observe(ui.lupa);
}
iniciar().catch(erro => {
  ui.aviso.textContent='Não foi possível abrir as poses. Recarregue a página para tentar novamente.';
  console.error(erro);
});

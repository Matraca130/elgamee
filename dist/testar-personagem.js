import { oocistoAuliCarregado, oocistoAuliPronto } from './oocisto-auli-vistas.js';
import { modeloOocisto } from './arte-oocisto.js';
import { registros, tracosCorteMucosa } from './elenco-personagens.js';
import { evolucoesCorteMucosa } from './corte-mucosa.js';
import { desenharCorpoCorteMucosa } from './arte-corte-mucosa.js';
import { formas as formasTisulares, fichas as fichasTisulares } from './tisulares/catalogo.js';
import { criarMundo as criarMundoTisular } from './tisulares/mundo.js';
import { modeloOvoTrichuris } from './arte-trichuris.js';
import { carregarEstilete, desenharEstilete } from "./arte-estilete.js";
import { BROTO_PADRAO, carregarBrotoB, carregarBrotoVivo, desenharBrotoB, desenhoBrotoVivo } from './broto-piloto.js';
let pinturaBroto=null,pinturaVivo=null;
let pinturaEstilete=null;

const personagens = new Map(registros);
const retratosTisulares = new Map();
for (const forma of formasTisulares) {
  personagens.set(forma.id,{id:forma.id,nome:forma.nome,familia:'Tisulares',tipo:'tisular',aparencia:{},forma});
}
for(const [id,{nome,capsula}] of tracosCorteMucosa){
  personagens.set(id,{id,nome,familia:'Uncinárias',tipo:'corte-mucosa',aparencia:{capsula}});
}
const oocisto = personagens.get('oocisto');
personagens.set('oocisto', { ...oocisto, nome: 'Oocisto II' });
personagens.set('oocisto-i', { ...oocisto, id: 'oocisto-i', nome: 'Oocisto I' });
personagens.set('laser', { ...oocisto, id: 'laser', nome: 'Oocisto com olho laser' });

const fotos = {
  gato:'10-1', 'gato-base':'02-6', 'oocisto-base':'02-1', 'oocisto-i':'01-1', oocisto:'01-4',
  crescente:'02-2', laser:'01-6', toxocara:'03-1', 'ovo-original':'03-1', 'ovo-fosco':'03-1',
  'ovo-larvado':'03-2', larva:'03-3', 'larva-folha':'03-4', 'larva-sulco':'03-3',
  farejador:'03-5', broto:'03-6', influenza:'04-1', jade:'04-2', expansao:'04-3', coral:'04-4',
  vsr:'04-5', confluencia:'04-6', celula:'06-1', patrulha:'06-2', vigia:'06-3', traqueia:'06-4',
  macrofago:'06-5', correntes:'06-6', bronquiolar:'06-7', dane:'07-1', eco:'07-2', iris:'07-3',
  zizi:'07-4', pingo:'07-5', cora:'07-6', delta:'08-1', nilo:'08-2', brisa:'08-3',
  nimbo:'08-4', prisma:'08-5', halo:'08-6'
};
const habilidadesRancho = [
  ['refuge','Refúgio em frestas · reduz o dano recebido'],
  ['night','Atividade noturna · move mais rápido'],
  ['shell','Casca firme · aumenta a vida'],
  ['dash','Impulso curto · recarrega a esquiva mais rápido']
];
const padroesChefe = [['alternar','Alternar os dois golpes'],['pulso','Onda ou pulso'],['campo','Campo dourado']];
const mira = [['manual','Manual'],['auto','Automática']];
const visualMira = [['alvo','Círculo de alcance · padrão'],['atual','Retículo anterior'],['faixa','Faixa de trajetória · teste']];
const patentes = [['0','Recruta'],['1','Explorador'],['2','Especialista'],['3','Veterano']];
const salaNpcs = new Set(['estudo','companheiro','defesa','auxiliar']);
const tratados = new Map();
const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id, el]));
const familias = [...new Set([...personagens.values()].map(ator => ator.familia))];
let ator, opcoes, campos = [];
let entradaPorTeclado = false;

function select(chave, titulo, itens, inicial = itens[0][0]) {
  return { chave, titulo, itens, inicial, tipo:'select' };
}
function marca(chave, titulo, ativa = false) {
  return { chave, titulo, inicial:ativa ? '1' : '0', tipo:'boolean' };
}
function configuracao(ator) {
  const tipo = ator.tipo, id = ator.id;
  let itens = [];
  if (tipo === 'tisular') {
    itens = [{chave:'tracos',titulo:'Evoluções equipadas',tipo:'multi',inicial:'',
      itens:ator.forma.tracos.map(t => [t.id,t.nome])}];
  } else if (tipo === 'gato' || tipo === 'oocisto') {
    const armas = [[tipo === 'gato' ? 'patada' : 'disparo', tipo === 'gato' ? 'Patada' : 'Disparo do Oocisto'],
      ['laser','Olho laser'],['crescente','Crescente dourado']];
    itens = [select('arma','Ataque equipado',armas,['laser','crescente'].includes(id) ? id : armas[0][0]),
      marca('asas','Asas de impulso · esquiva'),marca('manto','Manto de proteínas · defesa'),
      marca('pulso','Pulso dourado · a cada três disparos')];
    if(tipo==='oocisto')
      itens.push(select('oocistoVisual','Comparar o Oocisto', [['auli','Auli · virada e tiro normal'],['atual','Versão anterior']]));
  } else if (tipo === 'corte-mucosa' && ator.aparencia.capsula) {
    itens = [{chave:'corteEvolucoes',titulo:'Evoluções do Super',itens:evolucoesCorteMucosa,inicial:'',tipo:'multi'}];
  } else if (tipo === 'influenza') {
    itens = [marca('ha','Hemaglutinina · fortalece o disparo',id !== 'influenza'),
      marca('na','Neuraminidase · pulso no terceiro ataque',id !== 'influenza'),
      marca('ressonancia','Ressonância violeta · combina HA e NA'),
      marca('eco','Eco inflamatório · habilita o Super')];
    if(id==='influenza')itens.push(select('brotoPiloto','Comparar o Broto', [[BROTO_PADRAO,'Auli · padrão (15% maior)'],['atual','Estilete I anterior'],['b100','Comparativo B · escala original'],['b115','Comparativo B · 15% maior']]));
  } else if (tipo === 'vsr') {
    itens = [marca('confluencia','Confluência · pulso com um eco',id === 'confluencia')];
  } else if (tipo === 'estudo') {
    itens = [select('estudoVisual','Comparar animação', [['auli','Auli · virada e ataque'],['anterior','Versão anterior']])];
  } else if (tipo === 'larva') {
    itens = [select('companheiro','Companheiro',[['nenhum','Sem companheiro'],['farejo','Farejador'],['broto','Broto do jardim']])];
  } else if (tipo === 'rancho' && !['senhora','armadilha'].includes(id)) {
    itens = [{chave:'habilidades',titulo:'Evoluções equipadas',itens:habilidadesRancho,inicial:'',tipo:'multi'}];
  } else if (tipo === 'auxiliar') {
    itens = [select('patente','Patente',patentes)];
  } else if (['macrofago','bronquiolar'].includes(id)) {
    itens = [select('padrao','Sequência de ataque',padroesChefe)];
  }
  return [...itens,select('mira','Mira',mira),select('visualMira','Visual da mira',visualMira)];
}

function valorPermitido(campo, recebido) {
  if (recebido === null || recebido === undefined) return campo.inicial;
  if (campo.tipo === 'boolean') return ['0','1'].includes(recebido) ? recebido : campo.inicial;
  if (campo.tipo === 'multi') {
    const escolhidos = recebido.split(',');
    return campo.itens.map(([id]) => id).filter(id => escolhidos.includes(id)).join(',');
  }
  return campo.itens.some(([id]) => id === recebido) ? recebido : campo.inicial;
}
function resolverOpcoes(campos, params) {
  const v = Object.fromEntries(campos.map(campo => [campo.chave,valorPermitido(campo,params.get(campo.chave))]));
  if (v.ressonancia === '1') { v.ha = '1'; v.na = '1'; }
  return v;
}
function nomeAcao() {
  if (ator.tipo === 'tisular') return fichasTisulares[ator.id].acao;
  const acao = {
    taquizoito:'Estocada', 'taquizoito-ii':'Dupla estocada', cisto:'Pulso da casca', celula:'Escudada',
    patrulha:'Contato', vigia:'Onda', traqueia:'Onda', correntes:'Onda',
    macrofago:'Pulso violeta e campo dourado', bronquiolar:'Onda e campo dourado',
    senhora:'Arremesso do chinelo', armadilha:'Estalo de proximidade'
  };
  if (ator.tipo === 'corte-mucosa' && ator.aparencia.capsula) {
    if(opcoes.corteEvolucoes?.split(',').includes('formaRubra'))
      return 'Abra a ferida com Super ou E. Absorva o sangue e, com a carapaça rubra, mire e use Atacar ou J para soltar o arco.';
    return 'Aproxime-se de um ponto marcado. Toque em Super ou pressione E para abrir a ferida e chegue perto para recuperar vida.';
  }
  if (ator.tipo === 'gato' || ator.tipo === 'oocisto') {
    if (opcoes.arma === 'laser') return 'Mire pela lente e ataque para soltar o feixe.';
    if (opcoes.arma === 'crescente') return 'Mire no alvo e ataque para lançar o Crescente dourado.';
    if (ator.tipo === 'gato') return 'Aproxime-se e ataque para dar a patada. Use a esquiva para saltar.';
    return 'Mire no alvo e ataque para lançar o disparo do Oocisto.';
  }
  if (ator.tipo === 'influenza') {
    if (opcoes.eco === '1') return 'Acione Super e dispare para abrir um leque de ataque.';
    if (opcoes.ressonancia === '1') return 'Ataque três vezes para liberar o feixe violeta da fusão.';
    if (opcoes.na === '1') return 'Ataque três vezes para ativar o pulso da neuraminidase.';
    return 'Mire e ataque para disparar. Use a esquiva para reposicionar.';
  }
  if (ator.tipo === 'vsr' && opcoes.confluencia === '1') return 'Acerte três ataques com a ajuda do eco para liberar o pulso.';
  if (ator.id === 'farejador' || ator.tipo === 'auxiliar') return 'Mova-se até os fragmentos para coletar. Acione a habilidade para repor fragmentos.';
  if (ator.id === 'broto') return 'Acione Testar impacto e receba o golpe para avaliar a proteção.';
  if (ator.tipo === 'estudo') return acao[ator.id] + ' · mire no alvo e acione o ataque experimental.';
  if (ator.tipo === 'defesa' || ator.id === 'senhora' || ator.id === 'armadilha') {
    if (opcoes.padrao === 'campo') return 'Campo dourado · acione o ataque e observe a marca de impacto.';
    if (opcoes.padrao === 'pulso') return (ator.id === 'macrofago' ? 'Pulso violeta' : 'Onda') + ' · acione o ataque.';
    return acao[ator.id] + ' · aproxime-se do alvo e acione o ataque.';
  }
  if (ator.tipo === 'larva') return 'Dispare pela cabeça da larva. Use a esquiva para mudar de posição.';
  if (ator.tipo === 'rancho') return 'Dispare o pulso em direção ao alvo e use a esquiva para reposicionar.';
  return 'Mire e ataque para testar o disparo. Use a esquiva para reposicionar.';
}
function papel(ator) {
  if (ator.tipo === 'tisular') return fichasTisulares[ator.id].corpo;
  if (ator.tipo === 'corte-mucosa') return ator.aparencia.capsula?
    'Traço de boca equipado no Corpo-base. Combine as evoluções do Super e use Testar defesa para experimentar o escudo.':
    'Corpo-base para comparar a silhueta, a virada e a passada no mesmo jejuno.';
  if (ator.tipo === 'estudo') return 'Forma em estudo. O movimento e o golpe são experimentais e podem ser avaliados nesta sala.';
  if (ator.tipo === 'defesa' || ['senhora','armadilha'].includes(ator.id)) {
    return 'Adversário sob seu controle para experimentar o alcance e o tempo do golpe.';
  }
  if (ator.tipo === 'auxiliar' || ator.tipo === 'companheiro') return 'Na campanha, este personagem acompanha o jogador. Aqui você pode conduzi-lo para testar seu apoio.';
  if (ator.tipo === 'rancho') return 'As cinco formas do Rancho compartilham o pulso e a esquiva da campanha.';
  if (ator.tipo === 'influenza' && opcoes.eco === '1' && opcoes.ressonancia === '1') return 'Além do Super, a Ressonância libera um feixe violeta a cada terceiro disparo.';
  if (ator.tipo === 'gato' || ator.tipo === 'oocisto') {
    const dicas = [];
    if (opcoes.asas === '1') dicas.push('Esquive para abrir as asas.');
    if (opcoes.manto === '1') dicas.push('Acione Testar defesa e receba o impacto para avaliar o manto.');
    if (opcoes.pulso === '1') dicas.push('Acerte três ataques para liberar o pulso dourado.');
    if (dicas.length) return dicas.join(' ');
  }
  if (opcoes.companheiro === 'broto') return 'Acione Testar defesa e receba o impacto para avaliar o escudo do companheiro.';
  if (opcoes.companheiro === 'farejo') return 'Derrube um alvo e aproxime-se dos fragmentos para testar o alcance da coleta.';
  return 'Teste as habilidades com os controles da campanha. A configuração vale só nesta sala.';
}

function mostrarSelect(el, itens, valor) {
  el.replaceChildren(...itens.map(([id,nome]) => new Option(nome,id)));
  el.value = valor;
}
function controle(campo) {
  const caixa = document.createElement(campo.tipo === 'multi' ? 'fieldset' : 'div');
  caixa.className = 'opcao';
  if (campo.tipo === 'select') {
    const label = document.createElement('label'), el = document.createElement('select');
    label.htmlFor = el.id = 'cfg-' + campo.chave;
    el.name = campo.chave;
    label.textContent = campo.titulo;
    mostrarSelect(el,campo.itens,opcoes[campo.chave]);
    caixa.append(label,el);
    return caixa;
  }
  if (campo.tipo === 'multi') {
    const legenda = document.createElement('legend');
    legenda.textContent = campo.titulo;
    caixa.append(legenda);
  }
  const linhas = campo.tipo === 'multi' ? campo.itens : [['1',campo.titulo]];
  for (const [valor,nome] of linhas) {
    const label = document.createElement('label'), input = document.createElement('input');
    label.className = 'escolha'; input.type = 'checkbox'; input.name = campo.chave; input.value = valor;
    input.checked = campo.tipo === 'multi' ? opcoes[campo.chave].split(',').includes(valor) : opcoes[campo.chave] === '1';
    input.disabled = opcoes.ressonancia === '1' && ['ha','na'].includes(campo.chave);
    label.append(input,document.createTextNode(nome));
    caixa.append(label);
  }
  return caixa;
}
function desenharRetrato() {
  const {width:w,height:h} = ui.retrato, ctx = ui.retrato.getContext('2d');
  ctx.clearRect(0,0,w,h);
  if (ator?.tipo === 'tisular') {
    const {forma} = ator;
    if (!retratosTisulares.has(forma.id)) {
      retratosTisulares.set(forma.id,criarMundoTisular(forma));
      forma.carregar().then(() => {if (ator.forma === forma) desenharRetrato();}).catch(() => {});
    }
    const m = retratosTisulares.get(forma.id);
    const fita = forma.id === 'taenia', escala = Math.min(w,h)/(fita ? 112 : 75);
    ctx.save();ctx.translate(w*(fita ? .78 : .5),h*.54);ctx.scale(escala,escala);
    ctx.translate(-m.jogador.x,-m.jogador.y);forma.desenhar(ctx,m,m.estado);ctx.restore();
    return;
  }
  if(ator?.tipo==='corte-mucosa'){
    const escala=Math.min(w,h)/78;
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(escala,escala);
    desenharCorpoCorteMucosa(ctx,{capsula:ator.aparencia.capsula,
      locomocao:{olharX:.86,olharY:.51,ladoVisual:1},tempo:0,idadeGolpe:ator.aparencia.capsula ? .14 : null});
    ctx.restore();
    return;
  }
  if(ator?.tipo==='trichuris'){
    const escala=Math.min(w,h)/82;
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(escala,escala);
    modeloOvoTrichuris.desenharCamadas(ctx,modeloOvoTrichuris.neutra);
    ctx.restore();
    return;
  }
  if(ator?.tipo==='influenza'){
    const modo=opcoes?.brotoPiloto;
    ctx.save();ctx.translate(w/2,h*.61);ctx.scale(w/125,h/125);
    if(modo==='vivo')desenhoBrotoVivo(ctx,pinturaVivo,null,{});
    else if(modo==='b100'||modo==='b115')desenharBrotoB(ctx,pinturaBroto,null,{},modo);
    else desenharEstilete(ctx,pinturaEstilete,ator.aparencia.crista,null,{});
    ctx.restore();
    return;
  }
  if(ator?.tipo==='oocisto'&&opcoes?.oocistoVisual==='auli'&&opcoes.arma==='disparo'&&oocistoAuliCarregado(opcoes.asas==='1')){
    const nivel=ator.id==='oocisto-base'?0:ator.id==='oocisto-i'?1:2;
    const escala=Math.min(w,h)/78;
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(escala,escala);
    modeloOocisto.desenharCamadas(ctx,modeloOocisto.neutra,{
      oocistoAuli:true,nivelMorfologia:nivel,dash:opcoes.asas==='1',
      defesa:opcoes.manto==='1'?'shell':null,pulso:opcoes.pulso==='1'
    });
    ctx.restore();
    return;
  }
  globalThis.AtlasElenco?.desenhar(ctx,ator.aparencia.celula || fotos[ator.id],w/2,h/2,w-4,h-6);
}
function arquivoArena() {
  if (ator.tipo === 'tisular') return 'tisulares.html';
  if (ator.tipo === 'rancho') return 'rancho-chagasico.html';
  return salaNpcs.has(ator.tipo) ? 'treino-elenco.html' : 'index.html';
}
function enderecoExterno() {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = ator.id;
  for (const campo of campos) {
    if (opcoes[campo.chave] !== campo.inicial) url.searchParams.set(campo.chave,opcoes[campo.chave]);
  }
  return url;
}
function iniciarArena(focar = false) {
  const url = new URL('./' + arquivoArena(),window.location.href);
  url.searchParams.set('treino',ator.id);
  for (const [chave,valor] of Object.entries(opcoes)) {
    if ((chave === 'companheiro' && valor === 'nenhum') || (chave === 'visualMira' && valor === visualMira[0][0])) continue;
    if (valor !== '') url.searchParams.set(chave,valor);
  }
  const destino = url.href;
  let nomeAtivo = ator.nome;
  if (ator.tipo === 'vsr') nomeAtivo = opcoes.confluencia === '1' ? 'VSR com Confluência' : 'VSR';
  if (['crescente','laser'].includes(ator.id)) {
    nomeAtivo = {crescente:'Oocisto com Crescente',laser:'Oocisto com olho laser',disparo:'Oocisto II'}[opcoes.arma];
  }
  ui.nome.textContent = nomeAtivo;
  desenharRetrato();
  ui.habilidade.textContent = nomeAcao();
  ui.papel.textContent = papel(ator);
  ui.arena.title = 'Arena de treino · ' + nomeAtivo;
  ui.ampliar.href = destino;
  const idEstudio = ator.tipo==='corte-mucosa'?'oocisto-base':registros.has(ator.id)?ator.id:'oocisto';
  const estudo = new URL('./estudio-elenco.html',window.location.href);
  estudo.hash = idEstudio;
  if (idEstudio !== ator.id && ator.tipo!=='corte-mucosa') estudo.searchParams.set('forma',ator.id);
  if (ator.tipo === 'gato' || ator.tipo === 'oocisto') {
    for (const chave of ['arma','asas','manto','pulso']) estudo.searchParams.set(chave,opcoes[chave]);
  }
  if(opcoes.oocistoVisual)estudo.searchParams.set('oocistoVisual',opcoes.oocistoVisual);
  if(opcoes.estudoVisual)estudo.searchParams.set('estudoVisual',opcoes.estudoVisual);
  ui.estudio.href = estudo.href;
  ui.estudio.textContent = ator.tipo==='corte-mucosa'?'Ver Corpo-base no estúdio':'Ver poses no estúdio';
  if (ator.tipo === 'tisular') {
    ui.estudio.href = './tisulares.html?modo=demonstracao&forma=' + ator.id;
    ui.estudio.textContent = 'Comparar as três animações';
  }
  // Um novo quadro reinicia a partida sem acrescentar as salas anteriores ao histórico do navegador.
  const frame = ui.arena.cloneNode(false);
  frame.removeAttribute('src');
  frame.addEventListener('load',() => {
    if (frame !== ui.arena) return;
    if (focar && (entradaPorTeclado || matchMedia('(pointer:fine)').matches)) {
      frame.focus({preventScroll:true});
      frame.contentWindow.focus();
    }
  },{once:true});
  frame.src = destino;
  ui.arena.replaceWith(frame);
  ui.arena = frame;
}
function selecionar(id, params, navegacao, focar) {
  if (id === 'oocisto-ii') id = 'oocisto';
  ator = personagens.get(id) ?? personagens.get('gato');
  campos = configuracao(ator);
  opcoes = resolverOpcoes(campos,params || new URLSearchParams(tratados.get(ator.id)));
  tratados.set(ator.id,{...opcoes});
  ui.familia.value = ator.familia;
  const opcoesPersonagens = [...personagens.values()].filter(p => p.familia === ator.familia);
  if (ator.familia === 'Toxoplasmose') {
    const ordem = ['gato','gato-base','oocisto-base','oocisto-i','oocisto','laser','crescente','taquizoito','taquizoito-ii','cisto'];
    opcoesPersonagens.sort((a,b) => ordem.indexOf(a.id)-ordem.indexOf(b.id));
  }
  mostrarSelect(ui.personagem,opcoesPersonagens.map(p=>[p.id,p.nome]),ator.id);
  mostrarSelect(ui['cfg-visualMira'],visualMira,opcoes.visualMira);
  ui.opcoes.replaceChildren(...campos.filter(c=>c.chave!=='visualMira').map(controle));
  const endereco = enderecoExterno();
  if (navegacao && endereco.href !== location.href) history[navegacao+'State'](null,'',endereco);
  desenharRetrato();
  iniciarArena(focar);
}
function lerEndereco(navegacao, focar) {
  const url = new URL(window.location.href);
  selecionar(url.hash.slice(1) || url.searchParams.get('personagem'),url.searchParams,navegacao,focar);
}
function alterarOpcao({target}) {
  const campo = campos.find(c => c.chave === target.name);
  if (!campo) return;
  if (campo.tipo === 'select') opcoes[campo.chave] = target.value;
  if (campo.tipo === 'boolean') opcoes[campo.chave] = target.checked ? '1' : '0';
  if (campo.tipo === 'multi') {
    const selecionados = [...ui.opcoes.elements].filter(el => el.name === campo.chave && el.checked);
    opcoes[campo.chave] = selecionados.map(el => el.value).join(',');
  }
  if (campo.chave === 'ressonancia') {
    const ativa = opcoes.ressonancia === '1';
    if (ativa) { opcoes.ha = '1'; opcoes.na = '1'; }
    for (const chave of ['ha','na']) {
      ui.opcoes.elements.namedItem(chave).checked = opcoes[chave] === '1';
      ui.opcoes.elements.namedItem(chave).disabled = ativa;
    }
  }
  tratados.set(ator.id,{...opcoes});
  history.replaceState(null,'',enderecoExterno());
  iniciarArena(true);
}
ui.opcoes.addEventListener('change',alterarOpcao);
ui['cfg-visualMira'].addEventListener('change',alterarOpcao);
document.addEventListener('keydown',() => { entradaPorTeclado = true; },true);
document.addEventListener('pointerdown',() => { entradaPorTeclado = false; },true);
ui.personagem.addEventListener('change',() => selecionar(ui.personagem.value,null,'push',true));
ui.familia.addEventListener('change',() => {
  const primeiro = [...personagens.values()].find(p => p.familia === ui.familia.value);
  selecionar(primeiro.id,null,'push',true);
});
ui.reiniciar.addEventListener('click',() => iniciarArena(true));
window.addEventListener('hashchange',() => lerEndereco('replace',true));
mostrarSelect(ui.familia,familias.map(nome=>[nome,nome]),familias[0]);
lerEndereco('replace',true);
globalThis.AtlasElenco?.pronto.then(desenharRetrato);
oocistoAuliPronto.then(desenharRetrato);

carregarEstilete().then(arte=>{pinturaEstilete=arte;if(arte)desenharRetrato();});
carregarBrotoB().then(arte=>{pinturaBroto=arte;if(arte)desenharRetrato();});
carregarBrotoVivo().then(arte=>{pinturaVivo=arte;if(arte)desenharRetrato();});

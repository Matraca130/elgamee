import { formas, fichas } from './catalogo.js';
import { criarMundo, passoMundo, passoFixo } from './mundo.js';
import { carregarCena, pintarMundo } from './cena.js';
import { criarTomada, rodarTomada, tomadas } from './demonstracao.js';
import { cameraArena } from './camera.js';
import { fitArenaCanvas, observeArenaSize } from '../resolucao-arena.js';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(e => [e.id,e]));
const canvas = ui.campo, ctx = canvas.getContext('2d',{alpha:false});
const params = new URLSearchParams(location.search);
const incorporado = window.self !== window.top;
if (incorporado) document.body.classList.add('embutido');
const preferencias = matchMedia('(prefers-reduced-motion: reduce)');
const selecao = new Map(formas.map(f => [f.id,new Set()]));
let forma = formas.find(f => f.id === (params.get('forma') || params.get('treino'))) || formas[0];
for (const t of (params.get('tracos') || '').split(',')) if (forma.tracos.some(e => e.id === t)) selecao.get(forma.id).add(t);
let modo = params.get('modo') || (params.has('treino') ? 'treino' : 'demonstracao');
if (!['treino','desafio','demonstracao'].includes(modo)) modo = 'demonstracao';
const cache = new Map();
const nivel = {rodada:1,tracos:[],perguntas:[]};
let m, t, recursos, posicao, geracao = 0, pausado = false, trava = false, dimensoes;
let anterior = 0, acumulado = 0, etapa = 0;
let ultimoStatus = '', ultimoSegundo = -1;
let lento = false;
const pressionado = new Set(), bordas = {};
let ultimaMira, cancelarAtaque = false;

function botao(texto,acao) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = texto; b.addEventListener('click',acao); return b;
}
function indicar(botoes,indice) {
  [...botoes].forEach((b,i) => b.setAttribute('aria-pressed',String(i === indice)));
}
function ativos() {return !!m && !!recursos && !pausado && !trava && modo !== 'demonstracao';}
function focar() {canvas.focus({preventScroll:true});}
function pressionar(origem) {
  if (!ativos()) return;
  if (pressionado.size === 0) bordas.iniciouAtaque = true;
  pressionado.add(origem);
}
function soltar(origem, valido = true) {
  if (!pressionado.delete(origem) || pressionado.size) return;
  if (valido) bordas.soltouAtaque = true;
  else {
    cancelarAtaque = true;
    delete bordas.iniciouAtaque;delete bordas.soltouAtaque;
  }
}
function limpar() {
  if (pressionado.size || m?.segurava) cancelarAtaque = true;
  pressionado.clear(); ultimaMira = null;
  for (const chave of Object.keys(bordas)) delete bordas[chave];
}
const controles = globalThis.atlasControls.create(canvas,{
  isActive:ativos, controlMode:() => 'manual',
  screenPosition:() => ({x:(m.jogador.x-posicao.x)*dimensoes.width/posicao.w,
    y:(m.jogador.y-posicao.y)*dimensoes.height/posicao.h}),
  onDash:() => {bordas.dash = true;}, onPause:() => {
    if (!recursos || trava) return false;
    alternarPausa();return true;
  },
  onAimStart:v => {if (v) ultimaMira = v;pressionar('mira');},
  onAimEnd:(ok,v) => {if (v) ultimaMira = v;soltar('mira',ok);}, onClear:limpar
});
function atalhos(ev) {
  if (!ativos() || ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const k = ev.key.toLowerCase();
  if (k === 'j') pressionar('tecla');
  if (k === 'e') bordas.especial = true;
  if (k === 'q') bordas.acessorio = true;
  if (['j','e','q'].includes(k)) ev.preventDefault();
}
window.addEventListener('keydown',atalhos);
window.addEventListener('keyup',e => {if (e.key.toLowerCase() === 'j') soltar('tecla');});
for (const [tipo,valido] of [['pointerup',true],['pointercancel',false],['lostpointercapture',false]]) {
  ui.ataque.addEventListener(tipo,() => soltar('botao',valido));
}
ui.ataque.addEventListener('pointerdown',e => {
  if (e.button !== 0) return;
  e.preventDefault();ui.ataque.setPointerCapture(e.pointerId);pressionar('botao');
});
ui.ataque.addEventListener('click',e => {
  if (e.detail === 0 && ativos()) {pressionar('acessivel');soltar('acessivel');}
});
for (const id of ['dash','especial','acessorio']) ui[id].addEventListener('click',() => {
  if (ativos()) {bordas[id] = true;focar();}
});
function alternarPausa() {
  pausado = !pausado;controles.clear();acumulado = 0;
  ui.pausa.textContent = pausado ? 'Continuar' : 'Pausar';
  ui.pausa.setAttribute('aria-pressed',String(pausado));
  if (!pausado && modo !== 'demonstracao') focar();
  atualizarStatus();
}
ui.pausa.addEventListener('click',alternarPausa);
ui.lento.addEventListener('click',() => {
  lento = !lento;ui.lento.setAttribute('aria-pressed',String(lento));
});
function indicarTomada() {
  indicar(ui.tomadas.children,etapa);
  ui.nota.textContent = t.nota;
}
function comecarTomada(indice) {
  etapa = indice;t = criarTomada(forma,indice,preferencias.matches);m = t.mundo;
  ultimoSegundo = -1;acumulado = 0;indicarTomada();atualizarStatus();
}
function reiniciarDesafio() {nivel.rodada = 1;nivel.tracos = [];nivel.perguntas = [];}
function comecarRodada() {
  m = criarMundo(forma,{modo,rodada:nivel.rodada,tracos:nivel.tracos,reduzido:preferencias.matches});
  fecharPainel();atualizarStatus();focar();
}
function embaralhar(itens) {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));[copia[i],copia[j]] = [copia[j],copia[i]];
  }
  return copia;
}
function painel(titulo,nota,opcoes) {
  trava = true;controles.clear();ui.pergunta.textContent = titulo;ui.retorno.textContent = nota;
  ui.respostas.replaceChildren(...opcoes);ui.cortina.hidden = false;ui.pausa.disabled = true;opcoes[0]?.focus({preventScroll:true});
}
function fecharPainel() {trava = false;ui.cortina.hidden = true;ui.pausa.disabled = false;}
function fimRodada() {
  if (m.fim === 'derrota' || nivel.rodada === 3) {
    const venceu = m.fim === 'vitoria';
    painel(venceu ? 'Desafio concluído' : 'A defesa segurou a arena',
      venceu ? 'Você venceu as três rodadas com ' + fichas[forma.id].apelido + '.' : 'O clarão no chão mostra a direção do próximo ataque.',
      [botao('Jogar de novo',() => {reiniciarDesafio();comecarRodada();}),botao('Voltar ao treino livre',() => abrir(forma,'treino'))]);
    return;
  }
  const banco = fichas[forma.id].perguntas;
  const p = embaralhar(banco.filter(e => !nivel.perguntas.includes(e)))[0];
  nivel.perguntas.push(p);
  painel(p[0],'Escolha uma resposta para evoluir.',embaralhar(p.slice(1)).map(resp => {
    const b = botao(resp,() => {
      if (resp !== p[1]) {b.disabled = true;ui.retorno.textContent = 'Tente mais uma vez.';return;}
      const livres = forma.tracos.filter(tr => !nivel.tracos.includes(tr.id));
      painel('Escolha uma evolução','Ela acompanha você nas próximas rodadas.',livres.map(tr =>
        botao(tr.nome + ' · ' + tr.descricao,() => {nivel.tracos.push(tr.id);nivel.rodada++;comecarRodada();})));
    });return b;
  }));
}
function atualizarStatus() {
  if (!m) return;
  const valor = pausado ? 'Pausado' : modo === 'demonstracao' ? '' : modo === 'treino' ? m.acertos + (m.acertos === 1 ? ' acerto' : ' acertos') :
    'Rodada ' + nivel.rodada + '/3  ·  Vida ' + m.jogador.vida + '/5';
  if (valor !== ultimoStatus) {ultimoStatus = valor;ui.status.textContent = valor;}
}
async function abrir(nova,novoModo) {
  const minha = ++geracao;
  forma = nova;modo = novoModo;recursos = null;pausado = false;m = null;
  controles.clear();cancelarAtaque = false;fecharPainel();
  ui.pausa.textContent = 'Pausar';ui.pausa.setAttribute('aria-pressed','false');
  const f = fichas[forma.id], demo = modo === 'demonstracao';
  if (!incorporado) {
    const url = new URL(location.href);url.searchParams.set('forma',forma.id);url.searchParams.set('modo',modo);
    url.searchParams.delete('treino');url.searchParams.delete('tracos');
    history.replaceState(null,'',url);
  }
  document.documentElement.style.setProperty('--accent',f.cor);ui.nome.textContent = f.nome;ui.local.textContent = f.local;
  indicar(ui.formas.children,formas.indexOf(forma));
  [...document.querySelectorAll('[data-modo]')].forEach(b => b.setAttribute('aria-pressed',String(b.dataset.modo === modo)));
  ui.estudo.hidden = !demo;ui.oficina.hidden = demo;ui.evolucoes.hidden = modo !== 'treino';
  ui.lento.hidden = !demo;
  ui.tomadas.replaceChildren(...tomadas(forma).map((linha,i) => botao(linha[0],() => {if (recursos) comecarTomada(i);})));
  ui.comando.textContent = f.acao;ui.especial.textContent = forma.especial || 'Especial';
  ui.acessorio.hidden = !forma.acessorio;ui.acessorio.textContent = forma.acessorio || 'Acessório';
  ui.tracos.replaceChildren(...forma.tracos.map(tr => {
    const l = document.createElement('label'), checkbox = document.createElement('input');
    l.className = 'traco';l.title = tr.descricao;checkbox.type = 'checkbox';checkbox.checked = selecao.get(forma.id).has(tr.id);
    checkbox.addEventListener('change',() => {
      const selecionados = selecao.get(nova.id);
      const tracosAtivos = m?.tracos;
      if (checkbox.checked) {
        selecionados.add(tr.id);
        tracosAtivos?.add(tr.id);
      } else {
        selecionados.delete(tr.id);
        tracosAtivos?.delete(tr.id);
      }
    });
    l.append(checkbox,document.createTextNode(tr.nome));return l;
  }));
  ui.carregando.hidden = false;ui.carregando.textContent = 'Carregando a pintura…';
  try {
    if (!cache.has(forma.id)) cache.set(forma.id,carregarCena(forma));
    const assets = await cache.get(forma.id);
    if (minha !== geracao) return;
    recursos = assets;ui.carregando.hidden = true;acumulado = 0;anterior = 0;
    if (demo) comecarTomada(0);
    else if (modo === 'desafio') {reiniciarDesafio();comecarRodada();}
    else {m = criarMundo(forma,{modo,tracos:[...selecao.get(forma.id)],reduzido:preferencias.matches});atualizarStatus();}
    redimensionar();pintar();
  } catch (err) {
    if (minha !== geracao) return;
    cache.delete(forma.id);ui.carregando.textContent = 'A pintura não carregou. Toque no nome do personagem para tentar novamente.';console.error(err);
  }
}
ui.formas.replaceChildren(...formas.map(f => botao(fichas[f.id].apelido,() => abrir(f,modo))));
document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click',() => abrir(forma,b.dataset.modo)));
ui.recomecar.addEventListener('click',() => abrir(forma,modo));
function redimensionar() {dimensoes = fitArenaCanvas(canvas,ctx) || dimensoes;}
observeArenaSize(canvas,redimensionar);
function pintar() {
  if (!m || !recursos || !dimensoes) return;
  posicao = cameraArena(m,dimensoes.width/dimensoes.height,modo === 'demonstracao');
  ctx.setTransform(canvas.width/posicao.w,0,0,canvas.height/posicao.h,-posicao.x*canvas.width/posicao.w,-posicao.y*canvas.height/posicao.h);
  pintarMundo(ctx,m,recursos,{mira:modo !== 'demonstracao' && !!controles.aim(),estilo:params.get('visualMira')});
  ctx.setTransform(canvas.width/dimensoes.width,0,0,canvas.height/dimensoes.height,0,0);
  if (modo !== 'demonstracao') controles.drawSticks(ctx,dimensoes.width,dimensoes.height);
}
function avancar() {
  if (modo === 'demonstracao') {
    rodarTomada(t);
    if (t.quadro >= Math.round(t.duracao/passoFixo)) {
      if (etapa < 2) comecarTomada(etapa + 1);
      else abrir(formas[(formas.indexOf(forma)+1)%formas.length],'demonstracao');
    }
    return;
  }
  if (cancelarAtaque) {
    m.forma.cancelar?.(m,m.estado);
    m.segurava = false;cancelarAtaque = false;
  }
  const mov = controles.movement();
  let mira = controles.aim() || ultimaMira;
  if (!mira && params.get('mira') === 'auto') {
    const j = m.jogador;
    const ativos = m.alvos.filter(a => a.vida > 0);
    const perto = ativos.sort((a,b) => Math.hypot(a.x-j.x,a.y-j.y)-Math.hypot(b.x-j.x,b.y-j.y))[0];
    if (perto) mira = {x:perto.x-j.x,y:perto.y-j.y};
  }
  passoMundo(m,{mov,mira,atacando:pressionado.size > 0,...bordas});
  if (!pressionado.size) ultimaMira = null;
  for (const chave of Object.keys(bordas)) delete bordas[chave];
  if (m.fim) fimRodada();
  atualizarStatus();
}
function frame(ms) {
  if (anterior && recursos && !pausado && !trava && !document.hidden) {
    acumulado += Math.min((ms-anterior)/1000,.12) * (modo === 'demonstracao' && lento ? .5 : 1);
    while (acumulado + 1e-8 >= passoFixo && recursos && !trava) {
      acumulado -= passoFixo;avancar();
    }
  }
  anterior = ms;
  if (recursos && (!m.reduzido || Math.floor(ms/33) !== ultimoSegundo || pausado || trava)) {
    pintar();ultimoSegundo = Math.floor(ms/33);
  }
  requestAnimationFrame(frame);
}
preferencias.addEventListener?.('change',() => {if (m) m.reduzido = preferencias.matches;});
document.addEventListener('visibilitychange',() => {anterior = 0;acumulado = 0;controles.clear();});
abrir(forma,modo);requestAnimationFrame(frame);

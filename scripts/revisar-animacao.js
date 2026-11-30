import { registros } from '../dist/elenco-personagens.js';
import { Personagem2D } from '../dist/personagem-2d.js';
import { modeloGato, modeloOocisto } from '../dist/arte-oocisto.js';
import { modeloToxocara, modeloOvoToxocara, modeloLarvaToxocara } from '../dist/arte-toxocara.js';
import { modeloVsr } from '../dist/arte-vsr.js';
import { carregarInfluenza } from '../dist/influenza-2d.js';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id,el]));
ui.filtro.value = new URLSearchParams(location.search).get('id') ?? '';
const apenasValores = select => [...select.options].map(opcao => opcao.value);
function exigir(valor, mensagem) {
  if (!valor) throw Error(mensagem);
}
function escolher(select, valor) {
  select.value = valor;
  select.dispatchEvent(new select.ownerDocument.defaultView.Event('change', {bubbles:true}));
}
async function aguardar(ler, descricao) {
  const fim = performance.now() + 12000;
  while (performance.now() < fim) {
    const valor = ler();
    if (valor) return valor;
    await new Promise(resolve => setTimeout(resolve,30));
  }
  throw Error('Tempo esgotado ao abrir ' + descricao);
}
async function carregar(frame, destino, pronto) {
  const esperado = new URL(destino,document.baseURI);
  frame.src = esperado.href;
  return aguardar(() => {
    const doc = frame.contentDocument;
    if (!doc) return null;
    const atual = new URL(doc.URL);
    return atual.pathname===esperado.pathname && atual.search===esperado.search &&
      (!esperado.hash || atual.hash===esperado.hash) && pronto(doc) && doc;
  },destino);
}
function inventariar(lab) {
  const familia = lab.querySelector('#familia'), personagem = lab.querySelector('#personagem');
  const ids = new Map();
  for (const nome of apenasValores(familia)) {
    escolher(familia,nome);
    for (const id of apenasValores(personagem)) {
      exigir(!ids.has(id),'ID repetido no seletor: '+id);
      ids.set(id,nome);
    }
  }
  return ids;
}
function assinatura(canvas) {
  const dados = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  let pixels = 0, hash = 2166136261;
  for (let i=0;i<dados.length;i+=4) {
    if (dados[i+3] < 96) continue;
    pixels++;
    hash = Math.imul((hash ^ i ^ (dados[i]<<16) ^ (dados[i+1]<<8) ^ dados[i+2]),16777619);
  }
  exigir(pixels>=4,'Pose ou miniatura vazia');
  return hash;
}
function conferirSequencias(doc) {
  const selecao = doc.querySelector('#sequencia');
  const sequencias = apenasValores(selecao);
  exigir(sequencias.length,'Faltam sequências');
  let ciclo = null;
  for (const acao of sequencias) {
    escolher(selecao,acao);
    const marcadores = [...doc.querySelectorAll('#poses button')];
    exigir(marcadores.length===4,'Faltam marcadores em '+acao);
    const poses = new Set();
    for (const botao of marcadores) {
      botao.click();
      exigir(botao.getAttribute('aria-pressed')==='true','O cursor não alcançou a pose de '+acao);
      poses.add(assinatura(botao.querySelector('canvas')));
      assinatura(doc.querySelector('#miniatura'));
    }
    if (acao==='move' || acao==='patrulhar') {
      ciclo=poses.size;
      if (!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) exigir(ciclo>=2,'O ciclo repete a mesma imagem');
    }
  }
  return {sequencias:sequencias.length,ciclo};
}
function conferirAncoras(modelo) {
  if (!modelo) return 'Ver no treino';
  const rig = new Personagem2D(modelo);
  rig.tocar('shoot');
  const eventos = [];
  rig.avancar(rig.clipe.duracao,(nome,pose) => eventos.push([nome,pose]));
  exigir(eventos.length===rig.clipe.eventos.length && eventos.length>0,'Faltou a soltura do golpe');
  const pontos = Object.keys(modelo.pontos);
  exigir(pontos.length>0,'Modelo sem âncora');
  for (const [,pose] of eventos) for (const nome of pontos) {
    const local = {x:30,y:40,escala:.9,lado:1};
    const a = rig.ponto(nome,local,pose), b = rig.ponto(nome,{...local,lado:-1},pose);
    exigir(Math.abs(a.x+b.x-60)<.001 && Math.abs(a.y-b.y)<.001,'Âncora inválida: '+nome);
  }
  return pontos.join(', ');
}
function placar(doc) {
  const pontos = doc?.querySelector('#lvt, #placar, #houses');
  const leitura = pontos?.textContent.trim();
  if (!leitura || (pontos.id==='lvt' && !leitura.startsWith('Acertos '))) return null;
  if (pontos.id==='houses' && leitura.includes('/')) return null;
  return leitura;
}
async function testarHabilidade(doc) {
  const inicio=await aguardar(()=>placar(doc),'placar inicial');
  const janela=doc.defaultView;
  const acao=doc.querySelector('#atacarTreino, #usar, #training-attack');
  exigir(acao,'Sala sem botão de habilidade');
  acao.scrollIntoView({block:'center'});
  janela.focus();
  const tentar=()=>{if(!acao.disabled)acao.click();};
  tentar();
  const timer=setInterval(tentar,250);
  try {
    await aguardar(() => placar(doc)!==inicio,'resposta da habilidade no placar');
  } finally {
    clearInterval(timer);
  }
}
async function revisar(lab,id,familia,modelos) {
  escolher(lab.querySelector('#familia'),familia);
  escolher(lab.querySelector('#personagem'),id);
  const arena = lab.querySelector('#arena');
  exigir(new URL(arena.src).searchParams.get('treino')===id,'Arena de outro personagem');
  const sala=await aguardar(() => {
    const doc=arena.contentDocument;
    if (doc?.URL!==arena.src) return null;
    // O treino dos NPCs define o nome e o papel ao carregar, antes do primeiro RAF do placar.
    const carregado=doc.querySelector('#modo')?.textContent.trim() || placar(doc);
    return carregado && doc;
  },id);
  if (ui.usar.checked) await testarHabilidade(sala);
  const url = new URL(lab.querySelector('#estudio').href);
  const ator = registros.get(url.hash.slice(1));
  exigir(ator,'Link sem personagem no estúdio');
  if (ator.tipo==='influenza' && !modelos.influenza) modelos.influenza=await carregarInfluenza();
  const acaoDireta = {larva:'eclodir','ovo-larvado':'maturar','taquizoito-ii':'shoot'}[id];
  if (acaoDireta) url.searchParams.set('acao',acaoDireta);
  const doc = await carregar(ui.estudio,url.href,d =>
    d.querySelector('#aviso')?.hidden && d.querySelector('#personagem')?.value===ator.id);
  if (acaoDireta) exigir(doc.querySelector('#sequencia').value===acaoDireta,'O link não abriu '+acaoDireta);
  const volta = new URL(doc.querySelector('#testar-na-arena').href);
  exigir(volta.hash.slice(1)===id,'Estúdio retorna ao ID '+volta.hash);
  let fases;
  for (const largura of [390,880]) {
    ui.estudio.width = largura;
    await aguardar(() => doc.defaultView.innerWidth===largura,'largura '+largura);
    fases = conferirSequencias(doc);
  }
  return {...fases,ancoras:conferirAncoras(id==='ovo-original' ? modeloToxocara : modelos[ator.tipo])};
}
function linha(id, dados, erro) {
  const tr = ui.linhas.insertRow();
  if (erro) tr.className='falha';
  const link = document.createElement('a');
  link.href = './testar-personagem.html#'+encodeURIComponent(id);
  link.target='_blank'; link.rel='noopener'; link.textContent=id;
  tr.insertCell().append(link);
  for (const valor of [dados?.sequencias,dados?.ciclo ?? 'Sem ciclo',dados?.ancoras,erro ?? 'OK']) tr.insertCell().textContent=valor ?? '—';
}
ui.controle.addEventListener('submit', async e => {
  e.preventDefault();
  const botao=ui.controle.querySelector('button');
  botao.disabled=true; ui.linhas.replaceChildren();
  try {
    const lab=await carregar(ui.lab,'./testar-personagem.html',d=>d.querySelector('#personagem option'));
    const ids=inventariar(lab), filtro=ui.filtro.value.trim();
    exigir(!filtro || ids.has(filtro),'ID desconhecido: '+filtro);
    const modelos={gato:modeloGato,oocisto:modeloOocisto,ovo:modeloOvoToxocara,larva:modeloLarvaToxocara,vsr:modeloVsr};
    let n=0, falhas=0;
    for (const [id,familia] of ids) {
      if (filtro && id!==filtro) continue;
      ui.situacao.textContent='Verificando '+id+'…';
      try { linha(id,await revisar(lab,id,familia,modelos)); }
      catch (erro) { falhas++; linha(id,null,erro.message); }
      n++;
    }
    const modo=matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduzido' : 'normal';
    ui.situacao.textContent=n+' opções verificadas · '+falhas+' falhas · movimento '+modo+'.';
  } catch (erro) { ui.situacao.textContent=erro.message; }
  finally { botao.disabled=false; }
});

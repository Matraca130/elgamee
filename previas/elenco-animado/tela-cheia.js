const botoes = [...document.querySelectorAll('[data-tela-cheia]')];
const alvo = document.querySelector('[data-tela-cheia-container]') ?? document.documentElement;
const quadroPai = window.frameElement?.closest('[data-tela-cheia-container]');
const estadoAtivo = 'data-tela-cheia-ativa';
const estadoExpandido = 'data-tela-cheia-expandida';
let expandido = false;
let alternando = false;

function nativoAtivo() {
  return (document.fullscreenElement ?? document.webkitFullscreenElement) === alvo;
}

function atualizar() {
  const ativo = nativoAtivo() || expandido;
  alvo.toggleAttribute(estadoAtivo, ativo);
  alvo.toggleAttribute(estadoExpandido, expandido);
  for (const botao of botoes) {
    botao.setAttribute('aria-pressed', String(ativo));
    botao.title = ativo ? 'Sair da tela cheia' : 'Tela cheia';
  }
}

function focarArena() {
  const quadro = alvo.querySelector('iframe[data-tela-cheia-arena]');
  const arena = quadro ? quadro.contentDocument : document;
  if (arena?.querySelector('dialog[open]')) return;
  const campo = arena?.querySelector('[data-tela-cheia-foco]');
  if (campo?.getClientRects().length) campo.focus({ preventScroll: true });
}

async function alternar(focar) {
  if (alternando) return;
  alternando = true;
  try {
    if (expandido) {
      expandido = false;
    } else if (nativoAtivo()) {
      const sair = document.exitFullscreen ?? document.webkitExitFullscreen;
      try {
        await sair?.call(document);
      } catch {
        // O navegador pode ter saído ao tratar Escape antes desta chamada.
      }
    } else {
      const entrar = alvo.requestFullscreen ?? alvo.webkitRequestFullscreen;
      if (entrar && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false) {
        try {
          await entrar.call(alvo);
        } catch {
          expandido = true;
        }
      } else {
        expandido = true;
      }
    }
  } finally {
    alternando = false;
    atualizar();
    if (focar) focarArena();
  }
}

if (quadroPai) {
  for (const botao of botoes) botao.hidden = true;
} else {
  for (const botao of botoes) {
    botao.addEventListener('click', event => alternar(event.detail > 0));
  }
  document.addEventListener('fullscreenchange', atualizar);
  document.addEventListener('webkitfullscreenchange', atualizar);
  atualizar();
}

window.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (quadroPai?.hasAttribute(estadoAtivo)) {
    quadroPai.querySelector('[data-tela-cheia]').click();
  } else if (expandido || nativoAtivo()) {
    alternar(false);
  } else {
    return;
  }
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

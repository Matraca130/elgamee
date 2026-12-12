// O mapa completo permanece no navegador. Só o contexto escolhido entra na pergunta.
const home = 'https://chatgpt.com/';
const call = 'Leia e responda à pergunta do meu mapa do Atlas Viral pelo plugin do jogo.';
const reviewQuestion = 'Revise tudo que expliquei com base apenas nos trechos dos PDFs abaixo. Indique lacunas e erros e cite o PDF e a página.';
const savedLink = 'atlas-mapa-conversa-v1';
const paths = {
  bolt: 'M12 3c1.2 5.8 3.2 7.8 9 9-5.8 1.2-7.8 3.2-9 9-1.2-5.8-3.2-7.8-9-9 5.8-1.2 7.8-3.2 9-9ZM20 2v5m-2.5-2.5h5M4 17v5m-2.5-2.5h5',
  close: 'M6 6l12 12M6 18 18 6',
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4',
  copy: 'M10 8h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2',
  link: 'M9 15l6-6M7 11l-2 2a4.2 4.2 0 1 0 6 6l3-3M17 13l2-2a4.2 4.2 0 0 0-6-6l-3 3',
  plus: 'M5 12h14M12 5v14',
  plug: 'M8 3v5M16 3v5M5 8h14v3a7 7 0 0 1-14 0ZM12 18v4',
  down: 'M6 9l6 6 6-6',
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
function read(key) {
  try { return localStorage.getItem(key) || ''; } catch { return ''; }
}
function save(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    return true;
  } catch { return false; }
}
function conversation(input) {
  if (!input.trim()) return home;
  try {
    const url = new URL(input);
    if (url.origin === 'https://chatgpt.com' && !url.username && !url.password &&
        /^\/(?:g\/[\w-]+\/)?c\/[\w-]+\/?$/.test(url.pathname)) return url.origin + url.pathname;
  } catch {}
  return null;
}

const chaveRascunho=id=>'atlas-mapa-rascunho-v1-'+id;
const chaveEnvio=id=>'atlas-mapa-ultimo-v1-'+id;
export function temConversaLocal(id){
  return Boolean(read(chaveRascunho(id))||read(chaveEnvio(id)));
}

export function abrirChat({pageId, title, branch, all, insert, review, pending=[], truncated=false}) {
  if (document.querySelector('dialog.map-chat[open]')) return;
  const reviewing = typeof review === 'string' && Boolean(review.trim());
  const hasBridge = typeof window.openai?.sendFollowUpMessage === 'function';
  const dialog = document.createElement('dialog');
  dialog.className = 'map-chat';
  dialog.setAttribute('aria-labelledby', 'mc-heading');
  // Apenas conteúdo estático nesta marcação. Textos das páginas entram via textContent ou value.
  dialog.innerHTML = `
    <div class="mc-top">
      <h2 id="mc-heading">${icon('bolt')} ${reviewing ? 'Revisar explicação' : 'Perguntar à IA'}</h2>
      <button class="mc-icon" data-mc="close" aria-label="Fechar conversa">${icon('close')}</button>
    </div>
    <div class="mc-body">
      <section>
        <p class="mc-review" data-mc="intro" ${reviewing ? '' : 'hidden'}>
          Revise sua explicação com os trechos dos PDFs no ChatGPT. Cole a correção abaixo para adicioná-la ao mapa.
        </p>
        <details data-mc="missing" hidden>
          <summary>Palavras que não identifiquei <span data-mc="count"></span></summary>
          <p class="mc-small" data-mc="words"></p>
        </details>
        <div ${reviewing ? 'hidden' : ''}>
          <label for="mc-scope">Contexto</label>
          <div class="mc-select">
            <select id="mc-scope" data-mc="scope"></select>${icon('down')}
          </div>
        </div>
        <label for="mc-question">${reviewing ? 'Pedido de revisão' : 'Sua pergunta'}</label>
        <div class="mc-write">
          <textarea ${reviewing ? '' : 'autofocus'} data-mc="question" id="mc-question" maxlength="2000" rows="4" placeholder="Como posso relacionar esses tópicos?"></textarea>
          <button class="mc-icon" data-mc="mic" title="Ditar pergunta" aria-label="Ditar pergunta" aria-pressed="false">${icon('mic')}</button>
        </div>
        <details data-mc="preview">
          <summary>${reviewing ? 'Conferir explicação e fontes' : 'Conferir mensagem'} ${icon('down')}</summary>
          <textarea readonly aria-label="Mensagem completa" rows="6" data-mc="message"></textarea>
        </details>
        <button class="mc-primary" data-mc="native" hidden>${icon('bolt')} Enviar nesta conversa</button>
        <div class="mc-row">
          <a data-mc="open" class="mc-primary" target="_blank" rel="noopener noreferrer">${icon('copy')} Copiar e abrir ChatGPT</a>
          <button data-mc="settings" class="mc-icon mc-border" title="Escolher conversa" aria-label="Escolher conversa" aria-expanded="false">${icon('link')}</button>
        </div>
        <p class="mc-small" data-mc="hint">Cole a mensagem na conversa e envie.</p>
        <div data-mc="config" hidden>
          <label for="mc-url">Link da conversa neste navegador</label>
          <div class="mc-row">
            <input data-mc="url" id="mc-url" type="url" placeholder="https://chatgpt.com/c/…" autocomplete="off">
            <button data-mc="saveUrl" class="mc-border">Salvar</button>
          </div>
          <p class="mc-small">Para voltar ao chat padrão, salve o campo vazio.</p>
        </div>
        <p class="mc-status" data-mc="status" role="status"></p>
        <a class="mc-border" data-mc="manual" target="_blank" rel="noopener noreferrer" hidden>Abrir ChatGPT</a>
      </section>
      <details class="mc-plugin" data-mc="plugin" hidden>
        <summary>${icon('plug')} Usar o plugin do jogo <span data-mc="badge"></span>${icon('down')}</summary>
        <div data-mc="login" hidden>
          <p>Entre para trocar uma pergunta e sua resposta com o ChatGPT pelo plugin do jogo.</p>
          <a class="mc-border" href="/signin-with-chatgpt?return_to=%2Fmapa-mental.html" target="_top">Entrar com ChatGPT</a>
        </div>
        <div data-mc="linked" hidden>
          <p>A conta guarda só o último envio e a resposta. Cada nova pergunta substitui a anterior.</p>
          <button class="mc-border" data-mc="share">Compartilhar pergunta e contexto</button>
          <div data-mc="thread" hidden>
            <h3 data-mc="origin"></h3>
            <p class="mc-old" data-mc="posted"></p>
            <div data-mc="waiting">
              <p>No ChatGPT com o plugin conectado, envie este pedido. A resposta aparecerá aqui quando você voltar.</p>
              <blockquote data-mc="call"></blockquote>
              <a class="mc-border" data-mc="relay" target="_blank" rel="noopener noreferrer">${icon('copy')} Copiar pedido e abrir ChatGPT</a>
            </div>
            <div data-mc="received">
              <div class="mc-reply" data-mc="reply"></div>
              <button class="mc-border" data-mc="use">${icon('plus')} Adicionar resposta a esta página</button>
            </div>
            <button class="mc-clear" data-mc="delete">Apagar troca da conta</button>
          </div>
        </div>
        <p class="mc-status" data-mc="sync" role="status"></p>
        <a class="mc-border" data-mc="manualRelay" target="_blank" rel="noopener noreferrer" hidden>Abrir ChatGPT</a>
      </details>
      <section class="mc-add">
        <label for="mc-answer">Resposta do ChatGPT</label>
        <textarea id="mc-answer" rows="4" data-mc="answer" placeholder="Cole aqui a resposta ou o trecho que quer guardar."></textarea>
        <button class="mc-border" data-mc="insert">${icon('plus')} Adicionar ao mapa</button>
      </section>
    </div>`;
  const find = key => dialog.querySelector('[data-mc="' + key + '"]');
  const scope = find('scope'), question = find('question'), answer = find('answer');
  const draftKey = chaveRascunho(pageId);
  const sentKey = chaveEnvio(pageId);
  const status = text => { find('status').textContent = text; };
  if (reviewing) {
    question.value = reviewQuestion;
    if (truncated) find('intro').textContent = 'Parte do material foi abreviada. Confira sua explicação e as fontes antes de enviar.';
    if (pending.length) {
      find('missing').hidden = false;
      find('count').textContent = String(pending.length);
      find('words').textContent = pending.join(' · ') + '. Você pode ter usado outras palavras.';
    }
  } else {
    if (branch) scope.add(new Option('Ramo · ' + branch.title, 'branch'));
    scope.add(new Option('Página · ' + title, 'page'));
    scope.add(new Option('Sem contexto', 'none'));
  }
  const context = () => {
    if (reviewing) return review;
    if (scope.value === 'none') return '';
    if (scope.value === 'branch') return 'Ramo “' + branch.title + '” em “' + title + '”\n' + branch.text;
    return 'Página “' + title + '”\n' + all;
  };
  const message = () => [question.value.trim(), context()].filter(Boolean).join('\n\n');
  const ready = () => {
    if (question.value.trim()) return true;
    status('Digite ou dite sua pergunta primeiro.');
    question.focus();
    return false;
  };
  if (!reviewing) try {
    const draft = JSON.parse(read(draftKey) || '{}');
    question.value = draft.question || '';
    answer.value = draft.answer || '';
    // Uma pergunta escrita para um ramo nunca deve incluir a página inteira por engano.
    if (draft.scope === 'none' || (draft.scope === 'branch' && draft.branch !== branch?.title)) scope.value = 'none';
    else if (draft.scope === 'page' && !branch) scope.value = 'page';
  } catch {}
  function update(event) {
    find('message').value = message();
    find('insert').disabled = !answer.value.trim();
    find('share').textContent = reviewing ? 'Compartilhar explicação e fontes' :
      scope.value === 'none' ? 'Compartilhar pergunta' : 'Compartilhar pergunta e contexto';
    if (reviewing) {
      if (event?.target === question && hasBridge) find('native').hidden = false;
      return;
    }
    if (!event) return;
    const data = { question:question.value, answer:answer.value, scope:scope.value, branch:scope.value === 'branch' ? branch.title : undefined };
    if (!save(draftKey, data.question || data.answer ? JSON.stringify(data) : '')) {
      status('Sem espaço para guardar o rascunho neste navegador.');
    } else status('');
  }
  question.oninput = answer.oninput = scope.onchange = update;
  update();
  function applyLink() {
    const link = conversation(read(savedLink)) || home;
    find('url').value = link === home ? '' : link;
    find('open').href = find('relay').href = find('manual').href = find('manualRelay').href = link;
    find('hint').textContent = link === home
      ? 'Cole a mensagem na conversa e envie.'
      : 'Cole a mensagem na conversa salva e envie.';
  }
  applyLink();
  find('settings').onclick = () => {
    const config = find('config');
    config.hidden = !config.hidden;
    find('settings').setAttribute('aria-expanded', String(!config.hidden));
    if (!config.hidden) find('url').focus();
  };
  find('saveUrl').onclick = () => {
    const link = conversation(find('url').value);
    if (!link) return status('Use um link de conversa de chatgpt.com com /c/.');
    if (!save(savedLink, link === home ? '' : link)) return status('Não foi possível salvar o link.');
    applyLink();
    find('settings').click();
    status('Destino atualizado.');
  };
  // O clique abre uma aba comum, sem parâmetros com dados do mapa na URL.
  async function copy(event, relay) {
    if (!relay && !ready()) { event.preventDefault(); return; }
    const report = relay ? text => { find('sync').textContent = text; } : status;
    const manual = find(relay ? 'manualRelay' : 'manual');
    manual.hidden = true;
    try {
      if (!navigator.clipboard?.writeText) {
        event.preventDefault();
        throw new Error();
      }
      await navigator.clipboard.writeText(relay ? call : message());
      report('Copiado. Cole no ChatGPT e envie.');
    } catch {
      if (!relay) {
        find('preview').open = true;
        find('message').select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(find('call'));
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      }
      manual.hidden = false;
      report('Cópia automática indisponível. Copie o texto selecionado e cole no ChatGPT.');
    }
  }
  find('open').onclick = event => copy(event, false);
  find('relay').onclick = event => copy(event, true);
  if (hasBridge) {
    const native = find('native');
    native.hidden = false;
    find('open').className = 'mc-border';
    native.onclick = async () => {
      if (!ready()) return;
      native.disabled = true;
      try {
        const prompt = message();
        if (reviewing) status('Enviando explicação e fontes…');
        await window.openai.sendFollowUpMessage({prompt});
        if (reviewing && prompt === message()) native.hidden = true;
        status(reviewing ? 'Revisão solicitada. Veja a resposta nesta conversa.' : 'Pergunta enviada. Acompanhe a resposta nesta conversa.');
      } catch {
        status('Não foi possível enviar. Use a opção de copiar.');
        if (reviewing) find('open').className = 'mc-primary';
      }
      finally { native.disabled = false; }
    };
  }
  function add(text) {
    if (!text.trim()) return;
    if (text.trim().length > 16000) {
      status('Escolha um trecho de até 16 mil caracteres para cada tópico.');
      answer.focus();
      answer.setCustomValidity('Escolha um trecho de até 16 mil caracteres para cada tópico.');
      answer.reportValidity();
      answer.setCustomValidity('');
      return;
    }
    dialog.close();
    insert(text.trim());
  }
  find('insert').onclick = () => add(answer.value);
  find('use').onclick = () => add(find('reply').textContent);
  find('close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  };
  const stopMic = setupMic(find('mic'), question, status);
  document.body.append(dialog);
  dialog.showModal();
  // A ação explícita “Revisar tudo” já autorizou este envio. O painel comum só envia ao clicar.
  if (reviewing && hasBridge && !truncated) void find('native').onclick();
  const controller = new AbortController();
  dialog.onclose = () => {
    stopMic();
    controller.abort();
    dialog.remove();
  };
  if (document.querySelector('meta[name="atlas-progresso-local"]')) return;

  // O plugin lê uma única pergunta na conta. A resposta só entra no mapa por escolha explícita.
  const plugin = find('plugin'), sync = find('sync');
  let busy = false, thread = null, first = true;
  find('call').textContent = call;
  function displayThread(value) {
    thread = value;
    find('thread').hidden = !thread;
    find('badge').textContent = !thread ? '' : thread.answer ? 'Respondida' : 'Pendente';
    if (!thread) return;
    const samePage = read(sentKey) === thread.id && (!reviewing || thread.context === review);
    find('origin').textContent = reviewing
      ? samePage ? 'Revisão desta explicação' : 'Envio anterior da conta'
      : samePage ? 'Envio desta página' : 'Último envio da conta · outra página ou dispositivo';
    find('posted').textContent = thread.question;
    find('waiting').hidden = Boolean(thread.answer);
    find('received').hidden = !thread.answer;
    find('reply').textContent = thread.answer;
    if (samePage && first) plugin.open = true;
  }
  async function refresh(method = 'GET') {
    if (busy || !dialog.open) return;
    const options = { method, credentials:'same-origin', cache:'no-store', signal:controller.signal };
    if (method === 'POST') {
      if (!ready()) return;
      if (context().length > 20000) {
        sync.textContent = reviewing
          ? 'O plugin aceita até 20 mil caracteres. Use “Copiar e abrir ChatGPT” para levar a revisão completa.'
          : 'O contexto supera 20 mil caracteres. Escolha um ramo menor ou copie a mensagem.';
        return;
      }
      options.headers = {'Content-Type':'application/json'};
      options.body = JSON.stringify({id:crypto.randomUUID(), question:question.value.trim(), context:context()});
    }
    busy = find('share').disabled = find('delete').disabled = true;
    try {
      const response = await fetch('/api/mapa-chat', options);
      if (response.status === 401) {
        plugin.hidden = find('login').hidden = false;
        find('linked').hidden = true;
        displayThread(null);
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!Object.hasOwn(result, 'thread')) throw new Error();
      plugin.hidden = find('linked').hidden = false;
      find('login').hidden = true;
      if (method === 'POST') save(sentKey, result.thread.id);
      if (method === 'DELETE') save(sentKey, '');
      displayThread(result.thread);
      if (method === 'DELETE') sync.textContent = 'Troca apagada da conta.';
      else if (method === 'POST' || sync.dataset.error) sync.textContent = '';
      delete sync.dataset.error;
      first = false;
    } catch {
      if (!controller.signal.aborted) {
        sync.dataset.error = 'true';
        sync.textContent = 'Falha ao acessar sua conta. Você ainda pode copiar a mensagem.';
      }
    } finally {
      busy = find('share').disabled = find('delete').disabled = false;
    }
  }
  find('share').onclick = () => refresh('POST');
  find('delete').onclick = () => {
    if (confirm('Apagar a pergunta e a resposta da conta? Os tópicos do mapa serão mantidos.')) refresh('DELETE');
  };
  const check = () => { if (!document.hidden) refresh(); };
  window.addEventListener('focus', check, {signal:controller.signal});
  document.addEventListener('visibilitychange', check, {signal:controller.signal});
  const timer = setInterval(() => { if (thread && !thread.answer && plugin.open) check(); }, 12000);
  controller.signal.addEventListener('abort', () => clearInterval(timer));
  refresh();
}

function setupMic(button, input, status) {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    button.hidden = true;
    return () => {};
  }
  let active = null;
  button.onclick = () => {
    if (active) { active.stop(); return; }
    try {
      const mic = new Speech();
      mic.lang = 'pt-BR';
      mic.onresult = event => {
        if (active !== mic) return;
        const text = event.results[0][0].transcript.trim();
        input.value = (input.value.trimEnd() + ' ' + text).trim().slice(0, input.maxLength);
        input.dispatchEvent(new Event('input'));
      };
      mic.onerror = () => { if (active === mic) status('Ditado indisponível. Verifique a permissão de microfone ou digite sua pergunta.'); };
      mic.onend = () => {
        button.setAttribute('aria-pressed','false');
        active = null;
        if (input.isConnected && button.title === 'Parar ditado') {
          button.title = 'Ditar pergunta';
          button.setAttribute('aria-label', button.title);
        }
      };
      mic.start();
      active = mic;
      button.title = 'Parar ditado';
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-pressed','true');
    } catch { status('Não foi possível iniciar o ditado neste navegador.'); }
  };
  return () => { const mic = active; active = null; mic?.abort(); };
}

import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../worker/index.js';

const path = '/api/mapa-chat';
const read = 'ler_pergunta_mapa';
const write = 'responder_pergunta_mapa';
const question = () => ({ id: crypto.randomUUID(), question: 'Como relacionar os tópicos?', context: 'Ciclo\nMorfologia' });

// Execute o SQL real e adapte apenas a interface D1.
function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const migration = file => readFileSync(new URL('../drizzle/' + file, import.meta.url), 'utf8');
  for (const { tag } of JSON.parse(migration('meta/_journal.json')).entries) db.exec(migration(tag + '.sql'));
  const DB = {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...args) {
          return {
            first: () => stmt.get(...args) ?? null,
            all: () => ({ results: stmt.all(...args) }),
            run: () => ({ meta: stmt.run(...args) })
          };
        }
      };
    },
    batch: statements => statements.map(stmt => stmt.run())
  };
  async function request(user, method = 'GET', body, route = path, type = 'application/json') {
    const headers = { 'Content-Type': type };
    if (user) headers['oai-authenticated-user-id'] = user;
    const raw = typeof body === 'string' ? body : JSON.stringify(body);
    const res = await worker.fetch(new Request('https://example.test' + route, { method, headers, body: raw }),
      { DB, ATLAS_WIDGET_AUTH_SECRET: 'secret-for-widget-tests-with-at-least-32-chars' });
    assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
    return { status: res.status, data: await res.json() };
  }
  const rpc = (user, method, params) => request(user, 'POST', { jsonrpc: '2.0', id: 0, method, params }, '/mcp');
  async function call(user, name, args) {
    const { status, data } = await rpc(user, 'tools/call', { name, arguments: args });
    assert.equal(status, 200);
    assert.equal(data.id, 0);
    assert.equal(data.jsonrpc, '2.0');
    return data.result;
  }
  return { request, rpc, call };
}

test('o mapa envia uma pergunta, o chat a lê e devolve a resposta ao mesmo painel', async t => {
  const { request, rpc, call } = setup(t);
  assert.deepEqual((await rpc(null, 'server/discover')).data.result,
    { supportedVersions: ['2026-07-28'], capabilities: { tools: {}, resources: {} } });
  const { tools } = (await rpc(null, 'tools/list')).data.result;
  assert.deepEqual(tools.map(tool => tool.name), [read, write, 'abrir_mapa_atlas', 'atlas_datos_interfaz']);
  const payload = question();
  const { thread } = (await request('A', 'POST', payload)).data;
  assert.ok(Number.isFinite(thread.updatedAt));
  assert.deepEqual(thread, { ...payload, updatedAt: thread.updatedAt, answer: '' });
  const fetched = await call('A', read);
  assert.deepEqual(JSON.parse(fetched.content[0].text), { thread });
  const answer = 'Compare o que muda em cada etapa.';
  assert.equal((await call('A', write, { id: payload.id, answer })).isError, false);
  const after = (await request('A')).data.thread;
  assert.equal(after.answer, answer);
  assert.ok(after.updatedAt >= thread.updatedAt);
  assert.equal((await request('A', 'POST', payload)).status, 409);
  assert.deepEqual((await request('A')).data.thread, after);
  const updated = (await request('A', 'POST', question())).data.thread;
  assert.equal(updated.answer, '');
  assert.equal((await call('A', write, { id: payload.id, answer })).isError, true);
  assert.deepEqual((await request('A')).data.thread, updated);
  assert.deepEqual((await request('A', 'DELETE')).data, { thread: null });
  assert.equal((await call('A', write, { id: updated.id, answer })).isError, true);
  assert.deepEqual((await request('A')).data, { thread: null });
});

test('o componente do ChatGPT abre o mapa e seus dados ficam isolados por conta e revisão', async t => {
  const { request, rpc, call } = setup(t);
  const { tools } = (await rpc(null, 'tools/list')).data.result;
  const abrir = tools.find(item => item.name === 'abrir_mapa_atlas');
  const dados = tools.find(item => item.name === 'atlas_datos_interfaz');
  assert.equal(abrir._meta.ui.resourceUri, 'ui://atlas-viral/mapa-celular-v1.html');
  assert.deepEqual(dados._meta.ui.visibility, ['app']);
  assert.equal((await rpc(null, 'tools/call', { name: 'atlas_datos_interfaz', arguments: {} })).status, 401);
  const previous = globalThis.SITE_ASSETS;
  t.after(() => { if (previous === undefined) delete globalThis.SITE_ASSETS; else globalThis.SITE_ASSETS = previous; });
  globalThis.SITE_ASSETS = {
    '/mapa-mental.html': { base64: Buffer.from('<html><head></head><body>Mapa</body></html>').toString('base64'), type: 'text/html' },
    '/mapa-chatgpt-widget.js': { base64: Buffer.from('export {};').toString('base64'), type: 'text/javascript' }
  };
  const { contents } = (await rpc(null, 'resources/read', { uri: abrir._meta.ui.resourceUri })).data.result;
  assert.match(contents[0].text, /<base href="https:\/\/lobulo-hepatico-atlas-viral\.matraca130\.chatgpt\.site\/">/);
  assert.match(contents[0].text, /mapa-chatgpt-widget\.js/);
  assert.deepEqual(contents[0]._meta.ui.csp.resourceDomains, ['https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site']);
  const asset = await worker.fetch(new Request('https://example.test/mapa-chatgpt-widget.js'), {});
  assert.equal(asset.headers.get('Access-Control-Allow-Origin'), '*');
  const openedA = await call('A', 'abrir_mapa_atlas', {});
  const openedB = await call('B', 'abrir_mapa_atlas', {});
  assert.equal(openedA.isError, false);
  const sessions = { A: openedA._meta.atlas.sesion, B: openedB._meta.atlas.sesion };
  assert.ok(sessions.A.length > 32);
  assert.doesNotMatch(JSON.stringify(openedA.content), new RegExp(sessions.A.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  const ui = (user, recurso, metodo, extras = {}) => call(user, 'atlas_datos_interfaz', { recurso, metodo, sesion: sessions[user], ...extras });
  assert.equal((await call('A', 'atlas_datos_interfaz', { recurso: 'mapa', metodo: 'GET' })).isError, true);
  assert.equal((await ui('B', 'mapa', 'GET', { sesion: sessions.A })).isError, true);
  assert.equal((await ui('A', 'mapa', 'GET', { sesion: sessions.A.slice(0, -1) + '!' })).isError, true);
  const old = Buffer.from(JSON.stringify({ v: 1, sub: 'A', aud: 'atlas-chatgpt-widget', exp: 1 })).toString('base64url');
  const signature = createHmac('sha256', 'secret-for-widget-tests-with-at-least-32-chars').update(old).digest('base64url');
  assert.equal((await ui('A', 'mapa', 'GET', { sesion: old + '.' + signature })).isError, true);
  const empty = await ui('A', 'mapa', 'GET');
  assert.equal(empty._meta.atlas.body.revision, 0);
  assert.equal(empty._meta.atlas.body.userId, 'A');
  const book = { v: 1, pages: [{ id: 'private-map', nodes: [] }], current: 'private-map' };
  const saved = await ui('A', 'mapa', 'PUT', { datos: { userId: 'A', revision: 0, book } });
  assert.equal(saved._meta.atlas.status, 200);
  const readBack = await ui('A', 'mapa', 'GET');
  assert.deepEqual(readBack._meta.atlas.body.book, book);
  assert.doesNotMatch(JSON.stringify(readBack.content), /private-map/);
  assert.equal((await ui('B', 'mapa', 'GET'))._meta.atlas.body.book, null);
  assert.equal((await ui('A', 'mapa', 'PUT', { datos: { userId: 'B', revision: 1, book } }))._meta.atlas.status, 409);
  assert.equal((await ui('A', 'mapa', 'PUT', { datos: { userId: 'A', revision: 0, book } }))._meta.atlas.status, 409);
  assert.equal((await ui('A', 'mapa', 'GET', { revision: 1 }))._meta.atlas.body.unchanged, true);
  assert.equal((await ui('A', 'mapa', 'DELETE')).isError, true);
  assert.equal((await ui('A', 'conversacion', 'GET', { datos: { userId: 'B' } })).isError, true);

  const q = question();
  assert.equal((await ui('A', 'conversacion', 'POST', { datos: q }))._meta.atlas.status, 200);
  assert.equal(JSON.parse((await call('A', read)).content[0].text).thread.id, q.id);
  await call('A', write, { id: q.id, answer: 'Respuesta del tutor' });
  assert.equal((await ui('A', 'conversacion', 'GET'))._meta.atlas.body.thread.answer, 'Respuesta del tutor');
  assert.equal((await ui('B', 'conversacion', 'GET'))._meta.atlas.body.thread, null);
  assert.equal((await request('A', 'GET')).data.thread.id, q.id);
});

test('os dois canais isolam contas, inclusive quando dois navegadores usam o mesmo id de pergunta', async t => {
  const { request, rpc, call } = setup(t);
  for (const method of ['GET', 'POST', 'DELETE']) assert.equal((await request(null, method)).status, 401);
  for (const name of [read, write]) assert.equal((await rpc(null, 'tools/call', { name })).status, 401);
  const q = question();
  await request('A', 'POST', q);
  assert.equal((await request('B')).data.thread, null);
  assert.deepEqual(JSON.parse((await call('B', read)).content[0].text), { thread: null });
  assert.equal((await call('B', write, { id: q.id, answer: 'teste' })).isError, true);
  await request('B', 'POST', { ...q, question: 'Outro assunto' });
  assert.equal((await call('B', write, { id: q.id, answer: 'Outro texto' })).isError, false);
  assert.equal((await request('A')).data.thread.answer, '');
  await request('A', 'DELETE');
  assert.equal((await request('B')).data.thread.answer, 'Outro texto');
});

test('a entrada da página e as ferramentas rejeitam conteúdo inválido, excessivo ou não autorizado', async t => {
  const { request, call, rpc } = setup(t);
  assert.equal((await request('A', 'PATCH')).status, 405);
  assert.equal((await request('A', 'POST', '{')).status, 400);
  assert.equal((await request('A', 'POST', question(), path, 'text/plain')).status, 415);
  assert.equal((await request('A', 'POST', ' '.repeat(160001))).status, 413);
  const payload = { ...question(), question: 'q'.repeat(2000), context: 'á'.repeat(20000) };
  const initial = (await request('A', 'POST', payload)).data;
  assert.equal(initial.thread.question, payload.question);
  for (const extra of [{ question: '  ' }, { question: 'q'.repeat(2001) }, { context: 'q'.repeat(20001) },
    { id: 'abc' }, { answer: 'escrita direta' }, { user_id: 'B' }, { context: 1 }]) {
    assert.equal((await request('A', 'POST', { ...payload, ...extra })).status, 400);
  }
  assert.equal((await rpc('A', 'unknown')).data.error.code, -32601);
  assert.equal((await call('A', 'unknown')).isError, true);
  assert.equal((await call('A', read, { userId: 'B' })).isError, true);
  const id = payload.id;
  for (const args of [{ id, answer: ' ' }, { id, answer: 'a'.repeat(16001) }, { id, answer: 'x', userId: 'B' },
    { id, answer: false }, { answer: 'Sem identificador' }, []]) {
    assert.equal((await call('A', write, args)).isError, true);
  }
  assert.deepEqual((await request('A')).data, initial);
});

test('as operações do mapa preservam o progresso dos cursos', async t => {
  const { request } = setup(t);
  const recorded = { influenza: { cleared: 2, correct: 9 } };
  await request('A', 'POST', recorded, '/api/progresso');
  await request('A', 'POST', question());
  await request('A', 'DELETE');
  assert.deepEqual((await request('A', 'GET', undefined, '/api/progresso')).data, recorded);
});

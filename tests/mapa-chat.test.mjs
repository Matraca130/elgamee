import assert from 'node:assert/strict';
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
    const res = await worker.fetch(new Request('https://example.test' + route, { method, headers, body: raw }), { DB });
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
    { supportedVersions: ['2026-07-28'], capabilities: { tools: {} } });
  const { tools } = (await rpc(null, 'tools/list')).data.result;
  assert.deepEqual(tools.map(tool => tool.name), [read, write]);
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
